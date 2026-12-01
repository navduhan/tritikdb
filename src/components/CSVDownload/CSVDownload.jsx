function escapeCsvField(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function rowsToCsvString(headers, rows) {
  const lines = [
    headers.map(escapeCsvField).join(','),
    ...rows.map((row) => row.map(escapeCsvField).join(',')),
  ];
  return lines.join('\n');
}

export function triggerBlobDownload(blob, filename = 'tritikbdb_results.csv') {
  if (typeof window === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const downloadCsv = (
  data,
  tid = 'interolog',
  filename = 'tritikbdb_results.csv',
  includeSpeciesCol = false
) => {
  if (!Array.isArray(data) || data.length === 0) return;

  let headers = [];
  let rows = [];

  if (tid === 'domain') {
    headers = [
      ...(includeSpeciesCol ? ['Wheat Species'] : []),
      'Host Protein',
      'Pathogen Protein',
      'Interactor A',
      'Interactor B',
      'Interaction Source',
      'DomainA Name',
      'DomainA InterPro',
      'DomainB Name',
      'DomainB InterPro',
      'Score',
    ];
    rows = data.map((item) => [
      ...(includeSpeciesCol ? [item.Host_Species || item.species || ''] : []),
      item.Host_Protein ?? '',
      item.Pathogen_Protein ?? '',
      item.ProteinA ?? '',
      item.ProteinB ?? '',
      item.intdb || item.intdb_x || '',
      item.DomainA_name ?? item.DomianA_name ?? '',
      item.DomainA_interpro ?? item.DomianA_interpro ?? '',
      item.DomainB_name ?? item.DomianB_name ?? '',
      item.DomainB_interpro ?? item.DomianB_interpro ?? '',
      item.Score ?? item.score ?? '',
    ]);
  } else if (tid === 'consensus') {
    headers = [
      ...(includeSpeciesCol ? ['Wheat Species'] : []),
      'Host Protein',
      'Pathogen Protein',
      'Interactor A',
      'Interactor B',
      'PPI Source',
      'Method',
      'Domain Source',
      'DomainA Name',
      'DomainA InterPro',
      'DomainB Name',
      'DomainB InterPro',
      'Confidence',
      'Domain Score',
      'PMID',
    ];
    rows = data.map((item) => [
      ...(includeSpeciesCol ? [item.Host_Species || item.species || ''] : []),
      item.Host_Protein ?? '',
      item.Pathogen_Protein ?? '',
      item.ProteinA ?? item.ProteinA_x ?? item.ProteinA_y ?? '',
      item.ProteinB ?? item.ProteinB_x ?? item.ProteinB_y ?? '',
      item.intdb_x ?? '',
      item.Method ?? '',
      item.intdb ?? item.intdb_y ?? '',
      item.DomainA_name ?? item.DomianA_name ?? '',
      item.DomainA_interpro ?? item.DomianA_interpro ?? '',
      item.DomainB_name ?? item.DomianB_name ?? '',
      item.DomainB_interpro ?? item.DomianB_interpro ?? '',
      item.Confidence ?? '',
      item.Score ?? item.score ?? '',
      item.PMID ?? '',
    ]);
  } else {
    headers = [
      ...(includeSpeciesCol ? ['Wheat Species'] : []),
      'Host Protein',
      'Pathogen Protein',
      'Interactor A',
      'Interactor B',
      'Interaction Source',
      'Interaction Method',
      'Interaction Type',
      'Interaction Confidence',
      'Pubmed ID',
    ];
    rows = data.map((item) => [
      ...(includeSpeciesCol ? [item.Host_Species || item.species || ''] : []),
      item.Host_Protein ?? '',
      item.Pathogen_Protein ?? '',
      item.ProteinA ?? '',
      item.ProteinB ?? '',
      item.intdb_x || item.intdb || '',
      item.Method ?? '',
      item.Type ?? '',
      item.Confidence ?? '',
      item.PMID ?? '',
    ]);
  }

  const csvContent = rowsToCsvString(headers, rows);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename);
};

export function downloadAnnotationCsv(data, annotationType, filename) {
  if (!Array.isArray(data) || data.length === 0) return;

  let headers = [];
  let rows = [];

  switch (annotationType) {
    case 'go':
      headers = ['Protein', 'GO ID', 'GO Term', 'Definition', 'GO Evidence Code', 'Ontology'];
      rows = data.map((r) => [
        r.gene ?? '',
        r.term ?? '',
        r.description ?? '',
        r.definition ?? '',
        r.evidence ?? '',
        r.ontology ?? '',
      ]);
      break;
    case 'kegg':
      headers = ['Protein', 'KO ID', 'Pathway Description'];
      rows = data.map((r) => [r.gene ?? '', r.pathway ?? '', r.description ?? '']);
      break;
    case 'interpro':
      headers = [
        'Protein',
        'Protein Length',
        'InterPro ID',
        'Source Database',
        'Domain ID',
        'Description',
        'Score',
      ];
      rows = data.map((r) => [
        r.gene ?? '',
        r.length ?? '',
        r.interpro_id ?? '',
        r.sourcedb ?? '',
        r.domain ?? '',
        r.domain_description ?? '',
        r.score ?? '',
      ]);
      break;
    case 'local':
      headers = ['Protein', 'Localization'];
      rows = data.map((r) => [r.gene ?? '', r.location ?? '']);
      break;
    case 'tf':
      headers = ['Protein', 'Transcription Factor Family'];
      rows = data.map((r) => [r.gene ?? '', r.tf_family ?? '']);
      break;
    case 'virulence':
      headers = ['Protein', 'Protein Length', 'Description', 'Virulence'];
      rows = data.map((r) => [
        r.gene ?? '',
        r.length ?? '',
        r.description ?? '',
        r.type ?? '',
      ]);
      break;
    default:
      return;
  }

  const csvContent = rowsToCsvString(headers, rows);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename || `tritikbdb_${annotationType}.csv`);
}
