import axios from "axios";
import { DeviceEventEmitter } from "react-native";
import { borrarSesionGuardada, leerToken } from "./almacenamientoSesion";

export const URL_API = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
export const api = axios.create({
  baseURL: URL_API,
  timeout: 10000,
});
export interface Sobre<T> {
  data: T;
}
export function urlImagen(ruta: string): string {
  if (/^https?:\/\//i.test(ruta)) return ruta;
  return new URL(ruta, `${URL_API.replace(/\/+$/, "")}/`).toString();
}

export function mensajeDeError(e: unknown, generico: string): string {
  if (axios.isAxiosError(e)) {
    if (e.response?.status === 401 && e.config?.url !== "/auth/login") {
      return "Tu sesión terminó. Vuelve a entrar.";
    }
    const mensaje = e.response?.data?.message; // 400 trae un arreglo; 404 y 409, un texto
    if (Array.isArray(mensaje)) return mensaje.join(". ");
    if (typeof mensaje === "string") return mensaje;
  }
  return generico;
}

export function estadoDeError(e: unknown): number | undefined {
  return axios.isAxiosError(e) ? e.response?.status : undefined;
}

api.interceptors.request.use(async (config) => {
  const token = await leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      (await leerToken()) !== null &&
      error.config?.url !== "/auth/login"
    ) {
      await borrarSesionGuardada();
      DeviceEventEmitter.emit("sesion-terminada");
    }

    return Promise.reject(error);
  }
);
