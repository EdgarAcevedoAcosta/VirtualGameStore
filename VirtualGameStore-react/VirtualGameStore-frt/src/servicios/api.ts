import axios from "axios";

export const URL_API = import.meta.env.VITE_URL_API ?? "http://localhost:3000";
export const URL_ADMIN = import.meta.env.VITE_URL_ADMIN ?? "http://localhost:4200";
export const api = axios.create({
  baseURL: URL_API,
  timeout: 5000,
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

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      localStorage.getItem("token")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");

      window.dispatchEvent(new Event("sesion-terminada"));
    }

    return Promise.reject(error);
  }
);
