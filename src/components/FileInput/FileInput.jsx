'use client';

import React, { useId, useState, useEffect } from 'react';
import InputGroup from 'react-bootstrap/InputGroup';
import Form from 'react-bootstrap/Form';
import './FileInput.scss';

export default function FileInput({ handler, clearTrigger = 0 }) {
  const inputId = useId();
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (clearTrigger > 0) {
      setFileName('');
    }
  }, [clearTrigger]);

  const uploadFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const text = typeof loadEvent.target?.result === 'string' ? loadEvent.target.result : '';
      if (handler) {
        handler(text);
      }
    };
    setFileName(file.name);
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div>
      <InputGroup className="mb-5">
        <Form.Control
          placeholder="No file selected"
          className="kbl-form"
          value={fileName}
          aria-label="Selected protein IDs file"
          readOnly
        />
        <label htmlFor={inputId} className="btn kbl-btn-1 mb-0">
          Upload
        </label>
      </InputGroup>
      <input
        type="file"
        id={inputId}
        accept=".txt,.csv,.tsv,.list,text/plain,text/csv"
        className="real-input"
        onChange={uploadFile}
      />
    </div>
  );
}
