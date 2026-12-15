import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import { VeterinarioProvider, useVeterinario } from "./VeterinarioContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <VeterinarioProvider>{children}</VeterinarioProvider>
);

describe("VeterinarioContext - Caja Blanca", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("lanza error si useVeterinario se invoca fuera de VeterinarioProvider", () => {
    expect(() => renderHook(() => useVeterinario())).toThrow(
      /useVeterinario debe usarse dentro de VeterinarioProvider/i,
    );
  });

  it("gestiona insumos en consulta: agregar, incrementar, decrementar hasta eliminar y quitar", () => {
    const { result } = renderHook(() => useVeterinario(), { wrapper });

    // Agregamos Solución salina (id 12)
    act(() => {
      result.current.agregarInsumoConsulta(12);
    });
    expect(
      result.current.consulta.insumos_usados.find((i) => i.id_insumo === 12)
        ?.cantidad,
    ).toBe(1);

    // Volver a agregar el mismo insumo incrementa su cantidad a 2
    act(() => {
      result.current.agregarInsumoConsulta(12);
    });
    expect(
      result.current.consulta.insumos_usados.find((i) => i.id_insumo === 12)
        ?.cantidad,
    ).toBe(2);

    // Decrementar en 2 lo elimina automáticamente del listado
    act(() => {
      result.current.cambiarCantidadInsumoConsulta(12, -2);
    });
    expect(
      result.current.consulta.insumos_usados.find((i) => i.id_insumo === 12),
    ).toBeUndefined();

    // Quitar directamente Jeringa estéril (id 11)
    act(() => {
      result.current.quitarInsumoConsulta(11);
    });
    expect(
      result.current.consulta.insumos_usados.find((i) => i.id_insumo === 11),
    ).toBeUndefined();
  });

  it("descuenta automáticamente el stock y marca la cita como atendida al finalizar la atención", () => {
    const { result } = renderHook(() => useVeterinario(), { wrapper });

    // Stock inicial: Jeringa (id 11) = 84, Antiparasitario (id 10) = 6
    expect(
      result.current.insumos.find((i) => i.id_insumo === 11)?.disponible,
    ).toBe(84);
    expect(
      result.current.insumos.find((i) => i.id_insumo === 10)?.disponible,
    ).toBe(6);

    act(() => {
      result.current.finalizarAtencion();
    });

    // Se descuenta 1 unidad de cada insumo usado en la ficha de Luna
    expect(
      result.current.insumos.find((i) => i.id_insumo === 11)?.disponible,
    ).toBe(83);
    expect(
      result.current.insumos.find((i) => i.id_insumo === 10)?.disponible,
    ).toBe(5);
    expect(result.current.consulta.estado).toBe("cerrada");
    expect(
      result.current.citasDia.find((c) => c.nro_reserva === 103)?.estado,
    ).toBe("atendida");

    // Una segunda llamada cuando ya está cerrada no vuelve a descontar stock
    act(() => {
      result.current.finalizarAtencion();
    });
    expect(
      result.current.insumos.find((i) => i.id_insumo === 11)?.disponible,
    ).toBe(83);
  });

  it("ejecuta ingresos, descuentos manuales sin bajar de 0 y solicitudes de reposición", () => {
    const { result } = renderHook(() => useVeterinario(), { wrapper });

    // Ingreso de 10 dosis de Vacuna séxtuple (id 14: 8 -> 18)
    act(() => {
      result.current.ingresarStockInsumo(14, 10);
    });
    expect(
      result.current.insumos.find((i) => i.id_insumo === 14)?.disponible,
    ).toBe(18);

    // Descuento superior al stock queda acotado en 0
    act(() => {
      result.current.descontarStockInsumo(14, 50);
    });
    expect(
      result.current.insumos.find((i) => i.id_insumo === 14)?.disponible,
    ).toBe(0);

    // Nueva solicitud de reposición se persiste en localStorage
    act(() => {
      result.current.solicitarReposicion(14, 25, "Reposición urgente Box 2");
    });
    expect(result.current.solicitudes[0].id_solicitud).toBe(502);
    expect(result.current.solicitudes[0].detalles[0].cantidad).toBe(25);

    const persistido = JSON.parse(
      localStorage.getItem("vetlog_vet_solicitudes") ?? "[]",
    );
    expect(persistido[0].id_solicitud).toBe(502);
  });

  it("carga un paciente en espera a consulta activa y alterna bloques de disponibilidad", () => {
    const { result } = renderHook(() => useVeterinario(), { wrapper });

    // Cargar a Rocky (nro_reserva 104)
    act(() => {
      result.current.cargarPacienteEnAtencion(104);
    });
    expect(result.current.consulta.mascota_nombre).toBe("Rocky");
    expect(result.current.consulta.estado).toBe("en_curso");
    expect(
      result.current.citasDia.find((c) => c.nro_reserva === 104)?.estado,
    ).toBe("en_atencion");

    // Alternar bloque lun_09:00 (true -> false)
    expect(result.current.semanas[0].bloques["lun_09:00"]).toBe(true);
    act(() => {
      result.current.toggleBloqueDisponibilidad("sem-1", "lun_09:00");
    });
    expect(result.current.semanas[0].bloques["lun_09:00"]).toBe(false);
  });
});
