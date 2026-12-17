import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

type AuthUser = { sub: number; rol: string };

export interface ChargeDto {
  monto?: number | string;
  montoTotal?: number | string;
  monto_total?: number | string;
  medioPago?: string;
  medio_pago?: string;
  nroComprobante?: string;
  nro_comprobante?: string;
  comprobante?: string;
  motivoAnulacion?: string;
  motivo_anulacion?: string;
  motivo?: string;
}

@Injectable()
export class ChargesService {
  constructor(private readonly prisma: PrismaService) {}

  private serialize(charge: any) {
    return {
      ...charge,
      id_cobro: charge.idCobro,
      id_atencion: charge.idAtencion,
      monto_total: charge.montoTotal,
      nro_comprobante: charge.nroComprobante,
      motivo_anulacion: charge.motivoAnulacion,
    };
  }

  private parseAmount(dto: ChargeDto) {
    const raw = dto.monto ?? dto.montoTotal ?? dto.monto_total;
    if (raw === undefined || raw === null || raw === '') throw new ConflictException('Debe completar los campos obligatorios');
    if (typeof raw === 'string' && raw.trim() !== '' && !/^(\d+(\.\d*)?|\.\d+)$/.test(raw.trim())) {
      throw new ConflictException('Debe ingresar un número válido');
    }
    const amount = Number(raw);
    if (!Number.isFinite(amount)) throw new ConflictException('Debe ingresar un número válido');
    if (amount <= 0) throw new ConflictException('El monto debe ser mayor a cero');
    return Math.round(amount);
  }

  async findAll(user: AuthUser) {
    if (!['administrador', 'recepcionista'].includes(user.rol)) throw new ForbiddenException('No tiene permisos para esta acción');
    const rows = await this.prisma.charge.findMany({
      include: { attention: { include: { reservation: { include: { cliente: { include: { usuario: true } }, mascota: true } } } } },
      orderBy: { fechaRegistro: 'desc' },
    });
    return rows.map((row) => this.serialize(row));
  }

  async create(idAtencion: number, dto: ChargeDto) {
    if (!Number.isInteger(idAtencion) || idAtencion <= 0) throw new ConflictException('Debe ingresar un número válido');
    const attention = await this.prisma.attention.findUnique({ where: { idAtencion } });
    if (!attention) throw new NotFoundException('Atención no encontrada');
    const amount = this.parseAmount(dto);
    const receipt = (dto.nroComprobante ?? dto.nro_comprobante ?? dto.comprobante)?.trim();
    if (!receipt) throw new ConflictException('Debe completar los campos obligatorios');

    const existing = await this.prisma.charge.findUnique({ where: { idAtencion } });
    if (existing && existing.estado !== 'anulado') throw new ConflictException('La atención ya tiene un cobro registrado');

    const data = {
      montoTotal: amount,
      medioPago: (dto.medioPago ?? dto.medio_pago)?.trim() || null,
      nroComprobante: receipt,
      motivoAnulacion: null,
      estado: 'pagado' as any,
    };
    const charge = existing
      ? await this.prisma.charge.update({ where: { idAtencion }, data })
      : await this.prisma.charge.create({ data: { idAtencion, ...data } });
    return this.serialize(charge);
  }

  async annul(idAtencion: number, dto: ChargeDto) {
    if (!Number.isInteger(idAtencion) || idAtencion <= 0) throw new ConflictException('Debe ingresar un número válido');
    const charge = await this.prisma.charge.findUnique({ where: { idAtencion } });
    if (!charge) throw new NotFoundException('Cobro no encontrado');
    if (charge.estado === 'anulado') throw new ConflictException('El cobro ya fue anulado');
    const motive = (dto.motivoAnulacion ?? dto.motivo_anulacion ?? dto.motivo)?.trim();
    if (!motive) throw new ConflictException('Debe completar los campos obligatorios');
    const updated = await this.prisma.charge.update({
      where: { idAtencion },
      data: { estado: 'anulado', motivoAnulacion: motive },
    });
    return this.serialize(updated);
  }
}
