import React, { Suspense } from 'react';
import Local from '../../views/Annotation/Local';

export const metadata = {
  title: 'Subcellular Localization | TritiKBdb',
};

export default function LocalPage() {
  return (
    <Suspense fallback={<div className="container my-5 py-4"><div className="spinner-border text-primary" /></div>}>
      <Local />
    </Suspense>
  );
}
