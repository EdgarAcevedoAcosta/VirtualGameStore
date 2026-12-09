import type { Direccion } from "../../Tipos";
import { api, type Sobre } from "../api";

export async function actualizarDireccion(
  idDireccion: number,
  datos: Omit<Direccion, "idDireccion">
): Promise<Direccion> {
  const respuesta = await api.patch<Sobre<Direccion>>(`/direcciones/${idDireccion}`, datos);
  return respuesta.data.data;
}
