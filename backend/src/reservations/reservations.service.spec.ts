import { describe, expect, it, vi } from 'vitest';
import { ReservationsService } from './reservations.service.js';

describe('ReservationsService validations', () => {
  it('requires a reprogramming reason', async () => {
    const service = new ReservationsService({} as never);
    await expect(
      service.reprogram(10, { fecha: '2026-12-18', id_agenda: 1, hora_inicio: '10:00' }, { sub: 1, rol: 'administrador' }),
    ).rejects.toThrow('Debe indicar el motivo');
  });

  it('rejects duplicate arrival', async () => {
    const reservation = {
      nroReserva: 10,
      idAgenda: 1,
      idVeterinarian: 2,
      idMascota: 3,
      fecha: new Date(),
      horaInicio: new Date('1970-01-01T09:00:00.000Z'),
      horaTermino: new Date('1970-01-01T09:30:00.000Z'),
      estado: 'Llegada_confirmada',
      attention: null,
    };
    const prisma = {
      reservation: { findFirst: vi.fn().mockResolvedValue(reservation) },
    };
    const service = new ReservationsService(prisma as never);
    await expect(
      service.arrival(10, { sub: 1, rol: 'recepcionista' }),
    ).rejects.toThrow('La llegada ya fue registrada');
  });

  it('rejects cancellation without a reason', async () => {
    const service = new ReservationsService({} as never);
    await expect(
      service.cancel(10, {}, { sub: 1, rol: 'recepcionista' }),
    ).rejects.toThrow('Debe indicar el motivo');
  });

  it('rejects no-show before scheduled time', async () => {
    const reservation = {
      nroReserva: 10,
      idAgenda: 1,
      idVeterinarian: 2,
      idMascota: 3,
      fecha: new Date(Date.now() + 86400000),
      horaInicio: new Date('1970-01-01T23:00:00.000Z'),
      horaTermino: new Date('1970-01-01T23:30:00.000Z'),
      estado: 'confirmada',
      attention: null,
    };
    const prisma = {
      reservation: { findFirst: vi.fn().mockResolvedValue(reservation) },
    };
    const service = new ReservationsService(prisma as never);
    await expect(
      service.noShow(10, { sub: 1, rol: 'recepcionista' }),
    ).rejects.toThrow('No se puede marcar inasistencia antes de la hora agendada');
  });
});
