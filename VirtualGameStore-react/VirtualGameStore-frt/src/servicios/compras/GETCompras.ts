import type { Compra } from "../../Tipos";
import { api, type Sobre } from "../api";
// Compras
export async function traerMisCompras(idUsuario: number): Promise<Compra[]> {
  const respuesta = await api.get<Sobre<Compra[]>>("/compras");
  return respuesta.data.data
    .filter((compra) => compra.idUsuario === idUsuario)
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
}
export async function traerCompra(id: number): Promise<Compra> {
  const respuesta = await api.get<Sobre<Compra>>(`/compras/${id}`);
  return respuesta.data.data;
}
export async function crearCompra(compra: Omit<Compra, "idCompra">): Promise<Compra> {
  const respuesta = await api.post<Sobre<Compra>>("/compras", compra);
  return respuesta.data.data;
}
