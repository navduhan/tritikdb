'use client';

import React from 'react';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import {
  ensemblPlantsUrl,
  ncbiProteinUrl,
  interproEntryUrl,
  extractPmids,
  pubmedUrl,
} from '../../lib/links';
import './EdgeMenu.scss';

export function EdgeMenu({ edgeData }) {
  if (!edgeData || (!edgeData.Host_Protein && !edgeData.source)) {
    return <div>No edge selected</div>;
  }

  const hostProt = edgeData.Host_Protein || edgeData.source || '';
  const pathProt = edgeData.Pathogen_Protein || edgeData.target || '';
  const hostLink = ensemblPlantsUrl(hostProt);
  const pathogenLink = ncbiProteinUrl(pathProt);

  const sourceLabel = [edgeData.ppiSource, edgeData.domainSource]
    .filter(Boolean)
    .map((s) => String(s).toUpperCase())
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .join(' + ') || String(edgeData.intdb || 'Unknown').toUpperCase();

  const titleLabel =
    edgeData.displayId || `${sourceLabel}: ${hostProt} - ${pathProt}`;

  const domAIpr = edgeData.DomainA_interpro || '';
  const domBIpr = edgeData.DomainB_interpro || '';
  const pmids = extractPmids(edgeData.PMID);

  return (
    <div>
      <div className="edge-menu-container text-start px-3 pt-3 pb-4">
        <h6 className="edge-type mb-1">Interaction</h6>
        <h5 className="edge-name mb-2" style={{ wordBreak: 'break-word' }}>
          <b>{titleLabel}</b>
        </h5>

        <h6 className="int-type mb-2">
          <span className="edge-int">Interaction source:</span>{' '}
          <span className="edge-int-type">{sourceLabel}</span>
        </h6>

        {edgeData.Host_Species && (
          <div className="small mb-1">
            <b>Wheat Species:</b> <i>{edgeData.Host_Species}</i>
          </div>
        )}

        {edgeData.Method && (
          <div className="small mb-1">
            <b>Method:</b> {edgeData.Method}
          </div>
        )}

        {(edgeData.Confidence || edgeData.Score !== undefined) && (
          <div className="small mb-1">
            {edgeData.Confidence && (
              <span className="me-3">
                <b>Confidence:</b> {edgeData.Confidence}
              </span>
            )}
            {edgeData.Score !== undefined && edgeData.Score !== '' && (
              <span>
                <b>Domain Score:</b> {edgeData.Score}
              </span>
            )}
          </div>
        )}

        {(domAIpr || domBIpr) && (
          <div className="small mb-2">
            <b>InterPro Domains:</b>{' '}
            {domAIpr ? (
              <a
                href={interproEntryUrl(domAIpr) || '#'}
                target="_blank"
                rel="noopener noreferrer"
              >
                {domAIpr}
              </a>
            ) : (
              '-'
            )}
            {' / '}
            {domBIpr ? (
              <a
                href={interproEntryUrl(domBIpr) || '#'}
                target="_blank"
                rel="noopener noreferrer"
              >
                {domBIpr}
              </a>
            ) : (
              '-'
            )}
          </div>
        )}

        {pmids.length > 0 && (
          <div className="small mb-2">
            <b>PubMed:</b>{' '}
            {pmids.map((pmid, i) => (
              <React.Fragment key={pmid}>
                {i > 0 && ', '}
                <a href={pubmedUrl(pmid)} target="_blank" rel="noopener noreferrer">
                  {pmid}
                </a>
              </React.Fragment>
            ))}
          </div>
        )}

        <Row className="mt-2">
          <Col>
            <a
              href={hostLink}
              className="link me-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              Host Protein
            </a>
            &nbsp;|&nbsp;
            <a
              href={pathogenLink}
              className="link ms-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              Pathogen Protein
            </a>
          </Col>
        </Row>
      </div>
    </div>
  );
}
