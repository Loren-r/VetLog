import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma.service.js';

@Injectable()
export class PersonalService {
  constructor(private readonly prisma: PrismaService) {}
  serialize(u: any) {
    const rolMap: Record<string, number> = { recepcionista: 2, veterinario: 3, administrador: 4 };
    return {
      id_usuario: u.idUsuario,
      nombre_completo: `${u.nombreUsuario}${u.apellidoUsuario ? ` ${u.apellidoUsuario}` : ''}`,
      correo: u.correo,
      telefono: u.telefono ?? '',
      rol: rolMap[u.rol] ?? 4,
      rol_nombre: u.rol === 'administrador'
        ? 'Administrador'
        : u.rol === 'recepcionista'
          ? 'Recepcionista'
          : 'Veterinario',
      especialidades_ids: u.veterinario?.specialties?.map((s: any) => s.especialidad?.idEspecialidad ?? s.idEspecialidad) ?? [],
      estado: u.estado,
      intentos_fallidos: u.intentosFallidos,
      fecha_ingreso: u.fechaIngreso?.toISOString?.().slice(0, 10) ?? null,
    };
  }
  async findAll() { return (await this.prisma.user.findMany({ include: { veterinario: { include: { specialties: { include: { especialidad: true } } } } }, orderBy: { idUsuario: 'desc' } })).map((u) => this.serialize(u)); }
  async create(dto: any) {
    if (!dto.nombre_completo?.trim() || !dto.correo?.trim() || !dto.password?.trim()) throw new ConflictException('Debe completar los campos obligatorios');
    const role = dto.rol === 2 ? 'recepcionista' : dto.rol === 3 ? 'veterinario' : 'administrador';
    const existing = await this.prisma.user.findUnique({ where: { correo: dto.correo.trim().toLowerCase() } });
    if (existing) throw new ConflictException('El correo ingresado ya está registrado');
    return this.prisma.$transaction(async (tx) => {
      const u = await tx.user.create({ data: { nombreUsuario: dto.nombre_completo.trim(), correo: dto.correo.trim().toLowerCase(), passwordHash: await bcrypt.hash(dto.password, 10), rol: role as any, telefono: dto.telefono?.trim() || null, estado: 'Activo', fechaIngreso: dto.fecha_ingreso ? new Date(dto.fecha_ingreso) : new Date() } });
      if (role === 'veterinario') {
        const vet = await tx.veterinarian.create({ data: { idUsuario: u.idUsuario } });
        const ids = (dto.especialidades_ids ?? []).map(Number).filter((n: number) => Number.isInteger(n));
        if (!ids.length) throw new ConflictException('El veterinario debe tener al menos una especialidad');
        await tx.veterinarianSpecialty.createMany({ data: ids.map((idEspecialidad: number) => ({ idVeterinarian: vet.idVeterinarian, idEspecialidad })) });
      }
      return this.serialize(await tx.user.findUnique({ where: { idUsuario: u.idUsuario }, include: { veterinario: { include: { specialties: { include: { especialidad: true } } } } } }));
    });
  }
  async update(id: number, dto: any) {
    if (!Number.isInteger(id) || id <= 0) throw new ConflictException('Debe ingresar un número válido');
    const u = await this.prisma.user.findUnique({ where: { idUsuario: id } });
    if (!u) throw new NotFoundException('Usuario no encontrado');
    const data: any = {};
    if (dto.nombre_completo?.trim()) data.nombreUsuario = dto.nombre_completo.trim();
    if (dto.correo?.trim()) data.correo = dto.correo.trim().toLowerCase();
    if (dto.telefono !== undefined) data.telefono = dto.telefono?.trim() || null;
    if (dto.password?.trim()) data.passwordHash = await bcrypt.hash(dto.password, 10);
    if (dto.rol) data.rol = dto.rol === 2 ? 'recepcionista' : dto.rol === 3 ? 'veterinario' : 'administrador';
    const updated = await this.prisma.user.update({ where: { idUsuario: id }, data });
    return this.serialize(updated);
  }
  async toggle(id: number) {
    const u = await this.prisma.user.findUnique({ where: { idUsuario: id } });
    if (!u) throw new NotFoundException('Usuario no encontrado');
    const updated = await this.prisma.user.update({ where: { idUsuario: id }, data: { estado: u.estado === 'Activo' ? 'Inactivo' : 'Activo' } });
    return this.serialize(updated);
  }
}
