import { useEffect, useState } from "react";
import type { Direccion } from "../Tipos";
import { mensajeDeError } from "../servicios/api";
import { traerMisDirecciones } from "../servicios/direcciones/GETDirecciones";

export function useDirecciones(idUsuario: number) {
  const [direcciones, setDirecciones] = useState<Direccion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);
    traerMisDirecciones(idUsuario)
      .then((resultado) => {
        if (vigente) setDirecciones(resultado);
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensajeDeError(e, "No se pudieron cargar tus direcciones."));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [idUsuario, intento]);

  return {
    direcciones,
    cargando,
    error,
    reintentar: () => setIntento((actual) => actual + 1),
  };
}
