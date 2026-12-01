'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './TNavbar.scss';
import lablogo from './lab_logo_red.png';
import usulogo from './usulogo2.png';
import dblogo from './TritiKBdb.png';

const getImgSrc = (img) => (typeof img === 'string' ? img : img?.src || '');

export function TNavbar() {
  const rawPathname = usePathname() || '/';
  const pathname = rawPathname.replace(/^\/tritikbdb(?=\/|$)/, '') || '/';

  const isActive = (target) => {
    if (target === '/') {
      return pathname === '/' || pathname === '';
    }
    return pathname === target || pathname.startsWith(`${target}/`);
  };

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/interactome', label: 'Interactome' },
    { href: '/datasets', label: 'Datasets' },
    { href: '/help', label: 'Help' },
  ];

  return (
    <header className="container contain">
      <div className="row flex-lg-row align-items-center g-2 mt-2">
        <div className="col-md-2">
          <a
            href="https://bioinfo.usu.edu"
            target="_blank"
            rel="noopener noreferrer"
            title="Kaundal Artificial Intelligence and Advanced Bioinformatics Lab"
          >
            <img src={getImgSrc(lablogo)} height={50} alt="KAABiL Lab" />
          </a>
        </div>
        <div className="col-md-2">
          <Link href="/" title="TritiKBdb Home">
            <img src={getImgSrc(dblogo)} height={60} alt="TritiKBdb" />
          </Link>
        </div>
        <div className="col-md-6 mt-2 nav-wrapper mx-auto">
          <nav className="navbar navbar-expand navbar-light justify-content-center" aria-label="Primary">
            <div className="navbar-nav">
              {navItems.map((item) => {
                const current = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={current ? 'nav-link mx-1 current' : 'nav-link mx-1'}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
        <div className="col-md-2">
          <a
            href="https://www.usu.edu"
            target="_blank"
            rel="noopener noreferrer"
            title="Utah State University"
          >
            <img src={getImgSrc(usulogo)} height={50} alt="Utah State University" />
          </a>
        </div>
      </div>
    </header>
  );
}
