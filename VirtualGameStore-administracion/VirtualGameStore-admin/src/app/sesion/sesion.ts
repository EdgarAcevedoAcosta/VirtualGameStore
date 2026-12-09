import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Usuario } from '../modelos/usuario';
import { API_URL } from '../config';
import { Sobre } from '../modelos/producto';
import { firstValueFrom } from 'rxjs';

const LLAVE = 'vgs-admin.sesion';

type UsuarioSesion = Pick<Usuario, 'idUsuario' | 'nombre' | 'correo' | 'rol'>;

interface DatosSesion {
  token: string;
  usuario: UsuarioSesion;
}

/** Lo que regresa POST /auth/login, dentro del sobre. */
interface RespuestaLogin {
  access_token: string;
  usuario: Usuario;
}

interface ClaimsSesion {
  sub?: number;
  exp?: number;
  rol?: string;
}

@Service()
export class Sesion {
  private readonly http = inject(HttpClient);

  private readonly datos = signal<DatosSesion | null>(leerGuardada());

  readonly token = computed(() => this.datos()?.token ?? null);
  readonly usuario = computed(() => this.datos()?.usuario ?? null);
  readonly esAdmin = computed(() => this.usuario()?.rol === 'admin');

  /**
   * Entra y SÓLO deja pasar al admin. Un miembro tiene un token válido, pero
   * este panel no es para él: la API le respondería 403 en cada botón.
   *
   * firstValueFrom convierte el Observable de HttpClient en una promesa, para
   * poder usar async/await como en React. RxJS de verdad entra en la P23.
   */
  async entrar(correo: string, password: string): Promise<void> {
    const respuesta = await firstValueFrom(
      this.http.post<Sobre<RespuestaLogin>>(`${API_URL}/auth/login`, { correo, password }),
    );
    const { access_token, usuario } = respuesta.data;

    if (usuario.rol !== 'admin') {
      throw new Error('Esta cuenta no es de administrador.');
    }

    const datos = { token: access_token, usuario };
    localStorage.setItem(LLAVE, JSON.stringify(datos));
    this.datos.set(datos);
  }

  aceptarTransferencia(token: string, usuario: UsuarioSesion): void {
    const segmento = token.split('.')[1];
    if (!segmento) throw new Error('La sesión recibida no es válida.');

    let claims: ClaimsSesion;
    try {
      claims = JSON.parse(
        atob(segmento.replace(/-/g, '+').replace(/_/g, '/')),
      ) as ClaimsSesion;
    } catch {
      throw new Error('La sesión recibida no es válida.');
    }

    if (
      usuario.rol !== 'admin' ||
      claims.rol !== 'admin' ||
      typeof claims.sub !== 'number' ||
      claims.sub !== usuario.idUsuario ||
      typeof claims.exp !== 'number' ||
      claims.exp * 1000 <= Date.now()
    ) {
      throw new Error('La sesión recibida no pertenece a un administrador válido.');
    }

    const datos = { token, usuario };
    localStorage.setItem(LLAVE, JSON.stringify(datos));
    this.datos.set(datos);
  }

  salir(): void {
    localStorage.removeItem(LLAVE);
    this.datos.set(null);
  }
}

function leerGuardada(): DatosSesion | null {
  try {
    const crudo = localStorage.getItem(LLAVE);
    return crudo ? (JSON.parse(crudo) as DatosSesion) : null;
  } catch {
    return null;
  }
}
