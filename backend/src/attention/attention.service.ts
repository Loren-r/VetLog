import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

type AuthUser = { sub: number; rol: string; idCliente?: number };

export interface AttentionDto {
  nroReserva?: number;
  nro_reserva?: number;
  idAgenda?: number;
  id_agenda?: number;
  idMascota?: number;
  id_mascota?: number;
  pesoActual?: number;
  peso_actual?: number;
  temperatura?: number;
  observaciones?: string;
  diagnostico?: string;
  tratamiento?: string;
  servicios?: Array<{ idServicio?: number; id_servicio?: number; cantidad?: number; diagnostico?: string; tratamiento?: string; insumos?: any[] }>;
  details?: Array<{ idServicio?: number; id_servicio?: number; cantidad?: number; diagnostico?: string; tratamiento?: string; insumos?: any[] }>;
  insumos?: Array<{ idInsumo?: number; id_insumo?: number; cantidad?: number; idServicio?: number; id_servicio?: number }>;
  personal?: Array<{ idUsuario?: number; id_usuario?: number; funcion?: string }>;
}

@Injectable()
export class AttentionService {
  constructor(private readonly prisma: PrismaService) {}

  private number(value: unknown): number | undefined {
    if (value === '' || value === null || value === undefined) return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }

  private include() {
    return {
      reservation: { include: { cliente: { include: { usuario: true } }, mascota: { include: { especie: true } }, veterinario: { include: { usuario: true } } } },
      details: { include: { service: true, supplies: { include: { supply: true } } } },
      staff: { include: { usuario: true } },
      charge: true,
    };
  }

  private serialize(attention: any) {
    return {
      ...attention,
      id_atencion: attention.idAtencion,
      nro_reserva: attention.nroReserva,
      id_agenda: attention.idAgenda,
      id_mascota: attention.idMascota,
      peso_actual: attention.pesoActual?.toString(),
    };
  }

  async findAll(user: AuthUser) {
    const where: any = {};
    if (user.rol === 'cliente') {
      const client = await this.prisma.client.findUnique({ where: { idUsuario: user.sub }, select: { idCliente: true } });
      if (!client) throw new ForbiddenException('No tiene permisos para esta acción');
      where.reservation = { idCliente: client.idCliente };
    } else if (user.rol === 'veterinario') {
      const vet = await this.prisma.veterinarian.findUnique({ where: { idUsuario: user.sub }, select: { idVeterinarian: true } });
      if (!vet) return [];
      where.reservation = { idVeterinarian: vet.idVeterinarian };
    } else if (!['administrador', 'recepcionista'].includes(user.rol)) {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    const rows = await this.prisma.attention.findMany({ where, include: this.include(), orderBy: { idAtencion: 'desc' } });
    return rows.map((row) => this.serialize(row));
  }

  async findOne(id: number, user: AuthUser) {
    if (!Number.isInteger(id) || id <= 0) throw new ConflictException('Debe ingresar un número válido');
    const row = await this.prisma.attention.findUnique({ where: { idAtencion: id }, include: this.include() });
    if (!row) throw new NotFoundException('Atención no encontrada');
    if (user.rol === 'cliente') {
      const client = await this.prisma.client.findUnique({ where: { idUsuario: user.sub }, select: { idCliente: true } });
      if (!client || (row as any).reservation.idCliente !== client.idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
    }
    return this.serialize(row);
  }

  async create(dto: AttentionDto, user: AuthUser) {
    const nroReserva = this.number(dto.nroReserva ?? dto.nro_reserva);
    const idAgenda = this.number(dto.idAgenda ?? dto.id_agenda);
    const idMascota = this.number(dto.idMascota ?? dto.id_mascota);
    if (!nroReserva || !idAgenda) throw new ConflictException('Debe completar los campos obligatorios');

    const reservation = await this.prisma.reservation.findUnique({
      where: { nroReserva_idAgenda: { nroReserva, idAgenda } },
    });
    if (!reservation) throw new NotFoundException('Reserva no encontrada');
    if (reservation.estado === 'cancelada') throw new ConflictException('Solo se pueden modificar o cancelar reservas vigentes');
    const existing = await this.prisma.attention.findUnique({ where: { nroReserva_idAgenda: { nroReserva, idAgenda } } });
    if (existing) throw new ConflictException('La atención ya fue registrada');

    const peso = this.number(dto.pesoActual ?? dto.peso_actual);
    const temperatura = this.number(dto.temperatura);
    if (dto.pesoActual !== undefined && peso === undefined) throw new ConflictException('Debe ingresar un número válido');
    if (dto.temperatura !== undefined && temperatura === undefined) throw new ConflictException('Debe ingresar un número válido');

    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const attentionTime = new Date(`1970-01-01T${now.toISOString().slice(11, 19)}.000Z`);
      const attention = await tx.attention.create({
        data: {
          nroReserva,
          idAgenda,
          idMascota: idMascota ?? reservation.idMascota,
          horaAtencion: attentionTime,
          pesoActual: peso as any,
          temperatura: temperatura as any,
          observaciones: dto.observaciones?.trim() || null,
        },
      });

      const details = dto.servicios ?? dto.details ?? [];
      for (const item of details) {
        const idServicio = this.number(item.idServicio ?? item.id_servicio);
        const cantidad = this.number(item.cantidad);
        if (!idServicio || !cantidad || cantidad <= 0) throw new ConflictException('Debe ingresar un número válido');
        const service = await tx.service.findUnique({ where: { idServicio } });
        if (!service || service.estado !== 'Activo') throw new ConflictException('Debe completar los campos obligatorios');
        await tx.attentionDetail.create({
          data: {
            idAtencion: attention.idAtencion,
            idServicio,
            cantidad,
            valorUnitario: service.valorUnitario,
            diagnostico: item.diagnostico ?? dto.diagnostico ?? null,
            tratamiento: item.tratamiento ?? dto.tratamiento ?? null,
          },
        });
        const insumos = item.insumos ?? dto.insumos?.filter((s) => !this.number(s.idServicio ?? s.id_servicio) || this.number(s.idServicio ?? s.id_servicio) === idServicio) ?? [];
        for (const supplyItem of insumos) {
          const idInsumo = this.number(supplyItem.idInsumo ?? supplyItem.id_insumo);
          const supplyQuantity = this.number(supplyItem.cantidad);
          if (!idInsumo || !supplyQuantity || supplyQuantity <= 0) throw new ConflictException('Debe ingresar un número válido');
          const supply = await tx.supply.findUnique({ where: { idInsumo } });
          if (!supply) throw new ConflictException('Debe completar los campos obligatorios');
          await tx.supplyAttentionDetail.create({
            data: { idAtencion: attention.idAtencion, idServicio, idInsumo, cantidad: supplyQuantity, valorUnitario: supply.valorUnitario },
          });
        }
      }

      const staff = dto.personal ?? [];
      for (const member of staff) {
        const idUsuario = this.number(member.idUsuario ?? member.id_usuario);
        if (!idUsuario) throw new ConflictException('Debe ingresar un número válido');
        await tx.attendanceStaff.create({ data: { idAtencion: attention.idAtencion, idUsuario, funcion: member.funcion ?? null } });
      }
      if (!staff.length) {
        const vet = await tx.veterinarian.findUnique({ where: { idUsuario: user.sub } });
        if (vet) await tx.attendanceStaff.create({ data: { idAtencion: attention.idAtencion, idUsuario: user.sub, funcion: 'veterinario' } });
      }
      return tx.attention.findUnique({ where: { idAtencion: attention.idAtencion }, include: this.include() }).then((row) => this.serialize(row));
    });
  }

  async updateRecord(id: number, dto: AttentionDto, user: AuthUser) {
    if (!Number.isInteger(id) || id <= 0) throw new ConflictException('Debe ingresar un número válido');
    const attention = await this.prisma.attention.findUnique({ where: { idAtencion: id } });
    if (!attention) throw new NotFoundException('Atención no encontrada');
    if (attention.estado === 'cerrada') throw new ConflictException('La atención ya fue cerrada');
    const diagnostico = dto.diagnostico?.trim();
    const tratamiento = dto.tratamiento?.trim();
    if (!dto.diagnostico && !dto.tratamiento && !dto.observaciones) throw new ConflictException('Debe completar los campos obligatorios');
    const updated = await this.prisma.$transaction(async (tx) => {
      if (diagnostico || tratamiento) {
        await tx.attentionDetail.updateMany({
          where: { idAtencion: id },
          data: {
            ...(diagnostico ? { diagnostico } : {}),
            ...(tratamiento ? { tratamiento } : {}),
          },
        });
      }
      return tx.attention.update({
        where: { idAtencion: id },
        data: dto.observaciones ? { observaciones: dto.observaciones.trim() } : {},
        include: this.include(),
      });
    });
    return this.serialize(updated);
  }

  async inclose(id: number, user: AuthUser) {
    if (!Number.isInteger(id) || id <= 0) throw new ConflictException('Debe ingresar un número válido');
    return this.prisma.$transaction(async (tx) => {
      const attention = await tx.attention.findUnique({ where: { idAtencion: id }, include: { details: { include: { supplies: true } } } });
      if (!attention) throw new NotFoundException('Atención no encontrada');
      if (attention.estado === 'cerrada') throw new ConflictException('La atención ya fue cerrada');

      const totals = new Map<number, number>();
      for (const detail of attention.details) {
        for (const supply of detail.supplies) {
          totals.set(supply.idInsumo, (totals.get(supply.idInsumo) ?? 0) + supply.cantidad);
        }
      }
      for (const [idInsumo, cantidad] of totals) {
        const stock = await tx.supply.findUnique({ where: { idInsumo }, select: { stockActual: true } });
        if (!stock || stock.stockActual < cantidad) throw new ConflictException('Stock insuficiente para el insumo seleccionado');
        const updated = await tx.supply.updateMany({
          where: { idInsumo, stockActual: { gte: cantidad } },
          data: { stockActual: { decrement: cantidad } },
        });
        if (updated.count !== 1) throw new ConflictException('Stock insuficiente para el insumo seleccionado');
      }
      await tx.reservation.update({
        where: { nroReserva_idAgenda: { nroReserva: attention.nroReserva, idAgenda: attention.idAgenda } },
        data: { estado: 'atendida' },
      });
      return tx.attention.update({ where: { idAtencion: id }, data: { estado: 'cerrada' }, include: this.include() }).then((row) => this.serialize(row));
    });
  }
}
