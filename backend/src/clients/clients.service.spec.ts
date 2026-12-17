import { describe, expect, it, vi } from 'vitest';
import { ClientsService } from './clients.service.js';

describe('ClientsService validation', () => {
  it('rejects invalid email', async () => {
    const prisma = {
      client: {
        findUnique: vi.fn().mockResolvedValue({
          idUsuario: 1,
          idCliente: 1,
          telefono1: '123456789',
          usuario: { correo: 'valid@example.com' },
        }),
      },
    };
    const service = new ClientsService(prisma as never);
    await expect(
      service.updateMe({ sub: 1, rol: 'cliente', idCliente: 1 }, { correo: 'invalid' }),
    ).rejects.toThrow('Formato de correo no válido');
  });

  it('rejects phone numbers that are not 9 digits', async () => {
    const prisma = {
      client: {
        findUnique: vi.fn().mockResolvedValue({
          idUsuario: 1,
          idCliente: 1,
          telefono1: '123456789',
          usuario: { correo: 'valid@example.com' },
        }),
      },
    };
    const service = new ClientsService(prisma as never);
    await expect(
      service.updateMe({ sub: 1, rol: 'cliente', idCliente: 1 }, { telefono1: '123' }),
    ).rejects.toThrow('El teléfono debe tener 9 dígitos');
  });
});
