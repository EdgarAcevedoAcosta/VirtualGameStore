jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import { createHash } from 'node:crypto';
import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import type { UsuarioRepository } from './dominio/usuario.reporitory';
import type { PayloadJwt } from './dominio/usuario';
import { AuthService } from './auth.service';

describe('AuthService QR login', () => {
  let servicio: AuthService;
  let prisma: {
    sesionQr: {
      deleteMany: jest.Mock;
      create: jest.Mock;
      findUnique: jest.Mock;
      updateMany: jest.Mock;
    };
    usuario: { findUnique: jest.Mock };
  };
  let jwt: { signAsync: jest.Mock };

  beforeEach(() => {
    prisma = {
      sesionQr: {
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
        create: jest.fn().mockResolvedValue({}),
        findUnique: jest.fn(),
        updateMany: jest.fn(),
      },
      usuario: { findUnique: jest.fn() },
    };
    jwt = { signAsync: jest.fn().mockResolvedValue('token-de-prueba') };
    servicio = new AuthService(
      {} as UsuarioRepository,
      jwt as unknown as JwtService,
      prisma as unknown as PrismaService,
    );
  });

  it('stores only a hash of a random, short-lived QR code', async () => {
    const antes = Date.now();
    const solicitud = await servicio.iniciarQr();
    const despues = Date.now();
    const datosGuardados = prisma.sesionQr.create.mock.calls[0][0].data;

    expect(solicitud.codigo).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(datosGuardados.codigoHash).toBe(
      createHash('sha256').update(solicitud.codigo).digest('hex'),
    );
    expect(datosGuardados.codigoHash).not.toBe(solicitud.codigo);
    expect(solicitud.expiraEn.getTime()).toBeGreaterThanOrEqual(antes + 120_000);
    expect(solicitud.expiraEn.getTime()).toBeLessThanOrEqual(despues + 120_000);
  });

  it('rejects approval if the code is expired, consumed, or already approved', async () => {
    prisma.sesionQr.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      servicio.aprobarQr('a'.repeat(43), { sub: 5 } as PayloadJwt),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('associates the QR request with the authenticated phone user', async () => {
    prisma.sesionQr.updateMany.mockResolvedValue({ count: 1 });
    const codigo = 'c'.repeat(43);

    await expect(
      servicio.aprobarQr(codigo, { sub: 8 } as PayloadJwt),
    ).resolves.toEqual({ estado: 'aprobado' });
    expect(prisma.sesionQr.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          codigoHash: createHash('sha256').update(codigo).digest('hex'),
        }),
        data: { aprobadoPor: 8 },
      }),
    );
  });

  it('issues a browser session once after an authenticated phone approves', async () => {
    const codigo = 'b'.repeat(43);
    prisma.sesionQr.findUnique.mockResolvedValue({
      expiraEn: new Date(Date.now() + 60_000),
      aprobadoPor: 5,
      consumidoEn: null,
    });
    prisma.sesionQr.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });
    prisma.usuario.findUnique.mockResolvedValue({
      idUsuario: 5,
      correo: 'cliente@example.com',
      nombre: 'Cliente',
      rol: 'cliente',
    });

    await expect(servicio.consultarQr(codigo)).resolves.toMatchObject({
      estado: 'autorizado',
      sesion: {
        access_token: 'token-de-prueba',
        usuario: { correo: 'cliente@example.com', nombre: 'Cliente' },
      },
    });
    await expect(servicio.consultarQr(codigo)).resolves.toEqual({
      estado: 'expirado',
    });
    expect(jwt.signAsync).toHaveBeenCalledTimes(1);
  });
});
