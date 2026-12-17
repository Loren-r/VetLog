import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

type AuthUser = { sub: number; rol: string; idCliente?: number };

export interface ReservationDto {
  idAgenda?: number;
  id_agenda?: number;
  idVeterinarian?: number;
  id_veterinario?: number;
  idEspecialidad?: number;
  id_especialidad?: number;
  fecha?: string;
  horaInicio?: string;
  hora_inicio?: string;
  horaTermino?: string;
  hora_termino?: string;
  idCliente?: number;
  id_cliente?: number;
  idMascota?: number;
  id_mascota?: number;
  canal?: string;
  motivo?: string;
  motivoModificacion?: string;
  motivo_modificacion?: string;
}

@Injectable()
export class ReservationsService {
  constructor(private readonly prisma: PrismaService) {}

  private today() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  private date(value: string) {
    const parsed = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime())) throw new ConflictException('Debe completar los campos obligatorios');
    return parsed;
  }

  private time(value: string) {
    if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value)) {
      throw new ConflictException('Debe completar los campos obligatorios');
    }
    return new Date(`1970-01-01T${value.length === 5 ? `${value}:00` : value}.000Z`);
  }

  private timeText(value: Date) {
    return value.toISOString().slice(11, 16);
  }

  private dateText(value: Date) {
    return value.toISOString().slice(0, 10);
  }

  private normalizeChannel(value?: string) {
    const normalized = value?.trim().toLowerCase();
    if (normalized === 'web' || normalized === 'online') return 'web';
    if (normalized === 'presencial') return 'presencial';
    if (normalized === 'telefonica' || normalized === 'telefónica' || normalized === 'telefonico') {
      return 'telefonica';
    }
    throw new ConflictException('Debe completar los campos obligatorios');
  }

  private validateFuture(fecha: Date, horaInicio?: Date) {
    if (fecha < this.today()) throw new ConflictException('La fecha no puede ser anterior a la fecha actual');
    if (fecha.getTime() === this.today().getTime() && horaInicio) {
      const now = new Date();
      const scheduled = new Date(fecha);
      scheduled.setUTCHours(horaInicio.getUTCHours(), horaInicio.getUTCMinutes(), 0, 0);
      if (scheduled.getTime() <= now.getTime()) {
        throw new ConflictException('El horario seleccionado ya pasó');
      }
    }
  }

  private serialize(reservation: any) {
    return {
      ...reservation,
      nro_reserva: reservation.nroReserva,
      id_agenda: reservation.idAgenda,
      id_veterinario: reservation.idVeterinarian,
      fecha: this.dateText(reservation.fecha),
      hora_inicio: this.timeText(reservation.horaInicio),
      hora_termino: this.timeText(reservation.horaTermino),
      id_cliente: reservation.idCliente,
      id_mascota: reservation.idMascota,
      fecha_reserva: reservation.fechaReserva?.toISOString(),
      canal: reservation.canal,
      motivo_modificacion: reservation.motivoModificacion,
      motivo_cancelacion: reservation.motivoCancelacion,
    };
  }

  private async getClientId(user: AuthUser) {
    if (user.idCliente) return user.idCliente;
    const client = await this.prisma.client.findUnique({
      where: { idUsuario: user.sub },
      select: { idCliente: true },
    });
    return client?.idCliente;
  }

  private reservationInclude() {
    return {
      mascota: { include: { especie: true } },
      cliente: { include: { usuario: true } },
      veterinario: { include: { usuario: true, specialties: { include: { especialidad: true } } } },
      attention: true,
    };
  }

  async findAll(
    user: AuthUser,
    filters: { fecha?: string; idVeterinarian?: string; id_veterinario?: string; idEspecialidad?: string; id_especialidad?: string },
  ) {
    const where: any = {};
    if (filters.fecha) where.fecha = this.date(filters.fecha);
    const idVeterinarian = Number(filters.idVeterinarian ?? filters.id_veterinario);
    const idEspecialidad = Number(filters.idEspecialidad ?? filters.id_especialidad);
    if (idVeterinarian) where.idVeterinarian = idVeterinarian;
    if (idEspecialidad) {
      where.veterinario = { specialties: { some: { idEspecialidad } } };
    }

    if (user.rol === 'cliente') {
      const idCliente = await this.getClientId(user);
      if (!idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
      where.idCliente = idCliente;
    } else if (user.rol === 'veterinario') {
      const veterinarian = await this.prisma.veterinarian.findUnique({ where: { idUsuario: user.sub } });
      if (!veterinarian) return [];
      where.idVeterinarian = veterinarian.idVeterinarian;
    } else if (user.rol !== 'administrador' && user.rol !== 'recepcionista') {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }

    const reservations = await this.prisma.reservation.findMany({
      where,
      include: this.reservationInclude(),
      orderBy: [{ fecha: 'asc' }, { horaInicio: 'asc' }],
    });
    return reservations.map((reservation: any) => {
      const serialized = this.serialize(reservation);
      return {
        ...serialized,
        mascota_nombre: reservation.mascota?.nombreMascota,
        tutor_nombre: reservation.cliente
          ? `${reservation.cliente.usuario.nombreUsuario}${reservation.cliente.usuario.apellidoUsuario ? ` ${reservation.cliente.usuario.apellidoUsuario}` : ''}`
          : undefined,
        veterinario_nombre: reservation.veterinario
          ? `${reservation.veterinario.usuario.nombreUsuario}${reservation.veterinario.usuario.apellidoUsuario ? ` ${reservation.veterinario.usuario.apellidoUsuario}` : ''}`
          : undefined,
      };
    });
  }

  private async findByNro(nroReserva: number) {
    const reservation = await this.prisma.reservation.findFirst({
      where: { nroReserva },
      include: this.reservationInclude(),
    });
    if (!reservation) throw new NotFoundException('Reserva no encontrada');
    return reservation as any;
  }

  private isVigent(reservation: any) {
    return ['pendiente', 'confirmada', 'Llegada_confirmada'].includes(reservation.estado);
  }

  private async nextReservationNumber() {
    const last = await this.prisma.reservation.findFirst({
      orderBy: { nroReserva: 'desc' },
      select: { nroReserva: true },
    });
    return (last?.nroReserva ?? 0) + 1;
  }

  async create(dto: ReservationDto, user: AuthUser) {
    let idCliente = Number(dto.idCliente ?? dto.id_cliente);
    if (user.rol === 'cliente') {
      idCliente = (await this.getClientId(user)) ?? 0;
      if (!idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
    } else if (!['administrador', 'recepcionista'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const idMascota = Number(dto.idMascota ?? dto.id_mascota);
    const idAgenda = Number(dto.idAgenda ?? dto.id_agenda);
    const fecha = dto.fecha;
    const horaInicio = dto.horaInicio ?? dto.hora_inicio;
    const horaTermino = dto.horaTermino ?? dto.hora_termino;
    if (!idCliente || !idMascota || !idAgenda || !fecha || !horaInicio) {
      throw new ConflictException('Debe completar los campos obligatorios');
    }
    const canal = this.normalizeChannel(dto.canal);
    const reservationDate = this.date(fecha);
    const startTime = this.time(horaInicio);
    const endTime = horaTermino ? this.time(horaTermino) : new Date(startTime.getTime() + 30 * 60 * 1000);
    if (endTime <= startTime) throw new ConflictException('Debe completar los campos obligatorios');
    this.validateFuture(reservationDate, startTime);

    const ownership = await this.prisma.ownership.findUnique({
      where: { idCliente_idMascota: { idCliente, idMascota } },
    });
    if (!ownership || ownership.estado !== 'Activo') {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const agenda = await this.prisma.agenda.findUnique({ where: { idAgenda } });
    if (!agenda || agenda.estado !== 'aprobada') {
      throw new ConflictException('No hay horas disponibles para los filtros seleccionados');
    }

    const availability = await this.prisma.availability.findUnique({
      where: {
        idAgenda_idVeterinarian_fecha_horaInicio_horaTermino: {
          idAgenda,
          idVeterinarian: agenda.idVeterinarian,
          fecha: reservationDate,
          horaInicio: startTime,
          horaTermino: endTime,
        },
      },
    });
    if (!availability || !['disponible', 'Libre'].includes(availability.estado)) {
      throw new ConflictException('El horario seleccionado ya no está disponible');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.availability.updateMany({
        where: {
          idAgenda,
          idVeterinarian: agenda.idVeterinarian,
          fecha: reservationDate,
          horaInicio: startTime,
          horaTermino: endTime,
          estado: { in: ['disponible', 'Libre'] as any },
        },
        data: { estado: 'reservado' },
      });
      if (updated.count !== 1) throw new ConflictException('El horario seleccionado ya no está disponible');

      const nroReserva = await this.nextReservationNumber();
      const reservation = await tx.reservation.create({
        data: {
          nroReserva,
          idAgenda,
          idVeterinarian: agenda.idVeterinarian,
          fecha: reservationDate,
          horaInicio: startTime,
          horaTermino: endTime,
          idCliente,
          idMascota,
          canal: canal as any,
          motivo: dto.motivo?.trim() || null,
          estado: 'confirmada',
        },
        include: this.reservationInclude(),
      });
      return this.serialize(reservation);
    });
  }

  async reprogram(nroReserva: number, dto: ReservationDto, user: AuthUser) {
    if (!['cliente', 'administrador', 'recepcionista'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const motive = dto.motivoModificacion ?? dto.motivo_modificacion ?? dto.motivo;
    if (!motive?.trim()) throw new ConflictException('Debe indicar el motivo');
    const reservation = await this.findByNro(nroReserva);
    if (user.rol === 'cliente') {
      const idCliente = await this.getClientId(user);
      if (reservation.idCliente !== idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
    }
    if (!this.isVigent(reservation)) {
      throw new ConflictException('Solo se pueden modificar o cancelar reservas vigentes');
    }

    const idAgenda = Number(dto.idAgenda ?? dto.id_agenda);
    const fecha = dto.fecha;
    const startText = dto.horaInicio ?? dto.hora_inicio;
    const endText = dto.horaTermino ?? dto.hora_termino;
    if (!idAgenda || !fecha || !startText) throw new ConflictException('Debe completar los campos obligatorios');
    const reservationDate = this.date(fecha);
    const startTime = this.time(startText);
    const endTime = endText ? this.time(endText) : new Date(startTime.getTime() + 30 * 60 * 1000);
    this.validateFuture(reservationDate, startTime);

    const agenda = await this.prisma.agenda.findUnique({ where: { idAgenda } });
    if (!agenda || agenda.estado !== 'aprobada') {
      throw new ConflictException('El horario seleccionado ya no está disponible');
    }

    return this.prisma.$transaction(async (tx) => {
      const target = await tx.availability.findUnique({
        where: {
          idAgenda_idVeterinarian_fecha_horaInicio_horaTermino: {
            idAgenda,
            idVeterinarian: agenda.idVeterinarian,
            fecha: reservationDate,
            horaInicio: startTime,
            horaTermino: endTime,
          },
        },
      });
      if (!target || !['disponible', 'Libre'].includes(target.estado)) {
        throw new ConflictException('El horario seleccionado ya no está disponible');
      }

      await tx.availability.updateMany({
        where: {
          idAgenda: reservation.idAgenda,
          idVeterinarian: reservation.idVeterinarian,
          fecha: reservation.fecha,
          horaInicio: reservation.horaInicio,
          horaTermino: reservation.horaTermino,
        },
        data: { estado: 'disponible' },
      });
      const claimed = await tx.availability.updateMany({
        where: {
          idAgenda,
          idVeterinarian: agenda.idVeterinarian,
          fecha: reservationDate,
          horaInicio: startTime,
          horaTermino: endTime,
          estado: { in: ['disponible', 'Libre'] as any },
        },
        data: { estado: 'reservado' },
      });
      if (claimed.count !== 1) throw new ConflictException('El horario seleccionado ya no está disponible');

      const updated = await tx.reservation.update({
        where: { nroReserva_idAgenda: { nroReserva, idAgenda: reservation.idAgenda } },
        data: {
          idAgenda,
          idVeterinarian: agenda.idVeterinarian,
          fecha: reservationDate,
          horaInicio: startTime,
          horaTermino: endTime,
          motivoModificacion: motive.trim(),
        },
        include: this.reservationInclude(),
      });
      return this.serialize(updated);
    });
  }

  async cancel(nroReserva: number, dto: ReservationDto, user: AuthUser) {
    if (!['cliente', 'administrador', 'recepcionista'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    if (!dto.motivo?.trim()) throw new ConflictException('Debe indicar el motivo');
    const reservation = await this.findByNro(nroReserva);
    if (user.rol === 'cliente') {
      const idCliente = await this.getClientId(user);
      if (reservation.idCliente !== idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
    }
    if (!this.isVigent(reservation)) {
      throw new ConflictException('Solo se pueden modificar o cancelar reservas vigentes');
    }
    return this.prisma.$transaction(async (tx) => {
      await tx.availability.updateMany({
        where: {
          idAgenda: reservation.idAgenda,
          idVeterinarian: reservation.idVeterinarian,
          fecha: reservation.fecha,
          horaInicio: reservation.horaInicio,
          horaTermino: reservation.horaTermino,
        },
        data: { estado: 'disponible' },
      });
      const updated = await tx.reservation.update({
        where: { nroReserva_idAgenda: { nroReserva, idAgenda: reservation.idAgenda } },
        data: { estado: 'cancelada', motivoCancelacion: dto.motivo!.trim() },
        include: this.reservationInclude(),
      });
      return this.serialize(updated);
    });
  }

  async arrival(nroReserva: number, user: AuthUser) {
    if (!['administrador', 'recepcionista', 'veterinario'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const reservation = await this.findByNro(nroReserva);
    if (reservation.estado === 'cancelada') {
      throw new ConflictException('Solo se pueden modificar o cancelar reservas vigentes');
    }
    if (reservation.attention?.horaLlegada || reservation.estado === 'Llegada_confirmada') {
      throw new ConflictException('La llegada ya fue registrada');
    }
    if (reservation.fecha.getTime() !== this.today().getTime()) {
      throw new ConflictException('Solo se pueden confirmar llegadas de reservas del día');
    }

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.attention.findUnique({
        where: { nroReserva_idAgenda: { nroReserva, idAgenda: reservation.idAgenda } },
      });
      if (existing?.horaLlegada) throw new ConflictException('La llegada ya fue registrada');
      const now = new Date();
      const arrivalTime = new Date(`1970-01-01T${now.toISOString().slice(11, 19)}.000Z`);
      if (existing) {
        await tx.attention.update({
          where: { idAtencion: existing.idAtencion },
          data: { horaLlegada: arrivalTime },
        });
      } else {
        await tx.attention.create({
          data: {
            nroReserva,
            idAgenda: reservation.idAgenda,
            idMascota: reservation.idMascota,
            fecha: reservation.fecha,
            horaLlegada: arrivalTime,
          },
        });
      }
      const updated = await tx.reservation.update({
        where: { nroReserva_idAgenda: { nroReserva, idAgenda: reservation.idAgenda } },
        data: { estado: 'Llegada_confirmada' },
        include: this.reservationInclude(),
      });
      return { ...this.serialize(updated), mensaje: 'Reserva confirmada' };
    });
  }

  async noShow(nroReserva: number, user: AuthUser) {
    if (!['administrador', 'recepcionista', 'veterinario'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const reservation = await this.findByNro(nroReserva);
    if (reservation.attention?.horaLlegada || reservation.estado === 'Llegada_confirmada') {
      throw new ConflictException('El paciente ya registró su llegada');
    }
    if (!this.isVigent(reservation)) {
      throw new ConflictException('Solo se pueden modificar o cancelar reservas vigentes');
    }
    const scheduled = new Date(reservation.fecha);
    scheduled.setUTCHours(reservation.horaInicio.getUTCHours(), reservation.horaInicio.getUTCMinutes(), 0, 0);
    if (new Date() < scheduled) {
      throw new ConflictException('No se puede marcar inasistencia antes de la hora agendada');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.availability.updateMany({
        where: {
          idAgenda: reservation.idAgenda,
          idVeterinarian: reservation.idVeterinarian,
          fecha: reservation.fecha,
          horaInicio: reservation.horaInicio,
          horaTermino: reservation.horaTermino,
        },
        data: { estado: 'disponible' },
      });
      const updated = await tx.reservation.update({
        where: { nroReserva_idAgenda: { nroReserva, idAgenda: reservation.idAgenda } },
        data: { estado: 'no_asiste' },
        include: this.reservationInclude(),
      });
      return this.serialize(updated);
    });
  }
}
