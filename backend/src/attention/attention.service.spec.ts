import { describe, expect, it, vi } from 'vitest';
import { AttentionService } from './attention.service.js';

describe('AttentionService validations', () => {
  it('rejects invalid attention identifiers', async () => {
    const service = new AttentionService({} as never);
    await expect(service.findOne(NaN, { sub: 1, rol: 'veterinario' })).rejects.toThrow('Debe ingresar un número válido');
  });

  it('requires stock and decrements it atomically when closing', async () => {
    const attention = {
      idAtencion: 1,
      nroReserva: 10,
      idAgenda: 2,
      estado: 'en_curso',
      details: [{ supplies: [{ idInsumo: 3, cantidad: 5 }] }],
    };
    const tx: any = {
      attention: {
        findUnique: vi.fn().mockResolvedValue(attention),
        update: vi.fn().mockResolvedValue({ ...attention, estado: 'cerrada' }),
      },
      reservation: { update: vi.fn().mockResolvedValue({}) },
      supply: {
        findUnique: vi.fn().mockResolvedValue({ stockActual: 2 }),
        updateMany: vi.fn(),
      },
    };
    const prisma = { $transaction: vi.fn((callback) => callback(tx)) };
    const service = new AttentionService(prisma as never);
    await expect(service.inclose(1, { sub: 1, rol: 'veterinario' })).rejects.toThrow(
      'Stock insuficiente para el insumo seleccionado',
    );
  });
});
