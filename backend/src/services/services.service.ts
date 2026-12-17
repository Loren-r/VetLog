import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
@Injectable()
export class ClinicalServicesService {
  constructor(private readonly prisma: PrismaService) {}
  serialize(s: any) { return { ...s, id_servicio: s.idServicio, codigo: s.codigo, nombre_servicio: s.nombreServicio, valor_unitario: s.valorUnitario }; }
  async findAll() { return (await this.prisma.service.findMany({ orderBy: { idServicio: 'asc' } })).map((s) => this.serialize(s)); }
  async save(dto: any) {
    const code = (dto.codigo ?? '').trim().toUpperCase(); const name = (dto.nombre_servicio ?? dto.nombreServicio ?? '').trim();
    const value = Number(dto.valor_unitario ?? dto.valorUnitario); if (!code || !name) throw new ConflictException('Debe completar los campos obligatorios');
    if (!Number.isFinite(value) || value <= 0) throw new ConflictException('Debe ingresar un número válido');
    if (dto.id_servicio) { const id = Number(dto.id_servicio); if (!Number.isInteger(id)) throw new ConflictException('Debe ingresar un número válido'); return this.serialize(await this.prisma.service.update({ where: { idServicio: id }, data: { codigo: code, nombreServicio: name, valorUnitario: value } })); }
    try { return this.serialize(await this.prisma.service.create({ data: { codigo: code, nombreServicio: name, valorUnitario: value } })); } catch (e: any) { if (e?.code === 'P2002') throw new ConflictException('El código ya está registrado'); throw e; }
  }
  async toggle(id: number) { const s = await this.prisma.service.findUnique({ where: { idServicio: id } }); if (!s) throw new NotFoundException('Servicio no encontrado'); return this.serialize(await this.prisma.service.update({ where: { idServicio: id }, data: { estado: s.estado === 'Activo' ? 'Inactivo' : 'Activo' } })); }
}
