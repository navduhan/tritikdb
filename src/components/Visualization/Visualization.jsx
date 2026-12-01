'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import Button from 'react-bootstrap/Button';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import { IconContext } from 'react-icons';
import { FaImage, FaCircle } from 'react-icons/fa';
import * as FileSaverModule from 'file-saver';
import './Visualization.scss';

const saveAs =
  FileSaverModule.saveAs ||
  FileSaverModule.default?.saveAs ||
  FileSaverModule.default;

const INTEROLOG_LEGEND = [
  { key: 'hpidb', label: 'HPIDB', color: '#ff5733' },
  { key: 'mint', label: 'MINT', color: '#2b86ab' },
  { key: 'intact', label: 'INTACT', color: '#7856c7' },
  { key: 'biogrid', label: 'BioGrid', color: '#6ca6bc' },
  { key: 'dip', label: 'DIP', color: '#7e7ef0' },
  { key: 'string', label: 'STRING', color: '#f07eba' },
  { key: 'arabihpi', label: 'ArabiHPI', color: '#d6d978' },
];

const DOMAIN_LEGEND = [
  { key: '3did', label: '3DID', color: '#1b9e77' },
  { key: 'iddi', label: 'IDDI', color: '#d95f02' },
  { key: 'domine', label: 'DOMINE', color: '#e6ab02' },
];

const ALL_EDGE_COLORS = [...INTEROLOG_LEGEND, ...DOMAIN_LEGEND];

const CY_STYLESHEET = [
  {
    selector: 'node',
    style: {
      width: (ele) => Math.min(65, Math.max(1, Math.ceil(ele.degree() / 10)) * 5),
      height: (ele) => Math.min(65, Math.max(1, Math.ceil(ele.degree() / 10)) * 5),
      'background-color': '#266bbf',
      'border-width': 0,
    },
  },
  {
    selector: 'node[className = "host"]',
    style: {
      'background-color': '#266bbf',
    },
  },
  {
    selector: 'node[className = "pat"]',
    style: {
      'background-color': '#e08351',
    },
  },
  {
    selector: 'edge',
    style: {
      width: 1,
      'line-color': '#888888',
      'curve-style': 'bezier',
      opacity: 0.85,
    },
  },
  ...ALL_EDGE_COLORS.map((item) => ({
    selector: `edge[intdb = "${item.key}"]`,
    style: {
      'line-color': item.color,
    },
  })),
  {
    selector: 'node.dimmed, edge.dimmed',
    style: {
      opacity: 0.14,
    },
  },
  {
    selector: 'node.highlighted',
    style: {
      'border-width': 3,
      'border-color': '#ffd42d',
      label: 'data(label)',
      'font-size': 10,
      color: '#111111',
      'text-background-color': '#ffffff',
      'text-background-opacity': 0.85,
      'text-background-padding': '2px',
      'z-index': 999,
    },
  },
  {
    selector: 'node:selected',
    style: {
      'border-width': 3,
      'border-color': '#111111',
      label: 'data(label)',
      'font-size': 11,
      color: '#111111',
      'text-background-color': '#ffffff',
      'text-background-opacity': 0.9,
      'text-background-padding': '2px',
      'z-index': 1000,
    },
  },
  {
    selector: 'edge.selected-edge, edge:selected',
    style: {
      width: 3.5,
      opacity: 1,
      'z-index': 999,
    },
  },
];

let fcoseRegistered = false;

export const Visualization = React.memo(function Visualization({
  rows = [],
  totalCount = 0,
  edgeLimit = 2000,
  onEdgeLimitChange,
  searchTerm = '',
  selectedEdgeId = '',
  nodeHandler,
  edgeHandler,
  loading = false,
}) {
  const containerRef = useRef(null);
  const cyInstanceRef = useRef(null);
  const handlersRef = useRef({ nodeHandler, edgeHandler });

  useEffect(() => {
    handlersRef.current = { nodeHandler, edgeHandler };
  }, [nodeHandler, edgeHandler]);

  const hasDomainEdges = useMemo(
    () =>
      rows.some((r) => {
        const src = String(r.intdb || r.domainSource || '').toLowerCase();
        return src === '3did' || src === 'iddi' || src === 'domine';
      }),
    [rows]
  );

  const elements = useMemo(() => {
    if (!rows || rows.length === 0) return [];

    const hostMap = new Map();
    const patSet = new Set();
    const edgeElements = [];

    rows.forEach((item) => {
      if (!item.Host_Protein || !item.Pathogen_Protein) return;
      if (!hostMap.has(item.Host_Protein)) {
        hostMap.set(item.Host_Protein, item.Host_Species || '');
      }
      patSet.add(item.Pathogen_Protein);

      edgeElements.push({
        data: {
          id: item.edgeId,
          displayId: item.displayId,
          source: item.Host_Protein,
          target: item.Pathogen_Protein,
          Host_Protein: item.Host_Protein,
          Pathogen_Protein: item.Pathogen_Protein,
          Host_Species: item.Host_Species || '',
          intdb: item.intdb,
          ppiSource: item.ppiSource || '',
          domainSource: item.domainSource || '',
          Method: item.Method || '',
          Confidence: item.Confidence || '',
          Score: item.Score ?? '',
          PMID: item.PMID || '',
          DomainA_interpro: item.DomainA_interpro || '',
          DomainB_interpro: item.DomainB_interpro || '',
        },
      });
    });

    const nodeElements = [];
    for (const [hostId, hostSpecies] of hostMap.entries()) {
      nodeElements.push({
        data: {
          id: hostId,
          label: hostId,
          className: 'host',
          species: hostSpecies,
        },
      });
    }
    for (const patId of patSet.values()) {
      if (!hostMap.has(patId)) {
        nodeElements.push({
          data: {
            id: patId,
            label: patId,
            className: 'pat',
            species: 'Tilletia indica',
          },
        });
      }
    }

    return [...nodeElements, ...edgeElements];
  }, [rows]);

  // Mount & update Cytoscape graph when elements change
  useEffect(() => {
    let active = true;

    async function initCy() {
      if (!containerRef.current) return;

      const cytoscapeModule = await import('cytoscape');
      const fcoseModule = await import('cytoscape-fcose');
      const cytoscape = cytoscapeModule.default || cytoscapeModule;
      const fcose = fcoseModule.default || fcoseModule;

      if (!fcoseRegistered) {
        cytoscape.use(fcose);
        fcoseRegistered = true;
      }

      if (!active || !containerRef.current) return;

      if (cyInstanceRef.current) {
        cyInstanceRef.current.destroy();
        cyInstanceRef.current = null;
      }

      if (elements.length === 0) return;

      const isLarge = rows.length > 1500;
      const styles = isLarge
        ? CY_STYLESHEET.map((rule) =>
            rule.selector === 'edge'
              ? { ...rule, style: { ...rule.style, 'curve-style': 'haystack' } }
              : rule
          )
        : CY_STYLESHEET;

      const cy = cytoscape({
        container: containerRef.current,
        elements,
        style: styles,
        minZoom: 0.08,
        maxZoom: 6,
        wheelSensitivity: 0.25,
        layout: {
          name: 'fcose',
          quality: isLarge ? 'draft' : 'default',
          randomize: true,
          animate: false,
          fit: true,
          padding: 30,
          nodeRepulsion: () => 45000,
          idealEdgeLength: () => 50,
          edgeElasticity: () => 0.45,
          numIter: isLarge ? 900 : 1800,
        },
      });

      cy.on('tap', 'node', (e) => {
        if (handlersRef.current.nodeHandler) {
          handlersRef.current.nodeHandler(e);
        }
      });

      cy.on('tap', 'edge', (e) => {
        if (handlersRef.current.edgeHandler) {
          handlersRef.current.edgeHandler(e.target.data());
        }
      });

      cyInstanceRef.current = cy;
    }

    initCy();

    return () => {
      active = false;
      if (cyInstanceRef.current) {
        cyInstanceRef.current.destroy();
        cyInstanceRef.current = null;
      }
    };
  }, [elements, rows.length]);

  // Highlight matching nodes & incident edges when typing in VisTable search box
  useEffect(() => {
    const cy = cyInstanceRef.current;
    if (!cy) return;

    const q = searchTerm.trim().toLowerCase();
    cy.batch(() => {
      cy.elements().removeClass('dimmed highlighted');
      if (!q) return;

      const matchedNodes = cy.nodes().filter((n) => {
        const id = String(n.id() || '').toLowerCase();
        return id.includes(q);
      });

      const matchedEdges = cy.edges().filter((e) => {
        const d = e.data();
        return (
          String(d.Host_Protein || '').toLowerCase().includes(q) ||
          String(d.Pathogen_Protein || '').toLowerCase().includes(q) ||
          String(d.intdb || '').toLowerCase().includes(q)
        );
      });

      const activeEles = matchedNodes
        .union(matchedNodes.connectedEdges())
        .union(matchedEdges)
        .union(matchedEdges.connectedNodes());

      if (activeEles.length > 0) {
        cy.elements().not(activeEles).addClass('dimmed');
        matchedNodes.addClass('highlighted');
      }
    });
  }, [searchTerm, elements]);

  // Select and center edge when clicked from VisTable
  useEffect(() => {
    const cy = cyInstanceRef.current;
    if (!cy || !selectedEdgeId) return;

    const edge = cy.getElementById(selectedEdgeId);
    if (!edge || edge.empty()) return;

    cy.batch(() => {
      cy.elements().removeClass('selected-edge highlighted');
      cy.elements(':selected').unselect();
      edge.addClass('selected-edge');
      edge.connectedNodes().addClass('highlighted');
    });

    cy.animate(
      {
        fit: {
          eles: edge.union(edge.connectedNodes()),
          padding: 120,
        },
      },
      { duration: 300 }
    );
  }, [selectedEdgeId]);

  const handleDownloadJson = () => {
    const cy = cyInstanceRef.current;
    if (!cy || !saveAs) return;
    const cyJson = cy.json();
    const blob = new Blob([JSON.stringify(cyJson)], {
      type: 'application/json;charset=utf-8',
    });
    saveAs(blob, 'chart.json');
  };

  const handleDownloadPng = () => {
    const cy = cyInstanceRef.current;
    if (!cy || !saveAs) return;
    const dataUrl = cy.png({ full: true, bg: '#cdcdcd', scale: 2 });
    saveAs(dataUrl, 'chart.png');
  };

  const handleFitGraph = () => {
    const cy = cyInstanceRef.current;
    if (!cy) return;
    cy.fit(undefined, 30);
  };

  const legendItems = hasDomainEdges
    ? [...INTEROLOG_LEGEND, ...DOMAIN_LEGEND]
    : INTEROLOG_LEGEND;

  return (
    <div>
      {(totalCount > rows.length || totalCount > 500) && (
        <div className="d-flex flex-wrap align-items-center justify-content-between mb-2 px-2 py-1 rounded bg-white shadow-sm small">
          <span>
            Displaying <b>{rows.length.toLocaleString()}</b> of{' '}
            <b>{totalCount.toLocaleString()}</b> interactions
          </span>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="cy-edge-limit" className="mb-0 fw-semibold">
              Max edges:
            </label>
            <Form.Select
              id="cy-edge-limit"
              size="sm"
              className="kbl-form py-0"
              style={{ width: '95px' }}
              value={edgeLimit}
              onChange={(e) =>
                onEdgeLimitChange && onEdgeLimitChange(Number(e.target.value))
              }
            >
              <option value={500}>500</option>
              <option value={1000}>1,000</option>
              <option value={2000}>2,000</option>
              <option value={5000}>5,000</option>
            </Form.Select>
          </div>
        </div>
      )}

      <div className="cy position-relative">
        <div
          ref={containerRef}
          style={{ width: 'auto', height: '700px' }}
          className="cy-container"
        />
        {loading && (
          <div
            className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center"
            style={{ background: 'rgba(205, 205, 205, 0.78)', borderRadius: '16px' }}
          >
            <div className="spinner-border text-primary" role="status" />
            <span className="mt-2 fw-semibold">Rendering interaction network...</span>
          </div>
        )}
        {!loading && rows.length === 0 && (
          <div
            className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3"
            style={{ pointerEvents: 'none' }}
          >
            <h6 className="text-muted mb-0">
              No interactions available to visualize for this query.
            </h6>
          </div>
        )}
      </div>

      <Row className="mt-3 text-start align-items-center">
        <Col sm={4}>
          <h5>Nodes</h5>
        </Col>
        <Col sm={4}>
          <h5>Edges</h5>
        </Col>
        <Col sm={4} className="text-end pe-3 d-flex align-items-center justify-content-end gap-2">
          <Button
            size="sm"
            variant="outline-secondary"
            title="Reset zoom to fit network"
            onClick={handleFitGraph}
          >
            Fit
          </Button>
          <Button
            className="kbl-btn-1 px-3"
            title="Download JSON"
            onClick={handleDownloadJson}
          >
            <b>JSON</b>
          </Button>
          <IconContext.Provider value={{ className: 'dl-icon' }}>
            <FaImage title="Download PNG" onClick={handleDownloadPng} />
          </IconContext.Provider>
        </Col>
      </Row>

      <Row className="species">
        <Col sm={4}>
          <Row>
            <Col>
              <IconContext.Provider
                value={{ className: 'legend-icon host', color: '#266bbf' }}
              >
                <FaCircle />
              </IconContext.Provider>
              <span className="legend-text">Host</span>
            </Col>
          </Row>

          <Row className="mt-2">
            <Col>
              <IconContext.Provider
                value={{ className: 'legend-icon pat', color: '#e08351' }}
              >
                <FaCircle />
              </IconContext.Provider>
              <span className="legend-text">Pathogen</span>
            </Col>
          </Row>
        </Col>

        <Col sm={8}>
          <Row>
            {legendItems.map((item) => (
              <Col sm={6} key={item.key} className="mt-1">
                <IconContext.Provider
                  value={{ className: 'legend-icon', color: item.color }}
                >
                  <FaCircle />
                </IconContext.Provider>
                <span className="legend-text">{item.label}</span>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>
    </div>
  );
});
