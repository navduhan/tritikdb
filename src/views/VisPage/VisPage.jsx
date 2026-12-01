'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Visualization } from '../../components/Visualization/Visualization';
import { VisTable } from '../../components/VisTable/VisTable';
import { NodeMenu } from '../../components/NodeMenu/NodeMenu';
import { EdgeMenu } from '../../components/EdgeMenu/EdgeMenu';
import { Footer } from '../../components/Footer/Footer';
import { API_BASE } from '../../lib/config';
import { parseAccessionList } from '../../lib/links';
import { loadSearchContext } from '../../lib/storage';
import './VisPage.scss';

const NodeTypeDict = {
  host: 'Host',
  pat: 'Pathogen Protein',
};

function normalizeNetworkRows(rawRows) {
  return (rawRows || [])
    .filter((r) => r && r.Host_Protein && r.Pathogen_Protein)
    .map((r, idx) => {
      const ppiSrc = r.intdb_x ? String(r.intdb_x).toLowerCase().trim() : '';
      const domSrc = r.intdb ? String(r.intdb).toLowerCase().trim() : '';
      const primarySrc = ppiSrc || domSrc || 'hpidb';
      const labelSrc = [ppiSrc, domSrc]
        .filter(Boolean)
        .filter((v, i, a) => a.indexOf(v) === i)
        .join('+') || primarySrc;

      return {
        edgeId: `edge-${idx}`,
        displayId: `${labelSrc}: ${r.Host_Protein}-${r.Pathogen_Protein}`,
        source: r.Host_Protein,
        target: r.Pathogen_Protein,
        Host_Protein: r.Host_Protein,
        Pathogen_Protein: r.Pathogen_Protein,
        Host_Species: r.Host_Species || '',
        intdb: primarySrc,
        ppiSource: ppiSrc,
        domainSource: domSrc,
        Method: r.Method || '',
        Confidence: r.Confidence || '',
        Score: r.Score ?? r.score ?? '',
        PMID: r.PMID || '',
        DomainA_interpro: r.DomainA_interpro ?? r.DomianA_interpro ?? '',
        DomainB_interpro: r.DomainB_interpro ?? r.DomianB_interpro ?? '',
      };
    });
}

export default function VisPage() {
  const searchParams = useSearchParams();

  const [hydrated, setHydrated] = useState(false);
  const [storedCtx, setStoredCtx] = useState({ param: null, resultid: '', genesList: [] });

  useEffect(() => {
    setStoredCtx(loadSearchContext());
    setHydrated(true);
  }, []);

  const netConfig = useMemo(() => {
    const p = storedCtx.param || {};
    const urlRid = searchParams.get('results') || '';
    const urlCategory = (searchParams.get('category') || '').toLowerCase().trim();
    const urlSpecies = searchParams.get('species') || '';
    const urlIntdb = searchParams.get('intdb') || searchParams.get('domdb') || '';
    const urlIdt = searchParams.get('idt') || '';
    const urlGenes = searchParams.get('genes') || '';
    const urlQ = searchParams.get('q') || '';

    const category = urlCategory || String(p.category || 'interolog').toLowerCase().trim();
    const interactomeType = p.interactomeType || 'interactome';
    const rid =
      urlRid ||
      (urlCategory === 'domain' && interactomeType !== 'cinteractome'
        ? ''
        : storedCtx.resultid || p.resultid || '');

    const species = urlSpecies || p.species || 'aestivums';
    const domdbCsv = urlIntdb
      ? urlIntdb.toLowerCase()
      : Array.isArray(p.domdb) && p.domdb.length > 0
      ? p.domdb.map((d) => String(d).toLowerCase()).join(',')
      : '3did,iddi';

    const idt = urlIdt || p.ids || 'host';
    const stype = p.stype || 'proteome';

    let genesList = [];
    if (urlGenes) {
      genesList = parseAccessionList(urlGenes);
    } else if (stype === 'accession') {
      if (storedCtx.genesList?.length > 0) {
        genesList = storedCtx.genesList;
      } else if (p.genes) {
        genesList = parseAccessionList(p.genes);
      }
    }

    return {
      rid,
      category,
      species,
      domdbCsv,
      idt,
      genesList,
      q: urlQ,
    };
  }, [searchParams, storedCtx]);

  const [networkRows, setNetworkRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [edgeLimit, setEdgeLimit] = useState(2000);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedBar, setSelectedBar] = useState('table');
  const [infoType, setInfoType] = useState('');
  const [currentNodeData, setCurrentNodeData] = useState({});
  const [currentEdgeData, setCurrentEdgeData] = useState({});
  const [selectedEdgeId, setSelectedEdgeId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!hydrated) return;

    let cancelled = false;
    const fetchNetwork = async () => {
      setLoading(true);
      setErrorMsg('');

      try {
        const isDirectDomain = !netConfig.rid && netConfig.category === 'domain';

        if (isDirectDomain) {
          const genesCsv = netConfig.genesList.join(',');
          let resData = null;

          if (genesCsv.length > 1800) {
            const postRes = await axios.post(`${API_BASE}/api/domain_results`, {
              species: netConfig.species,
              intdb: netConfig.domdbCsv,
              idt: netConfig.idt,
              genes: netConfig.genesList,
              q: netConfig.q,
              page: 0,
              size: edgeLimit,
            });
            resData = postRes.data;
          } else {
            const qs = new URLSearchParams({
              category: 'domain',
              species: netConfig.species,
              intdb: netConfig.domdbCsv,
              idt: netConfig.idt,
              limit: String(edgeLimit),
            });
            if (genesCsv) qs.set('genes', genesCsv);
            if (netConfig.q) qs.set('q', netConfig.q);

            try {
              const netRes = await axios.get(`${API_BASE}/api/network?${qs.toString()}`);
              resData = netRes.data;
            } catch {
              // Fallback for legacy servers where /api/network only handled job results
              const postRes = await axios.post(`${API_BASE}/api/domain_results`, {
                species: netConfig.species,
                intdb: netConfig.domdbCsv,
                idt: netConfig.idt,
                genes: netConfig.genesList,
                q: netConfig.q,
                page: 0,
                size: edgeLimit,
              });
              resData = postRes.data;
            }
          }

          if (cancelled) return;
          const normalized = normalizeNetworkRows(resData?.results || []);
          setNetworkRows(normalized);
          setTotalCount(Number(resData?.total) || normalized.length);
        } else if (netConfig.rid) {
          const qs = new URLSearchParams({
            results: netConfig.rid,
            limit: String(edgeLimit),
          });
          if (netConfig.q) qs.set('q', netConfig.q);

          const res = await axios.get(`${API_BASE}/api/network?${qs.toString()}`);
          if (cancelled) return;
          const normalized = normalizeNetworkRows(res.data?.results || []);
          setNetworkRows(normalized);
          setTotalCount(Number(res.data?.total) || normalized.length);
        } else {
          setNetworkRows([]);
          setTotalCount(0);
        }
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(
          err?.response?.data?.error ||
            err?.message ||
            'Failed to load interaction network.'
        );
        setNetworkRows([]);
        setTotalCount(0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchNetwork();
    return () => {
      cancelled = true;
    };
  }, [
    hydrated,
    netConfig.rid,
    netConfig.category,
    netConfig.species,
    netConfig.domdbCsv,
    netConfig.idt,
    netConfig.genesList,
    netConfig.q,
    edgeLimit,
  ]);

  const handleNodeClicked = useCallback((e) => {
    const data = e.target.data();
    const parsedData = {
      nodeType: NodeTypeDict[data.className] || 'Host',
      name: data.id,
      degree: e.target.degree(),
      species: data.species || '',
    };
    setInfoType('Node ');
    setCurrentNodeData(parsedData);
    setSelectedBar('info');
  }, []);

  const handleEdgeClicked = useCallback((data) => {
    setInfoType('Edge ');
    setCurrentEdgeData(data);
    setSelectedEdgeId(data.id || data.edgeId || '');
    setSelectedBar('info');
  }, []);

  const handleTableRowClicked = useCallback((row) => {
    setInfoType('Edge ');
    setCurrentEdgeData(row);
    setSelectedEdgeId(row.edgeId || '');
    setSelectedBar('info');
  }, []);

  const tableClass = selectedBar === 'table' ? 'selected' : '';
  const nodeClass = selectedBar !== 'table' ? 'selected' : '';

  let menuComponent;
  if (selectedBar === 'table') {
    menuComponent = (
      <VisTable
        rows={networkRows}
        searchTerm={searchTerm}
        handleSearchChange={setSearchTerm}
        tableRowClicked={handleTableRowClicked}
        selectedEdgeId={selectedEdgeId}
      />
    );
  } else if (infoType.trim().toLowerCase() === 'node') {
    menuComponent = <NodeMenu nodeData={currentNodeData} />;
  } else if (infoType.trim().toLowerCase() === 'edge') {
    menuComponent = <EdgeMenu edgeData={currentEdgeData} />;
  } else {
    menuComponent = <div className="py-3 text-muted">No node or edge selected.</div>;
  }

  return (
    <div className="container">
      {errorMsg && (
        <div className="alert alert-danger mt-3 mb-0" role="alert">
          {errorMsg}
        </div>
      )}

      <Row className="mt-4">
        <Col sm={7}>
          <Visualization
            rows={networkRows}
            totalCount={totalCount}
            edgeLimit={edgeLimit}
            onEdgeLimitChange={setEdgeLimit}
            edgeHandler={handleEdgeClicked}
            nodeHandler={handleNodeClicked}
            searchTerm={searchTerm}
            selectedEdgeId={selectedEdgeId}
            loading={loading}
          />
        </Col>
        <Col sm={5}>
          <div className="bar-selector mb-3">
            <span
              role="button"
              tabIndex={0}
              className={`${tableClass} me-2`}
              onClick={() => setSelectedBar('table')}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedBar('table')}
            >
              Table
            </span>
            <span
              role="button"
              tabIndex={0}
              className={nodeClass}
              onClick={() => setSelectedBar('info')}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedBar('info')}
            >
              {infoType}Info
            </span>
          </div>
          {menuComponent}
        </Col>
      </Row>

      <Footer className="mt-4" />
    </div>
  );
}
