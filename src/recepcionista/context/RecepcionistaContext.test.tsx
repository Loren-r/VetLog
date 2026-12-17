import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  RecepcionistaProvider,
  useRecepcionista,
} from "./RecepcionistaContext";
import { getHoyISOLocal } from "@/lib/date";
import { STORAGE_KEYS } from "@/lib/storageKeys";

const wrapper = ({ children }: { children: ReactNode }) => (
  <RecepcionistaProvider>{children}</RecepcionistaProvider>
);

describe("RecepcionistaContext - Caja Blanca", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  function prepararBloque(
    idVeterinario: number,
    hora: string,
    horaTermino = "09:00",
  ) {
    const fechaReserva = new Date();
    fechaReserva.setDate(fechaReserva.getDate() + 3);
    const fecha = getHoyISOLocal(fechaReserva);
    localStorage.setItem(
      "vetlog_admin_agendas",
      JSON.stringify([
        {
          id_agenda: 2,
          id_veterinario: idVeterinario,
          periodo: fecha.slice(0, 7),
          fecha_apertura: fecha,
          fecha_cierre: fecha,
          estado: "aprobada",
          bloques_registrados: 1,
          veterinario_nombre: "Dra. Sofía Pérez",
          creada_por: "admin@vetlog.cl",
          fecha_registro: fecha,
        },
      ]),
    );
    localStorage.setItem(
      "vetlog_vet_bloques",
      JSON.stringify([
        {
          id_bloque: 900,
          id_agenda: 2,
          id_veterinario: idVeterinario,
          fecha,
          hora_inicio: hora,
          hora_termino: horaTermino,
          estado: "disponible",
        },
      ]),
    );
    return fecha;
  }

  it("lanza error si useRecepcionista se invoca fuera de RecepcionistaProvider", () => {
    expect(() => renderHook(() => useRecepcionista())).toThrow(
      /useRecepcionista debe usarse dentro de RecepcionistaProvider/i,
    );
  });

  it("inserta una nueva cita presencial manteniendo el orden cronológico por hora_inicio", () => {
    const fecha = prepararBloque(21, "08:30");
    const { result } = renderHook(() => useRecepcionista(), { wrapper });

    act(() => {
      result.current.agendarCitaRecepcion({
        id_cliente: 3,
        id_mascota: 3,
        mascota_nombre: "Luna",
        tutor_nombre: "Camila Ríos",
        tutor_telefono: "+56 9 8765 4321",
        id_veterinario: 21,
        veterinario_nombre: "Dr. Martín Soto",
        especialidad_nombre: "Consulta general",
        fecha,
        hora_inicio: "08:30:00",
        hora_termino: "09:00:00",
        canal: "presencial",
      });
    });

    // Al ser las 08:30, debe quedar ubicada en la primera posición del arreglo
    const nueva = result.current.citas.find((c) => c.nro_reserva === 109);
    expect(nueva?.hora_inicio).toBe("08:30:00");
    expect(nueva?.canal).toBe("presencial");
  });

  it("ejecuta el ciclo operativo: marcar en espera, reprogramar y cancelar cita", () => {
    const fecha = prepararBloque(20, "16:00", "16:30");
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
      result.current.reprogramarCita(
        105,
        fecha,
        "16:00",
        "16:30",
        "Cambio solicitado por el cliente",
      );
    });
    const reprogramada = result.current.citas.find(
      (c) => c.nro_reserva === 105,
    )!;
    expect(reprogramada.fecha).toBe(fecha);
    expect(reprogramada.hora_inicio).toBe("16:00");
    expect(reprogramada.estado_operativo).toBe("confirmada");

    // Cancelación registra motivo administrativo
    act(() => {
      result.current.cancelarCita(105, "Solicitud del cliente");
    });
    const cancelada = result.current.citas.find((c) => c.nro_reserva === 105)!;
    expect(cancelada.estado_operativo).toBe("cancelada");
    expect(cancelada.motivo_cancelacion).toBe("Solicitud del cliente");
  });

  it("registra un tutor y su mascota vinculados y los persiste en localStorage", () => {
    const { result } = renderHook(() => useRecepcionista(), { wrapper });

    act(() => {
      result.current.registrarTutorYPaciente({
        nombre_completo: "  María González  ",
        correo: "MARIA@CORREO.CL",
        telefono1: "911223344",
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

  it("transfiere una mascota sin modificar las reservas históricas del dueño anterior", () => {
    const { result } = renderHook(() => useRecepcionista(), { wrapper });
    const reservaHistorica = result.current.citas.find(
      (cita) => cita.id_mascota === 3,
    );

    let response!: ReturnType<typeof result.current.transferirMascota>;
    act(() => {
      response = result.current.transferirMascota(3, 4);
    });

    expect(response.ok).toBe(true);
    expect(result.current.tutores.find((tutor) => tutor.id_cliente === 3)?.mascotas)
      .toHaveLength(0);
    expect(
      result.current.tutores
        .find((tutor) => tutor.id_cliente === 4)
        ?.mascotas.some((mascota) => mascota.id_mascota === 3),
    ).toBe(true);
    expect(
      result.current.citas.find(
        (cita) => cita.nro_reserva === reservaHistorica?.nro_reserva,
      )?.id_cliente,
    ).toBe(3);

    const duenos = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.DUENOS_MASCOTA) ?? "[]",
    ) as {
      id_cliente: number;
      id_mascota: number;
      estado: string;
      fecha_termino?: string;
    }[];
    expect(
      duenos.filter(
        (dueno) => dueno.id_mascota === 3 && dueno.estado === "Activo",
      ),
    ).toHaveLength(1);
    expect(
      duenos.find(
        (dueno) =>
          dueno.id_cliente === 3 &&
          dueno.id_mascota === 3 &&
          dueno.estado === "Inactivo",
      )?.fecha_termino,
    ).toBe(getHoyISOLocal());
  });

  it("rechaza texto no numérico en el monto del cobro", () => {
    const { result } = renderHook(() => useRecepcionista(), { wrapper });
    let operation!: ReturnType<typeof result.current.registrarCobro>;

    act(() => {
      result.current.anularCobro(243, "Corrección de monto");
    });
    act(() => {
      operation = result.current.registrarCobro(
        243,
        "abc",
        "VCH-TEST",
      );
    });

    expect(operation).toEqual({
      ok: false,
      error: "Debe ingresar un número válido",
    });
  });
});
