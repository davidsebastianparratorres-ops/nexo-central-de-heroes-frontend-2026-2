import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>Página o héroe no encontrado</h1>
      <p>No pudimos encontrar el recurso solicitado.</p>
      <Link href="/catalogo">Volver al catálogo</Link>
    </main>
  );
}