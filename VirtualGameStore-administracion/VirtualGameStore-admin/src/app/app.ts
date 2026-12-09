import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { CLIENTE_ORIGIN } from './config';
import { Usuario } from './modelos/usuario';
import { Sesion } from './sesion/sesion';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  template: '<router-outlet />',
})
export class App implements OnInit, OnDestroy {
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);

  private readonly recibirSesion = (evento: MessageEvent<unknown>): void => {
    const opener = window.opener;
    if (
      !opener ||
      evento.source !== opener ||
      evento.origin !== CLIENTE_ORIGIN ||
      !esTransferenciaSesion(evento.data)
    ) {
      return;
    }

    try {
      this.sesion.aceptarTransferencia(evento.data.token, evento.data.usuario);
      opener.postMessage({ type: 'VGS_ADMIN_SSO_COMPLETE' }, CLIENTE_ORIGIN);
      void this.router.navigate(['/productos']);
    } catch {
      opener.postMessage(
        {
          type: 'VGS_ADMIN_SSO_ERROR',
          message: 'No se pudo validar la sesión. Inicia sesión de nuevo en el portal de clientes.',
        },
        CLIENTE_ORIGIN,
      );
    }
  };

  ngOnInit(): void {
    window.addEventListener('message', this.recibirSesion);
    window.opener?.postMessage({ type: 'VGS_ADMIN_SSO_READY' }, CLIENTE_ORIGIN);
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.recibirSesion);
  }
}

interface MensajeTransferencia {
  type: 'VGS_ADMIN_SSO_SESSION';
  token: string;
  usuario: Pick<Usuario, 'idUsuario' | 'nombre' | 'correo' | 'rol'>;
}

function esTransferenciaSesion(mensaje: unknown): mensaje is MensajeTransferencia {
  if (typeof mensaje !== 'object' || mensaje === null) return false;
  if (!('type' in mensaje) || mensaje.type !== 'VGS_ADMIN_SSO_SESSION') return false;
  if (!('token' in mensaje) || typeof mensaje.token !== 'string') return false;
  if (!('usuario' in mensaje) || typeof mensaje.usuario !== 'object' || mensaje.usuario === null) {
    return false;
  }

  const usuario = mensaje.usuario;
  return (
    'idUsuario' in usuario &&
    typeof usuario.idUsuario === 'number' &&
    'nombre' in usuario &&
    typeof usuario.nombre === 'string' &&
    'correo' in usuario &&
    typeof usuario.correo === 'string' &&
    'rol' in usuario &&
    typeof usuario.rol === 'string'
  );
}
