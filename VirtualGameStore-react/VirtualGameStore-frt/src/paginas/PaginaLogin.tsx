import { Link, useLocation, useNavigate } from "react-router";
import { useSesion } from "../sesion/SesionContext";
import { useState, type FormEvent } from "react";
import { mensajeDeError, URL_ADMIN } from "../servicios/api";
import type { Usuario } from "../Tipos";

export default function PaginaLogin() {
  const { entrar } = useSesion();
  const navegar = useNavigate();
  const desde = (useLocation().state as { desde?: string } | null)?.desde ?? "/productos";
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [usuarioAdmin, setUsuarioAdmin] = useState<Usuario | null>(null);
  const [conectandoAdmin, setConectandoAdmin] = useState(false);
  const [estadoAdmin, setEstadoAdmin] = useState<string | null>(null);

  async function enviarFormulario(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const usuario = await entrar(correo, password);
      if (usuario.rol === "admin") {
        setUsuarioAdmin(usuario);
      } else {
        navegar(desde);
      }
    } catch (error) {
      setError(mensajeDeError(error, "No se pudo Iniciar Sesion"));
    } finally {
      setEnviando(false);
    }
  }

  function abrirPortalAdmin() {
    const token = localStorage.getItem("token");
    if (!token || !usuarioAdmin) {
      setError("No se encontró una sesión de administrador válida. Vuelve a iniciar sesión.");
      return;
    }

    const origenAdmin = new URL(URL_ADMIN).origin;
    let ventanaAdmin: Window | null = null;
    let tiempoEspera = 0;

    function limpiarEscucha() {
      window.removeEventListener("message", recibirMensajeAdmin);
      window.clearTimeout(tiempoEspera);
    }

    function recibirMensajeAdmin(evento: MessageEvent<unknown>) {
      if (evento.origin !== origenAdmin || evento.source !== ventanaAdmin) return;
      if (!esMensajeAdmin(evento.data)) return;

      if (evento.data.type === "VGS_ADMIN_SSO_READY") {
        ventanaAdmin?.postMessage(
          { type: "VGS_ADMIN_SSO_SESSION", token, usuario: usuarioAdmin },
          origenAdmin,
        );
      } else {
        limpiarEscucha();
        setConectandoAdmin(false);
        if (evento.data.type === "VGS_ADMIN_SSO_COMPLETE") {
          setEstadoAdmin("El panel administrativo ya está abierto en la otra pestaña.");
        } else {
          setError(evento.data.message);
        }
      }
    }

    setError(null);
    setEstadoAdmin(null);
    setConectandoAdmin(true);
    window.addEventListener("message", recibirMensajeAdmin);
    ventanaAdmin = window.open(URL_ADMIN, "vgs-admin");

    if (!ventanaAdmin) {
      limpiarEscucha();
      setConectandoAdmin(false);
      setError("El navegador bloqueó la ventana del panel. Permite las ventanas emergentes e inténtalo de nuevo.");
      return;
    }

    tiempoEspera = window.setTimeout(() => {
      limpiarEscucha();
      setConectandoAdmin(false);
      setError("El panel no respondió. Verifica que esté ejecutándose en " + URL_ADMIN + ".");
    }, 15000);
  }

  return (
    <>
      {usuarioAdmin ? (
        <section className="formulario" aria-labelledby="opciones-admin">
          <h1 id="opciones-admin">¡Hola, {usuarioAdmin.nombre}!</h1>
          <p>Iniciaste sesión como administrador. Elige a dónde quieres ir:</p>
          {error && <p className="aviso aviso--error" role="alert">{error}</p>}
          {estadoAdmin && <p className="aviso aviso--exito" role="status">{estadoAdmin}</p>}
          <div className="opciones-admin__acciones">
            <button className="boton boton--ancho" onClick={() => navegar(desde)}>
              Entrar a la tienda
            </button>
            <button
              className="boton boton--secundario boton--ancho"
              onClick={abrirPortalAdmin}
              disabled={conectandoAdmin}
            >
              {conectandoAdmin ? "Conectando con el panel..." : "Administrar la tienda"}
            </button>
          </div>
          <p className="formulario__pie">El panel administrativo se abrirá en otra pestaña.</p>
        </section>
      ) : (
        <form className="formulario" onSubmit={enviarFormulario}>
          <h1>Entrar</h1>
          {error && <p className="aviso aviso--error">{error}</p>}
          <label className="campo">
            <span className="campo__etiqueta">Correo</span>
            <input
              className="campo__control"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="campo">
            <span className="campo__etiqueta">Contraseña</span>
            <input
              className="campo__control"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <button className="boton boton--ancho" type="submit" disabled={enviando}>
            {enviando ? "Entrando..." : "Iniciar Sesion"}
          </button>
          <p className="formulario__pie">
            ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
          </p>
        </form>
      )}
    </>
  );
}

type MensajeAdmin =
  | { type: "VGS_ADMIN_SSO_READY" }
  | { type: "VGS_ADMIN_SSO_COMPLETE" }
  | { type: "VGS_ADMIN_SSO_ERROR"; message: string };

function esMensajeAdmin(mensaje: unknown): mensaje is MensajeAdmin {
  if (typeof mensaje !== "object" || mensaje === null || !("type" in mensaje)) return false;
  if (mensaje.type === "VGS_ADMIN_SSO_READY" || mensaje.type === "VGS_ADMIN_SSO_COMPLETE") {
    return true;
  }
  return (
    mensaje.type === "VGS_ADMIN_SSO_ERROR" &&
    "message" in mensaje &&
    typeof mensaje.message === "string"
  );
}
