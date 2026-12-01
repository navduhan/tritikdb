'use client';

import React from 'react';
import { AnnotationExplorer } from '../../components/AnnotationExplorer/AnnotationExplorer';
import { ensemblPlantsUrl, ncbiProteinUrl, amigoGoUrl } from '../../lib/links';
import './GO.scss';

const THREE_SPECIES_OPTIONS = [
  { id: 'aestivum', label: 'T. aestivum', italic: true },
  { id: 'turgidum', label: 'T. turgidum', italic: true },
  { id: 'tindica', label: 'T. indica', italic: true },
];

export default function GO() {
  return (
    <AnnotationExplorer
      title="Gene Ontology"
      countNoun="Gene Ontology Terms"
      apiEndpoint="go"
      csvType="go"
      defaultId="aestivum"
      switcherOptions={THREE_SPECIES_OPTIONS}
      tableClassName="go-table table-borderless"
      theadClassName="go-thead"
      columns={['Protein', 'GO ID', 'GO Term', 'Definition', 'GO Evidence Code', 'Ontology']}
      renderRow={(result, index, activeId) => {
        const proteinHref =
          activeId === 'tindica'
            ? ncbiProteinUrl(result.gene)
            : ensemblPlantsUrl(result.gene);
        return (
          <tr key={result._id || `${result.gene}-${result.term}-${index}`}>
            <td>
              <a href={proteinHref} target="_blank" rel="noopener noreferrer">
                {result.gene}
              </a>
            </td>
            <td>
              {result.term ? (
                <a href={amigoGoUrl(result.term)} target="_blank" rel="noopener noreferrer">
                  {result.term}
                </a>
              ) : (
                '-'
              )}
            </td>
            <td className="desc">{result.description || '-'}</td>
            <td className="desc2">{result.definition || '-'}</td>
            <td>{result.evidence || '-'}</td>
            <td>{result.ontology || '-'}</td>
          </tr>
        );
      }}
    />
  );
}
