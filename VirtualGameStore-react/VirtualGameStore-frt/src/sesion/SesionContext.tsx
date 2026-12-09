import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Sesion, Usuario } from "../Tipos";
import * as servicio from "../servicios/sesion";

interface ValorSesion {
  usuario: Usuario | null;
  entrar: (correo: string, password: string) => Promise<void>;
  entrarConSesion: (sesion: Sesion) => void;
  registrar: (nombre: string, correo: string, password: string) => Promise<void>;
  salir: () => void;
}

const SesionContext = createContext<ValorSesion | null>(null);
function leerSesion(): Usuario | null {
  const token = localStorage.getItem("token");
  const usuarioGuardado = localStorage.getItem("usuario");
  if (!token || !usuarioGuardado) return null;

  try {
    const segmento = token.split(".")[1];
    if (!segmento) return null;
    const payload = JSON.parse(atob(segmento.replace(/-/g, "+").replace(/_/g, "/"))) as {
      sub?: number;
      exp?: number;
    };
    const usuario = JSON.parse(usuarioGuardado) as Omit<Usuario, "idUsuario">;
    if (
      typeof payload.sub !== "number" ||
      typeof payload.exp !== "number" ||
      payload.exp * 1000 <= Date.now() ||
      !usuario.correo ||
      !usuario.nombre
    ) {
      return null;
    }
    return { ...usuario, idUsuario: payload.sub };
  } catch {
    return null;
  }
}
export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(leerSesion);
  useEffect(() => {
    function terminarSesion() {
      setUsuario(null);
    }
    window.addEventListener("sesion-terminada", terminarSesion);
    return () => window.removeEventListener("sesion-terminada", terminarSesion);
  }, []);

  const guardar = useCallback((sesion: Sesion) => {
    const segmento = sesion.token.split(".")[1];
    if (!segmento) throw new Error("El servidor devolvió una sesión no válida.");
    const payload = JSON.parse(atob(segmento.replace(/-/g, "+").replace(/_/g, "/"))) as {
      sub?: number;
    };
    if (typeof payload.sub !== "number") throw new Error("La sesión no contiene un usuario válido.");
    localStorage.setItem("token", sesion.token);
    localStorage.setItem("usuario", JSON.stringify(sesion.usuario));
    setUsuario({ ...sesion.usuario, idUsuario: payload.sub });
  }, []);

  async function entrar(correo: string, password: string) {
    guardar(await servicio.iniciarSesion(correo, password));
  }
  const entrarConSesion = useCallback((sesion: Sesion) => guardar(sesion), [guardar]);
  async function registrar(nombre: string, correo: string, password: string) {
    guardar(await servicio.registrarUsuario(nombre, correo, password));
  }
  function salir() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }
  return <SesionContext value={{ usuario, entrar, entrarConSesion, registrar, salir }}>{children}</SesionContext>;
}
export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion() tiene que usarse dentro del <ProveedorSesion>");
  return valor;
}
