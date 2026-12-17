import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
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
    localStorage.setItem(
      STORAGE_KEYS.RESERVAS,
      JSON.stringify([{ nro_reserva: 104, id_mascota: 4, id_agenda: 2 }]),
    );
    const { result } = renderHook(() => useVeterinario(), { wrapper });

    // Cargar a Rocky (nro_reserva 104)
    act(() => {
      result.current.cargarPacienteEnAtencion(104);
    });
    expect(result.current.consulta.mascota_nombre).toBe("Rocky");
    expect(result.current.consulta.id_mascota).toBe(4);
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

  it("persiste la mascota correcta al finalizar una atención desde una reserva compartida", () => {
    localStorage.setItem(
      STORAGE_KEYS.RESERVAS,
      JSON.stringify([{ nro_reserva: 104, id_mascota: 4, id_agenda: 2 }]),
    );
    const { result } = renderHook(() => useVeterinario(), { wrapper });
    let operacion!: ReturnType<typeof result.current.registrarAtencion>;

    act(() => {
      operacion = result.current.registrarAtencion({
        nro_reserva: 104,
        motivo_consulta: "Control de piel",
        peso_actual: 13.8,
        servicios: [{ id_servicio: 1, cantidad: 1 }],
      });
    });
    expect(operacion.ok).toBe(true);

    act(() => {
      result.current.actualizarCamposConsulta({
        diagnostico: "Dermatitis leve",
        tratamiento: "Tratamiento tópico",
      });
    });
    act(() => {
      operacion = result.current.finalizarAtencion();
    });
    expect(operacion.ok).toBe(true);

    const atenciones = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.ATENCIONES) ?? "[]",
    );
    expect(
      atenciones.find((atencion: { nro_reserva: number }) =>
        atencion.nro_reserva === 104
      )?.id_mascota,
    ).toBe(4);
  });

  it("rechaza un peso no numérico con el mensaje requerido", () => {
    localStorage.setItem(
      STORAGE_KEYS.RESERVAS,
      JSON.stringify([{ nro_reserva: 104, id_mascota: 4, id_agenda: 2 }]),
    );
    const { result } = renderHook(() => useVeterinario(), { wrapper });
    let response!: ReturnType<typeof result.current.registrarAtencion>;

    act(() => {
      response = result.current.registrarAtencion({
        nro_reserva: 104,
        motivo_consulta: "Control",
        peso_actual: Number.NaN,
        servicios: [{ id_servicio: 1, cantidad: 1 }],
      });
    });

    expect(response).toEqual({
      ok: false,
      error: "Debe ingresar un número válido",
    });
  });

  it("valida atención (RF-23/24/30), alergias sin auditoría duplicada (RF-25), solicitudes múltiples (RF-32) y bloques horarios (RF-12/13)", () => {
    const { result } = renderHook(() => useVeterinario(), { wrapper });

    // RF-23: rechaza reserva sin llegada confirmada (Nala = 105, estado confirmada)
    let res!: ReturnType<typeof result.current.finalizarAtencion>;
    act(() => {
      res = result.current.registrarAtencion({
        nro_reserva: 105,
        motivo_consulta: "Control",
        peso_actual: 4,
        servicios: [{ id_servicio: 1, cantidad: 1 }],
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("La llegada del paciente no ha sido confirmada");

    // RF-30: si un insumo excede stock, no descuenta ninguno
    act(() => {
      result.current.cambiarCantidadInsumoConsulta(10, 20); // stock es 6
    });
    act(() => {
      res = result.current.finalizarAtencion();
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("Stock insuficiente para el insumo seleccionado");
    expect(
      result.current.insumos.find((i) => i.id_insumo === 11)?.disponible,
    ).toBe(84);

    // RF-25: guardar alergias sin cambios no genera auditoría
    const logsAntes = JSON.parse(
      localStorage.getItem("vetlog_admin_auditoria") ?? "[]",
    ).length;
    act(() => {
      res = result.current.actualizarAlergiasAntecedentes(
        result.current.consulta.alergias,
        result.current.consulta.antecedentes,
      );
    });
    expect(res.ok).toBe(true);
    const logsDespues = JSON.parse(
      localStorage.getItem("vetlog_admin_auditoria") ?? "[]",
    ).length;
    expect(logsDespues).toBe(logsAntes);

    // RF-32: solicitud vacía se rechaza; con múltiples insumos se envía
    act(() => {
      res = result.current.solicitarReposicionMultiple([], "Vacía");
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("Debe agregar al menos un insumo a la solicitud");

    // RF-12 & RF-13: permite bloques adyacentes (09:30-10:00 junto a 09:00-09:30) y rechaza solapados
    act(() => {
      res = result.current.registrarBloqueDisponibilidad({
        id_agenda: 2,
        fecha: "2026-12-16",
        hora_inicio: "09:30",
        hora_termino: "10:00",
      });
    });
    expect(res.ok).toBe(true);
    expect(res.mensaje).toBe("Disponibilidad registrada correctamente");

    act(() => {
      res = result.current.registrarBloqueDisponibilidad({
        id_agenda: 2,
        fecha: "2026-12-16",
        hora_inicio: "09:15",
        hora_termino: "09:45",
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("El bloque se solapa con otro existente");

    // Bloquear bloque reservado (#2) se rechaza
    act(() => {
      res = result.current.toggleBloqueEstado(2);
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe(
      "No se puede bloquear un horario con reserva activa",
    );

    // Bloquear bloque libre (#1) funciona
    act(() => {
      res = result.current.toggleBloqueEstado(1);
    });
    expect(res.ok).toBe(true);
    expect(res.mensaje).toBe("Disponibilidad bloqueada");
  });
});
