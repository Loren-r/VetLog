import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import { ClientProvider, useClient } from "./ClientContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ClientProvider>{children}</ClientProvider>
);

describe("ClientContext - Caja Blanca", () => {
  beforeEach(() => {
    localStorage.clear();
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
      localStorage.getItem("vetlog_client_mascotas") ?? "[]",
    );
    expect(guardado).toHaveLength(cantidadInicial + 1);
  });

  it("crea, reprograma y cancela una reserva actualizando su estado y motivo", () => {
    const { result } = renderHook(() => useClient(), { wrapper });

    act(() => {
      result.current.agregarReserva({
        id_agenda: 2,
        id_veterinario: 1,
        fecha: "2026-12-18",
        hora_inicio: "10:00:00",
        hora_termino: "10:30:00",
        id_mascota: 1,
        veterinario_nombre: "Dra. Valentina Rojas",
        especialidad_nombre: "Medicina general",
      });
    });

    const nuevaReserva = result.current.reservas.at(-1)!;
    expect(nuevaReserva.nro_reserva).toBe(23);
    expect(nuevaReserva.estado).toBe("confirmada");

    act(() => {
      result.current.reprogramarReserva({
        nro_reserva: 23,
        id_agenda: 2,
        id_veterinario: 1,
        fecha: "2026-12-20",
        hora_inicio: "11:30:00",
        hora_termino: "12:00:00",
        veterinario_nombre: "Dra. Valentina Rojas",
        especialidad_nombre: "Dermatología",
      });
    });

    const reprogramada = result.current.reservas.find(
      (r) => r.nro_reserva === 23,
    )!;
    expect(reprogramada.fecha).toBe("2026-12-20");
    expect(reprogramada.hora_inicio).toBe("11:30:00");
    expect(reprogramada.especialidad_nombre).toBe("Dermatología");

    act(() => {
      result.current.cancelarReserva(23);
    });

    const cancelada = result.current.reservas.find(
      (r) => r.nro_reserva === 23,
    )!;
    expect(cancelada.estado).toBe("cancelada");
    expect(cancelada.motivo_cancelacion).toMatch(/cancelada por el cliente/i);
  });

  it("hidrata estado previo desde localStorage y guarda campos opcionales de mascota", () => {
    localStorage.setItem(
      "vetlog_client_mascotas",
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
  });
});
