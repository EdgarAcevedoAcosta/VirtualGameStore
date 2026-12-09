import type { Sesion, Usuario } from "../Tipos";
import { api, type Sobre } from "./api";

interface RespuestaToken {
  access_token: string;
  usuario: Omit<Usuario, "idUsuario">;
}

export async function iniciarSesion(correo: string, password: string): Promise<Sesion> {
  const r = await api.post<Sobre<RespuestaToken>>("/auth/login", { correo, password });
  return { token: r.data.data.access_token, usuario: r.data.data.usuario };
}

export async function iniciarSesionConQr(): Promise<{ codigo: string; expiraEn: string }> {
  const r = await api.post<Sobre<{ codigo: string; expiraEn: string }>>("/auth/qr/iniciar");
  return r.data.data;
}

export type EstadoSesionQr =
  | { estado: "pendiente" | "expirado" }
  | { estado: "autorizado"; sesion: RespuestaToken };

export async function consultarSesionQr(codigo: string): Promise<EstadoSesionQr> {
  const r = await api.post<Sobre<EstadoSesionQr>>("/auth/qr/consultar", { codigo });
  return r.data.data;
}

export async function registrarUsuario(
  nombre: string,
  correo: string,
  password: string
): Promise<Sesion> {
  const r = await api.post<Sobre<RespuestaToken>>("/auth/registro", { nombre, correo, password });
  return { token: r.data.data.access_token, usuario: r.data.data.usuario };
}
