import React, { Suspense } from 'react';
import Virulence from '../../views/Annotation/Virulence';

export const metadata = {
  title: 'Virulence Proteins | TritiKBdb',
};

export default function VirulencePage() {
  return (
    <Suspense fallback={<div className="container my-5 py-4"><div className="spinner-border text-primary" /></div>}>
      <Virulence />
    </Suspense>
  );
}
