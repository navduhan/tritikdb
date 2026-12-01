'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Modal, Form } from 'react-bootstrap';
import {
  Divider,
  Radio,
  Checkbox,
  Button,
  InfoCircleOutlined,
} from '../../components/ui/AntCompat';
import FileInput from '../../components/FileInput/FileInput';
import { Footer } from '../../components/Footer/Footer';
import { API_BASE, assetPath } from '../../lib/config';
import { parseAccessionList } from '../../lib/links';
import { saveSearchContext } from '../../lib/storage';
import './Interactome.scss';

const interologOptions = [
  'HPIDB',
  'DIP',
  'MINT',
  'STRING',
  'BioGRID',
  'IntAct',
  'Arabihpi',
];

const domainOptions = ['3DID', 'IDDI', 'DOMINE'];

const defaultInterologChecked = ['HPIDB', 'MINT'];
const defaultDomainChecked = ['3DID', 'IDDI'];

const SAMPLE_PRESETS = Object.freeze({
  pathogen: {
    placeholder: 'Example NCBI-IDs: OAJ02622, OAI99867, OAJ05030',
    sample: 'OAJ02622, OAI99867, OAJ05030, OAI99147',
  },
  cinteractome: {
    placeholder:
      'Example ENSEMBL-IDs: TraesCS6A02G059000, TRITD2Bv1G057480, TraesCS5A02G216600',
    sample:
      'TraesCS6A02G059000, TraesCS5A02G216600, TraesCS2A02G417800, TRITD2Bv1G057480, TRITD3Bv1G046620, TRITD4Bv1G037340',
  },
  turgidums: {
    placeholder:
      'Example ENSEMBL-IDs: TRITD2Bv1G057480, TRITD3Bv1G046620, TRITD4Bv1G037340',
    sample: 'TRITD2Bv1G057480, TRITD3Bv1G046620, TRITD4Bv1G037340',
  },
  aestivums: {
    placeholder:
      'Example ENSEMBL-IDs: TraesCS6A02G059000, TraesCS5A02G216600, TraesCS2A02G417800',
    sample:
      'TraesCS6A02G059000, TraesCS5A02G216600, TraesCS2A02G417800, TraesCS7A02G408100, TraesCS7A02G434500, TraesCS2A02G203000, TraesCS7A02G178900, TraesCS4B02G350800',
  },
});

const ALL_PRESET_SAMPLES = new Set(Object.values(SAMPLE_PRESETS).map((p) => p.sample));

function resolveSampleData(nextIdType, nextInteractomeType, nextSpecies) {
  if (nextIdType === 'pathogen') return SAMPLE_PRESETS.pathogen;
  if (nextInteractomeType === 'cinteractome') return SAMPLE_PRESETS.cinteractome;
  if (nextSpecies === 'turgidums') return SAMPLE_PRESETS.turgidums;
  return SAMPLE_PRESETS.aestivums;
}

export default function Interactome() {
  const router = useRouter();

  const [interactomeType, setInteractomeType] = useState('interactome');
  const [ostype, setOstype] = useState('unique');
  const [species, setSpecies] = useState('aestivums');
  const [status, setStatus] = useState('interolog');
  const [searchType, setSearchType] = useState('proteome');
  const [idType, setIdType] = useState('host');

  const [checkedList, setCheckedList] = useState(defaultInterologChecked);
  const [dcheckedList, setDcheckedList] = useState(defaultDomainChecked);

  const [identity, setIdentity] = useState('80');
  const [coverage, setCoverage] = useState('80');
  const [evalue, setEvalue] = useState('1e-20');
  const [pidentity, setPidentity] = useState('80');
  const [pcoverage, setPcoverage] = useState('80');
  const [pevalue, setPevalue] = useState('1e-20');

  const [genes, setGenes] = useState('');
  const [clearCount, setClearCount] = useState(0);
  const [ppiOpen, setPpiOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const checkAll = checkedList.length === interologOptions.length;
  const dcheckAll = dcheckedList.length === domainOptions.length;

  const handleInterologChange = (list) => {
    setCheckedList(list);
    setErrorMsg('');
  };

  const handleInterologCheckAll = (e) => {
    setCheckedList(e.target.checked ? [...interologOptions] : []);
    setErrorMsg('');
  };

  const handleDomainChange = (list) => {
    setDcheckedList(list);
    setErrorMsg('');
  };

  const handleDomainCheckAll = (e) => {
    setDcheckedList(e.target.checked ? [...domainOptions] : []);
    setErrorMsg('');
  };

  const handleFileSelected = (fileText) => {
    const parsed = parseAccessionList(fileText);
    setGenes(parsed.join(', '));
    setErrorMsg('');
  };

  const { placeholder: genePlaceholder } = resolveSampleData(idType, interactomeType, species);

  const syncPresetIfActive = (nextIdType, nextInteractomeType, nextSpecies) => {
    setGenes((prev) => {
      const trimmed = prev.trim();
      if (trimmed && ALL_PRESET_SAMPLES.has(trimmed)) {
        return resolveSampleData(nextIdType, nextInteractomeType, nextSpecies).sample;
      }
      return prev;
    });
  };

  const handleSubmit = async () => {
    setErrorMsg('');

    if ((status === 'interolog' || status === 'consensus') && checkedList.length === 0) {
      setErrorMsg('Please select at least one Interaction Database.');
      return;
    }
    if ((status === 'domain' || status === 'consensus') && dcheckedList.length === 0) {
      setErrorMsg('Please select at least one Domain Database.');
      return;
    }

    const parsedGenes = searchType === 'accession' ? parseAccessionList(genes) : [];
    if (searchType === 'accession' && parsedGenes.length === 0) {
      setErrorMsg(
        'Please enter or upload at least one protein accession ID, or switch Search Type to Whole Proteome.'
      );
      return;
    }

    const intdbLower = checkedList.map((el) => el.toLowerCase());
    const domdbLower = dcheckedList.map((el) => el.toLowerCase());
    const intdbCsv = intdbLower.join(',');
    const domdbCsv = domdbLower.join(',');
    const genesCsv = parsedGenes.join(',');

    const paramPayload = {
      interactomeType,
      ostype,
      he: evalue,
      hi: identity,
      hc: coverage,
      pe: pevalue,
      pi: pidentity,
      pc: pcoverage,
      resultid: '',
      category: status,
      species,
      intdb: checkedList,
      domdb: dcheckedList,
      ids: idType,
      stype: searchType,
      genes: searchType === 'accession' ? genes : '',
      genesList: parsedGenes,
    };

    // Single-host Domain mode navigates directly to /results using precomputed domain tables
    if (interactomeType === 'interactome' && status === 'domain') {
      saveSearchContext(paramPayload, '');
      const qs = new URLSearchParams({
        category: 'domain',
        species,
        domdb: domdbCsv,
        idt: idType,
        stype: searchType,
      });
      if (parsedGenes.length > 0 && genesCsv.length <= 1500) {
        qs.set('genes', genesCsv);
      }
      router.push(`/results?${qs.toString()}`);
      return;
    }

    // Interolog, Consensus, and 2-Host Comparison (including 2-host Domain!) run via POST /api/ppi
    setIsLoading(true);
    try {
      const postBody = {
        category: status,
        interactomeType,
        ostype,
        hspecies: `interolog_${species}`,
        pspecies: 'interolog_tindicas',
        ids: idType,
        genes: searchType === 'accession' ? genesCsv : '',
        stype: searchType,
        hi: identity,
        hc: coverage,
        he: evalue,
        pi: pidentity,
        pc: pcoverage,
        pe: pevalue,
        intdb: intdbCsv,
        domdb: domdbLower,
      };

      const res = await axios.post(`${API_BASE}/api/ppi`, postBody);
      const rawRid = res.data;
      const rid =
        typeof rawRid === 'string'
          ? rawRid.trim()
          : String(rawRid?.resultid || rawRid?.results || rawRid?.id || '').trim();

      if (!rid) {
        throw new Error('Backend returned an empty result identifier.');
      }

      saveSearchContext({ ...paramPayload, resultid: rid }, rid);

      const qs = new URLSearchParams({
        results: rid,
        category: status,
      });
      if (interactomeType === 'cinteractome') {
        qs.set('interactomeType', 'cinteractome');
        qs.set('ostype', ostype);
      }

      setIsLoading(false);
      router.push(`/results?${qs.toString()}`);
    } catch (err) {
      setIsLoading(false);
      const backendErr =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to run interaction search. Please check your parameters and try again.';
      setErrorMsg(backendErr);
    }
  };

  const renderAlignmentFilters = () => (
    <div className="row flex-lg-row justify-content-center">
      <div className="col-md-6">
        <div className="row flex-lg-row justify-content-center">
          <h5>Host Alignment Filtering Options</h5>
          <div className="col-sm-4">
            <div className="form-inline">
              <label className="label-text">Identity %</label>
              <input
                className="form-control"
                type="text"
                aria-label="Host Identity %"
                value={identity}
                onChange={(e) => setIdentity(e.target.value)}
              />
            </div>
          </div>
          <div className="col-sm-4">
            <div className="form-inline">
              <label className="label-text">Coverage %</label>
              <input
                className="form-control"
                type="text"
                aria-label="Host Coverage %"
                value={coverage}
                onChange={(e) => setCoverage(e.target.value)}
              />
            </div>
          </div>
          <div className="col-sm-4">
            <div className="form-inline">
              <label className="label-text">Evalue</label>
              <input
                className="form-control"
                type="text"
                aria-label="Host Evalue"
                value={evalue}
                onChange={(e) => setEvalue(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="col-md-6">
        <div className="row flex-lg-row justify-content-center">
          <h5>Pathogen Alignment Filtering Options</h5>
          <div className="col-sm-4">
            <div className="form-inline">
              <label className="label-text">Identity %</label>
              <input
                className="form-control"
                type="text"
                aria-label="Pathogen Identity %"
                value={pidentity}
                onChange={(e) => setPidentity(e.target.value)}
              />
            </div>
          </div>
          <div className="col-sm-4">
            <div className="form-inline">
              <label className="label-text">Coverage %</label>
              <input
                className="form-control"
                type="text"
                aria-label="Pathogen Coverage %"
                value={pcoverage}
                onChange={(e) => setPcoverage(e.target.value)}
              />
            </div>
          </div>
          <div className="col-sm-4">
            <div className="form-inline">
              <label className="label-text">Evalue</label>
              <input
                className="form-control"
                type="text"
                aria-label="Pathogen Evalue"
                value={pevalue}
                onChange={(e) => setPevalue(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>
      <Divider />
    </div>
  );

  return (
    <div className="container">
      <Divider />
      <div className="row flex-lg-row align-items-center g-2 my-2">
        <h5>Select Interactome Type</h5>
        <Radio.Group
          name="interactomeTypeGroup"
          value={interactomeType}
          onChange={(e) => {
            const nextVal = e.target.value;
            setInteractomeType(nextVal);
            syncPresetIfActive(idType, nextVal, species);
            setErrorMsg('');
          }}
        >
          <Radio value="interactome">One host against one Pathogen</Radio>
          <Radio value="cinteractome">Compare two host against one Pathogen</Radio>
        </Radio.Group>
      </div>

      <Modal show={ppiOpen} onHide={() => setPpiOpen(false)}>
        <Modal.Header closeButton />
        <Modal.Title>
          <h5 className="my-2 text-center">About PPI Databases</h5>
        </Modal.Title>
        <Modal.Body>
          <p className="info">
            The International Molecular Exchange Consortium{' '}
            <a target="_blank" rel="noopener noreferrer" href="https://www.imexconsortium.org">
              (IMEX)
            </a>{' '}
            had the initiative to cluster the largest public interaction data providers. From
            those we have selected five (HPIDB, MINT, DIP, BioGRID and IntAct), as we think these
            are most comprehensive for studying host-pathogen interactions, although these
            databases can be used for general purposes. Additionally, we also implemented
            ArabiHPI/PHI-base and plant experimental interactions from STRING database.
          </p>
          <hr />
          <p className="info">
            HPIDB is the default database, because it is solely curated from host-pathogen
            interactions. Others include general protein-protein interactions.
          </p>
          <hr />
          <p className="info">Summary of the databases running on this service:</p>
          <p className="info">
            <a target="_blank" rel="noopener noreferrer" href="https://hpidb.igbb.msstate.edu/">
              HPIDB
            </a>{' '}
            has 69,787 sequences with 389,910 interactions.
          </p>
          <p className="info">
            <a target="_blank" rel="noopener noreferrer" href="https://mint.bio.uniroma2.it/">
              MINT
            </a>{' '}
            has 26,344 sequences with 131,695 interactions.
          </p>
          <p className="info">
            <a target="_blank" rel="noopener noreferrer" href="https://dip.doe-mbi.ucla.edu/">
              DIP
            </a>{' '}
            has 28,404 sequences with 81,923 interactions.
          </p>
          <p className="info">
            <a target="_blank" rel="noopener noreferrer" href="https://string-db.org/">
              STRING
            </a>{' '}
            has 97,483 sequences with 4,944,287 interactions.
          </p>
          <p className="info">
            <a target="_blank" rel="noopener noreferrer" href="https://thebiogrid.org/">
              BioGRID
            </a>{' '}
            has 82,751 sequences with 1,565,084 interactions.
          </p>
          <p className="info">
            <a target="_blank" rel="noopener noreferrer" href="https://www.ebi.ac.uk/intact/">
              IntAct
            </a>{' '}
            has 121,387 sequences with 1,156,385 interactions.
          </p>
          <p className="info">
            <a target="_blank" rel="noopener noreferrer" href="http://www.phi-base.org/">
              PHI-base
            </a>{' '}
            has 6,776 sequences with 15,849 interactions.
          </p>
          <hr />
          <p className="info" style={{ color: 'tomato' }}>
            Note: There can be overlapping data between databases.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button type="danger" shape="round" onClick={() => setPpiOpen(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <Divider />

      <div className="row flex-lg-row align-items-center">
        {interactomeType !== 'cinteractome' && (
          <div className="col-md-4">
            <h5>Select a Wheat Species</h5>
            <Radio.Group
              name="speciesGroup"
              value={species}
              onChange={(e) => {
                const nextVal = e.target.value;
                setSpecies(nextVal);
                syncPresetIfActive(idType, interactomeType, nextVal);
                setErrorMsg('');
              }}
            >
              <Radio value="aestivums">
                <i>Triticum aestivum </i>
              </Radio>
              <Radio value="turgidums">
                <i>Triticum turgidum </i>
              </Radio>
            </Radio.Group>
          </div>
        )}

        {interactomeType === 'cinteractome' && (
          <div className="col-md-4">
            <h5>Select Interaction Type</h5>
            <Radio.Group
              name="ostypeGroup"
              value={ostype}
              onChange={(e) => {
                setOstype(e.target.value);
                setErrorMsg('');
              }}
            >
              <Radio value="unique">Unique interactions</Radio>
              <Radio value="common">Common interactions</Radio>
            </Radio.Group>
          </div>
        )}

        <div className="col-md-4">
          <h5>Select Interaction Method</h5>
          <Radio.Group
            name="methodGroup"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setErrorMsg('');
            }}
          >
            <Radio value="interolog">Interolog</Radio>
            <Radio value="domain">Domain</Radio>
            <Radio value="consensus">Consensus</Radio>
          </Radio.Group>
        </div>

        <div className="col-md-4">
          <h5>Select Search Type</h5>
          <Radio.Group
            name="searchTypeGroup"
            value={searchType}
            onChange={(e) => {
              setSearchType(e.target.value);
              setErrorMsg('');
            }}
          >
            <Radio value="proteome">Whole Proteome</Radio>
            <Radio value="accession">Provide Accessions</Radio>
          </Radio.Group>
        </div>
        <Divider />
      </div>

      {searchType === 'accession' && (
        <div className="row flex-lg-row align-items-center">
          <div className="col-md-3">
            <h5>Select IDs Type</h5>
            <Radio.Group
              name="idTypeGroup"
              value={idType}
              onChange={(e) => {
                const nextVal = e.target.value;
                setIdType(nextVal);
                syncPresetIfActive(nextVal, interactomeType, species);
                setErrorMsg('');
              }}
            >
              <Radio value="host">Host</Radio>
              <Radio value="pathogen">Pathogen</Radio>
            </Radio.Group>
          </div>

          <div className="col-md-5">
            <h5>Enter protein or protein IDs here.</h5>
            <Form.Control
              className="kbl-form mb-4"
              as="textarea"
              rows={4}
              placeholder={genePlaceholder}
              onChange={(e) => {
                setGenes(e.target.value);
                setErrorMsg('');
              }}
              value={genes}
              spellCheck={false}
            />
            <button
              type="button"
              className="btn kbl-btn-1 mx-3"
              onClick={() => {
                const { sample } = resolveSampleData(idType, interactomeType, species);
                setGenes(sample);
                setErrorMsg('');
              }}
            >
              Sample Data
            </button>
            <button
              type="button"
              className="btn kbl-btn-2"
              onClick={() => {
                setGenes('');
                setClearCount((c) => c + 1);
                setErrorMsg('');
              }}
            >
              Clear Data
            </button>
          </div>

          <div className="col-md-1">
            <b>OR</b>
          </div>

          <div className="col-md-3 mb-5">
            <h5 className="mt-5 pl-2">Upload Protein IDs List</h5>
            <FileInput handler={handleFileSelected} clearTrigger={clearCount} />
          </div>
          <Divider />
        </div>
      )}

      {status === 'interolog' && (
        <div>
          <div className="row flex-lg-row justify-content-center">
            <h5>
              Select Interaction Databases{' '}
              <InfoCircleOutlined
                onClick={() => setPpiOpen(true)}
                title="About PPI Databases"
              />
            </h5>
            <div className="col-md-6">
              <Checkbox.Group
                options={interologOptions}
                value={checkedList}
                onChange={handleInterologChange}
              />
            </div>
            <div className="col-md-2">
              <Checkbox onChange={handleInterologCheckAll} checked={checkAll}>
                Check all
              </Checkbox>
            </div>
            <Divider />
          </div>
          {renderAlignmentFilters()}
        </div>
      )}

      {status === 'domain' && (
        <div>
          <div className="row flex-lg-row justify-content-center g-2 my-3">
            <h5>Select Domain Databases</h5>
            <div className="col-md-6">
              <Checkbox.Group
                options={domainOptions}
                value={dcheckedList}
                onChange={handleDomainChange}
              />
            </div>
            <div className="col-md-2">
              <Checkbox onChange={handleDomainCheckAll} checked={dcheckAll}>
                Check all
              </Checkbox>
            </div>
            <Divider />
          </div>
        </div>
      )}

      {status === 'consensus' && (
        <div>
          <div className="row flex-lg-row justify-content-center">
            <h5>
              Select Interaction Databases{' '}
              <InfoCircleOutlined
                onClick={() => setPpiOpen(true)}
                title="About PPI Databases"
              />
            </h5>
            <div className="col-md-6">
              <Checkbox.Group
                options={interologOptions}
                value={checkedList}
                onChange={handleInterologChange}
              />
            </div>
            <div className="col-md-2">
              <Checkbox onChange={handleInterologCheckAll} checked={checkAll}>
                Check all
              </Checkbox>
            </div>
            <Divider />
          </div>

          <div className="row flex-lg-row justify-content-center">
            <h5>Select Domain Databases</h5>
            <div className="col-md-6">
              <Checkbox.Group
                options={domainOptions}
                value={dcheckedList}
                onChange={handleDomainChange}
              />
            </div>
            <div className="col-md-2">
              <Checkbox onChange={handleDomainCheckAll} checked={dcheckAll}>
                Check all
              </Checkbox>
            </div>
            <Divider />
          </div>

          {renderAlignmentFilters()}
        </div>
      )}

      {errorMsg && (
        <div className="row justify-content-center my-2">
          <div className="col-md-8">
            <div className="alert alert-danger py-2 mb-0" role="alert">
              {errorMsg}
            </div>
          </div>
        </div>
      )}

      <div className="row flex-lg-row justify-content-center g-2 my-3">
        {isLoading ? (
          <div className="col-md-8">
            <img
              src={assetPath('/images/test.gif')}
              className="loading"
              height="50"
              alt="Computing interactions..."
            />
            <div className="mt-2 text-muted small">
              Identifying host-pathogen interactions, please wait...
            </div>
          </div>
        ) : (
          <div className="col-md-3">
            <Button type="primary" shape="round" size="large" onClick={handleSubmit}>
              Show Interactions
            </Button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
