import { api, type Sobre } from "../api";

export async function eliminarDireccion(idDireccion: number): Promise<boolean> {
  const respuesta = await api.delete<Sobre<boolean>>(`/direcciones/${idDireccion}`);
  return respuesta.data.data;
}
