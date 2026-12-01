import React, { Suspense } from 'react';
import Interpro from '../../views/Annotation/Interpro';

export const metadata = {
  title: 'Functional Domains | TritiKBdb',
};

export default function InterproPage() {
  return (
    <Suspense fallback={<div className="container my-5 py-4"><div className="spinner-border text-primary" /></div>}>
      <Interpro />
    </Suspense>
  );
}
