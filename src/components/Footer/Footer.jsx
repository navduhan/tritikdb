import React from 'react';
import { Divider } from '../ui/AntCompat';

export function Footer({ className = 'g-2 my-2' }) {
  return (
    <footer className={`row flex-lg-row justify-content-center ${className}`.trim()}>
      <Divider />
      <p>
        &copy; 2022 |&nbsp;{' '}
        <a href="https://bioinfo.usu.edu" target="_blank" rel="noopener noreferrer">
          Kaundal Artificial Intelligence and Advanced Bioinformatics Lab
        </a>
        &nbsp; |&nbsp;{' '}
        <a href="https://www.usu.edu" target="_blank" rel="noopener noreferrer">
          Utah State University
        </a>
      </p>
    </footer>
  );
}
