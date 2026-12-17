import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

export interface PetDto {
  nombreMascota?: string;
  especie?: string;
  raza?: string;
  sexo?: string;
  fechaNacimiento?: string;
  color?: string;
  nroChip?: string;
  idCliente?: number;
}

type AuthUser = { sub: number; rol: string; idCliente?: number };

@Injectable()
export class PetsService {
  constructor(private readonly prisma: PrismaService) {}

  private today() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  private parseBirthDate(value?: string) {
    if (!value) return undefined;
    const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) {
      throw new ConflictException('La fecha de nacimiento no puede ser posterior a la fecha actual');
    }
    if (date.getUTCFullYear() < 1950) {
      throw new ConflictException('La fecha de nacimiento no puede ser anterior al año 1950');
    }
    if (date > this.today()) {
      throw new ConflictException('La fecha de nacimiento no puede ser posterior a la fecha actual');
    }
    return date;
  }

  private validatePet(dto: PetDto, creating = false) {
    if (creating && (!dto.nombreMascota?.trim() || !dto.especie?.trim() || !dto.fechaNacimiento?.trim())) {
      throw new ConflictException('Debe completar los campos obligatorios');
    }
    if (dto.especie !== undefined && !['Perro', 'Gato'].includes(dto.especie.trim())) {
      throw new ConflictException('Solo se permiten las especies Perro o Gato');
    }
  }

  private async getSpecies(especie: string, raza?: string) {
    const race = raza?.trim() || 'Mestizo';
    return this.prisma.species.upsert({
      where: {
        nombreEspecie_raza: {
          nombreEspecie: especie,
          raza: race,
        },
      },
      create: { nombreEspecie: especie, raza: race },
      update: {},
    });
  }

  private async getClientId(user: AuthUser) {
    if (user.idCliente) return user.idCliente;
    const client = await this.prisma.client.findUnique({
      where: { idUsuario: user.sub },
      select: { idCliente: true },
    });
    return client?.idCliente;
  }

  private petInclude() {
    return {
      especie: true,
      ownerships: {
        include: {
          cliente: {
            include: {
              usuario: {
                select: {
                  idUsuario: true,
                  nombreUsuario: true,
                  apellidoUsuario: true,
                  correo: true,
                  rol: true,
                  estado: true,
                },
              },
            },
          },
        },
      },
      reservations: {
        include: {
          veterinario: { include: { usuario: true } },
          attention: { include: { staff: true } },
        },
      },
    };
  }

  async findAll(user: AuthUser) {
    if (user.rol === 'cliente') {
      const idCliente = await this.getClientId(user);
      if (!idCliente) throw new ForbiddenException('No tiene permisos para esta acción');
      return this.prisma.pet.findMany({
        where: {
          ownerships: {
            some: { idCliente, estado: 'Activo' },
          },
          estado: 'Activo',
        },
        include: this.petInclude(),
      });
    }

    if (user.rol === 'administrador' || user.rol === 'recepcionista') {
      return this.prisma.pet.findMany({ include: this.petInclude() });
    }

    if (user.rol === 'veterinario') {
      const veterinarian = await this.prisma.veterinarian.findUnique({
        where: { idUsuario: user.sub },
      });
      if (!veterinarian) return [];
      const pets = await this.prisma.pet.findMany({ include: this.petInclude() });
      return pets.filter((pet) =>
        pet.reservations.some(
          (reservation) =>
            reservation.idVeterinarian === veterinarian.idVeterinarian ||
            reservation.attention?.staff.some((staff) => staff.idUsuario === user.sub),
        ),
      );
    }

    throw new ForbiddenException('No tiene permisos para esta acción');
  }

  async findOne(idMascota: number, user: AuthUser) {
    const pet = await this.prisma.pet.findUnique({
      where: { idMascota },
      include: this.petInclude(),
    });
    if (!pet) throw new NotFoundException('Mascota no encontrada');

    if (user.rol === 'administrador' || user.rol === 'recepcionista') return pet;

    if (user.rol === 'cliente') {
      const idCliente = await this.getClientId(user);
      if (pet.ownerships.some((owner) => owner.idCliente === idCliente && owner.estado === 'Activo')) {
        return pet;
      }
    }

    if (user.rol === 'veterinario') {
      const veterinarian = await this.prisma.veterinarian.findUnique({
        where: { idUsuario: user.sub },
      });
      if (
        veterinarian &&
        pet.reservations.some(
          (reservation) =>
            reservation.idVeterinarian === veterinarian.idVeterinarian ||
            reservation.attention?.staff.some((staff) => staff.idUsuario === user.sub),
        )
      ) {
        return pet;
      }
    }

    throw new ForbiddenException('No tiene permisos para esta acción');
  }

  async create(dto: PetDto, user: AuthUser) {
    this.validatePet(dto, true);
    let idCliente: number | undefined;
    if (user.rol === 'cliente') {
      idCliente = await this.getClientId(user);
    } else if (user.rol === 'administrador' || user.rol === 'recepcionista') {
      idCliente = dto.idCliente;
      if (!idCliente) throw new ConflictException('Debe completar los campos obligatorios');
    } else {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    if (!idCliente) throw new NotFoundException('Cliente no encontrado');

    const owner = await this.prisma.client.findUnique({
      where: { idCliente },
      include: { usuario: true },
    });
    if (!owner || owner.usuario.estado !== 'Activo') {
      throw new ConflictException('Debe completar los campos obligatorios');
    }

    const fechaNacimiento = this.parseBirthDate(dto.fechaNacimiento);
    const species = await this.getSpecies(dto.especie!.trim(), dto.raza);
    const pet = await this.prisma.pet.create({
      data: {
        idEspecie: species.idEspecie,
        nombreMascota: dto.nombreMascota!.trim(),
        sexo: dto.sexo?.trim() || null,
        fechaNacimiento: fechaNacimiento ?? null,
        color: dto.color?.trim() || null,
        nroChip: dto.nroChip?.trim() || null,
        ownerships: {
          create: { idCliente },
        },
      },
      include: this.petInclude(),
    });
    return { ...pet, mensaje: 'Mascota registrada correctamente' };
  }

  async update(idMascota: number, dto: PetDto, user: AuthUser) {
    this.validatePet(dto);
    const pet = await this.prisma.pet.findUnique({
      where: { idMascota },
      include: { ownerships: true },
    });
    if (!pet) throw new NotFoundException('Mascota no encontrada');

    if (user.rol !== 'administrador' && user.rol !== 'recepcionista') {
      const idCliente = await this.getClientId(user);
      if (
        user.rol !== 'cliente' ||
        !pet.ownerships.some((owner) => owner.idCliente === idCliente && owner.estado === 'Activo')
      ) {
        throw new ForbiddenException('No tiene permisos para esta acción');
      }
    }

    const fechaNacimiento =
      dto.fechaNacimiento !== undefined ? this.parseBirthDate(dto.fechaNacimiento) : undefined;
    let idEspecie: number | undefined;
    if (dto.especie !== undefined) {
      const currentSpecies = await this.prisma.species.findUnique({ where: { idEspecie: pet.idEspecie } });
      const species = await this.getSpecies(dto.especie.trim(), dto.raza ?? currentSpecies?.raza);
      idEspecie = species.idEspecie;
    } else if (dto.raza !== undefined) {
      const currentSpecies = await this.prisma.species.findUnique({ where: { idEspecie: pet.idEspecie } });
      if (currentSpecies) {
        const species = await this.getSpecies(currentSpecies.nombreEspecie, dto.raza);
        idEspecie = species.idEspecie;
      }
    }

    const updated = await this.prisma.pet.update({
      where: { idMascota },
      data: {
        ...(idEspecie !== undefined ? { idEspecie } : {}),
        ...(dto.nombreMascota !== undefined ? { nombreMascota: dto.nombreMascota.trim() } : {}),
        ...(dto.sexo !== undefined ? { sexo: dto.sexo.trim() || null } : {}),
        ...(dto.fechaNacimiento !== undefined ? { fechaNacimiento: fechaNacimiento ?? null } : {}),
        ...(dto.color !== undefined ? { color: dto.color.trim() || null } : {}),
        ...(dto.nroChip !== undefined ? { nroChip: dto.nroChip.trim() || null } : {}),
      },
      include: this.petInclude(),
    });
    return { ...updated, mensaje: 'Mascota modificada correctamente' };
  }

  async transfer(idMascota: number, idClienteDestino: number, user: AuthUser) {
    if (user.rol !== 'administrador' && user.rol !== 'recepcionista') {
      throw new ForbiddenException('No tiene permisos para esta acción');
    }
    if (!idClienteDestino) throw new ConflictException('Debe completar los campos obligatorios');

    const pet = await this.prisma.pet.findUnique({ where: { idMascota }, include: { ownerships: true } });
    if (!pet) throw new NotFoundException('Mascota no encontrada');

    const destination = await this.prisma.client.findUnique({
      where: { idCliente: idClienteDestino },
      include: { usuario: true },
    });
    if (!destination || destination.usuario.estado !== 'Activo') {
      throw new ConflictException('Debe completar los campos obligatorios');
    }

    const activeDestination = pet.ownerships.find(
      (owner) => owner.idCliente === idClienteDestino && owner.estado === 'Activo',
    );
    if (activeDestination) {
      throw new ConflictException('El cliente ya es el dueño activo de la mascota');
    }

    const today = this.today();
    await this.prisma.$transaction(async (tx) => {
      await tx.ownership.updateMany({
        where: { idMascota, estado: 'Activo' },
        data: { estado: 'Inactivo', fechaTermino: today },
      });
      const existingDestination = await tx.ownership.findUnique({
        where: {
          idCliente_idMascota: { idCliente: idClienteDestino, idMascota },
        },
      });
      if (existingDestination) {
        await tx.ownership.update({
          where: {
            idCliente_idMascota: { idCliente: idClienteDestino, idMascota },
          },
          data: { estado: 'Activo', fechaInicio: today, fechaTermino: null },
        });
      } else {
        await tx.ownership.create({
          data: { idCliente: idClienteDestino, idMascota, estado: 'Activo', fechaInicio: today },
        });
      }
    });
    const transferred = await this.prisma.pet.findUnique({
      where: { idMascota },
      include: this.petInclude(),
    });
    return { ...transferred, mensaje: 'Mascota transferida correctamente' };
  }
}
