import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  RecepcionistaProvider,
  useRecepcionista,
} from "./RecepcionistaContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <RecepcionistaProvider>{children}</RecepcionistaProvider>
);

describe("RecepcionistaContext - Caja Blanca", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("lanza error si useRecepcionista se invoca fuera de RecepcionistaProvider", () => {
    expect(() => renderHook(() => useRecepcionista())).toThrow(
      /useRecepcionista debe usarse dentro de RecepcionistaProvider/i,
    );
  });

  it("inserta una nueva cita presencial manteniendo el orden cronológico por hora_inicio", () => {
    const { result } = renderHook(() => useRecepcionista(), { wrapper });

    act(() => {
      result.current.agendarCitaRecepcion({
        id_cliente: 3,
        id_mascota: 3,
        mascota_nombre: "Luna",
        tutor_nombre: "Camila Ríos",
        tutor_telefono: "+56 9 8765 4321",
        id_veterinario: 1,
        veterinario_nombre: "Dr. Martín Soto",
        especialidad_nombre: "Consulta general",
        fecha: "2026-11-24",
        hora_inicio: "08:30:00",
        hora_termino: "09:00:00",
        canal: "presencial",
      });
    });

    // Al ser las 08:30, debe quedar ubicada en la primera posición del arreglo
    expect(result.current.citas[0].hora_inicio).toBe("08:30:00");
    expect(result.current.citas[0].nro_reserva).toBe(109);
    expect(result.current.citas[0].canal).toBe("presencial");
  });

  it("ejecuta el ciclo operativo: marcar en espera, reprogramar y cancelar cita", () => {
    const { result } = renderHook(() => useRecepcionista(), { wrapper });

    // Cita 105 (Nala) inicia como 'confirmada'
    act(() => {
      result.current.marcarEnEspera(105);
    });
    expect(
      result.current.citas.find((c) => c.nro_reserva === 105)?.estado_operativo,
    ).toBe("en_espera");

    // Reprogramación devuelve la cita a 'confirmada' con nuevo bloque
    act(() => {
      result.current.reprogramarCita(105, "2026-11-25", "16:00:00", "16:30:00");
    });
    const reprogramada = result.current.citas.find(
      (c) => c.nro_reserva === 105,
    )!;
    expect(reprogramada.fecha).toBe("2026-11-25");
    expect(reprogramada.hora_inicio).toBe("16:00:00");
    expect(reprogramada.estado_operativo).toBe("confirmada");

    // Cancelación registra motivo administrativo
    act(() => {
      result.current.cancelarCita(105);
    });
    const cancelada = result.current.citas.find((c) => c.nro_reserva === 105)!;
    expect(cancelada.estado_operativo).toBe("cancelada");
    expect(cancelada.motivo_cancelacion).toBe("Cancelada en recepción");
  });

  it("registra un tutor y su mascota vinculados y los persiste en localStorage", () => {
    const { result } = renderHook(() => useRecepcionista(), { wrapper });

    act(() => {
      result.current.registrarTutorYPaciente({
        nombre_completo: "  María González  ",
        correo: "MARIA@CORREO.CL",
        telefono1: "+56 9 1122 3344",
        direccion: "San Felipe",
        nombre_mascota: "Max",
        especie: "perro",
        raza: "",
        sexo: "macho",
        fecha_nacimiento: "2025-02-10",
      });
    });

    const creado = result.current.tutores[0];
    expect(creado.nombre_completo).toBe("María González");
    expect(creado.correo).toBe("maria@correo.cl");
    expect(creado.mascotas[0].nombre_mascota).toBe("Max");
    expect(creado.mascotas[0].especie?.raza).toBe("Mestizo");

    const persistido = JSON.parse(
      localStorage.getItem("vetlog_recep_tutores") ?? "[]",
    );
    expect(persistido[0].nombre_completo).toBe("María González");
  });

  it("actualiza el estado administrativo de cobro con medio de pago y comprobante", () => {
    const { result } = renderHook(() => useRecepcionista(), { wrapper });

    act(() => {
      result.current.actualizarEstadoCobro(243, "pagado", "Débito", "VCH-8821");
    });

    const atencionLuna = result.current.cobros.find(
      (c) => c.id_atencion === 243,
    )!;
    expect(atencionLuna.cobro.estado).toBe("pagado");
    expect(atencionLuna.cobro.medio_pago).toBe("Débito");
    expect(atencionLuna.cobro.nro_comprobante_externo).toBe("VCH-8821");
  });
});
