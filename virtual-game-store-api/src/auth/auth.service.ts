import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { Usuario, PayloadJwt } from './dominio/usuario';
import { LoginDto, RegistroDto, TokenDto } from './dto/auth.dto';
import { JwtService } from '@nestjs/jwt'; // firma los tokens (lo da JwtModule)
import * as bcrypt from 'bcryptjs';
import { USUARIO_REPOSITORY } from 'src/usuarios/usuarios.tokens';
import type { UsuarioRepository } from './dominio/usuario.reporitory';
import { PrismaService } from '../prisma/prisma.service';
import { createHash, randomBytes } from 'node:crypto';

const VUELTAS = 10;
const VIGENCIA_QR_MS = 2 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    @Inject(USUARIO_REPOSITORY) private readonly repo: UsuarioRepository, // por el token
    private readonly jwt: JwtService, // por la clase
    private readonly prisma: PrismaService,
  ) {}

  async registrar(dto: RegistroDto): Promise<TokenDto> {
    // En el registro SI se puede decir que el correo existe: la persona
    // necesita saberlo para iniciar sesion en su lugar.
    if (await this.repo.buscarPorCorreo(dto.correo)) {
      throw new ConflictException('Ese correo ya esta registrado'); // 409
    }
    const usuario = await this.repo.guardar({
      nombre: dto.nombre,
      correo: dto.correo,
      passwordHash: await bcrypt.hash(dto.password, VUELTAS), // el hash, ANTES de guardar
      rol: dto.rol ?? 'cliente', // por omision, miembro
    });
    return this.firmar(usuario); // quien se registra ya queda con sesion
  }

  async login(dto: LoginDto): Promise<TokenDto> {
    const usuario = await this.repo.buscarPorCorreo(dto.correo);
    // El MISMO mensaje en los dos casos. Si fueran distintos, cualquiera
    // averigua que correos existen probando uno por uno.
    const generico = new UnauthorizedException('Credenciales invalidas'); // 401
    if (!usuario) throw generico;
    // compare() no "descifra": vuelve a calcular el hash y lo compara.
    if (!(await bcrypt.compare(dto.password, usuario.passwordHash)))
      throw generico;
    return this.firmar(usuario);
  }

  async iniciarQr(): Promise<{ codigo: string; expiraEn: Date }> {
    const ahora = new Date();
    const codigo = randomBytes(32).toString('base64url');
    const expiraEn = new Date(ahora.getTime() + VIGENCIA_QR_MS);

    await this.prisma.sesionQr.deleteMany({
      where: {
        OR: [{ expiraEn: { lte: ahora } }, { consumidoEn: { not: null } }],
      },
    });
    await this.prisma.sesionQr.create({
      data: { codigoHash: this.hashCodigo(codigo), expiraEn },
    });

    return { codigo, expiraEn };
  }

  async aprobarQr(
    codigo: string,
    usuario: PayloadJwt,
  ): Promise<{ estado: 'aprobado' }> {
    const resultado = await this.prisma.sesionQr.updateMany({
      where: {
        codigoHash: this.hashCodigo(codigo),
        expiraEn: { gt: new Date() },
        aprobadoPor: null,
        consumidoEn: null,
      },
      data: { aprobadoPor: usuario.sub },
    });

    if (resultado.count !== 1) {
      throw new ConflictException('El código QR expiró o ya fue utilizado');
    }

    return { estado: 'aprobado' };
  }

  async consultarQr(codigo: string) {
    const codigoHash = this.hashCodigo(codigo);
    const solicitud = await this.prisma.sesionQr.findUnique({
      where: { codigoHash },
    });
    if (
      !solicitud ||
      solicitud.expiraEn <= new Date() ||
      solicitud.consumidoEn
    ) {
      return { estado: 'expirado' as const };
    }
    if (solicitud.aprobadoPor === null) {
      return { estado: 'pendiente' as const };
    }

    const consumida = await this.prisma.sesionQr.updateMany({
      where: {
        codigoHash,
        aprobadoPor: solicitud.aprobadoPor,
        expiraEn: { gt: new Date() },
        consumidoEn: null,
      },
      data: { consumidoEn: new Date() },
    });
    if (consumida.count !== 1) {
      return { estado: 'expirado' as const };
    }

    const usuario = await this.prisma.usuario.findUnique({
      where: { idUsuario: solicitud.aprobadoPor },
      select: { idUsuario: true, correo: true, nombre: true, rol: true },
    });
    if (!usuario) {
      throw new UnauthorizedException('No se encontró la cuenta autorizada');
    }

    return {
      estado: 'autorizado' as const,
      sesion: await this.firmar(usuario),
    };
  }

  private hashCodigo(codigo: string): string {
    return createHash('sha256').update(codigo).digest('hex');
  }

  // Arma el payload y lo firma con JWT_SECRET.
  private async firmar(
    usuario: Pick<Usuario, 'idUsuario' | 'correo' | 'rol' | 'nombre'>,
  ): Promise<TokenDto> {
    const payload: PayloadJwt = {
      sub: usuario.idUsuario,
      correo: usuario.correo,
      rol: usuario.rol,
    };
    return {
      access_token: await this.jwt.signAsync(payload), // header.payload.firma
      token_type: 'Bearer',
      expires_in: 3600, // 1 hora, igual que en auth.module.ts
      usuario: {
        correo: usuario.correo,
        nombre: usuario.nombre,
        rol: usuario.rol,
      },
    };
  }
}
