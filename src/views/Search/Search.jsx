'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Divider, Radio, Input, Button } from '../../components/ui/AntCompat';
import { Footer } from '../../components/Footer/Footer';
import './Search.scss';

const ANNOTATION_ROUTE_MAP = {
  go: '/go',
  pathway: '/kegg',
  local: '/local',
  tf: '/tf',
  interpro: '/interpro',
  virulence: '/virulence',
};

export default function Search() {
  const router = useRouter();

  const [species, setSpecies] = useState('aestivum');
  const [annotation, setAnnotation] = useState('go');
  const [virulenceType, setVirulenceType] = useState('tindica');
  const [keyword, setKeyword] = useState('');
  const [accession, setAccession] = useState('');
  const [minLength, setMinLength] = useState('');
  const [maxLength, setMaxLength] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSpeciesChange = (e) => {
    const nextSpecies = e.target.value;
    setSpecies(nextSpecies);
    setErrorMsg('');

    // Auto-switch incompatible species-specific annotations
    if (nextSpecies === 'tindica' && annotation === 'tf') {
      setAnnotation('go');
    } else if (nextSpecies !== 'tindica' && annotation === 'virulence') {
      setAnnotation('go');
    }
  };

  const handleAnnotationChange = (e) => {
    const nextAnn = e.target.value;
    setAnnotation(nextAnn);
    setErrorMsg('');

    if (nextAnn === 'virulence' && species !== 'tindica') {
      setSpecies('tindica');
    } else if (nextAnn === 'tf' && species === 'tindica') {
      setSpecies('aestivum');
    }
  };

  const handleSearch = () => {
    setErrorMsg('');

    const minNum = minLength !== '' ? Number(minLength) : null;
    const maxNum = maxLength !== '' ? Number(maxLength) : null;

    if (minNum !== null && (!Number.isFinite(minNum) || minNum < 0)) {
      setErrorMsg('Minimum protein length must be a valid non-negative number.');
      return;
    }
    if (maxNum !== null && (!Number.isFinite(maxNum) || maxNum < 0)) {
      setErrorMsg('Maximum protein length must be a valid non-negative number.');
      return;
    }
    if (minNum !== null && maxNum !== null && minNum > maxNum) {
      setErrorMsg('Minimum protein length cannot be greater than maximum protein length.');
      return;
    }

    const targetRoute = ANNOTATION_ROUTE_MAP[annotation] || '/go';
    const idParam = annotation === 'virulence' ? virulenceType : species;

    const qs = new URLSearchParams({ id: idParam });
    if (keyword.trim()) qs.set('q', keyword.trim());
    if (accession.trim()) qs.set('gene', accession.trim());
    if (minLength.trim() !== '') qs.set('minLength', minLength.trim());
    if (maxLength.trim() !== '') qs.set('maxLength', maxLength.trim());

    router.push(`${targetRoute}?${qs.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const accessionHint =
    species === 'tindica'
      ? 'Enter Protein Accession (e.g: OAJ02622)'
      : species === 'turgidum'
      ? 'Enter Protein Accession (e.g: TRITD2Bv1G057480)'
      : 'Enter Protein Accession (e.g: TraesCS6A02G059000)';

  return (
    <div className="container">
      <div className="row flex-lg-row align-items-center g-2 mt-2">
        <Divider />
        <h5>Advance Search Module</h5>
        <Divider />
      </div>

      <div className="row flex-lg-row justify-content-center g-2">
        <div className="col-md-10">
          <p className="infos1">
            This search module enables targeted search of protein functional annotations (Gene
            Ontology, Subcellular Localization, KEGG Pathways, Transcription Factors, Functional
            Domains, and Virulence Proteins).
          </p>
        </div>
        <Divider />
      </div>

      <div className="row flex-lg-row align-items-center g-2">
        <h5>Select Species</h5>
        <Radio.Group name="advSpeciesGroup" value={species} onChange={handleSpeciesChange}>
          <Radio value="aestivum">
            <i>Triticum aestivum </i>
          </Radio>
          <Radio value="turgidum">
            <i>Triticum turgidum </i>
          </Radio>
          <Radio value="tindica">
            <i>Tilletia indica </i>
          </Radio>
        </Radio.Group>
        <Divider />
      </div>

      <div className="row flex-lg-row align-items-center g-2">
        <h5>Select Annotation</h5>
        <Radio.Group name="advAnnotationGroup" value={annotation} onChange={handleAnnotationChange}>
          <Radio value="go">Gene Ontology</Radio>
          <Radio value="pathway">KEGG Pathways</Radio>
          <Radio value="local">Subcellular Localization</Radio>
          <Radio value="tf">Transcription Factors</Radio>
          <Radio value="interpro">Functional Domains</Radio>
          <Radio value="virulence">Virulence Proteins</Radio>
        </Radio.Group>

        {annotation === 'virulence' && (
          <div className="mt-2">
            <Radio.Group
              name="advVirulenceSubtype"
              value={virulenceType}
              onChange={(e) => setVirulenceType(e.target.value)}
            >
              <Radio value="tindica">All Virulence Proteins</Radio>
              <Radio value="effector">Effector Proteins</Radio>
              <Radio value="secretory">Secretory Proteins</Radio>
              <Radio value="effector_and_secretory">Effector &amp; Secretory</Radio>
            </Radio.Group>
          </div>
        )}
        <Divider />
      </div>

      <div className="row flex-lg-row justify-content-center align-items-center g-2">
        <div className="col-md-4">
          <h6>Enter a Keyword (e.g: Ubiquitin)</h6>
          <Input
            placeholder="Keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className="col-md-2">
          <b>OR / AND</b>
        </div>
        <div className="col-md-4">
          <h6>{accessionHint}</h6>
          <Input
            placeholder="Accession"
            value={accession}
            onChange={(e) => setAccession(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <Divider />
      </div>

      <div className="row flex-lg-row justify-content-center align-items-center g-2">
        <div className="col-md-6">
          <h6>Protein Length</h6>
          <div className="row flex-lg-row justify-content-center align-items-end">
            <div className="col-md-4">
              <h6>Min</h6>
              <Input
                placeholder="Min Length"
                step="1"
                min="0"
                type="number"
                value={minLength}
                onChange={(e) => setMinLength(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <div className="col-auto pb-1">-</div>
            <div className="col-md-4">
              <h6>Max</h6>
              <Input
                placeholder="Max Length"
                step="1"
                min="0"
                type="number"
                value={maxLength}
                onChange={(e) => setMaxLength(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
          </div>
        </div>
        <Divider />
      </div>

      <div className="row flex-lg-row justify-content-center g-2">
        <div className="col-md-10">
          <p className="infos">
            Note: Enter a keyword, protein accession, and/or protein length range to filter
            annotations, or leave blank to browse all records for the selected species and
            annotation type. Placeholders inside input boxes are hints showing example queries.
          </p>
        </div>
        <Divider />
      </div>

      {errorMsg && (
        <div className="row justify-content-center my-2">
          <div className="col-md-8">
            <div className="alert alert-danger py-2 mb-0" role="alert">
              {errorMsg}
            </div>
          </div>
        </div>
      )}

      <div className="row flex-lg-row justify-content-center g-2">
        <div className="col-md-3">
          <Button type="primary" shape="round" size="large" onClick={handleSearch}>
            Advance Search
          </Button>
        </div>
      </div>

      <Footer className="g-2 mt-2" />
    </div>
  );
}
