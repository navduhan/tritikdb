import React, { Suspense } from 'react';
import GO from '../../views/Annotation/GO';

export const metadata = {
  title: 'Gene Ontology | TritiKBdb',
};

export default function GOPage() {
  return (
    <Suspense fallback={<div className="container my-5 py-4"><div className="spinner-border text-primary" /></div>}>
      <GO />
    </Suspense>
  );
}
