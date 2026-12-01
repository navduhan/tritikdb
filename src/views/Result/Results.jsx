'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import { Table, Form } from 'react-bootstrap';
import { Divider, Button } from '../../components/ui/AntCompat';
import { Pagination } from '../../components/ui/Pagination';
import { Footer } from '../../components/Footer/Footer';
import {
  downloadCsv,
  triggerBlobDownload,
} from '../../components/CSVDownload/CSVDownload';
import { API_BASE } from '../../lib/config';
import {
  ensemblPlantsUrl,
  ncbiProteinUrl,
  interactorUrl,
  interproEntryUrl,
  extractPmids,
  pubmedUrl,
  parseAccessionList,
  formatSpeciesLabel,
} from '../../lib/links';
import { loadSearchContext, saveSearchContext } from '../../lib/storage';
import './Results.scss';

function getRowKey(row, idx) {
  if (row?._id) return String(row._id);
  return `${row?.Host_Protein || ''}|${row?.Pathogen_Protein || ''}|${row?.ProteinA || ''}|${row?.ProteinB || ''}|${row?.intdb_x || row?.intdb || ''}|${idx}`;
}

function renderPmidLinks(rawPmid) {
  const pmids = extractPmids(rawPmid);
  if (pmids.length === 0) {
    const fallback = String(rawPmid ?? '').trim();
    return fallback && fallback.toLowerCase() !== 'nan' ? fallback : '-';
  }
  return pmids.map((pmid, idx) => (
    <React.Fragment key={pmid}>
      {idx > 0 && ', '}
      <a href={pubmedUrl(pmid)} target="_blank" rel="noopener noreferrer">
        {pmid}
      </a>
    </React.Fragment>
  ));
}

function renderInterproCell(rawIpr, rawName) {
  const ipr = String(rawIpr ?? '').trim();
  const name = String(rawName ?? '').trim();
  const url = interproEntryUrl(ipr);

  if (url && ipr) {
    return (
      <span>
        {name ? `${name} (` : ''}
        <a href={url} target="_blank" rel="noopener noreferrer">
          {ipr}
        </a>
        {name ? ')' : ''}
      </span>
    );
  }
  return name || ipr || '-';
}

function renderInterproIdLink(rawIpr) {
  const ipr = String(rawIpr ?? '').trim();
  const url = interproEntryUrl(ipr);
  if (url && ipr) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        {ipr}
      </a>
    );
  }
  return ipr || '-';
}

export default function Results() {
  const searchParams = useSearchParams();

  const [hydrated, setHydrated] = useState(false);
  const [storedCtx, setStoredCtx] = useState({ param: null, resultid: '', genesList: [] });

  useEffect(() => {
    setStoredCtx(loadSearchContext());
    setHydrated(true);
  }, []);

  const queryConfig = useMemo(() => {
    const p = storedCtx.param || {};
    const urlRid = searchParams.get('results') || '';
    const urlCategory = (searchParams.get('category') || '').toLowerCase().trim();
    const urlSpecies = searchParams.get('species') || '';
    const urlDomdb = searchParams.get('domdb') || searchParams.get('intdb') || '';
    const urlIdt = searchParams.get('idt') || '';
    const urlStype = searchParams.get('stype') || '';
    const urlGenes = searchParams.get('genes') || '';
    const urlInteractomeType = searchParams.get('interactomeType') || '';
    const urlOstype = searchParams.get('ostype') || '';

    const category = urlCategory || String(p.category || 'interolog').toLowerCase().trim();
    const interactomeType = urlInteractomeType || p.interactomeType || 'interactome';
    const ostype = urlOstype || p.ostype || 'unique';

    // Only reuse stored resultid when URL doesn't explicitly request single-host domain mode
    const rid =
      urlRid ||
      (urlCategory === 'domain' && interactomeType !== 'cinteractome'
        ? ''
        : storedCtx.resultid || p.resultid || '');

    const species = urlSpecies || p.species || 'aestivums';
    const domdbArr = urlDomdb
      ? urlDomdb
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      : Array.isArray(p.domdb) && p.domdb.length > 0
      ? p.domdb.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
      : ['3did', 'iddi'];

    const intdbArr = Array.isArray(p.intdb) ? p.intdb : [];
    const stype = urlStype || p.stype || 'proteome';
    const idt = urlIdt || p.ids || 'host';

    let genesList = [];
    if (urlGenes) {
      genesList = parseAccessionList(urlGenes);
    } else if (stype === 'accession') {
      if (storedCtx.genesList?.length > 0) {
        genesList = storedCtx.genesList;
      } else if (p.genes) {
        genesList = parseAccessionList(p.genes);
      }
    }

    return {
      rid,
      category,
      interactomeType,
      ostype,
      species,
      domdbArr,
      domdbCsv: domdbArr.join(','),
      intdbArr,
      idt,
      stype,
      genesList,
      he: p.he ?? '1e-20',
      hi: p.hi ?? '80',
      hc: p.hc ?? '80',
      pe: p.pe ?? '1e-20',
      pi: p.pi ?? '80',
      pc: p.pc ?? '80',
    };
  }, [searchParams, storedCtx]);

  const [rows, setRows] = useState([]);
  const [detectedCategory, setDetectedCategory] = useState('');
  const [total, setTotal] = useState(0);
  const [hostp, setHostp] = useState(0);
  const [pathogenp, setPathogenp] = useState(0);

  const [currentPage, setCurrentPage] = useState(0);
  const [perPage, setPerPage] = useState(25);
  const [filterInput, setFilterInput] = useState(() => searchParams.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(() => searchParams.get('q') || '');

  const [selectedMap, setSelectedMap] = useState(new Map());
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const genesKey = useMemo(() => queryConfig.genesList.join(','), [queryConfig.genesList]);

  // Debounce quick filter input without resetting currentPage when filter text hasn't changed
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = filterInput.trim();
      setDebouncedQ((prev) => {
        if (prev !== next) {
          setCurrentPage(0);
        }
        return next;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [filterInput]);

  const isDirectDomainMode = !queryConfig.rid && queryConfig.category === 'domain';
  const displayCategory = detectedCategory || queryConfig.category || 'interolog';

  // Fetch paginated results only (NEVER eager-load full download on mount!)
  useEffect(() => {
    if (!hydrated) return;

    let cancelled = false;
    const fetchPage = async () => {
      setLoading(true);
      setErrorMsg('');

      try {
        if (isDirectDomainMode) {
          const postBody = {
            species: queryConfig.species,
            page: currentPage,
            size: perPage,
            genes: queryConfig.genesList,
            idt: queryConfig.idt,
            intdb: queryConfig.domdbCsv,
            domdb: queryConfig.domdbArr,
            q: debouncedQ,
          };
          const res = await axios.post(`${API_BASE}/api/domain_results`, postBody);
          if (cancelled) return;

          const validRows = (res.data?.results || []).filter(
            (r) => r && (r.Host_Protein || r.Pathogen_Protein)
          );
          setRows(validRows);
          setDetectedCategory('domain');
          setTotal(Number(res.data?.total) || 0);
          setHostp(Number(res.data?.hostcount) || 0);
          setPathogenp(Number(res.data?.pathogencount) || 0);
        } else if (queryConfig.rid) {
          saveSearchContext(
            { ...(storedCtx.param || {}), resultid: queryConfig.rid, category: displayCategory },
            queryConfig.rid
          );
          const qs = new URLSearchParams({
            results: queryConfig.rid,
            page: String(currentPage),
            size: String(perPage),
          });
          if (debouncedQ) qs.set('q', debouncedQ);

          const res = await axios.get(`${API_BASE}/api/results?${qs.toString()}`);
          if (cancelled) return;

          const rawList = res.data?.results || [];
          const validRows = rawList.filter(
            (r) => r && (r.Host_Protein || r.Pathogen_Protein) && r.result !== 'no results'
          );

          setRows(validRows);
          if (res.data?.category) {
            setDetectedCategory(res.data.category);
          } else if (validRows[0]) {
            const r0 = validRows[0];
            const hasInt = Boolean(r0.intdb_x || r0.Method || r0.PMID);
            const hasDom = Boolean(
              r0.DomainA_interpro ||
                r0.DomianA_interpro ||
                r0.DomainA_name ||
                r0.DomianA_name
            );
            if (hasInt && hasDom) setDetectedCategory('consensus');
            else if (hasDom) setDetectedCategory('domain');
            else setDetectedCategory('interolog');
          }
          setTotal(validRows.length === 0 && rawList.length === 1 && !rawList[0]?.Host_Protein ? 0 : Number(res.data?.total) || 0);
          setHostp(Number(res.data?.hostcount) || 0);
          setPathogenp(Number(res.data?.pathogencount) || 0);
        } else {
          setRows([]);
          setTotal(0);
          setHostp(0);
          setPathogenp(0);
        }
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(
          err?.response?.data?.error ||
            err?.message ||
            'Failed to load interaction results.'
        );
        setRows([]);
        setTotal(0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPage();
    return () => {
      cancelled = true;
    };
  }, [
    hydrated,
    isDirectDomainMode,
    queryConfig.rid,
    queryConfig.species,
    queryConfig.domdbCsv,
    queryConfig.idt,
    genesKey,
    currentPage,
    perPage,
    debouncedQ,
  ]);

  const showSpeciesCol = useMemo(() => {
    if (queryConfig.interactomeType === 'cinteractome') return true;
    return rows.some((r) => Boolean(r?.Host_Species));
  }, [queryConfig.interactomeType, rows]);

  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const startRow = total === 0 ? 0 : currentPage * perPage + 1;
  const endRow = Math.min((currentPage + 1) * perPage, total);

  // Master checkbox state for current page
  const allCurrentPageSelected =
    rows.length > 0 && rows.every((r, idx) => selectedMap.has(getRowKey(r, idx)));

  const handleMasterCheck = (e) => {
    const checked = e.target.checked;
    setSelectedMap((prev) => {
      const next = new Map(prev);
      rows.forEach((r, idx) => {
        const key = getRowKey(r, idx);
        if (checked) next.set(key, r);
        else next.delete(key);
      });
      return next;
    });
  };

  const handleRowCheck = (checked, row, idx) => {
    const key = getRowKey(row, idx);
    setSelectedMap((prev) => {
      const next = new Map(prev);
      if (checked) next.set(key, row);
      else next.delete(key);
      return next;
    });
  };

  const handleDownloadCsv = async () => {
    if (selectedMap.size > 0) {
      downloadCsv(
        Array.from(selectedMap.values()),
        displayCategory,
        'tritikbdb_selected.csv',
        showSpeciesCol
      );
      return;
    }

    setDownloading(true);
    try {
      if (isDirectDomainMode) {
        const genesCsv = queryConfig.genesList.join(',');
        if (genesCsv.length > 1800) {
          // Large custom gene list: use POST fallback to avoid URL length limits
          const res = await axios.post(`${API_BASE}/api/domain_results`, {
            species: queryConfig.species,
            page: 0,
            size: 5000,
            genes: queryConfig.genesList,
            idt: queryConfig.idt,
            intdb: queryConfig.domdbCsv,
            domdb: queryConfig.domdbArr,
            q: debouncedQ,
          });
          downloadCsv(
            res.data?.results || [],
            'domain',
            `tritikbdb_domain_${queryConfig.species}.csv`,
            false
          );
        } else {
          const qs = new URLSearchParams({
            species: queryConfig.species,
            intdb: queryConfig.domdbCsv,
            idt: queryConfig.idt,
            format: 'csv',
          });
          if (genesCsv) qs.set('genes', genesCsv);
          if (debouncedQ) qs.set('q', debouncedQ);

          const res = await fetch(`${API_BASE}/api/domain_download?${qs.toString()}`);
          const ct = res.headers.get('content-type') || '';
          if (ct.includes('text/csv')) {
            const blob = await res.blob();
            triggerBlobDownload(blob, `tritikbdb_domain_${queryConfig.species}.csv`);
          } else {
            const json = await res.json();
            downloadCsv(
              json?.results || [],
              'domain',
              `tritikbdb_domain_${queryConfig.species}.csv`,
              false
            );
          }
        }
      } else if (queryConfig.rid) {
        const qs = new URLSearchParams({
          results: queryConfig.rid,
          format: 'csv',
        });
        if (debouncedQ) qs.set('q', debouncedQ);

        const res = await fetch(`${API_BASE}/api/download?${qs.toString()}`);
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('text/csv')) {
          const blob = await res.blob();
          triggerBlobDownload(blob, `tritikbdb_${displayCategory}_results.csv`);
        } else {
          const json = await res.json();
          downloadCsv(
            json?.results || [],
            displayCategory,
            `tritikbdb_${displayCategory}_results.csv`,
            showSpeciesCol
          );
        }
      }
    } catch {
      // Fallback to downloading currently loaded rows if network fails
      if (rows.length > 0) {
        downloadCsv(rows, displayCategory, 'tritikbdb_page_results.csv', showSpeciesCol);
      }
    } finally {
      setDownloading(false);
    }
  };

  const networkHref = useMemo(() => {
    if (queryConfig.rid) {
      const qs = new URLSearchParams({
        results: queryConfig.rid,
        category: displayCategory,
      });
      if (debouncedQ) qs.set('q', debouncedQ);
      return `/network?${qs.toString()}`;
    }
    const qs = new URLSearchParams({
      category: 'domain',
      species: queryConfig.species,
      intdb: queryConfig.domdbCsv,
      idt: queryConfig.idt,
    });
    const genesCsv = queryConfig.genesList.join(',');
    if (genesCsv && genesCsv.length <= 1500) {
      qs.set('genes', genesCsv);
    }
    if (debouncedQ) qs.set('q', debouncedQ);
    return `/network?${qs.toString()}`;
  }, [queryConfig, displayCategory, debouncedQ]);

  const colSpanCount = useMemo(() => {
    const base = showSpeciesCol ? 6 : 5;
    if (displayCategory === 'domain') return base + 6;
    if (displayCategory === 'consensus') return base + 7;
    return base + 5;
  }, [displayCategory, showSpeciesCol]);

  return (
    <div className="container">
      <Divider />
      <div className="row flex-lg-row align-items-center">
        <p className="heading2 mb-2">
          Your Selected Search Parameters are:
          {showSpeciesCol && (
            <span>
              {' '}
              &mdash; 2-Host Comparison: <i>Triticum aestivum</i> &amp; <i>Triticum turgidum</i> vs.{' '}
              <i>Tilletia indica</i> ({queryConfig.ostype === 'common' ? 'Common' : 'Unique'}{' '}
              interactions)
            </span>
          )}
          {!showSpeciesCol && queryConfig.species && (
            <span>
              {' '}
              &mdash; <i>{formatSpeciesLabel(queryConfig.species)}</i> vs. <i>Tilletia indica</i>
            </span>
          )}
        </p>

        {(displayCategory === 'interolog' || displayCategory === 'consensus') && (
          <>
            <div className="col-md-6">
              <div className="row mx-4 justify-content-center">
                <div className="col-md-2 heading2">
                  <b>Host:</b>
                </div>
                <div className="col-md-9">
                  <p className="heading2 mb-1">
                    evalue:&nbsp; {queryConfig.he}&nbsp; &nbsp; identity:&nbsp; {queryConfig.hi}{' '}
                    &nbsp; &nbsp; coverage:&nbsp; {queryConfig.hc}
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="row mx-4 justify-content-center">
                <div className="col-md-3 heading2">
                  <b>Pathogen:</b>
                </div>
                <div className="col-md-9">
                  <p className="heading2 mb-1">
                    evalue:&nbsp; {queryConfig.pe}&nbsp; &nbsp; identity:&nbsp; {queryConfig.pi}{' '}
                    &nbsp; &nbsp; coverage:&nbsp; {queryConfig.pc}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {(displayCategory === 'domain' || displayCategory === 'consensus') && (
          <div className="col-12">
            <p className="heading2 mb-1">
              Domain Databases:&nbsp;{' '}
              <b>{queryConfig.domdbArr.map((d) => d.toUpperCase()).join(', ')}</b>
            </p>
          </div>
        )}
        <Divider />
      </div>

      {/* Inline quick filter & page-size bar */}
      <div className="row align-items-center justify-content-between g-2 my-1 mx-2 filter-toolbar">
        <div className="col-md-6 d-flex align-items-center gap-2">
          <Form.Control
            type="search"
            className="kbl-form"
            placeholder="Quick filter by Host, Pathogen, Interactor, Domain, Method, or PMID..."
            aria-label="Filter interaction results"
            value={filterInput}
            onChange={(e) => setFilterInput(e.target.value)}
          />
          {filterInput && (
            <button
              type="button"
              className="btn kbl-btn-2 btn-sm px-3"
              onClick={() => {
                setFilterInput('');
                setDebouncedQ('');
                setCurrentPage(0);
              }}
            >
              Clear
            </button>
          )}
        </div>

        <div className="col-md-4 d-flex align-items-center justify-content-md-end gap-2">
          <label htmlFor="results-page-size" className="small fw-semibold mb-0">
            Rows per page:
          </label>
          <Form.Select
            id="results-page-size"
            size="sm"
            className="kbl-form"
            style={{ width: '90px' }}
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(0);
            }}
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </Form.Select>
        </div>
      </div>

      {errorMsg && (
        <div className="alert alert-danger my-3 mx-2" role="alert">
          {errorMsg}
        </div>
      )}

      {loading && rows.length === 0 ? (
        <div className="my-5 py-4">
          <progress aria-label="Loading interactions" className="kbl-spinner" />
          <p className="mt-2 mb-0 fw-semibold">Loading interactions...</p>
        </div>
      ) : rows.length >= 1 ? (
        <>
          <div className="row flex-lg-row align-items-center g-2 my-2 mx-2">
            <div className="col-md-2">
              <Button
                type="primary"
                shape="round"
                size="large"
                disabled={downloading}
                onClick={handleDownloadCsv}
              >
                {downloading
                  ? 'Downloading...'
                  : selectedMap.size > 0
                  ? `Download CSV (${selectedMap.size})`
                  : 'Download CSV'}
              </Button>
            </div>
            <div className="col-md-8">
              <h5>
                Showing {startRow} to {endRow} of <b>{total.toLocaleString()}</b> interactions (Host
                Protein: {hostp.toLocaleString()} and Pathogen Protein: {pathogenp.toLocaleString()}
                )
                {loading && (
                  <progress
                    aria-label="Loading page"
                    className="kbl-spinner kbl-spinner-sm ms-2"
                  />
                )}
              </h5>
            </div>
            <div className="col-md-2">
              <Link href={networkHref}>
                <Button type="primary" shape="round" size="large">
                  <b>Visualize Network</b>
                </Button>
              </Link>
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Predicted Host-Pathogen Interactions"
            className="table-responsive results-table-wrap"
            style={{ opacity: loading ? 0.65 : 1, transition: 'opacity 120ms ease' }}
          >
            <Table className="kbl-table table-borderless mb-0">
              <thead className="kbl-thead">
                <tr>
                  <th scope="col">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      aria-label="Select all rows on this page"
                      checked={allCurrentPageSelected}
                      onChange={handleMasterCheck}
                    />
                  </th>
                  {showSpeciesCol && <th scope="col">Wheat Species</th>}
                  <th scope="col">Host</th>
                  <th scope="col">Pathogen</th>
                  <th scope="col">InteractorA</th>
                  <th scope="col">InteractorB</th>

                  {displayCategory === 'interolog' && (
                    <>
                      <th scope="col">Interaction Source</th>
                      <th scope="col">Method</th>
                      <th scope="col">Type</th>
                      <th scope="col">Confidence</th>
                      <th scope="col">PMID</th>
                    </>
                  )}

                  {displayCategory === 'domain' && (
                    <>
                      <th scope="col">Interaction Source</th>
                      <th scope="col">DomainA Name</th>
                      <th scope="col">DomainA InterPro</th>
                      <th scope="col">DomainB Name</th>
                      <th scope="col">DomainB InterPro</th>
                      <th scope="col">Score</th>
                    </>
                  )}

                  {displayCategory === 'consensus' && (
                    <>
                      <th scope="col">PPI Source</th>
                      <th scope="col">Method</th>
                      <th scope="col">Domain Source</th>
                      <th scope="col">DomainA (InterPro)</th>
                      <th scope="col">DomainB (InterPro)</th>
                      <th scope="col">Score / Confidence</th>
                      <th scope="col">PMID</th>
                    </>
                  )}
                </tr>
              </thead>

              <tbody>
                {rows.map((result, index) => {
                  const rowKey = getRowKey(result, index);
                  const isSelected = selectedMap.has(rowKey);
                  const protA =
                    result.ProteinA ?? result.ProteinA_x ?? result.ProteinA_y ?? '';
                  const protB =
                    result.ProteinB ?? result.ProteinB_x ?? result.ProteinB_y ?? '';
                  const domAName = result.DomainA_name ?? result.DomianA_name ?? '';
                  const domAIpr = result.DomainA_interpro ?? result.DomianA_interpro ?? '';
                  const domBName = result.DomainB_name ?? result.DomianB_name ?? '';
                  const domBIpr = result.DomainB_interpro ?? result.DomianB_interpro ?? '';
                  const domScore = result.Score ?? result.score ?? '';

                  return (
                    <tr key={rowKey} className={isSelected ? 'selected' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          aria-label={`Select interaction ${result.Host_Protein} - ${result.Pathogen_Protein}`}
                          className="form-check-input"
                          onChange={(e) => handleRowCheck(e.target.checked, result, index)}
                        />
                      </td>

                      {showSpeciesCol && (
                        <td>
                          <i>{result.Host_Species || formatSpeciesLabel(queryConfig.species)}</i>
                        </td>
                      )}

                      <td>
                        <a
                          href={ensemblPlantsUrl(result.Host_Protein)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="host"
                        >
                          {result.Host_Protein}
                        </a>
                      </td>

                      <td>
                        <a
                          href={ncbiProteinUrl(result.Pathogen_Protein)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pathogen"
                        >
                          {result.Pathogen_Protein}
                        </a>
                      </td>

                      <td>
                        {protA ? (
                          <a
                            href={interactorUrl(protA)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="interactor"
                          >
                            {String(protA)}
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>

                      <td>
                        {protB ? (
                          <a
                            href={interactorUrl(protB)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="interactor"
                          >
                            {String(protB)}
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>

                      {displayCategory === 'interolog' && (
                        <>
                          <td>{result.intdb_x || result.intdb || '-'}</td>
                          <td>{result.Method || '-'}</td>
                          <td>{result.Type || '-'}</td>
                          <td>{result.Confidence || '-'}</td>
                          <td>{renderPmidLinks(result.PMID)}</td>
                        </>
                      )}

                      {displayCategory === 'domain' && (
                        <>
                          <td>{result.intdb || result.intdb_x || '-'}</td>
                          <td>{domAName || '-'}</td>
                          <td>{renderInterproIdLink(domAIpr)}</td>
                          <td>{domBName || '-'}</td>
                          <td>{renderInterproIdLink(domBIpr)}</td>
                          <td>{domScore !== '' && domScore !== null ? domScore : '-'}</td>
                        </>
                      )}

                      {displayCategory === 'consensus' && (
                        <>
                          <td>{result.intdb_x || '-'}</td>
                          <td>{result.Method || '-'}</td>
                          <td>{result.intdb || result.intdb_y || '-'}</td>
                          <td>{renderInterproCell(domAIpr, domAName)}</td>
                          <td>{renderInterproCell(domBIpr, domBName)}</td>
                          <td>
                            {result.Confidence ? `PPI: ${result.Confidence}` : ''}
                            {result.Confidence && domScore !== '' ? ' | ' : ''}
                            {domScore !== '' && domScore !== null ? `Dom: ${domScore}` : ''}
                            {!result.Confidence && (domScore === '' || domScore === null)
                              ? '-'
                              : ''}
                          </td>
                          <td>{renderPmidLinks(result.PMID)}</td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>

          <Pagination
            currentPage={currentPage}
            pageCount={pageCount}
            marginPagesDisplayed={1}
            pageRangeDisplayed={3}
            onPageChange={({ selected }) => setCurrentPage(selected)}
          />
        </>
      ) : (
        <div className="my-5 py-4">
          <h5>
            No interactions found based on these parameters.
            {debouncedQ ? ` (Filtered by "${debouncedQ}")` : ''}
          </h5>
          <div className="mt-3 d-flex justify-content-center gap-3">
            {debouncedQ && (
              <button
                type="button"
                className="btn kbl-btn-2"
                onClick={() => {
                  setFilterInput('');
                  setDebouncedQ('');
                }}
              >
                Clear Quick Filter
              </button>
            )}
            <Link href="/interactome">
              <Button type="primary" shape="round">
                Modify Search Parameters
              </Button>
            </Link>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
