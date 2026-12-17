import { describe, expect, it, vi } from 'vitest';
import { PetsService } from './pets.service.js';

describe('PetsService validations', () => {
  it('rejects an unsupported species', async () => {
    const service = new PetsService({} as never);
    await expect(
      service.create(
        { nombreMascota: 'Luna', especie: 'Ave', fechaNacimiento: '2020-01-01' },
        { sub: 1, rol: 'cliente', idCliente: 1 },
      ),
    ).rejects.toThrow('Solo se permiten las especies Perro o Gato');
  });

  it('rejects birth dates before 1950', async () => {
    const prisma = {
      client: { findUnique: vi.fn().mockResolvedValue({ usuario: { estado: 'Activo' } }) },
    };
    const service = new PetsService(prisma as never);
    await expect(
      service.create(
        { nombreMascota: 'Luna', especie: 'Perro', fechaNacimiento: '1949-12-31' },
        { sub: 1, rol: 'cliente', idCliente: 1 },
      ),
    ).rejects.toThrow('La fecha de nacimiento no puede ser anterior al año 1950');
  });

  it('rejects transfer to the active owner', async () => {
    const pet = {
      ownerships: [{ idCliente: 2, estado: 'Activo' }],
    };
    const prisma = {
      pet: { findUnique: vi.fn().mockResolvedValue(pet) },
      client: {
        findUnique: vi.fn().mockResolvedValue({ usuario: { estado: 'Activo' } }),
      },
    };
    const service = new PetsService(prisma as never);
    await expect(
      service.transfer(10, 2, { sub: 1, rol: 'administrador' }),
    ).rejects.toThrow('El cliente ya es el dueño activo de la mascota');
  });
});
