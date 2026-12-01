'use client';

import React from 'react';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import {
  ensemblPlantsUrl,
  ncbiProteinUrl,
  ncbiSearchUrl,
} from '../../lib/links';
import './NodeMenu.scss';

export function NodeMenu({ nodeData }) {
  if (!nodeData || !nodeData.name) {
    return <div>No node selected</div>;
  }

  const isPathogen = nodeData.nodeType === 'Pathogen Protein';
  const typeLabel = isPathogen ? 'Pathogen Protein' : 'Host Gene';

  const ncbiHref = isPathogen
    ? ncbiProteinUrl(nodeData.name)
    : ncbiSearchUrl(nodeData.name);

  const ensemblHref = isPathogen
    ? `https://fungi.ensembl.org/Multi/Search/Results?species=all;idx=;q=${encodeURIComponent(
        nodeData.name
      )};site=ensemblunit`
    : ensemblPlantsUrl(nodeData.name);

  return (
    <div>
      <div className="node-menu-container text-start px-3 pt-3 pb-4">
        <h6 className="node-type mb-1">{typeLabel}</h6>
        <h4 className="node-name mb-2" style={{ wordBreak: 'break-all' }}>
          <b>{nodeData.name}</b>
        </h4>
        {nodeData.species && (
          <div className="small text-muted mb-1">
            Species: <i>{nodeData.species}</i>
          </div>
        )}
        <h6 className="no-name mb-3">Degree: {nodeData.degree ?? 0}</h6>
        <Row>
          <Col>
            <a
              href={ncbiHref}
              className="link me-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              NCBI
            </a>
            &nbsp;|&nbsp;
            <a
              href={ensemblHref}
              className="link ms-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              ENSEMBL
            </a>
          </Col>
        </Row>
      </div>
    </div>
  );
}
