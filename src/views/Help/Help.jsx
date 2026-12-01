'use client';

import React from 'react';
import Link from 'next/link';
import { Divider, LinkOutlined } from '../../components/ui/AntCompat';
import { Footer } from '../../components/Footer/Footer';
import { assetPath } from '../../lib/config';
import './Help.scss';

export default function Help() {
  return (
    <div className="container">
      <Divider />
      <div className="row flex-lg-row justify-content-center g-2 my-2 mx-2">
        <h5>
          <b>TritiKBdb Tutorial</b>
        </h5>
        <Divider />
        <p className="infot">Introduction</p>
        <p className="infoh">
          Wheat, the most widely cultivated crop in the world, ranks third and accounts for around
          35% of the total grains produced around the globe. Among some critical fungal diseases,
          the occurrence of Karnal Bunt (
          <b>
            <i>Tilletia indica</i>
          </b>
          , also known as partial bunt) in two of the most widely cultivated species of Wheat (
          <b>
            <i>Triticum aestivum</i>
          </b>
          ,{' '}
          <b>
            <i>Triticum turgidum</i>
          </b>
          ) has affected the grain yield and quality of the crop to a great extent, thus being a
          major threat to the agriculture industry worldwide. Karnal bunt is recognized to have a
          severe economic impact due to the loss of grain weight (about 0.25%), followed by the
          imposition of various international regulatory/quarantine restrictions on the crop grown
          in Karnal bunt infected regions. Most countries have a zero tolerance for Karnal bunt in
          import shipments.
        </p>
        <img src={assetPath('/images/home.png')} className="imk mx-auto" alt="TritiKBdb Home page" />

        <Divider />
        <p className="infot">Datasets implemented in the study</p>
        <p className="infoh">
          The respective host and pathogen species proteomes used in the analysis can be found on
          the{' '}
          <Link href="/datasets">
            Datasets{' '}
            <sup>
              <i>
                <LinkOutlined />
              </i>
            </sup>
          </Link>{' '}
          page. If required, the users can directly download the protein sequence files from these
          sources.
        </p>
        <img
          src={assetPath('/images/datasets.png')}
          className="imk mx-auto"
          alt="TritiKBdb Datasets page"
        />

        <Divider />
        <p className="infot">Host-pathogen interactomics module</p>
        <p className="infoh">
          The{' '}
          <Link href="/interactome">
            Interactomics{' '}
            <sup>
              <i>
                <LinkOutlined />
              </i>
            </sup>
          </Link>{' '}
          tool allows the user to find the interactions between host (
          <i>Triticum aestivum</i> &amp; <i>Triticum turgidum</i>) and pathogen (
          <i>Tilletia indica</i>, Karnal bunt) proteins, or compare unique and common interactions
          across both wheat host species. In this module, the user has the option to select the
          prediction method (Interolog, Domain, or Consensus), choose specific protein-protein or
          domain-domain interaction database(s) as templates, and define BLASTp alignment filters
          to determine homologous proteins. By default, HPIDB &amp; MINT (for Interolog) and 3DID
          &amp; IDDI (for Domain) are selected, or all databases can be selected at once using
          &lsquo;Check all&rsquo;.
          <br />
          Default values have been set for alignment filtering options (e-value, identity, and
          coverage) for both host and pathogen proteins, and the tool also accepts user-entered
          values or custom protein accession lists/uploads.
        </p>
        <img
          src={assetPath('/images/interactome.png')}
          className="imk mx-auto"
          alt="TritiKBdb Interactome query page"
        />

        <Divider />
        <p className="infot">Host-pathogen interactions Result</p>
        <p className="infoh">
          When a query is submitted, TritiKBdb computes and displays the predicted interactions in
          an enriched paginated table with quick keyword/accession filtering and CSV export. To
          inspect a host, pathogen, or template interactor protein in detail, click the protein ID
          in the table columns to open the corresponding Ensembl Plants, NCBI, UniProt, InterPro,
          or PubMed record. From these interactions, users can also explore functional annotations
          of proteins of interest across Gene Ontology, KEGG Pathways, InterPro Domains,
          Subcellular Localization, Transcription Factors, and Virulence Proteins.
          <br />
          Further, the user can click on &lsquo;Visualize Network&rsquo; to explore the network of
          predicted interactions interactively.
        </p>
        <img
          src={assetPath('/images/result.png')}
          className="imk mx-auto"
          alt="TritiKBdb Results table"
        />

        <Divider />
        <p className="infot">Host-pathogen interactions Network</p>
        <p className="infoh">
          TritiKBdb provides an interactive network visualization platform implemented using
          Cytoscape. From the host-pathogen network visualization, a user can inspect traits for
          each node (species, accession links, degree) and easily identify hub nodes (nodes with a
          higher number of edges, scaled by degree), which play crucial roles in infectious disease
          pathways. Networks can also be exported as JSON or PNG files for downstream analysis. In
          the network, blue nodes represent wheat host proteins while orange-red nodes represent{' '}
          <i>Tilletia indica</i> pathogen proteins, and edge colors correspond to the supporting
          interaction databases shown in the legend. Clicking any node or edge (or any row in the
          accompanying interaction table) displays its detailed metadata and external database
          links.
        </p>
        <img
          src={assetPath('/images/network.png')}
          className="imk mx-auto"
          alt="TritiKBdb Network visualization"
        />
      </div>
      <Footer />
    </div>
  );
}
