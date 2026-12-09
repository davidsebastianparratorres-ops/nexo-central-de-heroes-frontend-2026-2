"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Usuario = {
  id: number;
  usuario: string;
  rol: "operador" | "coordinador";
};
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// Persiste dentro de esta pestaña, sin guardar el token en localStorage
// ni en cookies.
const CLAVE_SESION = "nexo-sesion";
const suscriptores = new Set<() => void>();

function suscribirSesion(suscriptor: () => void) {
  suscriptores.add(suscriptor);
  return () => suscriptores.delete(suscriptor);
}

function notificarCambioSesion() {
  suscriptores.forEach((suscriptor) => suscriptor());
}

function obtenerSnapshotSesion(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(CLAVE_SESION);
}

function obtenerSnapshotServidor(): string | null {
  return null;
}

function esObjeto(datos: unknown): datos is Record<string, unknown> {
  return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

function esSesion(datos: unknown): datos is Sesion {
  if (!esObjeto(datos) || !esObjeto(datos.usuario)) return false;
  return (
    typeof datos.token === "string" &&
    datos.token.length > 0 &&
    typeof datos.expiraEn === "string" &&
    typeof datos.usuario.id === "number" &&
    typeof datos.usuario.usuario === "string" &&
    (datos.usuario.rol === "operador" ||
      datos.usuario.rol === "coordinador")
  );
}

function deserializarSesion(serializada: string | null): Sesion | null {
  if (serializada === null) return null;

  let datos: unknown;
  try {
    datos = JSON.parse(serializada);
  } catch (error) {
    console.error("No se pudo interpretar la sesión guardada.", error);
    return null;
  }

  if (!esSesion(datos)) {
    console.error("La sesión guardada tiene un formato inválido.");
    return null;
  }
  return datos;
}

function guardarSesionEnPestana(sesion: Sesion) {
  if (typeof window === "undefined") {
    throw new Error("No se puede guardar una sesión fuera del navegador.");
  }
  window.sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  notificarCambioSesion();
}

function limpiarSesionDePestana() {
  if (typeof window === "undefined") {
    throw new Error("No se puede limpiar una sesión fuera del navegador.");
  }
  window.sessionStorage.removeItem(CLAVE_SESION);
  notificarCambioSesion();
}

export function SesionProveedor({ children }: { children: ReactNode }) {
  const serializada = useSyncExternalStore(
    suscribirSesion,
    obtenerSnapshotSesion,
    obtenerSnapshotServidor,
  );
  const sesion = useMemo(() => deserializarSesion(serializada), [serializada]);

  return (
    <SesionContext.Provider
      value={{
        sesion,
        guardarSesion: guardarSesionEnPestana,
        limpiarSesion: limpiarSesionDePestana,
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}
