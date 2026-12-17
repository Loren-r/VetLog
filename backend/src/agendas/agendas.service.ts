import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

type AuthUser = { sub: number; rol: string; idCliente?: number };

export interface AgendaDto {
  idVeterinarian?: number;
  id_veterinario?: number;
  mes?: number;
  anio?: number;
  fechaApertura?: string;
  fecha_apertura?: string;
  fechaCierre?: string;
  fecha_cierre?: string;
  observacion?: string;
  observacion_correccion?: string;
}

export interface BlockDto {
  fecha?: string;
  horaInicio?: string;
  hora_inicio?: string;
  horaTermino?: string;
  hora_termino?: string;
  estado?: 'disponible' | 'reservado' | 'bloqueado' | 'Libre';
}

@Injectable()
export class AgendasService {
  constructor(private readonly prisma: PrismaService) {}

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

  private serializeAgenda(agenda: any) {
    const formatDate = (value: Date | null) =>
      value ? value.toISOString().slice(0, 10) : null;
    return {
      ...agenda,
      id_agenda: agenda.idAgenda,
      id_veterinario: agenda.idVeterinarian,
      periodo: `${agenda.anio}-${String(agenda.mes).padStart(2, '0')}`,
      fecha_apertura: formatDate(agenda.fechaApertura),
      fecha_cierre: formatDate(agenda.fechaCierre),
      observacion_correccion: agenda.observacion,
      bloques_registrados: agenda.availabilities?.length ?? 0,
    };
  }

  async findAll() {
    const agendas = await this.prisma.agenda.findMany({
      include: { veterinario: { include: { usuario: true } }, availabilities: true },
      orderBy: [{ anio: 'desc' }, { mes: 'desc' }],
    });
    return agendas.map((agenda: any) => ({
      ...this.serializeAgenda(agenda),
      veterinario_nombre: agenda.veterinario
        ? `${agenda.veterinario.usuario.nombreUsuario}${agenda.veterinario.usuario.apellidoUsuario ? ` ${agenda.veterinario.usuario.apellidoUsuario}` : ''}`
        : undefined,
    }));
  }

  async findOne(id: number) {
    const agenda = await this.prisma.agenda.findUnique({
      where: { idAgenda: id },
      include: { veterinario: { include: { usuario: true } }, availabilities: true },
    });
    if (!agenda) throw new NotFoundException('Agenda no encontrada');
    return this.serializeAgenda(agenda);
  }

  async create(dto: AgendaDto, user: AuthUser) {
    if (user.rol !== 'administrador') throw new ForbiddenException('No tiene permisos para esta acción');
    const idVeterinarian = Number(dto.idVeterinarian ?? dto.id_veterinario);
    const mes = Number(dto.mes);
    const anio = Number(dto.anio);
    const opening = dto.fechaApertura ?? dto.fecha_apertura;
    const closing = dto.fechaCierre ?? dto.fecha_cierre;
    if (!idVeterinarian || !mes || !anio) {
      throw new ConflictException('Debe completar los campos obligatorios');
    }
    if (mes < 1 || mes > 12) throw new ConflictException('Debe completar los campos obligatorios');
    const veterinarian = await this.prisma.veterinarian.findUnique({ where: { idVeterinarian } });
    if (!veterinarian) throw new NotFoundException('Veterinario no encontrado');

    try {
      const agenda = await this.prisma.agenda.create({
        data: {
          idVeterinarian,
          mes,
          anio,
          fechaApertura: opening ? this.date(opening) : null,
          fechaCierre: closing ? this.date(closing) : null,
          estado: 'abierta',
          observacion: (dto.observacion ?? dto.observacion_correccion)?.trim() || null,
        },
        include: { veterinario: { include: { usuario: true } }, availabilities: true },
      });
      return this.serializeAgenda(agenda);
    } catch (error: any) {
      if (error?.code === 'P2002') throw new ConflictException('La agenda ya existe');
      throw error;
    }
  }

  async approve(id: number, user: AuthUser) {
    if (user.rol !== 'administrador') throw new ForbiddenException('No tiene permisos para esta acción');
    const agenda = await this.prisma.agenda.findUnique({ where: { idAgenda: id } });
    if (!agenda) throw new NotFoundException('Agenda no encontrada');
    const updated = await this.prisma.agenda.update({
      where: { idAgenda: id },
      data: { estado: 'aprobada' },
    });
    return this.serializeAgenda(updated);
  }

  async updateDates(id: number, dto: { fecha_apertura?: string; fecha_cierre?: string; fechaApertura?: string; fechaCierre?: string }, user: AuthUser) {
    if (user.rol !== 'administrador') throw new ForbiddenException('No tiene permisos para esta acción');
    const agenda = await this.prisma.agenda.findUnique({ where: { idAgenda: id } });
    if (!agenda) throw new NotFoundException('Agenda no encontrada');
    const opening = dto.fecha_apertura ?? dto.fechaApertura;
    const closing = dto.fecha_cierre ?? dto.fechaCierre;
    if (!opening || !closing) throw new ConflictException('Debe completar los campos obligatorios');
    const updated = await this.prisma.agenda.update({ where: { idAgenda: id }, data: { fechaApertura: this.date(opening), fechaCierre: this.date(closing) } });
    return this.serializeAgenda(updated);
  }

  async correction(id: number, dto: { observacion?: string }, user: AuthUser) {
    if (user.rol !== 'administrador') throw new ForbiddenException('No tiene permisos para esta acción');
    const updated = await this.prisma.agenda.update({ where: { idAgenda: id }, data: { observacion: dto.observacion?.trim() || null, estado: 'abierta' } }).catch(() => { throw new NotFoundException('Agenda no encontrada'); });
    return this.serializeAgenda(updated);
  }

  async close(id: number, user: AuthUser) {
    if (user.rol !== 'administrador') throw new ForbiddenException('No tiene permisos para esta acción');
    const updated = await this.prisma.agenda.update({ where: { idAgenda: id }, data: { estado: 'cerrada', fechaCierre: new Date() } }).catch(() => { throw new NotFoundException('Agenda no encontrada'); });
    return this.serializeAgenda(updated);
  }

  async findBlocks(id: number, fecha?: string) {
    const agenda = await this.prisma.agenda.findUnique({ where: { idAgenda: id } });
    if (!agenda) throw new NotFoundException('Agenda no encontrada');
    const blocks = await this.prisma.availability.findMany({
      where: {
        idAgenda: id,
        ...(fecha ? { fecha: this.date(fecha) } : {}),
      },
      orderBy: [{ fecha: 'asc' }, { horaInicio: 'asc' }],
    });
    if (fecha && blocks.length === 0) {
      throw new ConflictException('No hay horas disponibles para los filtros seleccionados');
    }
    return blocks.map((block: any) => ({
      id_agenda: block.idAgenda,
      id_veterinario: block.idVeterinarian,
      fecha: block.fecha.toISOString().slice(0, 10),
      hora_inicio: block.horaInicio.toISOString().slice(11, 16),
      hora_termino: block.horaTermino.toISOString().slice(11, 16),
      estado: block.estado,
    }));
  }

  async createBlock(id: number, dto: BlockDto, user: AuthUser) {
    if (!['administrador', 'recepcionista'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const agenda = await this.prisma.agenda.findUnique({ where: { idAgenda: id } });
    if (!agenda) throw new NotFoundException('Agenda no encontrada');
    const fecha = dto.fecha;
    const start = dto.horaInicio ?? dto.hora_inicio;
    const end = dto.horaTermino ?? dto.hora_termino;
    if (!fecha || !start || !end) throw new ConflictException('Debe completar los campos obligatorios');

    const blockDate = this.date(fecha);
    const startTime = this.time(start);
    const endTime = this.time(end);
    if (endTime <= startTime) throw new ConflictException('Debe completar los campos obligatorios');

    try {
      const block = await this.prisma.availability.create({
        data: {
          idAgenda: id,
          idVeterinarian: agenda.idVeterinarian,
          fecha: blockDate,
          horaInicio: startTime,
          horaTermino: endTime,
          estado: dto.estado ?? 'disponible',
        },
      });
      return {
        id_agenda: block.idAgenda,
        id_veterinario: block.idVeterinarian,
        fecha: block.fecha.toISOString().slice(0, 10),
        hora_inicio: block.horaInicio.toISOString().slice(11, 16),
        hora_termino: block.horaTermino.toISOString().slice(11, 16),
        estado: block.estado,
      };
    } catch (error: any) {
      if (error?.code === 'P2002') throw new ConflictException('El horario seleccionado ya no está disponible');
      throw error;
    }
  }
}
