'use client';

import React from 'react';
import { AnnotationExplorer } from '../../components/AnnotationExplorer/AnnotationExplorer';
import { ensemblPlantsUrl, ncbiProteinUrl } from '../../lib/links';
import './Local.scss';

const THREE_SPECIES_OPTIONS = [
  { id: 'aestivum', label: 'T. aestivum', italic: true },
  { id: 'turgidum', label: 'T. turgidum', italic: true },
  { id: 'tindica', label: 'T. indica', italic: true },
];

export default function Local() {
  return (
    <AnnotationExplorer
      title="Sub-cellular Localization"
      countNoun="Proteins Localizations"
      apiEndpoint="local"
      csvType="local"
      defaultId="aestivum"
      switcherOptions={THREE_SPECIES_OPTIONS}
      tableClassName="go-table table-borderless"
      theadClassName="go-thead"
      columns={['Protein', 'Localization']}
      renderRow={(result, index, activeId) => {
        const proteinHref =
          activeId === 'tindica'
            ? ncbiProteinUrl(result.gene)
            : ensemblPlantsUrl(result.gene);
        return (
          <tr key={result._id || `${result.gene}-${result.location}-${index}`}>
            <td>
              <a href={proteinHref} target="_blank" rel="noopener noreferrer">
                {result.gene}
              </a>
            </td>
            <td>{result.location || '-'}</td>
          </tr>
        );
      }}
    />
  );
}
