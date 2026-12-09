"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSesion } from "../../context/sesion";
import {
  cerrarSesion,
  iniciarSesion,
  registrarUsuario,
} from "../../lib/autenticacion";
import styles from "./page.module.css";

type ModoAcceso = "login" | "registro";

export default function Ingresar() {
  const router = useRouter();
  const { sesion, guardarSesion, limpiarSesion } = useSesion();

  const [modo, setModo] = useState<ModoAcceso>("login");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [mostrarClave, setMostrarClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [error, setError] = useState("");

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");

    const usuarioLimpio = usuario.trim();
    if (!usuarioLimpio || !clave) {
      setError("Completa tu usuario y contraseña para continuar.");
      return;
    }

    setEnviando(true);
    try {
      const credenciales = {
        usuario: usuarioLimpio,
        clave,
      };
      const nuevaSesion =
        modo === "login"
          ? await iniciarSesion(credenciales)
          : await registrarUsuario(credenciales);
      guardarSesion(nuevaSesion);
      router.push("/");
    } catch (err) {
      setError(
        (err instanceof Error && err.message) ||
          (modo === "login"
            ? "No se pudo iniciar sesión. Verifica tus credenciales."
            : "No se pudo crear la cuenta. Inténtalo de nuevo."),
      );
    } finally {
      setEnviando(false);
    }
  }

  async function manejarSalir() {
    if (!sesion) return;
    setCerrando(true);
    setError("");

    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
    } catch (err) {
      if (err instanceof Error && "status" in err && err.status === 401) {
        limpiarSesion();
        return;
      }
      setError(
        (err instanceof Error && err.message) ||
          "No se pudo cerrar la sesión actual.",
      );
    } finally {
      setCerrando(false);
    }
  }

  return (
    <main className={styles.pagina}>
      <section className={styles.tarjeta} aria-labelledby="titulo-ingresar">
        <header className={styles.cabecera}>
          <p className="kicker">Red de operaciones NEXO</p>
          <h1 id="titulo-ingresar" className={styles.titulo}>
            {sesion
              ? "Sesión activa"
              : modo === "login"
                ? "Ingresar"
                : "Crear cuenta"}
          </h1>
          <p className={styles.subtitulo}>
            {sesion
              ? "Tu terminal está autenticada para gestionar escuadrones y desplegar misiones."
              : modo === "login"
                ? "Autentícate para guardar escuadrones y asignarlos a operaciones activas."
                : "Crea una cuenta para guardar escuadrones y asignarlos a operaciones activas."}
          </p>
        </header>

        {error && (
          <div className={styles.alerta} role="alert">
            <p className={styles.alertaTexto}>{error}</p>
          </div>
        )}

        {sesion ? (
          <>
            <div className={styles.fichaSesion}>
              <div className={styles.datosUsuario}>
                <span className={styles.nombreUsuario}>
                  {sesion.usuario.usuario}
                </span>
                <span className={styles.etiquetaRol}>
                  Rol: {sesion.usuario.rol}
                </span>
              </div>
            </div>

            <div className={styles.accionesSesion}>
              <Link
                href="/"
                className={`boton-primario ${styles.enlaceAccion}`}
              >
                <span>Ir a la campaña</span>
                <span aria-hidden="true">↗</span>
              </Link>

              <Link
                href="/equipos"
                className={`boton-primario ${styles.enlaceAccion}`}
              >
                <span>Ver mis equipos</span>
                <span aria-hidden="true">↗</span>
              </Link>

              {sesion.usuario.rol === "coordinador" && (
                <Link
                  href="/coordinacion"
                  className={`boton-primario ${styles.enlaceAccion}`}
                >
                  <span>Panel de coordinación</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              )}

              <button
                type="button"
                className={styles.botonSecundario}
                onClick={manejarSalir}
                disabled={cerrando}
              >
                {cerrando ? "Cerrando sesión…" : "Cerrar sesión"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div
              className={styles.selectorModo}
              role="group"
              aria-label="Tipo de acceso"
            >
              <button
                type="button"
                className={styles.botonModo}
                aria-pressed={modo === "login"}
                onClick={() => {
                  setModo("login");
                  setError("");
                }}
                disabled={enviando}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                className={styles.botonModo}
                aria-pressed={modo === "registro"}
                onClick={() => {
                  setModo("registro");
                  setError("");
                }}
                disabled={enviando}
              >
                Crear cuenta
              </button>
            </div>

            <form
              className={styles.formulario}
              onSubmit={manejarEnvio}
              noValidate
            >
              <div className={styles.grupoCampo}>
                <label className={styles.etiqueta} htmlFor="campo-usuario">
                  Usuario
                </label>
                <input
                  id="campo-usuario"
                  className={styles.entrada}
                  type="text"
                  name="usuario"
                  autoComplete="username"
                  placeholder="Nombre de operador"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  disabled={enviando}
                  required
                />
              </div>

              <div className={styles.grupoCampo}>
                <label className={styles.etiqueta} htmlFor="campo-clave">
                  Contraseña
                </label>
                <div className={styles.entradaConControl}>
                  <input
                    id="campo-clave"
                    className={`${styles.entrada} ${styles.entradaConOjo}`}
                    type={mostrarClave ? "text" : "password"}
                    name="clave"
                    autoComplete={
                      modo === "login" ? "current-password" : "new-password"
                    }
                    placeholder="••••••••"
                    value={clave}
                    onChange={(e) => setClave(e.target.value)}
                    disabled={enviando}
                    required
                  />
                  <button
                    type="button"
                    className={styles.controlVisibilidad}
                    aria-label={
                      mostrarClave ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    aria-pressed={mostrarClave}
                    onClick={() => setMostrarClave((mostrar) => !mostrar)}
                    disabled={enviando}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                      {mostrarClave && <path d="m3 3 18 18" />}
                    </svg>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className={`boton-primario ${styles.botonEnviar}`}
                disabled={enviando}
              >
                {enviando
                  ? modo === "login"
                    ? "Ingresando…"
                    : "Creando cuenta…"
                  : modo === "login"
                    ? "Entrar a la central"
                    : "Registrarme"}
              </button>
            </form>
          </>
        )}

        <footer className={styles.pieTarjeta}>
          <Link href="/" className={styles.enlaceVolver}>
            ← Volver a la campaña
          </Link>
          <Link href="/catalogo" className={styles.enlaceVolver}>
            Explorar catálogo
          </Link>
        </footer>
      </section>
    </main>
  );
}
