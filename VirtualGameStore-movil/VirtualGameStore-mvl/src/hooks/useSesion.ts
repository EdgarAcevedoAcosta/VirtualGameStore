import { useEffect, useState } from "react";
import { DeviceEventEmitter } from "react-native";
import type { Usuario } from "../Tipos";
import * as servicioSesion from "../servicios/sesion";

export function useSesion() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorSesion, setErrorSesion] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    const suscripcion = DeviceEventEmitter.addListener("sesion-terminada", () => {
      setUsuario(null);
    });
    servicioSesion
      .leerSesionGuardada()
      .then((sesion) => {
        if (vigente) setUsuario(sesion);
      })
      .catch(() => {
        if (vigente) setErrorSesion("No se pudo recuperar la sesión guardada.");
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
      suscripcion.remove();
    };
  }, []);

  async function entrar(correo: string, password: string) {
    const sesion = await servicioSesion.iniciarSesion(correo, password);
    setUsuario(await servicioSesion.persistirSesion(sesion));
    setErrorSesion(null);
  }

  async function registrar(nombre: string, correo: string, password: string) {
    const sesion = await servicioSesion.registrarUsuario(nombre, correo, password);
    setUsuario(await servicioSesion.persistirSesion(sesion));
    setErrorSesion(null);
  }

  async function aprobarQr(codigo: string) {
    await servicioSesion.aprobarSesionQr(codigo);
  }

  async function salir() {
    await servicioSesion.borrarSesionGuardada();
    setUsuario(null);
    setErrorSesion(null);
  }

  return { usuario, cargando, errorSesion, entrar, registrar, aprobarQr, salir };
}
