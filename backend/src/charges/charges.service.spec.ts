import { describe, expect, it, vi } from 'vitest';
import { ChargesService } from './charges.service.js';

describe('ChargesService validations', () => {
  it('rejects a non-positive amount', async () => {
    const prisma = {
      attention: { findUnique: vi.fn().mockResolvedValue({ idAtencion: 1 }) },
    };
    const service = new ChargesService(prisma as never);
    await expect(service.create(1, { monto: 0, nroComprobante: 'C-1' })).rejects.toThrow(
      'El monto debe ser mayor a cero',
    );
  });

  it('rejects a duplicate active charge', async () => {
    const prisma = {
      attention: { findUnique: vi.fn().mockResolvedValue({ idAtencion: 1 }) },
      charge: { findUnique: vi.fn().mockResolvedValue({ idAtencion: 1, estado: 'pagado' }) },
    };
    const service = new ChargesService(prisma as never);
    await expect(service.create(1, { monto: 100, nroComprobante: 'C-1' })).rejects.toThrow(
      'La atención ya tiene un cobro registrado',
    );
  });

  it('requires a receipt', async () => {
    const prisma = {
      attention: { findUnique: vi.fn().mockResolvedValue({ idAtencion: 1 }) },
    };
    const service = new ChargesService(prisma as never);
    await expect(service.create(1, { monto: 100 })).rejects.toThrow(
      'Debe completar los campos obligatorios',
    );
  });
});
