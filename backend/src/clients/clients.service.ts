import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

export interface UpdateClientDto {
  nombre?: string;
  apellido?: string;
  correo?: string;
  telefono1?: string;
  telefono2?: string;
  correo2?: string;
  direccion?: string;
}

type AuthUser = { sub: number; rol: string; idCliente?: number };

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  private validateEmail(correo: string) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      throw new ConflictException('Formato de correo no válido');
    }
  }

  private validatePhone(telefono: string) {
    if (!/^\d+$/.test(telefono)) {
      throw new ConflictException('El teléfono solo debe contener números');
    }
    if (!/^\d{9}$/.test(telefono)) {
      throw new ConflictException('El teléfono debe tener 9 dígitos');
    }
  }

  async getMe(user: AuthUser) {
    if (!user.idCliente) throw new NotFoundException('Cliente no encontrado');
    return this.findById(user.idCliente, user);
  }

  async findById(idCliente: number, user: AuthUser) {
    if (
      user.rol !== 'administrador' &&
      user.rol !== 'recepcionista' &&
      user.idCliente !== idCliente
    ) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const cliente = await this.prisma.client.findUnique({
      where: { idCliente },
      include: {
        usuario: {
          select: {
            idUsuario: true,
            nombreUsuario: true,
            apellidoUsuario: true,
            correo: true,
            rol: true,
            estado: true,
            intentosFallidos: true,
            telefono: true,
            fechaIngreso: true,
          },
        },
      },
    });
    if (!cliente) throw new NotFoundException('Cliente no encontrado');
    return cliente;
  }

  async updateMe(user: AuthUser, dto: UpdateClientDto) {
    if (!user.idCliente) throw new NotFoundException('Cliente no encontrado');
    const cliente = await this.prisma.client.findUnique({
      where: { idCliente: user.idCliente },
      include: { usuario: true },
    });
    if (!cliente) throw new NotFoundException('Cliente no encontrado');

    if (dto.correo !== undefined) {
      const correo = dto.correo.trim().toLowerCase();
      if (!correo) throw new ConflictException('Debe completar los campos obligatorios');
      this.validateEmail(correo);
      if (correo !== cliente.usuario.correo) {
        const exists = await this.prisma.user.findUnique({ where: { correo } });
        if (exists) throw new ConflictException('El correo ya está registrado');
      }
    }
    if (dto.correo2 !== undefined && dto.correo2.trim()) {
      this.validateEmail(dto.correo2.trim().toLowerCase());
    }
    if (dto.telefono1 !== undefined) this.validatePhone(dto.telefono1.trim());
    if (dto.telefono2 !== undefined && dto.telefono2.trim()) {
      this.validatePhone(dto.telefono2.trim());
    }

    return this.prisma.$transaction(async (tx) => {
      if (
        dto.nombre !== undefined ||
        dto.apellido !== undefined ||
        dto.correo !== undefined
      ) {
        await tx.user.update({
          where: { idUsuario: cliente.idUsuario },
          data: {
            ...(dto.nombre !== undefined ? { nombreUsuario: dto.nombre.trim() } : {}),
            ...(dto.apellido !== undefined ? { apellidoUsuario: dto.apellido.trim() || null } : {}),
            ...(dto.correo !== undefined ? { correo: dto.correo.trim().toLowerCase(), telefono: dto.telefono1?.trim() ?? cliente.telefono1 } : {}),
          },
        });
      } else if (dto.telefono1 !== undefined) {
        await tx.user.update({
          where: { idUsuario: cliente.idUsuario },
          data: { telefono: dto.telefono1.trim() },
        });
      }
      return tx.client.update({
        where: { idCliente: user.idCliente },
        data: {
          ...(dto.telefono1 !== undefined ? { telefono1: dto.telefono1.trim() } : {}),
          ...(dto.telefono2 !== undefined ? { telefono2: dto.telefono2.trim() || null } : {}),
          ...(dto.correo2 !== undefined ? { correo2: dto.correo2.trim().toLowerCase() || null } : {}),
          ...(dto.direccion !== undefined ? { direccion: dto.direccion.trim() || null } : {}),
        },
        include: {
          usuario: {
            select: {
              idUsuario: true,
              nombreUsuario: true,
              apellidoUsuario: true,
              correo: true,
              rol: true,
              estado: true,
              intentosFallidos: true,
              telefono: true,
              fechaIngreso: true,
            },
          },
        },
      });
    });
  }
}
