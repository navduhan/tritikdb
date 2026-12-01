'use client';

import React from 'react';

/**
 * Zero-dependency React 19 compatible pagination matching the exact
 * ReactPaginate `.pagination > li > a` and `.pagination > .active > a` markup and styles.
 */
export function Pagination({
  currentPage = 0,
  pageCount = 0,
  onPageChange,
  marginPagesDisplayed = 1,
  pageRangeDisplayed = 3,
}) {
  if (!pageCount || pageCount <= 1) return null;

  const safeCurrent = Math.min(Math.max(0, currentPage), pageCount - 1);

  const selectPage = (pageIdx) => {
    if (pageIdx < 0 || pageIdx >= pageCount || pageIdx === safeCurrent) return;
    if (onPageChange) {
      onPageChange({ selected: pageIdx });
    }
  };

  const pages = [];
  const leftSide = Math.floor(pageRangeDisplayed / 2);
  const rightSide = pageRangeDisplayed - leftSide - 1;

  let rangeStart = Math.max(0, safeCurrent - leftSide);
  let rangeEnd = Math.min(pageCount - 1, safeCurrent + rightSide);

  if (safeCurrent - rangeStart < leftSide) {
    rangeEnd = Math.min(pageCount - 1, rangeEnd + (leftSide - (safeCurrent - rangeStart)));
  }
  if (rangeEnd - safeCurrent < rightSide) {
    rangeStart = Math.max(0, rangeStart - (rightSide - (rangeEnd - safeCurrent)));
  }

  const pageSet = new Set();
  for (let i = 0; i < Math.min(marginPagesDisplayed, pageCount); i += 1) {
    pageSet.add(i);
  }
  for (let i = rangeStart; i <= rangeEnd; i += 1) {
    pageSet.add(i);
  }
  for (let i = Math.max(0, pageCount - marginPagesDisplayed); i < pageCount; i += 1) {
    pageSet.add(i);
  }

  const sorted = Array.from(pageSet).sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      pages.push({ type: 'break', key: `break-${sorted[i - 1]}-${sorted[i]}` });
    }
    pages.push({ type: 'page', index: sorted[i], key: `page-${sorted[i]}` });
  }

  return (
    <ul className="pagination" role="navigation" aria-label="Pagination">
      <li className={`previous ${safeCurrent === 0 ? 'disabled' : ''}`.trim()}>
        <a
          role="button"
          tabIndex={safeCurrent === 0 ? -1 : 0}
          style={{ cursor: safeCurrent === 0 ? 'default' : 'pointer', userSelect: 'none' }}
          aria-disabled={safeCurrent === 0}
          aria-label="Previous page"
          onClick={(e) => {
            e.preventDefault();
            selectPage(safeCurrent - 1);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              selectPage(safeCurrent - 1);
            }
          }}
        >
          &lt;
        </a>
      </li>

      {pages.map((item) => {
        if (item.type === 'break') {
          return (
            <li key={item.key} className="break-me">
              <span style={{ padding: '.375rem .75rem', margin: '2px', display: 'block' }}>
                ...
              </span>
            </li>
          );
        }
        const isActive = item.index === safeCurrent;
        return (
          <li key={item.key} className={isActive ? 'active' : ''}>
            <a
              role="button"
              tabIndex={0}
              style={{ cursor: 'pointer', userSelect: 'none' }}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                selectPage(item.index);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectPage(item.index);
                }
              }}
            >
              {item.index + 1}
            </a>
          </li>
        );
      })}

      <li className={`next ${safeCurrent >= pageCount - 1 ? 'disabled' : ''}`.trim()}>
        <a
          role="button"
          tabIndex={safeCurrent >= pageCount - 1 ? -1 : 0}
          style={{ cursor: safeCurrent >= pageCount - 1 ? 'default' : 'pointer', userSelect: 'none' }}
          aria-disabled={safeCurrent >= pageCount - 1}
          aria-label="Next page"
          onClick={(e) => {
            e.preventDefault();
            selectPage(safeCurrent + 1);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              selectPage(safeCurrent + 1);
            }
          }}
        >
          &gt;
        </a>
      </li>
    </ul>
  );
}
