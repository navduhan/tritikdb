'use client';

import React from 'react';
import { AnnotationExplorer } from '../../components/AnnotationExplorer/AnnotationExplorer';
import { ensemblPlantsUrl } from '../../lib/links';
import './TF.scss';

const HOST_SPECIES_OPTIONS = [
  { id: 'aestivum', label: 'T. aestivum', italic: true },
  { id: 'turgidum', label: 'T. turgidum', italic: true },
];

export default function TF() {
  return (
    <AnnotationExplorer
      title="Transcription Factors"
      countNoun="Transcription Factors"
      apiEndpoint="tf"
      csvType="tf"
      defaultId="aestivum"
      switcherOptions={HOST_SPECIES_OPTIONS}
      tableClassName="go-table table-borderless"
      theadClassName="go-thead"
      columns={['Protein', 'Transcription Factor Family']}
      renderRow={(result, index) => (
        <tr key={result._id || `${result.gene}-${result.tf_family}-${index}`}>
          <td>
            <a
              href={ensemblPlantsUrl(result.gene)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {result.gene}
            </a>
          </td>
          <td>{result.tf_family || '-'}</td>
        </tr>
      )}
    />
  );
}
