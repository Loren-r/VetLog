import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
@Injectable()
export class SpecialtiesService {
  constructor(private readonly prisma: PrismaService) {}
  private serialize(s: any) { return { ...s, id_especialidad: s.idEspecialidad, nombre_especialidad: s.nombreEspecialidad }; }
  async findAll() { return (await this.prisma.specialty.findMany({ orderBy: { idEspecialidad: 'asc' } })).map((s) => this.serialize(s)); }
  async create(dto: any) {
    const nombre = dto.nombre_especialidad ?? dto.nombre ?? dto.nombreEspecialidad;
    if (!nombre?.trim()) throw new ConflictException('Debe completar los campos obligatorios');
    try { return this.serialize(await this.prisma.specialty.create({ data: { nombreEspecialidad: nombre.trim(), descripcion: dto.descripcion?.trim() || null } })); }
    catch (e: any) { if (e?.code === 'P2002') throw new ConflictException('La especialidad ya está registrada'); throw e; }
  }
  async update(id: number, dto: any) {
    if (!Number.isInteger(id) || id <= 0) throw new ConflictException('Debe ingresar un número válido');
    const row = await this.prisma.specialty.findUnique({ where: { idEspecialidad: id } }); if (!row) throw new NotFoundException('Especialidad no encontrada');
    return this.serialize(await this.prisma.specialty.update({ where: { idEspecialidad: id }, data: { ...(dto.nombre_especialidad ? { nombreEspecialidad: dto.nombre_especialidad.trim() } : {}), ...(dto.descripcion !== undefined ? { descripcion: dto.descripcion?.trim() || null } : {}) } }));
  }
  async assign(id: number, dto: any) {
    const vet = await this.prisma.veterinarian.findUnique({ where: { idVeterinarian: dto.id_veterinario ?? dto.idVeterinarian } });
    if (!vet) throw new NotFoundException('Veterinario no encontrado');
    await this.prisma.veterinarianSpecialty.upsert({ where: { idVeterinarian_idEspecialidad: { idVeterinarian: vet.idVeterinarian, idEspecialidad: id } }, update: {}, create: { idVeterinarian: vet.idVeterinarian, idEspecialidad: id } });
    return { ok: true };
  }
}
