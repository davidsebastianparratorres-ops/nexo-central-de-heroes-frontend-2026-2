"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSesion } from "../../context/sesion";
import {
  listarEquipos,
  listarAsignaciones,
  actualizarEquipo,
  eliminarEquipo,
  eliminarAsignacion,
} from "../../lib/operaciones";
import { interpretarEquipo, type Equipo } from "../../lib/respuestaEquipo";

type AsignacionGuardada = {
  id: number;
  equipoId?: number;
  equipo_id?: number;
  misionId?: number;
  mision_id?: number;
};

type ErrorConEstado = Error & { status?: number };

export default function MisEquipos() {
  const { sesion, limpiarSesion } = useSesion();
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<AsignacionGuardada[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nuevoNombre, setNuevoNombre] = useState("");

  const cargarDatos = useCallback(async () => {
    if (!sesion?.token) return;
    setCargando(true);
    setError("");
    try {
      const [listaEq, listaAsig] = await Promise.all([
        listarEquipos(sesion.token),
        listarAsignaciones(sesion.token),
      ]);
      const equiposValidos: Equipo[] = [];
      let huboFormatoInvalido = false;

      if (Array.isArray(listaEq)) {
        for (const item of listaEq) {
          const interpretado = interpretarEquipo(item);
          if (interpretado.ok) {
            equiposValidos.push(interpretado.equipo);
          } else {
            huboFormatoInvalido = true;
          }
        }
      }

      setEquipos(equiposValidos);
      if (huboFormatoInvalido) {
        setError("Algunos equipos recibidos tienen formato inválido.");
      }
      setAsignaciones(
        Array.isArray(listaAsig) ? (listaAsig as AsignacionGuardada[]) : [],
      );
    } catch (err) {
      const e = err as ErrorConEstado;
      setError(e?.message || "No se pudieron cargar los equipos.");
      if (e?.status === 401) {
        limpiarSesion();
        return;
      }
    } finally {
      setCargando(false);
    }
  }, [sesion?.token, limpiarSesion]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  async function manejarGuardarEdicion(evento: FormEvent) {
    evento.preventDefault();
    if (!sesion?.token || editandoId === null) return;
    setError("");
    setMensaje("");

    try {
      await actualizarEquipo(sesion.token, editandoId, {
        nombre: nuevoNombre.trim(),
      });
      setEditandoId(null);
      setNuevoNombre("");
      setMensaje("Equipo actualizado.");
      await cargarDatos();
    } catch (err) {
      const e = err as ErrorConEstado;
      setError(e?.message || "No se pudo actualizar el equipo.");
      if (e?.status === 401) {
        limpiarSesion();
        return;
      }
    }
  }

  async function manejarEliminarEquipo(id: number) {
    if (!sesion?.token) return;
    setError("");
    setMensaje("");

    try {
      await eliminarEquipo(sesion.token, id);
      setMensaje("Equipo eliminado.");
      await cargarDatos();
    } catch (err) {
      const e = err as ErrorConEstado;
      if (e?.status === 409) {
        setError(
          "No se puede eliminar el equipo porque tiene asignaciones activas. Elimina primero sus asignaciones.",
        );
      } else {
        setError(e?.message || "No se pudo eliminar el equipo.");
      }
    }
  }

  async function manejarEliminarAsignacion(id: number) {
    if (!sesion?.token) return;
    setError("");
    setMensaje("");

    try {
      await eliminarAsignacion(sesion.token, id);
      setMensaje("Asignación eliminada.");
      await cargarDatos();
    } catch (err) {
      const e = err as ErrorConEstado;
      setError(e?.message || "No se pudo eliminar la asignación.");
      if (e?.status === 401) {
        limpiarSesion();
        return;
      }
    }
  }

  if (!sesion) {
    return (
      <main className="pagina">
        <p className="kicker">Operaciones guardadas</p>
        <h1>Mis equipos</h1>
        <p>
          Necesitas iniciar sesión para ver tus equipos y asignaciones.{" "}
          <Link href="/ingresar">Ir a ingresar</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>

      {cargando && <p role="status">Cargando operaciones…</p>}
      {mensaje && <p role="status">{mensaje}</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={cargarDatos}>
            Reintentar
          </button>
        </div>
      )}

      <section aria-labelledby="titulo-equipos">
        <h2 id="titulo-equipos">Equipos ({equipos.length})</h2>
        {equipos.length === 0 && !cargando ? (
          <p>Aún no tienes equipos guardados.</p>
        ) : (
          <ul>
            {equipos.map((equipo) => (
              <li key={equipo.id}>
                <span>{equipo.nombre}</span>{" "}
                <button
                  type="button"
                  onClick={() => {
                    setEditandoId(equipo.id);
                    setNuevoNombre(equipo.nombre);
                  }}
                >
                  Editar
                </button>{" "}
                <button
                  type="button"
                  onClick={() => manejarEliminarEquipo(equipo.id)}
                >
                  Eliminar
                </button>
                {editandoId === equipo.id && (
                  <form onSubmit={manejarGuardarEdicion}>
                    <label htmlFor={`nombre-equipo-${equipo.id}`}>
                      Nombre del equipo
                    </label>
                    <input
                      id={`nombre-equipo-${equipo.id}`}
                      type="text"
                      value={nuevoNombre}
                      onChange={(e) => setNuevoNombre(e.target.value)}
                    />
                    <button type="submit">Guardar cambios</button>
                    <button type="button" onClick={() => setEditandoId(null)}>
                      Cancelar
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="titulo-asignaciones">
        <h2 id="titulo-asignaciones">Asignaciones ({asignaciones.length})</h2>
        {asignaciones.length === 0 && !cargando ? (
          <p>No tienes asignaciones registradas.</p>
        ) : (
          <ul>
            {asignaciones.map((asig) => (
              <li key={asig.id}>
                Asignación #{asig.id} · Equipo{" "}
                {asig.equipoId ?? asig.equipo_id ?? "?"} → Misión{" "}
                {asig.misionId ?? asig.mision_id ?? "?"}{" "}
                <button
                  type="button"
                  onClick={() => manejarEliminarAsignacion(asig.id)}
                >
                  Eliminar asignación
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
