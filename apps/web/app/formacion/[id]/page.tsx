import { Suspense } from "react";
import Link from "next/link";
import { BriefingMision } from "../../../components/BriefingMision";
import { CatalogoReclutable } from "../../../components/CatalogoReclutable";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <BriefingMision misionId={misionId} />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo />
          <Suspense fallback={<p role="status">Cargando héroes…</p>}>
            <CatalogoReclutable />
          </Suspense>
        </section>
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}