import { create } from "zustand";
import type { Direccion } from "../Tipos";
import { traerMisDirecciones } from "../servicios/direcciones/GETDirecciones";
import { mensajeDeError } from "../servicios/api";

interface EstadoDireccion {
  lista: Direccion[];
  cargando: boolean;
  error: string | null;
  cargar: (idUsuario: number) => Promise<void>;
  quitar: (idDireccion: number) => void;
  vaciar: () => void;
}
export const useDirecciones = create<EstadoDireccion>()((set) => ({
  lista: [],
  cargando: true,
  error: null,
  cargar: async (idUsuario) => {
    set({ cargando: true, error: null });
    try {
      set({ lista: await traerMisDirecciones(idUsuario) });
    } catch (error) {
      set({ error: mensajeDeError(error, "No se pudieron cargar tus direcciones") });
    } finally {
      set({ cargando: false });
    }
  },
  quitar: (idDireccion) =>
    set((estado) => ({ lista: estado.lista.filter((direccion) => direccion.idDireccion !== idDireccion) })),
  vaciar: () => set({ lista: [], cargando: false, error: null }),
}));
