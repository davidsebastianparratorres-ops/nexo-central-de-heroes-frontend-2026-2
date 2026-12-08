"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, crearAsignacion } from "../lib/operaciones";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
};

type ErrorConEstado = Error & { status?: number };

export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();

  const [nombreEquipo, setNombreEquipo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensajeEstado, setMensajeEstado] = useState("");
  const [errorGuardar, setErrorGuardar] = useState("");

  async function manejarGuardar(evento: FormEvent) {
    evento.preventDefault();
    setMensajeEstado("");
    setErrorGuardar("");

    if (!sesion?.token) {
      setErrorGuardar("Debes iniciar sesión para guardar un equipo.");
      return;
    }

    setGuardando(true);
    try {
      const creado = (await crearEquipo(sesion.token, {
        nombre: nombreEquipo.trim(),
        integrantes: ids,
      })) as { id?: number };

      if (typeof creado?.id === "number") {
        await crearAsignacion(sesion.token, {
          equipoId: creado.id,
          misionId,
        });
      }
      setMensajeEstado("Equipo guardado");
    } catch (err) {
      const errorHttp = err as ErrorConEstado;
      const detalle = errorHttp?.message || "No se pudo guardar el equipo.";
      setErrorGuardar(
        errorHttp?.status ? `${detalle} (${errorHttp.status})` : detalle,
      );
      if (errorHttp?.status === 401) {
        limpiarSesion();
      }
    } finally {
      setGuardando(false);
    }
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>

      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar
        cada uno. El reducer del paso 10 impide repetidos y un quinto
        integrante.
      </Pendiente>

      <Pendiente pasos={[5, 20]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos
        con la misión. El nombre del equipo y los integrantes se validan con el
        formulario del paso 20.
      </Pendiente>

      <form onSubmit={manejarGuardar}>
        <label htmlFor="nombre-equipo">Nombre del equipo</label>
        <input
          id="nombre-equipo"
          type="text"
          value={nombreEquipo}
          onChange={(e) => setNombreEquipo(e.target.value)}
          placeholder="Ej. Escuadrón Nexo"
        />

        {!sesion ? (
          <p>
            Sesión inactiva. <Link href="/ingresar">Ingresar</Link>
          </p>
        ) : (
          <button type="submit" disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar equipo"}
          </button>
        )}

        {mensajeEstado && <p role="status">{mensajeEstado}</p>}
        {errorGuardar && (
          <p role="alert">
            {errorGuardar}{" "}
            <button type="button" onClick={() => setErrorGuardar("")}>
              Reintentar
            </button>
          </p>
        )}
      </form>

      <Pendiente pasos={[18, 21, 22]} titulo="Asignar a misión">
        Valida la respuesta con interpretarEquipo (paso 21) y asigna el equipo a
        la misión con asignarEquipo por GraphQL (paso 22) o con crearAsignacion.
      </Pendiente>
    </aside>
  );
}
