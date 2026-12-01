'use client';

import React from 'react';
import Link from 'next/link';
import { Divider, Button } from '../../components/ui/AntCompat';
import { CookieBanner } from '../../components/ui/CookieBanner';
import { Footer } from '../../components/Footer/Footer';
import { assetPath } from '../../lib/config';
import './Home.scss';

export default function Home() {
  return (
    <div className="container">
      <div className="row flex-lg-row justify-content-center g-2 my-2">
        <div className="col-md-9">
          <Divider />
          <div className="row flex-lg-row justify-content-center g-2 my-2">
            <div className="col-md-4">
              <div className="card cardd">
                <h5 className="heading">Host Species </h5>
                <div className="heading2">
                  <i>Triticum aestivum</i>
                  <hr className="line" />
                </div>
                <p className="heading3"> Proteins: 104,701 </p>
                <p className="heading3"> Gene Ontology: 4904 </p>
                <p className="heading3"> KEGG Pathway: 402 </p>
                <p className="heading3"> Transcription Factors: 5,833 </p>

                <hr />
                <div className="heading2">
                  <i>Triticum turgidum</i>
                  <hr className="line" />
                </div>
                <p className="heading3"> Proteins: 65,409 </p>
                <p className="heading3"> Gene Ontology: 3639 </p>
                <p className="heading3"> KEGG Pathway: 401 </p>
                <p className="heading3"> Transcription Factors: 3,461 </p>
              </div>

              <div className="card cardd mt-4">
                <h5 className="heading">Pathogen Species </h5>
                <div className="heading2">
                  <i>Tilletia indica</i>
                  <hr className="line" />
                </div>
                <p className="heading3"> Proteins: 9,533 </p>
                <p className="heading3"> Gene Ontology: 816 </p>
                <p className="heading3"> KEGG Pathway: 375 </p>
                <p className="heading3"> Effector Proteins: 2651 </p>
                <p className="heading3"> Secretory Proteins: 705 </p>
                <p className="heading3"> Effector and Secretory: 230 </p>
              </div>
            </div>

            <div className="col-md-7 infodiv">
              <div className="row title mb-3">
                TritiKBdb: a Host-Pathogen Interaction Database for understanding Karnal Bunt
                disease infection mechanisms in Wheat
              </div>

              <p className="info">
                Wheat, the most widely cultivated crop in the world, ranks third and accounts for
                around 35% of the total grains produced around the globe. Among some critical
                fungal diseases, the occurrence of Karnal Bunt (
                <b>
                  <i>Tilletia indica</i>
                </b>
                , also known as partial bunt) in two of the most widely cultivated species of Wheat
                (
                <b>
                  <i>Triticum aestivum</i>
                </b>
                ,{' '}
                <b>
                  <i>Triticum turgidum</i>
                </b>
                ) has affected the grain yield and quality of the crop to a great extent, thus
                being a major threat to the agriculture industry worldwide. Karnal bunt is
                recognized to have a severe economic impact due to the loss of grain weight (about
                0.25%), followed by the imposition of various international regulatory/quarantine
                restrictions on the crop grown in Karnal bunt infected regions. Most countries have
                a zero tolerance for Karnal bunt in import shipments. The morphological and
                physiological variability in{' '}
                <b>
                  <i>T. indica</i>
                </b>{' '}
                isolates enhance their ability to infect a wide range of hosts. The study of
                molecular interactions, especially protein-protein interactions, is crucial for
                understanding the disease infection mechanism in plants. These interactions play an
                important role in disease infection and host immune responses against the pathogen
                attack. Here, we report the development of a comprehensive database and webserver,
                TritiKBdb, that implements various tools to study the protein-protein interactions
                in the Triticum species-Tilletia indica pathosystem. The novel interactomics tool
                allows the user to visualize / compare the networks of the predicted interactions
                in an enriched manner. TritiKBdb is a user-friendly database that provides
                functional annotations such as subcellular localization, available domains, KEGG
                pathways, and GO terms of the host and pathogen proteins. Additionally, the
                information about the host and pathogen proteins that serve as transcription
                factors and effectors, respectively, is also made available. TritiKBdb could serve
                as a beneficial resource to better understand the Karnal bunt disease mechanisms
                and interactions with Wheat, and help in developing more efficient and durable
                disease resistant cultivars.
              </p>

              <Link href="/interactome">
                <Button type="primary" shape="round">
                  Search Interactome
                </Button>
              </Link>
              <Link href="/search">
                <Button className="mx-4" type="primary" shape="round">
                  Advance Search Module
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-3 mt-3">
          <div className="card cardd">
            <h5 className="heading">Functional Annotations </h5>
            <div className="heading2">
              <i>Triticum aestivum</i>
              <hr className="line" />
            </div>
            <ul className="list list-inline">
              <li>
                <Link className="linked" href="/kegg?id=aestivum">
                  KEGG Pathways
                </Link>
              </li>
              <li>
                <Link className="linked" href="/go?id=aestivum">
                  Gene Ontology
                </Link>
              </li>
              <li>
                <Link className="linked" href="/interpro?id=aestivum">
                  Functional Domains
                </Link>
              </li>
              <li>
                <Link className="linked" href="/local?id=aestivum">
                  Subcellular Localization
                </Link>
              </li>
              <li>
                <Link className="linked" href="/tf?id=aestivum">
                  Transcription Factors
                </Link>
              </li>
            </ul>

            <hr />
            <div className="heading2">
              <i>Triticum turgidum</i>
              <hr className="line" />
            </div>
            <ul className="list list-inline">
              <li>
                <Link className="linked" href="/kegg?id=turgidum">
                  KEGG Pathways
                </Link>
              </li>
              <li>
                <Link className="linked" href="/go?id=turgidum">
                  Gene Ontology
                </Link>
              </li>
              <li>
                <Link className="linked" href="/interpro?id=turgidum">
                  Functional Domains
                </Link>
              </li>
              <li>
                <Link className="linked" href="/local?id=turgidum">
                  Subcellular Localization
                </Link>
              </li>
              <li>
                <Link className="linked" href="/tf?id=turgidum">
                  Transcription Factors
                </Link>
              </li>
            </ul>

            <hr />
            <div className="heading2">
              <i>Tilletia indica</i>
              <hr className="line" />
            </div>
            <ul className="list list-inline">
              <li>
                <Link className="linked" href="/kegg?id=tindica">
                  KEGG Pathways
                </Link>
              </li>
              <li>
                <Link className="linked" href="/go?id=tindica">
                  Gene Ontology
                </Link>
              </li>
              <li>
                <Link className="linked" href="/interpro?id=tindica">
                  Functional Domains
                </Link>
              </li>
              <li>
                <Link className="linked" href="/local?id=tindica">
                  Subcellular Localization
                </Link>
              </li>
              <li>
                <Link className="linked" href="/virulence?id=effector">
                  Effector Proteins
                </Link>
              </li>
              <li>
                <Link className="linked" href="/virulence?id=secretory">
                  Secretory Proteins
                </Link>
              </li>
              <li>
                <Link className="linked" href="/virulence?id=effector_and_secretory">
                  Effector and Secretory Proteins
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="row flex-lg-row justify-content-center g-2 my-2">
        <Divider />
        <h4>Data Sources</h4>
      </div>

      <div className="row flex-lg-row justify-content-center g-2 my-2">
        <a
          href="https://hpidb.igbb.msstate.edu/"
          className="col-md-1 hpidb"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/hpidb.png')} alt="HPIDB" />
          <figcaption>HPIDB</figcaption>
        </a>

        <a
          href="https://www.ebi.ac.uk/intact/"
          className="col-md-1 db"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/intact.png')} alt="IntAct" />
          <figcaption>IntAct</figcaption>
        </a>

        <a
          href="https://mint.bio.uniroma2.it/"
          className="col-md-1 db"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/mint.png')} alt="MINT" />
          <figcaption>MINT</figcaption>
        </a>

        <a
          href="https://thebiogrid.org/"
          className="col-md-1 db"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/biogrid.png')} alt="BioGRID" />
          <figcaption>BioGRID</figcaption>
        </a>

        <a
          href="https://string-db.org/"
          className="col-md-1 db"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/string.png')} alt="STRING" />
          <figcaption>STRING</figcaption>
        </a>

        <a
          href="https://dip.doe-mbi.ucla.edu/"
          className="col-md-1 db"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/dip.png')} alt="DIP" />
          <figcaption>DIP</figcaption>
        </a>

        <a
          href="https://manticore.niehs.nih.gov/cgi-bin/Domine"
          className="col-md-1 db2"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/domine.png')} alt="DOMINE" />
          <figcaption>DOMINE</figcaption>
        </a>

        <a
          href="https://3did.irbbarcelona.org/"
          className="col-md-1 hpidb"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/3did.png')} alt="3did" />
          <figcaption>3did</figcaption>
        </a>

        <a
          href="https://www.uniprot.org/"
          className="col-md-1 db"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/uniprot.png')} alt="UniProt" />
          <figcaption>UniProt</figcaption>
        </a>

        <a
          href="https://plants.ensembl.org/"
          className="col-md-1 hpidb"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={assetPath('/images/ensembl.png')} alt="ENSEMBL" />
          <figcaption>ENSEMBL</figcaption>
        </a>
      </div>

      <Footer />
      <CookieBanner />
    </div>
  );
}
