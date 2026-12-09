"use client";

import { useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ModalMision, type DatosMision } from "./ModalMision";

type Props = {
  mision: DatosMision;
  hrefFormar?: string;
  className?: string;
  children: ReactNode;
};

/** Botón disparador + modal. Se usa desde páginas de servidor (portada) o desde BriefingMision. */
export function BotonBriefing({ mision, hrefFormar, className, children }: Props) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = useCallback(() => setAbierto(false), []);

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => setAbierto(true)}
      >
        {children}
      </button>
      {abierto &&
        createPortal(
          <ModalMision mision={mision} hrefFormar={hrefFormar} onCerrar={cerrar} />,
          document.body,
        )}
    </>
  );
}