import Link from "next/link";

export default function HeroeNotFound() {
  return (
    <main className="pagina">
      <h1>Héroe no encontrado</h1>
      <p>El identificador solicitado no existe o no es válido.</p>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}