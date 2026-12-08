"use client";

import React from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main role="alert">
      <h1>Ocurrió un error al cargar la vista</h1>
      <p>{error.message || "Intenta nuevamente."}</p>
      <button type="button" onClick={() => reset()}>
        Reintentar
      </button>
    </main>
  );
}