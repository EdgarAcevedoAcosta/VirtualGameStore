import type { Sesion, Usuario } from "../Tipos";
import { api, type Sobre } from "./api";
import {
  borrarSesionGuardada,
  guardarSesionGuardada,
  leerSesionGuardada,
} from "./almacenamientoSesion";

interface RespuestaToken {
  access_token: string;
  usuario: Omit<Usuario, "idUsuario">;
}

export async function iniciarSesion(correo: string, password: string): Promise<Sesion> {
  const r = await api.post<Sobre<RespuestaToken>>("/auth/login", { correo, password });
  return { token: r.data.data.access_token, usuario: r.data.data.usuario };
}

export async function aprobarSesionQr(codigo: string): Promise<void> {
  await api.post<Sobre<{ estado: "aprobado" }>>("/auth/qr/aprobar", { codigo });
}

export async function registrarUsuario(
  nombre: string,
  correo: string,
  password: string
): Promise<Sesion> {
  const r = await api.post<Sobre<RespuestaToken>>("/auth/registro", { nombre, correo, password });
  return { token: r.data.data.access_token, usuario: r.data.data.usuario };
}

export async function persistirSesion(sesion: Sesion): Promise<Usuario> {
  return guardarSesionGuardada(sesion.token, sesion.usuario);
}

export { borrarSesionGuardada, leerSesionGuardada };
