import type { Direccion } from "../../Tipos";
import { api, type Sobre } from "../api";

// Direcciones
export async function traerMisDirecciones(idUsuario: number): Promise<Direccion[]> {
  const respuesta = await api.get<Sobre<Direccion[]>>("/direcciones");
  return respuesta.data.data.filter((direccion) => direccion.idUsuario === idUsuario);
}
export async function traerDireccion(id: number): Promise<Direccion> {
  const respuesta = await api.get<Sobre<Direccion>>(`/direcciones/${id}`);
  return respuesta.data.data;
}
