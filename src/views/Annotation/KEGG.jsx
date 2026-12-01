'use client';

import React from 'react';
import { AnnotationExplorer } from '../../components/AnnotationExplorer/AnnotationExplorer';
import { ensemblPlantsUrl, ncbiProteinUrl, keggPathwayUrl } from '../../lib/links';
import './KEGG.scss';

const THREE_SPECIES_OPTIONS = [
  { id: 'aestivum', label: 'T. aestivum', italic: true },
  { id: 'turgidum', label: 'T. turgidum', italic: true },
  { id: 'tindica', label: 'T. indica', italic: true },
];

export default function KEGG() {
  return (
    <AnnotationExplorer
      title="KEGG Pathways"
      countNoun="KEGG Pathways"
      apiEndpoint="kegg"
      csvType="kegg"
      defaultId="aestivum"
      switcherOptions={THREE_SPECIES_OPTIONS}
      tableClassName="kegg-table table-borderless"
      theadClassName="kegg-thead"
      columns={['Protein', 'KO ID', 'Pathway Description']}
      renderRow={(result, index, activeId) => {
        const proteinHref =
          activeId === 'tindica'
            ? ncbiProteinUrl(result.gene)
            : ensemblPlantsUrl(result.gene);
        return (
          <tr key={result._id || `${result.gene}-${result.pathway}-${index}`}>
            <td>
              <a href={proteinHref} target="_blank" rel="noopener noreferrer">
                {result.gene}
              </a>
            </td>
            <td>
              {result.pathway ? (
                <a
                  href={keggPathwayUrl(result.pathway)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {result.pathway}
                </a>
              ) : (
                '-'
              )}
            </td>
            <td>{result.description || '-'}</td>
          </tr>
        );
      }}
    />
  );
}
