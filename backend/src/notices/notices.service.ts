import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

type AuthUser = { sub: number; rol: string; idCliente?: number };

export interface NoticeDto {
  tipo?: string;
  mensaje?: string;
  nroReserva?: number;
  nro_reserva?: number;
  idCliente?: number;
  id_cliente?: number;
  fecha?: string;
  hora?: string;
}

@Injectable()
export class NoticesService {
  constructor(private readonly prisma: PrismaService) {}

  private async getClientId(user: AuthUser) {
    if (user.idCliente) return user.idCliente;
    const client = await this.prisma.client.findUnique({ where: { idUsuario: user.sub }, select: { idCliente: true } });
    return client?.idCliente;
  }

  private combineDate(reservation: any) {
    const date = new Date(reservation.fecha);
    if (reservation.horaInicio) {
      date.setUTCHours(reservation.horaInicio.getUTCHours(), reservation.horaInicio.getUTCMinutes(), 0, 0);
    }
    return date;
  }

  async findAll(user: AuthUser, queryClient?: string) {
    let idCliente: number | undefined;
    if (user.rol === 'cliente') {
      idCliente = await this.getClientId(user);
      if (!idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
    } else if (['administrador', 'recepcionista'].includes(user.rol)) {
      idCliente = queryClient ? Number(queryClient) : undefined;
      if (queryClient && (!Number.isInteger(idCliente) || idCliente! <= 0)) throw new ConflictException('Debe ingresar un número válido');
    } else {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }

    const reservations = await this.prisma.reservation.findMany({
      where: idCliente ? { idCliente } : {},
      include: { mascota: true, veterinario: { include: { usuario: true } }, attention: true },
      orderBy: [{ fecha: 'desc' }, { horaInicio: 'desc' }],
    });

    return reservations.map((reservation: any) => {
      const scheduled = this.combineDate(reservation);
      const minutes = (scheduled.getTime() - Date.now()) / 60000;
      let tipo = 'confirmacion';
      let mensaje = 'Su reserva fue confirmada';
      if (reservation.estado === 'cancelada') {
        tipo = 'cancelacion';
        mensaje = 'Su reserva fue cancelada';
      } else if (reservation.motivoModificacion) {
        tipo = 'modificacion';
        mensaje = 'Su reserva fue modificada';
      } else if (minutes >= 0 && minutes <= 24 * 60) {
        tipo = 'recordatorio';
        mensaje = 'Recordatorio: su atención vence dentro de las próximas 24 horas';
      }
      return {
        nro_reserva: reservation.nroReserva,
        id_cliente: reservation.idCliente,
        id_mascota: reservation.idMascota,
        fecha: reservation.fecha.toISOString().slice(0, 10),
        hora_inicio: reservation.horaInicio.toISOString().slice(11, 16),
        estado: reservation.estado,
        tipo,
        mensaje,
        mascota: reservation.mascota,
      };
    });
  }

  async create(dto: NoticeDto, user: AuthUser) {
    let idCliente = dto.idCliente ?? dto.id_cliente;
    if (user.rol === 'cliente') {
      idCliente = await this.getClientId(user);
      if (!idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
    } else if (!['administrador', 'recepcionista'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const nroReserva = dto.nroReserva ?? dto.nro_reserva;
    if (nroReserva) {
      const reservation = await this.prisma.reservation.findFirst({
        where: { nroReserva, ...(idCliente ? { idCliente } : {}) },
        include: { mascota: true },
      });
      if (!reservation) throw new ConflictException('Reserva no encontrada');
    }
    if (!dto.tipo?.trim() && !dto.mensaje?.trim()) throw new ConflictException('Debe completar los campos obligatorios');
    return {
      id_cliente: idCliente,
      nro_reserva: nroReserva,
      tipo: dto.tipo?.trim() || 'recordatorio',
      mensaje: dto.mensaje?.trim() || 'Recordatorio de atención',
      fecha: dto.fecha,
      hora: dto.hora,
    };
  }
}
