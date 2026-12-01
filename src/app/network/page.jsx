import React, { Suspense } from 'react';
import VisPage from '../../views/VisPage/VisPage';

export const metadata = {
  title: 'Network Visualization | TritiKBdb',
};

export default function NetworkPage() {
  return (
    <Suspense
      fallback={
        <div className="container my-5 py-4">
          <div className="spinner-border text-primary" role="status" />
        </div>
      }
    >
      <VisPage />
    </Suspense>
  );
}
