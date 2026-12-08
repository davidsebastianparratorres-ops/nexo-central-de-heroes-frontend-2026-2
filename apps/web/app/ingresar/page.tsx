"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSesion } from "../../context/sesion";
import { iniciarSesion, registrarUsuario } from "../../lib/autenticacion";

type ModoAcceso = "login" | "registro";
type ErrorConEstado = Error & { status?: number };

export default function Ingresar() {
  const router = useRouter();
  const { guardarSesion } = useSesion();

  const [modo, setModo] = useState<ModoAcceso>("login");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorUsuario, setErrorUsuario] = useState("");
  const [errorClave, setErrorClave] = useState("");
  const [errorGeneral, setErrorGeneral] = useState("");

  async function manejarEnvio(evento: FormEvent) {
    evento.preventDefault();
    setErrorUsuario("");
    setErrorClave("");
    setErrorGeneral("");

    const aliasLimpio = usuario.trim();
    let valido = true;

    if (!aliasLimpio) {
      setErrorUsuario("Escribe tu alias.");
      valido = false;
    }
    if (!clave) {
      setErrorClave("Escribe tu clave.");
      valido = false;
    }
    if (!valido) return;

    setEnviando(true);
    try {
      const credenciales = { usuario: aliasLimpio, clave };
      const nuevaSesion =
        modo === "login"
          ? await iniciarSesion(credenciales)
          : await registrarUsuario(credenciales);

      guardarSesion(nuevaSesion);
      router.push("/");
    } catch (err) {
      const errorHttp = err as ErrorConEstado;
      setErrorGeneral(
        errorHttp?.message || "No se pudo completar la autenticación."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina">
      <p className="kicker">Acceso a operaciones</p>
      <h1>{modo === "login" ? "Ingresar" : "Crear cuenta"}</h1>

      <div>
        <button
          type="button"
          aria-pressed={modo === "login"}
          onClick={() => {
            setModo("login");
            setErrorGeneral("");
          }}
        >
          Iniciar sesión
        </button>{" "}
        <button
          type="button"
          aria-pressed={modo === "registro"}
          onClick={() => {
            setModo("registro");
            setErrorGeneral("");
          }}
        >
          Registrar cuenta
        </button>
      </div>

      <form onSubmit={manejarEnvio} noValidate>
        <div>
          <label htmlFor="campo-alias">Alias</label>
          <input
            id="campo-alias"
            name="usuario"
            type="text"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            aria-invalid={Boolean(errorUsuario)}
          />
          {errorUsuario && <p role="alert">{errorUsuario}</p>}
        </div>

        <div>
          <label htmlFor="campo-clave">Clave</label>
          <input
            id="campo-clave"
            name="clave"
            type="password"
            autoComplete={
              modo === "login" ? "current-password" : "new-password"
            }
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            aria-invalid={Boolean(errorClave)}
          />
          {errorClave && <p role="alert">{errorClave}</p>}
        </div>

        {errorGeneral && <p role="alert">{errorGeneral}</p>}

        <button type="submit" className="boton-primario" disabled={enviando}>
          {enviando
            ? "Ingresando…"
            : modo === "login"
              ? "Ingresar"
              : "Registrarme"}
        </button>
      </form>
    </main>
  );
}