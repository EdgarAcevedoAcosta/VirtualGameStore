import * as SecureStore from "expo-secure-store";
import type { Usuario } from "../Tipos";

const TOKEN = "virtual-game-store.token";
const USUARIO = "virtual-game-store.usuario";

interface DatosToken {
  sub?: number;
  exp?: number;
}

function decodificarToken(token: string): DatosToken | null {
  const segmento = token.split(".")[1];
  if (!segmento) return null;
  try {
    const base64 = segmento.replace(/-/g, "+").replace(/_/g, "/");
    const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const bytes: number[] = [];
    let bits = 0;
    let valor = 0;
    for (const caracter of base64) {
      if (caracter === "=") break;
      const digito = alfabeto.indexOf(caracter);
      if (digito < 0) return null;
      valor = (valor << 6) | digito;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        bytes.push((valor >> bits) & 0xff);
      }
    }
    const json = decodeURIComponent(
      bytes.map((byte) => `%${byte.toString(16).padStart(2, "0")}`).join("")
    );
    return JSON.parse(json) as DatosToken;
  } catch {
    return null;
  }
}

export async function leerToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN);
}

export async function guardarSesionGuardada(
  token: string,
  datosUsuario: Omit<Usuario, "idUsuario">
): Promise<Usuario> {
  const payload = decodificarToken(token);
  if (!payload || typeof payload.sub !== "number" || typeof payload.exp !== "number") {
    throw new Error("El servidor devolvió una sesión no válida.");
  }
  await SecureStore.setItemAsync(USUARIO, JSON.stringify(datosUsuario));
  await SecureStore.setItemAsync(TOKEN, token);
  return { ...datosUsuario, idUsuario: payload.sub };
}

export async function leerSesionGuardada(): Promise<Usuario | null> {
  const [token, usuarioGuardado] = await Promise.all([
    SecureStore.getItemAsync(TOKEN),
    SecureStore.getItemAsync(USUARIO),
  ]);
  if (!token || !usuarioGuardado) {
    if (token || usuarioGuardado) await borrarSesionGuardada();
    return null;
  }

  const payload = decodificarToken(token);
  let usuario: Omit<Usuario, "idUsuario">;
  try {
    usuario = JSON.parse(usuarioGuardado) as Omit<Usuario, "idUsuario">;
  } catch {
    await borrarSesionGuardada();
    return null;
  }
  if (
    !payload ||
    typeof payload.sub !== "number" ||
    typeof payload.exp !== "number" ||
    payload.exp * 1000 <= Date.now() ||
    typeof usuario.correo !== "string" ||
    typeof usuario.nombre !== "string"
  ) {
    await borrarSesionGuardada();
    return null;
  }
  return { ...usuario, idUsuario: payload.sub };
}

export async function borrarSesionGuardada(): Promise<void> {
  await Promise.all([SecureStore.deleteItemAsync(TOKEN), SecureStore.deleteItemAsync(USUARIO)]);
}
