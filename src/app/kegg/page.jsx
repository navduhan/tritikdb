import React, { Suspense } from 'react';
import KEGG from '../../views/Annotation/KEGG';

export const metadata = {
  title: 'KEGG Pathways | TritiKBdb',
};

export default function KEGGPage() {
  return (
    <Suspense fallback={<div className="container my-5 py-4"><div className="spinner-border text-primary" /></div>}>
      <KEGG />
    </Suspense>
  );
}
