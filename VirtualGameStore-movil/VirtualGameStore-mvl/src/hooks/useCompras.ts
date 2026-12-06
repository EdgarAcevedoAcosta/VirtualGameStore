import { useEffect, useState } from "react";
import type { Compra } from "../Tipos";
import { mensajeDeError } from "../servicios/api";
import { traerMisCompras } from "../servicios/compras/GETCompras";

export function useCompras(idUsuario: number) {
  const [compras, setCompras] = useState<Compra[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);
    traerMisCompras(idUsuario)
      .then((resultado) => {
        if (vigente) setCompras(resultado);
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensajeDeError(e, "No se pudo cargar el historial de compras."));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [idUsuario, intento]);

  return {
    compras,
    cargando,
    error,
    reintentar: () => setIntento((actual) => actual + 1),
  };
}
