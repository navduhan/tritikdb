'use client';

import React from 'react';
import { AnnotationExplorer } from '../../components/AnnotationExplorer/AnnotationExplorer';
import { ensemblPlantsUrl, ncbiProteinUrl, interproEntryUrl } from '../../lib/links';
import './Interpro.scss';

const THREE_SPECIES_OPTIONS = [
  { id: 'aestivum', label: 'T. aestivum', italic: true },
  { id: 'turgidum', label: 'T. turgidum', italic: true },
  { id: 'tindica', label: 'T. indica', italic: true },
];

export default function Interpro() {
  return (
    <AnnotationExplorer
      title="Functional Domains"
      countNoun="Functional Domains"
      apiEndpoint="interpro"
      csvType="interpro"
      defaultId="aestivum"
      switcherOptions={THREE_SPECIES_OPTIONS}
      tableClassName="go-table table-borderless"
      theadClassName="go-thead"
      columns={[
        'Protein',
        'Protein Length',
        'InterPro ID',
        'Source Database',
        'Domain ID',
        'Description',
        'Score',
      ]}
      renderRow={(result, index, activeId) => {
        const proteinHref =
          activeId === 'tindica'
            ? ncbiProteinUrl(result.gene)
            : ensemblPlantsUrl(result.gene);
        const iprUrl = interproEntryUrl(result.interpro_id);

        return (
          <tr key={result._id || `${result.gene}-${result.interpro_id}-${result.domain}-${index}`}>
            <td>
              <a href={proteinHref} target="_blank" rel="noopener noreferrer">
                {result.gene}
              </a>
            </td>
            <td>{result.length ?? '-'}</td>
            <td>
              {iprUrl && result.interpro_id ? (
                <a href={iprUrl} target="_blank" rel="noopener noreferrer">
                  {result.interpro_id}
                </a>
              ) : (
                result.interpro_id || '-'
              )}
            </td>
            <td>{result.sourcedb || '-'}</td>
            <td>{result.domain || '-'}</td>
            <td className="desc">{result.domain_description || '-'}</td>
            <td>{result.score ?? '-'}</td>
          </tr>
        );
      }}
    />
  );
}
