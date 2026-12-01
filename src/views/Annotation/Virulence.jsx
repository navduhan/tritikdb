'use client';

import React from 'react';
import { AnnotationExplorer } from '../../components/AnnotationExplorer/AnnotationExplorer';
import { ncbiProteinUrl } from '../../lib/links';
import './Virulence.scss';

const VIRULENCE_OPTIONS = [
  { id: 'tindica', label: 'All Virulence', italic: false },
  { id: 'effector', label: 'Effector', italic: false },
  { id: 'secretory', label: 'Secretory', italic: false },
  { id: 'effector_and_secretory', label: 'Effector & Secretory', italic: false },
];

function getVirulenceNoun(activeId) {
  if (activeId === 'effector') return 'Effector Proteins';
  if (activeId === 'secretory') return 'Secretory Proteins';
  if (activeId === 'effector_and_secretory') return 'Effector and Secretory Proteins';
  return 'Virulence Proteins';
}

function buildVirulenceParams({ activeId, q, gene, minLength, maxLength }) {
  let speciesTerm = 'tindica';
  if (activeId === 'effector') speciesTerm = 'effector protein';
  else if (activeId === 'secretory') speciesTerm = 'secretory protein';
  else if (activeId === 'effector_and_secretory') speciesTerm = 'effector and secretory protein';

  const params = { species: speciesTerm };
  if (q) params.q = q;
  if (gene) params.gene = gene;
  if (minLength) params.minLength = minLength;
  if (maxLength) params.maxLength = maxLength;
  return params;
}

export default function Virulence() {
  return (
    <AnnotationExplorer
      title="Virulence Proteins"
      countNoun={getVirulenceNoun}
      apiEndpoint="effector"
      csvType="virulence"
      defaultId="tindica"
      switcherOptions={VIRULENCE_OPTIONS}
      buildApiParams={buildVirulenceParams}
      tableClassName="go-table table-borderless"
      theadClassName="go-thead"
      columns={['Protein', 'Protein Length', 'Description', 'Virulence']}
      renderRow={(result, index) => (
        <tr key={result._id || `${result.gene}-${result.type}-${index}`}>
          <td>
            <a
              href={ncbiProteinUrl(result.gene)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {result.gene}
            </a>
          </td>
          <td>{result.length ?? '-'}</td>
          <td>{result.description || '-'}</td>
          <td>{result.type || '-'}</td>
        </tr>
      )}
    />
  );
}
