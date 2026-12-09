import type { Heroe } from "../../../packages/dominio/tipos";

export function TarjetaHeroe({
  heroe,
  onReclutar,
}: {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
}) {
  const posicionFondo =
    heroe.arte && heroe.arte.columnas > 1 && heroe.arte.filas > 1
      ? `${(heroe.arte.columna / (heroe.arte.columnas - 1)) * 100}% ${
          (heroe.arte.fila / (heroe.arte.filas - 1)) * 100
        }%`
      : "0% 0%";

  return (
    <article className="superficie">
      {heroe.arte && (
        <div
          className="retrato"
          role="img"
          aria-label={heroe.nombre}
          style={{
            backgroundImage: `url(${heroe.arte.retrato})`,
            backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
            backgroundPosition: posicionFondo,
          }}
        />
      )}
      <div className="ficha">
        <h2>{heroe.nombre}</h2>
        <p>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        <button className= "boton-primario" type="button" onClick={() => onReclutar(heroe)}>
          Reclutar
        </button>
      </div>
    </article>
  );
}
