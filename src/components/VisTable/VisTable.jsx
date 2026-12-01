'use client';

import React, { useMemo } from 'react';
import Table from 'react-bootstrap/Table';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import './VisTable.scss';

export const VisTable = ({
  rows = [],
  searchTerm = '',
  handleSearchChange,
  tableRowClicked,
  selectedEdgeId = '',
}) => {
  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((item) => {
      const host = String(item.Host_Protein || '').toLowerCase();
      const pat = String(item.Pathogen_Protein || '').toLowerCase();
      const src = String(item.intdb || item.ppiSource || item.domainSource || '').toLowerCase();
      return host.includes(q) || pat.includes(q) || src.includes(q);
    });
  }, [rows, searchTerm]);

  return (
    <div>
      <Row className="justify-content-center mb-3">
        <Col sm={12} className="px-3 d-flex gap-2">
          <Form.Control
            className="kbl-form"
            type="search"
            placeholder="Search Host, Pathogen, or Source..."
            aria-label="Search network interactions"
            value={searchTerm}
            onChange={(e) => {
              if (handleSearchChange) {
                handleSearchChange(e.target.value);
              }
            }}
          />
          {searchTerm && (
            <button
              type="button"
              className="btn kbl-btn-2 btn-sm px-3"
              onClick={() => handleSearchChange && handleSearchChange('')}
            >
              Clear
            </button>
          )}
        </Col>
      </Row>

      <div
        tabIndex={0}
        role="region"
        aria-label="Network interactions table"
        className="table-responsive vis-table-scroll"
      >
        <Table className="kbl-table table-borderless mb-0">
          <thead className="kbl-thead">
            <tr>
              <th className="light">#</th>
              <th className="light">Gene</th>
              <th className="dark">Protein</th>
            </tr>
          </thead>

          <tbody>
            {filteredRows.length > 0 ? (
              filteredRows.map((result, index) => {
                const isSelected = selectedEdgeId && result.edgeId === selectedEdgeId;
                return (
                  <tr
                    className={`select ${isSelected ? 'selected' : ''}`.trim()}
                    key={result.edgeId || index}
                    onClick={() => {
                      if (tableRowClicked) {
                        tableRowClicked(result);
                      }
                    }}
                  >
                    <td>{index + 1}</td>
                    <td>{result.Host_Protein}</td>
                    <td>{result.Pathogen_Protein}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={3} className="py-4 text-muted">
                  No matching edges in current network view.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
    </div>
  );
};
