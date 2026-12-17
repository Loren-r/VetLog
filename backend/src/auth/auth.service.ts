import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma.service.js';

export interface LoginDto {
  correo: string;
  password: string;
}

export interface RegisterClientDto {
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
  direccion: string;
  password: string;
  aceptaPrivacidad: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private async createSession(usuario: {
    idUsuario: number;
    correo: string;
    nombreUsuario: string;
    apellidoUsuario: string | null;
    rol: string;
  }) {
    const cliente =
      usuario.rol === 'cliente'
        ? await this.prisma.client.findUnique({
            where: { idUsuario: usuario.idUsuario },
            select: { idCliente: true },
          })
        : null;

    const payload = {
      sub: usuario.idUsuario,
      correo: usuario.correo,
      rol: usuario.rol,
      idCliente: cliente?.idCliente,
    };
    return {
      accessToken: await this.jwt.signAsync(payload),
      usuario: {
        idUsuario: usuario.idUsuario,
        correo: usuario.correo,
        nombreCompleto: `${usuario.nombreUsuario}${usuario.apellidoUsuario ? ` ${usuario.apellidoUsuario}` : ''}`,
        rol: usuario.rol,
        idCliente: cliente?.idCliente,
      },
    };
  }

  async login(dto: LoginDto) {
    if (!dto.correo?.trim() || !dto.password?.trim()) {
      throw new UnauthorizedException('Debe ingresar correo y contraseña');
    }

    const correo = dto.correo.trim().toLowerCase();
    const usuario = await this.prisma.user.findUnique({ where: { correo } });
    if (!usuario) {
      throw new UnauthorizedException(
        'Correo o contraseña incorrectos. Revisa tus credenciales',
      );
    }
    if (usuario.estado === 'Bloqueada') {
      throw new UnauthorizedException('Cuenta bloqueada');
    }
    if (usuario.estado === 'Inactivo') {
      throw new UnauthorizedException(
        'Cuenta inactiva, contacte al administrador',
      );
    }

    const passwordValid = await bcrypt.compare(dto.password, usuario.passwordHash);
    if (!passwordValid) {
      const intentosFallidos = usuario.intentosFallidos + 1;
      await this.prisma.user.update({
        where: { idUsuario: usuario.idUsuario },
        data: {
          intentosFallidos,
          estado: intentosFallidos >= 5 ? 'Bloqueada' : usuario.estado,
        },
      });
      throw new UnauthorizedException(
        intentosFallidos >= 5
          ? 'Cuenta bloqueada por intentos fallidos'
          : 'Correo o contraseña incorrectos. Revisa tus credenciales',
      );
    }

    await this.prisma.user.update({
      where: { idUsuario: usuario.idUsuario },
      data: { intentosFallidos: 0 },
    });
    return this.createSession(usuario);
  }

  async registerClient(dto: RegisterClientDto) {
    if (
      !dto.nombre?.trim() ||
      !dto.apellido?.trim() ||
      !dto.telefono?.trim() ||
      !dto.correo?.trim() ||
      !dto.direccion?.trim() ||
      !dto.password?.trim()
    ) {
      throw new ConflictException('Debe completar los campos obligatorios');
    }
    if (!dto.aceptaPrivacidad) {
      throw new ConflictException(
        'Debe aceptar el aviso de privacidad para continuar',
      );
    }

    const correo = dto.correo.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      throw new ConflictException('Formato de correo no válido');
    }
    if (!/^\d+$/.test(dto.telefono.trim())) {
      throw new ConflictException('El teléfono solo debe contener números');
    }
    if (!/^\d{9}$/.test(dto.telefono.trim())) {
      throw new ConflictException('El teléfono debe tener 9 dígitos');
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(dto.password)) {
      throw new ConflictException(
        'La contraseña no cumple los requisitos de seguridad',
      );
    }

    const existing = await this.prisma.user.findUnique({ where: { correo } });
    if (existing) {
      throw new ConflictException('El correo ya está registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const usuario = await this.prisma.user.create({
      data: {
        nombreUsuario: dto.nombre.trim(),
        apellidoUsuario: dto.apellido.trim(),
        correo,
        passwordHash,
        rol: 'cliente',
        telefono: dto.telefono.trim(),
        fechaIngreso: new Date(),
        cliente: {
          create: {
            telefono1: dto.telefono.trim(),
            direccion: dto.direccion.trim(),
            tieneCuentaWeb: true,
          },
        },
      },
    });

    await this.prisma.auditRecord.create({
      data: {
        idUsuario: usuario.idUsuario,
        usuarioCorreo: correo,
        modulo: 'Clientes',
        accion: 'Crear',
        elemento: `Cliente ${correo}`,
        detalle: `Autorregistro web de ${dto.nombre.trim()} ${dto.apellido.trim()}`,
      },
    });

    const session = await this.createSession(usuario);
    return { ...session, mensaje: 'Registro exitoso' };
  }
}
