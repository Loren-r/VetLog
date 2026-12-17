import { describe, expect, it, vi } from 'vitest';
import { AgendasService } from './agendas.service.js';

describe('AgendasService', () => {
  it('rejects agenda creation by a non-administrator', async () => {
    const service = new AgendasService({} as never);
    await expect(
      service.create({ id_veterinario: 1, mes: 12, anio: 2026 }, { sub: 1, rol: 'recepcionista' }),
    ).rejects.toThrow('No tiene permisos para esta acción');
  });

  it('requires complete block fields', async () => {
    const prisma = {
      agenda: { findUnique: vi.fn().mockResolvedValue({ idAgenda: 1, idVeterinarian: 2 }) },
    };
    const service = new AgendasService(prisma as never);
    await expect(
      service.createBlock(1, { fecha: '2026-12-18' }, { sub: 1, rol: 'recepcionista' }),
    ).rejects.toThrow('Debe completar los campos obligatorios');
  });

  it('reports no available hours for an empty filtered block search', async () => {
    const prisma = {
      agenda: { findUnique: vi.fn().mockResolvedValue({ idAgenda: 1 }) },
      availability: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const service = new AgendasService(prisma as never);
    await expect(
      service.findBlocks(1, '2026-12-18'),
    ).rejects.toThrow('No hay horas disponibles para los filtros seleccionados');
  });
});
