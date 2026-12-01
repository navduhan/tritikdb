import React, { Suspense } from 'react';
import Results from '../../views/Result/Results';

export const metadata = {
  title: 'Interaction Results | TritiKBdb',
};

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="container my-5 py-4">
          <div className="spinner-border text-primary" role="status" />
        </div>
      }
    >
      <Results />
    </Suspense>
  );
}
