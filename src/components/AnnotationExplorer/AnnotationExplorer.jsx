'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { Table, Form } from 'react-bootstrap';
import { Divider, Button } from '../ui/AntCompat';
import { Pagination } from '../ui/Pagination';
import { Footer } from '../Footer/Footer';
import {
  downloadAnnotationCsv,
  triggerBlobDownload,
} from '../CSVDownload/CSVDownload';
import { API_BASE } from '../../lib/config';
import './AnnotationExplorer.scss';

function normalizeSpeciesParam(raw, defaultId) {
  if (!raw) return defaultId;
  const s = String(raw).toLowerCase().trim();
  if (s === 'aestivums' || s === 'aestivumns') return 'aestivum';
  if (s === 'turgidums') return 'turgidum';
  if (s === 'tindicas') return 'tindica';
  return s;
}

export function AnnotationExplorer({
  title,
  countNoun,
  apiEndpoint,
  csvType,
  defaultId = 'aestivum',
  switcherOptions = [],
  tableClassName = 'go-table table-borderless',
  theadClassName = 'go-thead',
  columns = [],
  renderRow,
  buildApiParams,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeId = useMemo(
    () => normalizeSpeciesParam(searchParams.get('id'), defaultId),
    [searchParams, defaultId]
  );
  const urlQ = searchParams.get('q') || '';
  const urlGene = searchParams.get('gene') || '';
  const urlMinLength = searchParams.get('minLength') || '';
  const urlMaxLength = searchParams.get('maxLength') || '';

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [perPage] = useState(25);

  const [filterText, setFilterText] = useState(urlQ);
  const [debouncedQ, setDebouncedQ] = useState(urlQ);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync local filter input when URL searchParams change (e.g. navigation from /search or Home)
  useEffect(() => {
    setFilterText(urlQ);
    setDebouncedQ(urlQ);
    setCurrentPage(0);
  }, [activeId, urlQ, urlGene, urlMinLength, urlMaxLength]);

  // Debounce typing in inline Keyword / Accession filter input
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = filterText.trim();
      setDebouncedQ((prev) => {
        if (prev !== next) {
          setCurrentPage(0);
        }
        return next;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [filterText]);

  const resolvedApiQuery = useMemo(() => {
    if (buildApiParams) {
      return buildApiParams({
        activeId,
        q: debouncedQ,
        gene: urlGene,
        minLength: urlMinLength,
        maxLength: urlMaxLength,
      });
    }
    const qObj = { species: activeId };
    if (debouncedQ) qObj.q = debouncedQ;
    if (urlGene) qObj.gene = urlGene;
    if (urlMinLength) qObj.minLength = urlMinLength;
    if (urlMaxLength) qObj.maxLength = urlMaxLength;
    return qObj;
  }, [activeId, debouncedQ, urlGene, urlMinLength, urlMaxLength, buildApiParams]);

  useEffect(() => {
    let cancelled = false;
    const fetchPage = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const qs = new URLSearchParams({
          ...resolvedApiQuery,
          page: String(currentPage),
          size: String(perPage),
        });
        const res = await axios.get(`${API_BASE}/api/${apiEndpoint}?${qs.toString()}`);
        if (cancelled) return;
        setRows(res.data?.data || []);
        setTotal(Number(res.data?.total) || 0);
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(
          err?.response?.data?.error || err?.message || `Failed to load ${title} annotations.`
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
  }, [apiEndpoint, resolvedApiQuery, currentPage, perPage, title]);

  const handleSwitchId = (nextId) => {
    const qs = new URLSearchParams();
    qs.set('id', nextId);
    if (debouncedQ) qs.set('q', debouncedQ);
    if (urlGene) qs.set('gene', urlGene);
    if (urlMinLength) qs.set('minLength', urlMinLength);
    if (urlMaxLength) qs.set('maxLength', urlMaxLength);
    router.push(`${pathname}?${qs.toString()}`);
  };

  const hasAnyFilter = Boolean(filterText || debouncedQ || urlGene || urlMinLength || urlMaxLength);

  const handleClearFilters = () => {
    setFilterText('');
    setDebouncedQ('');
    setCurrentPage(0);
    const qs = new URLSearchParams({ id: activeId });
    router.push(`${pathname}?${qs.toString()}`);
  };

  const handleDownloadCsv = async () => {
    setDownloading(true);
    try {
      const qs = new URLSearchParams({
        ...resolvedApiQuery,
        format: 'csv',
      });
      const res = await fetch(`${API_BASE}/api/${apiEndpoint}?${qs.toString()}`);
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('text/csv')) {
        const blob = await res.blob();
        triggerBlobDownload(blob, `tritikbdb_${csvType}_${activeId}.csv`);
      } else {
        const json = await res.json();
        downloadAnnotationCsv(
          json?.data || rows,
          csvType,
          `tritikbdb_${csvType}_${activeId}.csv`
        );
      }
    } catch {
      downloadAnnotationCsv(rows, csvType, `tritikbdb_${csvType}_${activeId}.csv`);
    } finally {
      setDownloading(false);
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const startRow = total === 0 ? 0 : currentPage * perPage + 1;
  const endRow = Math.min((currentPage + 1) * perPage, total);

  const computedNoun =
    typeof countNoun === 'function' ? countNoun(activeId) : countNoun;

  return (
    <div className="container">
      <Divider />
      <div className="row flex-lg-row justify-content-center g-2 my-2">
        <h5>{title}</h5>
        <Divider />
      </div>

      {/* Compact inline filter bar + species/category switcher + CSV download */}
      <div className="row align-items-center justify-content-between g-2 my-2 annotation-filter-bar">
        <div className="col-lg-5 d-flex align-items-center gap-2">
          <Form.Control
            type="search"
            className="kbl-form"
            placeholder="Filter by Keyword or Protein Accession..."
            aria-label={`Filter ${title}`}
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
          {hasAnyFilter && (
            <button
              type="button"
              className="btn kbl-btn-2 btn-sm px-3"
              onClick={handleClearFilters}
            >
              Clear
            </button>
          )}
        </div>

        <div className="col-lg-5 d-flex flex-wrap justify-content-center gap-1">
          {switcherOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`species-pill ${activeId === opt.id ? 'active' : ''}`}
              onClick={() => handleSwitchId(opt.id)}
            >
              {opt.italic ? <i>{opt.label}</i> : opt.label}
            </button>
          ))}
        </div>

        <div className="col-lg-2 d-flex justify-content-lg-end justify-content-center">
          <Button
            type="primary"
            shape="round"
            disabled={downloading || total === 0}
            onClick={handleDownloadCsv}
          >
            {downloading ? 'Downloading...' : 'Download CSV'}
          </Button>
        </div>

        {(urlGene || urlMinLength || urlMaxLength) && (
          <div className="col-12 d-flex flex-wrap gap-2 pt-1">
            {urlGene && <span className="filter-badge">Accession: {urlGene}</span>}
            {urlMinLength && <span className="filter-badge">Min Length: {urlMinLength}</span>}
            {urlMaxLength && <span className="filter-badge">Max Length: {urlMaxLength}</span>}
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="alert alert-danger my-2" role="alert">
          {errorMsg}
        </div>
      )}

      <div className="row flex-lg-row align-items-center g-2 my-2">
        <h5>
          Showing {startRow} to {endRow} of {total.toLocaleString()} {computedNoun}
          {loading && rows.length > 0 && (
            <progress
              aria-label="Loading page"
              className="kbl-spinner kbl-spinner-sm ms-2"
            />
          )}
        </h5>
      </div>

      {loading && rows.length === 0 ? (
        <div className="my-5 py-4">
          <progress aria-label={`Loading ${title}`} className="kbl-spinner" />
          <p className="mt-2 mb-0 fw-semibold">Loading {title}...</p>
        </div>
      ) : rows.length > 0 ? (
        <>
          <div
            tabIndex={0}
            role="region"
            aria-label={title}
            className="table-responsive"
            style={{ opacity: loading ? 0.65 : 1, transition: 'opacity 120ms ease' }}
          >
            <Table className={tableClassName}>
              <thead className={theadClassName}>
                <tr>
                  {columns.map((col) => (
                    <th key={col} scope="col">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>{rows.map((row, idx) => renderRow(row, idx, activeId))}</tbody>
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
        <div className="my-5 py-3">
          <h6>No matching {title.toLowerCase()} records found.</h6>
          {hasAnyFilter && (
            <button
              type="button"
              className="btn kbl-btn-2 btn-sm mt-2"
              onClick={handleClearFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      <Footer className="g-2" />
    </div>
  );
}
