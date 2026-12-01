const PARAM_KEY = 'param';
const RESULT_ID_KEY = 'resultid';
const GENES_KEY = 'tritikbdb_genes';

export function saveSearchContext(paramObj, resultId = '') {
  if (typeof window === 'undefined') return;
  try {
    const payload = JSON.stringify(paramObj);
    window.localStorage.setItem(PARAM_KEY, payload);
    window.sessionStorage.setItem(PARAM_KEY, payload);

    if (Array.isArray(paramObj?.genesList)) {
      const genesJson = JSON.stringify(paramObj.genesList);
      window.sessionStorage.setItem(GENES_KEY, genesJson);
      window.localStorage.setItem(GENES_KEY, genesJson);
    }

    const ridPayload = JSON.stringify(resultId || paramObj?.resultid || '');
    window.localStorage.setItem(RESULT_ID_KEY, ridPayload);
    window.sessionStorage.setItem(RESULT_ID_KEY, ridPayload);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSearchContext() {
  if (typeof window === 'undefined') {
    return { param: null, resultid: '', genesList: [] };
  }
  let param = null;
  let resultid = '';
  let genesList = [];

  try {
    const rawSession = window.sessionStorage.getItem(PARAM_KEY);
    const rawLocal = window.localStorage.getItem(PARAM_KEY);
    const raw = rawSession || rawLocal;
    if (raw) param = JSON.parse(raw);
  } catch {
    param = null;
  }

  try {
    const rawRid =
      window.sessionStorage.getItem(RESULT_ID_KEY) ||
      window.localStorage.getItem(RESULT_ID_KEY);
    if (rawRid) {
      const parsed = JSON.parse(rawRid);
      resultid = typeof parsed === 'string' ? parsed : String(parsed || '');
    }
  } catch {
    resultid = '';
  }

  try {
    const rawGenes =
      window.sessionStorage.getItem(GENES_KEY) ||
      window.localStorage.getItem(GENES_KEY);
    if (rawGenes) {
      const parsed = JSON.parse(rawGenes);
      if (Array.isArray(parsed)) genesList = parsed;
    }
  } catch {
    genesList = [];
  }

  return { param, resultid, genesList };
}
