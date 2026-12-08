
export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

export function EstadoCatalogo(props: Props) {
  const { estado, heroes, error, onReintentar, onSeleccionar } = props;

  if (estado === "cargando") {
    return <p role="status">Cargando héroes…</p>;
  }

  if (estado === "error") {
    return (
      <div role="alert">
        <p>{error ?? "Ocurrió un error al cargar el catálogo."}</p>
        <button type="button" onClick={onReintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  if (heroes.length === 0) {
    return <p>Sin héroes</p>;
  }

  return (
    <div>
      {heroes.map((heroe) => (
        <button
          key={heroe.id}
          type="button"
          onClick={() => onSeleccionar(heroe.id)}
        >
          {heroe.nombre}
        </button>
      ))}
    </div>
  );
}