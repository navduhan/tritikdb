import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE_PATH, API_BASE, assetPath } from '../src/lib/config.js';
import { normalizeIncomingUrl } from '../src/lib/serverUrl.mjs';
import {
  cleanAccession,
  ensemblPlantsUrl,
  ncbiProteinUrl,
  interactorUrl,
  interproEntryUrl,
  extractPmids,
  parseAccessionList,
} from '../src/lib/links.js';

test('config helpers build basePath-safe URLs', () => {
  assert.equal(BASE_PATH, '/tritikbdb');
  assert.equal(API_BASE, '/tritikbdb/wheatbackend');
  assert.equal(assetPath('./images/hpidb.png'), '/tritikbdb/images/hpidb.png');
  assert.equal(assetPath('/images/home.png'), '/tritikbdb/images/home.png');
  assert.equal(assetPath('/tritikbdb/images/home.png'), '/tritikbdb/images/home.png');
});

test('external link builders sanitize whitespace/tabs and route accessions accurately', () => {
  assert.equal(cleanAccession(' OAJ01838\t\n '), 'OAJ01838');
  assert.equal(
    ncbiProteinUrl(' OAJ01838\t '),
    'https://www.ncbi.nlm.nih.gov/protein/OAJ01838'
  );
  assert.equal(
    ensemblPlantsUrl('TraesCS6A02G059000'),
    'https://plants.ensembl.org/Multi/Search/Results?species=all;idx=;q=TraesCS6A02G059000;site=ensemblunit'
  );
  assert.equal(interactorUrl(' P84040 '), 'https://www.uniprot.org/uniprotkb/P84040');
  assert.equal(interactorUrl('12345678'), 'https://www.ncbi.nlm.nih.gov/protein/12345678');
  assert.equal(
    interproEntryUrl('IPR000719'),
    'https://www.ebi.ac.uk/interpro/entry/InterPro/IPR000719/'
  );
  assert.deepEqual(extractPmids('pubmed:24034245|pubmed:19536198'), ['24034245', '19536198']);
  assert.deepEqual(extractPmids('unassigned'), []);
});

test('parseAccessionList handles commas, newlines, tabs, and arrays cleanly', () => {
  assert.deepEqual(
    parseAccessionList('TraesCS6A02G059000, TraesCS5A02G216600\nTRITD2Bv1G057480\tTraesCS6A02G059000'),
    ['TraesCS6A02G059000', 'TraesCS5A02G216600', 'TRITD2Bv1G057480']
  );
});

test('normalizeIncomingUrl supports both reverse-proxy stripped paths and direct /tritikbdb paths', () => {
  assert.equal(normalizeIncomingUrl('/'), '/tritikbdb');
  assert.equal(normalizeIncomingUrl('/?id=aestivums'), '/tritikbdb?id=aestivums');
  assert.equal(normalizeIncomingUrl('/interactome'), '/tritikbdb/interactome');
  assert.equal(normalizeIncomingUrl('/interactome/'), '/tritikbdb/interactome');
  assert.equal(normalizeIncomingUrl('/manifest.json'), '/tritikbdb/manifest.json');
  assert.equal(normalizeIncomingUrl('/_next/static/chunks/app.js'), '/tritikbdb/_next/static/chunks/app.js');
  assert.equal(
    normalizeIncomingUrl('/wheatbackend/api/go?species=aestivum'),
    '/tritikbdb/wheatbackend/api/go?species=aestivum'
  );
  assert.equal(normalizeIncomingUrl('/tritikbdb'), '/tritikbdb');
  assert.equal(normalizeIncomingUrl('/tritikbdb/'), '/tritikbdb');
  assert.equal(normalizeIncomingUrl('/tritikbdb/results/?page=1'), '/tritikbdb/results?page=1');
});

test('source files contain zero local filesystem paths or private network IPs', () => {
  const selfFile = fileURLToPath(import.meta.url);
  const rootDir = path.resolve(path.dirname(selfFile), '..');
  const forbidden = /(?:\/Users\/|\/home\/|\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|\b192\.168\.\d{1,3}\.\d{1,3}\b)/;
  const skipDirs = new Set(['.git', 'node_modules', '.next', '.next-dev', 'build', 'out']);
  const skipFiles = new Set(['package-lock.json']);

  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skipDirs.has(entry.name) || skipFiles.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (full === selfFile) continue;
      if (entry.isDirectory()) {
        scan(full);
      } else if (/\.(js|jsx|mjs|cjs|json|scss|css|md|example)$/i.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        assert.equal(
          forbidden.test(text),
          false,
          `Private path or IP found in ${path.relative(rootDir, full)}`
        );
      }
    }
  }

  scan(rootDir);
});
