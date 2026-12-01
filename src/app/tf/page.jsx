import React, { Suspense } from 'react';
import TF from '../../views/Annotation/TF';

export const metadata = {
  title: 'Transcription Factors | TritiKBdb',
};

export default function TFPage() {
  return (
    <Suspense fallback={<div className="container my-5 py-4"><div className="spinner-border text-primary" /></div>}>
      <TF />
    </Suspense>
  );
}
