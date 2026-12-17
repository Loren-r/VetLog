import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  MOCK_ATENCIONES,
  MOCK_MASCOTAS,
  MOCK_RESERVAS,
} from "@/mocks/client.mocks";
import { getHoyISOLocal } from "@/lib/date";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { ClientProvider, useClient } from "./ClientContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ClientProvider>{children}</ClientProvider>
);

function dateAfter(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function seedClient() {
  const today = getHoyISOLocal();
  const tomorrow = dateAfter(1);
  localStorage.setItem(
    STORAGE_KEYS.SESSION,
    JSON.stringify({
      id_usuario: 1001,
      id_cliente: 1,
      correo: "camila@vetlog.cl",
      nombre_completo: "Camila Ríos",
      rol: 1,
    }),
  );
  localStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, "camila@vetlog.cl");
  localStorage.setItem(
    STORAGE_KEYS.CLIENTES,
    JSON.stringify([
      {
        id_cliente: 1,
        nombre: "Camila",
        apellido: "Ríos",
        correo: "camila@vetlog.cl",
        telefono: "987654321",
        estado: "Activo",
        tiene_cuenta_web: true,
      },
    ]),
  );
  localStorage.setItem(
    STORAGE_KEYS.MASCOTAS,
    JSON.stringify(MOCK_MASCOTAS),
  );
  localStorage.setItem(
    STORAGE_KEYS.DUENOS_MASCOTA,
    JSON.stringify(
      MOCK_MASCOTAS.map((mascota) => ({
        id_cliente: 1,
        id_mascota: mascota.id_mascota,
        estado: "Activo",
        fecha_inicio: today,
      })),
    ),
  );
  localStorage.setItem(
    STORAGE_KEYS.RESERVAS,
    JSON.stringify(
      MOCK_RESERVAS.map((reserva, index) => ({
        ...reserva,
        fecha: dateAfter(index + 5),
      })),
    ),
  );
  localStorage.setItem(
    STORAGE_KEYS.ATENCIONES,
    JSON.stringify(MOCK_ATENCIONES),
  );
  localStorage.setItem(
    STORAGE_KEYS.AGENDAS,
    JSON.stringify([
      {
        id_agenda: 2,
        id_veterinario: 1,
        veterinario_nombre: "Dra. Valentina Rojas",
        periodo: today.slice(0, 7),
        fecha_apertura: today,
        fecha_cierre: dateAfter(10),
        estado: "aprobada",
        bloques_registrados: 2,
        creada_por: "test",
        fecha_registro: today,
      },
    ]),
  );
  localStorage.setItem(
    STORAGE_KEYS.VET_BLOQUES,
    JSON.stringify([
      {
        id_agenda: 2,
        id_veterinario: 1,
        id_especialidad: 1,
        veterinario_nombre: "Dra. Valentina Rojas",
        fecha: tomorrow,
        hora_inicio: "10:00:00",
        hora_termino: "10:30:00",
        estado: "disponible",
      },
      {
        id_agenda: 2,
        id_veterinario: 1,
        id_especialidad: 1,
        veterinario_nombre: "Dra. Valentina Rojas",
        fecha: tomorrow,
        hora_inicio: "11:00:00",
        hora_termino: "11:30:00",
        estado: "disponible",
      },
    ]),
  );
}

describe("ClientContext - Caja Blanca", () => {
  beforeEach(() => {
    localStorage.clear();
    seedClient();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("lanza error explícito si useClient se usa fuera de ClientProvider", () => {
    expect(() => renderHook(() => useClient())).toThrow(
      /useClient debe usarse dentro de ClientProvider/i,
    );
  });

  it("genera ID correlativo, limpia espacios y persiste la nueva mascota en localStorage", () => {
    const { result } = renderHook(() => useClient(), { wrapper });
    const cantidadInicial = result.current.mascotas.length;

    act(() => {
      result.current.agregarMascota({
        nombre_mascota: "  Kira  ",
        especie: "perro",
        raza: "",
        sexo: "hembra",
        fecha_nacimiento: "2024-03-10",
      });
    });

    expect(result.current.mascotas).toHaveLength(cantidadInicial + 1);
    const ultima = result.current.mascotas.at(-1)!;
    expect(ultima.id_mascota).toBe(3);
    expect(ultima.nombre_mascota).toBe("Kira");
    expect(ultima.especie?.raza).toBe("Mestizo");

    const guardado = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.MASCOTAS) ?? "[]",
    );
    expect(guardado).toHaveLength(cantidadInicial + 1);
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEYS.DUENOS_MASCOTA) ?? "[]")
        .some(
          (owner: { id_cliente: number; id_mascota: number; estado: string }) =>
            owner.id_cliente === 1 &&
            owner.id_mascota === 3 &&
            owner.estado === "Activo",
        ),
    ).toBe(true);
  });

  it("crea, reprograma y cancela una reserva actualizando su estado y motivo", () => {
    const { result } = renderHook(() => useClient(), { wrapper });

    act(() => {
      result.current.agregarReserva({
        id_agenda: 2,
        id_veterinario: 1,
        fecha: dateAfter(1),
        hora_inicio: "10:00:00",
        hora_termino: "10:30:00",
        id_mascota: 1,
        id_especialidad: 1,
        veterinario_nombre: "Dra. Valentina Rojas",
        especialidad_nombre: "Medicina general",
      });
    });

    const nuevaReserva = result.current.reservas.at(-1)!;
    expect(nuevaReserva.nro_reserva).toBe(23);
    expect(nuevaReserva.estado).toBe("confirmada");
    expect(nuevaReserva.canal).toBe("web");
    expect(
      result.current.avisos.find((aviso) =>
        aviso.mensaje.startsWith("Reserva confirmada para Luna"),
      )?.mensaje,
    ).toBe(`Reserva confirmada para Luna el ${dateAfter(1)} a las 10:00`);

    act(() => {
      result.current.reprogramarReserva({
        nro_reserva: 23,
        id_agenda: 2,
        id_veterinario: 1,
        fecha: dateAfter(1),
        hora_inicio: "11:00:00",
        hora_termino: "11:30:00",
        id_especialidad: 1,
        motivo: "Cambio de horario",
        veterinario_nombre: "Dra. Valentina Rojas",
        especialidad_nombre: "Dermatología",
      });
    });

    const reprogramada = result.current.reservas.find(
      (r) => r.nro_reserva === 23,
    )!;
    expect(reprogramada.fecha).toBe(dateAfter(1));
    expect(reprogramada.hora_inicio).toBe("11:00:00");
    expect(reprogramada.especialidad_nombre).toBe("Dermatología");
    expect(result.current.avisos[0].mensaje).toBe(
      `Su reserva fue modificada al ${dateAfter(1)} a las 11:00`,
    );

    act(() => {
      result.current.cancelarReserva(23, "Cliente solicita cancelar");
    });

    const cancelada = result.current.reservas.find(
      (r) => r.nro_reserva === 23,
    )!;
    expect(cancelada.estado).toBe("cancelada");
    expect(cancelada.motivo_cancelacion).toBe("Cliente solicita cancelar");
    expect(result.current.avisos[0].mensaje).toBe(
      `Su reserva del ${dateAfter(1)} fue cancelada`,
    );
  });

  it("hidrata estado previo desde localStorage y guarda campos opcionales de mascota", () => {
    localStorage.setItem(
      STORAGE_KEYS.MASCOTAS,
      JSON.stringify([
        {
          id_mascota: 9,
          id_especie: 2,
          nombre_mascota: "Nube",
          sexo: "hembra",
          fecha_nacimiento: "2024-01-15",
          estado: "Activo",
          fecha_registro: "2024-02-01",
        },
      ]),
    );
    localStorage.setItem(
      STORAGE_KEYS.DUENOS_MASCOTA,
      JSON.stringify([
        {
          id_cliente: 1,
          id_mascota: 9,
          estado: "Activo",
          fecha_inicio: getHoyISOLocal(),
        },
      ]),
    );

    const { result } = renderHook(() => useClient(), { wrapper });
    expect(result.current.mascotas[0].nombre_mascota).toBe("Nube");

    act(() => {
      result.current.agregarMascota({
        nombre_mascota: "Simba",
        especie: "gato",
        raza: "Siamés",
        sexo: "macho",
        fecha_nacimiento: "2025-04-01",
        color: "Crema",
        nro_chip: "981000099988877",
      });
    });

    const simba = result.current.mascotas.at(-1)!;
    expect(simba.color).toBe("Crema");
    expect(simba.nro_chip).toBe("981000099988877");
    expect(simba.id_mascota).toBe(10);
  });

  it("rechaza datos de otra cuenta y no expone las reservas ajenas", () => {
    const reservas = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.RESERVAS) ?? "[]",
    );
    reservas.push({
      ...reservas[0],
      nro_reserva: 99,
      id_cliente: 2,
      id_mascota: 8,
    });
    localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(reservas));
    const { result } = renderHook(() => useClient(), { wrapper });

    expect(result.current.reservas.some((r) => r.nro_reserva === 99)).toBe(false);
    let response!: ReturnType<typeof result.current.cancelarReserva>;
    act(() => {
      response = result.current.cancelarReserva(99, "Intento");
    });
    expect(response).toEqual({
      ok: false,
      error: "No tiene permisos para esta acción",
    });
  });

  it("consulta solo bloques libres de agendas aprobadas y rechaza mascotas ajenas", () => {
    const { result } = renderHook(() => useClient(), { wrapper });
    expect(
      result.current.obtenerBloquesDisponibles({
        fecha: dateAfter(1),
        id_especialidad: 1,
      }),
    ).toHaveLength(2);

    localStorage.setItem(
      STORAGE_KEYS.AGENDAS,
      JSON.stringify([
        {
          id_agenda: 2,
          id_veterinario: 1,
          veterinario_nombre: "Dra. Valentina Rojas",
          periodo: getHoyISOLocal().slice(0, 7),
          fecha_apertura: getHoyISOLocal(),
          fecha_cierre: dateAfter(10),
          estado: "abierta",
          bloques_registrados: 2,
          creada_por: "test",
          fecha_registro: getHoyISOLocal(),
        },
      ]),
    );
    expect(
      result.current.obtenerBloquesDisponibles({
        fecha: dateAfter(1),
        id_especialidad: 1,
      }),
    ).toHaveLength(0);

    localStorage.setItem(
      STORAGE_KEYS.DUENOS_MASCOTA,
      JSON.stringify([
        {
          id_cliente: 2,
          id_mascota: 2,
          estado: "Activo",
          fecha_inicio: getHoyISOLocal(),
        },
      ]),
    );
    let response!: ReturnType<typeof result.current.agregarReserva>;
    act(() => {
      response = result.current.agregarReserva({
        id_agenda: 2,
        id_veterinario: 1,
        id_especialidad: 1,
        fecha: dateAfter(1),
        hora_inicio: "10:00:00",
        hora_termino: "10:30:00",
        id_mascota: 2,
        veterinario_nombre: "Dra. Valentina Rojas",
        especialidad_nombre: "Medicina general",
      });
    });
    expect(response).toEqual({
      ok: false,
      error: "No tiene permisos para esta acción",
    });
  });

  it("genera recordatorios en las 24 horas previas, pero no antes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 16, 12, 0, 0));
    const tomorrow = dateAfter(1);
    const reservas = [21, 22].map((nro_reserva, index) => ({
      ...MOCK_RESERVAS[0],
      nro_reserva,
      id_cliente: 1,
      id_mascota: 1,
      fecha: tomorrow,
      hora_inicio: index === 0 ? "12:00:00" : "12:00:01",
      estado: "confirmada" as const,
    }));
    localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(reservas));

    const { result, unmount } = renderHook(() => useClient(), { wrapper });
    const recordatorios = result.current.avisos.filter(
      (aviso) => aviso.tipo === "recordatorio",
    );
    expect(recordatorios).toHaveLength(1);
    expect(recordatorios[0].nro_reserva).toBe(21);
    expect(recordatorios[0].mensaje).toBe(
      "Recuerde su hora de mañana a las 12:00",
    );

    unmount();
    const remount = renderHook(() => useClient(), { wrapper });
    expect(
      remount.result.current.avisos.filter(
        (aviso) => aviso.tipo === "recordatorio",
      ),
    ).toHaveLength(1);
  });
});
