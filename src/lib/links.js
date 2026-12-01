export function cleanAccession(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw).replace(/[\s\t\r\n]+/g, '').trim();
}

export function ensemblPlantsUrl(rawId) {
  const id = cleanAccession(rawId);
  if (!id) return 'https://plants.ensembl.org/index.html';
  return `https://plants.ensembl.org/Multi/Search/Results?species=all;idx=;q=${encodeURIComponent(id)};site=ensemblunit`;
}

export function ncbiProteinUrl(rawId) {
  const id = cleanAccession(rawId);
  if (!id) return 'https://www.ncbi.nlm.nih.gov/protein/';
  if (/^(Traes|TRITD)/i.test(id)) {
    return `https://www.ncbi.nlm.nih.gov/search/all/?term=${encodeURIComponent(id)}`;
  }
  return `https://www.ncbi.nlm.nih.gov/protein/${encodeURIComponent(id)}`;
}

export function ncbiSearchUrl(rawId) {
  const id = cleanAccession(rawId);
  if (!id) return 'https://www.ncbi.nlm.nih.gov/';
  return `https://www.ncbi.nlm.nih.gov/search/all/?term=${encodeURIComponent(id)}`;
}

export function interactorUrl(rawId) {
  const id = cleanAccession(rawId);
  if (!id) return 'https://www.uniprot.org/uniprotkb/';
  if (/^[0-9]+$/.test(id) || /^(NP_|XP_|YP_|WP_|OAJ|OAI|KAE|KAF)/i.test(id)) {
    return `https://www.ncbi.nlm.nih.gov/protein/${encodeURIComponent(id)}`;
  }
  if (/^PF\d{5}/i.test(id)) {
    return `https://www.ebi.ac.uk/interpro/entry/pfam/${encodeURIComponent(id.split('.')[0])}/`;
  }
  return `https://www.uniprot.org/uniprotkb/${encodeURIComponent(id)}`;
}

export function interproEntryUrl(rawId) {
  const id = cleanAccession(rawId);
  if (!id || id === '-' || id.toLowerCase() === 'none') return null;
  if (/^IPR\d+/i.test(id)) {
    return `https://www.ebi.ac.uk/interpro/entry/InterPro/${encodeURIComponent(id)}/`;
  }
  if (/^PF\d+/i.test(id)) {
    return `https://www.ebi.ac.uk/interpro/entry/pfam/${encodeURIComponent(id.split('.')[0])}/`;
  }
  return `https://www.ebi.ac.uk/interpro/search/text/${encodeURIComponent(id)}/`;
}

export function extractPmids(rawPmid) {
  if (rawPmid === null || rawPmid === undefined) return [];
  const str = String(rawPmid).trim();
  if (!str || str === '-' || str.toLowerCase() === 'none' || str.toLowerCase() === 'na' || str.toLowerCase() === 'nan') {
    return [];
  }
  const matches = str.match(/\b\d{4,10}\b/g);
  if (!matches) return [];
  return Array.from(new Set(matches));
}

export function pubmedUrl(pmid) {
  const id = cleanAccession(pmid);
  return `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(id)}/`;
}

export function amigoGoUrl(goTerm) {
  const id = cleanAccession(goTerm);
  return `https://amigo.geneontology.org/amigo/term/${encodeURIComponent(id)}`;
}

export function keggPathwayUrl(pathwayId) {
  const id = cleanAccession(pathwayId);
  if (/^K\d{5}$/i.test(id)) {
    return `https://www.kegg.jp/entry/${encodeURIComponent(id)}`;
  }
  return `https://www.kegg.jp/pathway/${encodeURIComponent(id)}`;
}

export function parseAccessionList(input) {
  if (!input) return [];
  if (Array.isArray(input)) {
    return Array.from(
      new Set(
        input
          .flatMap((item) => String(item).split(/[\s,;\r\n\t]+/))
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );
  }
  return Array.from(
    new Set(
      String(input)
        .split(/[\s,;\r\n\t]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

export function formatSpeciesLabel(rawSpecies) {
  const s = String(rawSpecies || '').toLowerCase().trim();
  if (s.startsWith('aestivum')) return 'Triticum aestivum';
  if (s.startsWith('turgidum')) return 'Triticum turgidum';
  if (s.startsWith('tindica')) return 'Tilletia indica';
  return rawSpecies || '';
}
