import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  MOCK_CITAS_RECEPCION,
  MOCK_COBROS_ATENCION,
  MOCK_TUTORES_PACIENTES,
  type AtencionCobroDetalle,
  type CitaRecepcion,
  type TutorConMascotas,
} from "@/mocks/recepcionista.mocks";

export interface NuevaCitaRecepcionInput {
  id_cliente: number;
  id_mascota: number;
  mascota_nombre: string;
  tutor_nombre: string;
  tutor_telefono: string;
  id_veterinario: number;
  veterinario_nombre: string;
  especialidad_nombre: string;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  canal: "presencial" | "telefonico";
  motivo?: string;
}

export interface NuevoTutorPacienteInput {
  nombre_completo: string;
  correo: string;
  telefono1: string;
  direccion?: string;
  nombre_mascota: string;
  especie: "perro" | "gato";
  raza: string;
  sexo: "macho" | "hembra";
  fecha_nacimiento: string;
}

interface RecepcionistaContextValue {
  citas: CitaRecepcion[];
  cobros: AtencionCobroDetalle[];
  tutores: TutorConMascotas[];
  marcarEnEspera: (nroReserva: number) => void;
  cancelarCita: (nroReserva: number) => void;
  reprogramarCita: (
    nroReserva: number,
    fecha: string,
    horaInicio: string,
    horaTermino: string
  ) => void;
  agendarCitaRecepcion: (data: NuevaCitaRecepcionInput) => void;
  registrarTutorYPaciente: (data: NuevoTutorPacienteInput) => void;
  actualizarEstadoCobro: (
    idAtencion: number,
    estado: "pendiente" | "pagado",
    medioPago?: string,
    nroComprobante?: string
  ) => void;
}

const RecepcionistaContext = createContext<RecepcionistaContextValue | null>(
  null
);

const KEY_CITAS = "vetlog_recep_citas";
const KEY_COBROS = "vetlog_recep_cobros";
const KEY_TUTORES = "vetlog_recep_tutores";

export function RecepcionistaProvider({ children }: { children: ReactNode }) {
  const [citas, setCitas] = useState<CitaRecepcion[]>(() => {
    const saved = localStorage.getItem(KEY_CITAS);
    return saved ? (JSON.parse(saved) as CitaRecepcion[]) : MOCK_CITAS_RECEPCION;
  });

  const [cobros, setCobros] = useState<AtencionCobroDetalle[]>(() => {
    const saved = localStorage.getItem(KEY_COBROS);
    return saved
      ? (JSON.parse(saved) as AtencionCobroDetalle[])
      : MOCK_COBROS_ATENCION;
  });

  const [tutores, setTutores] = useState<TutorConMascotas[]>(() => {
    const saved = localStorage.getItem(KEY_TUTORES);
    return saved
      ? (JSON.parse(saved) as TutorConMascotas[])
      : MOCK_TUTORES_PACIENTES;
  });

  useEffect(() => {
    localStorage.setItem(KEY_CITAS, JSON.stringify(citas));
  }, [citas]);

  useEffect(() => {
    localStorage.setItem(KEY_COBROS, JSON.stringify(cobros));
  }, [cobros]);

  useEffect(() => {
    localStorage.setItem(KEY_TUTORES, JSON.stringify(tutores));
  }, [tutores]);

  const marcarEnEspera = (nroReserva: number) => {
    setCitas((prev) =>
      prev.map((c) =>
        c.nro_reserva === nroReserva
          ? { ...c, estado_operativo: "en_espera" }
          : c
      )
    );
  };

  const cancelarCita = (nroReserva: number) => {
    setCitas((prev) =>
      prev.map((c) =>
        c.nro_reserva === nroReserva
          ? {
              ...c,
              estado: "cancelada",
              estado_operativo: "cancelada",
              motivo_cancelacion: "Cancelada en recepción",
            }
          : c
      )
    );
  };

  const reprogramarCita = (
    nroReserva: number,
    fecha: string,
    horaInicio: string,
    horaTermino: string
  ) => {
    setCitas((prev) =>
      prev.map((c) =>
        c.nro_reserva === nroReserva
          ? {
              ...c,
              fecha,
              hora_inicio: horaInicio,
              hora_termino: horaTermino,
              estado: "confirmada",
              estado_operativo: "confirmada",
            }
          : c
      )
    );
  };

  const agendarCitaRecepcion = (data: NuevaCitaRecepcionInput) => {
    const nextNro =
      citas.reduce((max, c) => Math.max(max, c.nro_reserva), 100) + 1;

    const nueva: CitaRecepcion = {
      nro_reserva: nextNro,
      id_agenda: 2,
      id_veterinario: data.id_veterinario,
      fecha: data.fecha,
      hora_inicio: data.hora_inicio,
      hora_termino: data.hora_termino,
      id_cliente: data.id_cliente,
      id_mascota: data.id_mascota,
      fecha_reserva: new Date().toISOString(),
      canal: data.canal,
      motivo: data.motivo?.trim() || data.especialidad_nombre,
      estado: "confirmada",
      estado_operativo: "confirmada",
      mascota_nombre: data.mascota_nombre,
      tutor_nombre: data.tutor_nombre,
      tutor_telefono: data.tutor_telefono,
      veterinario_nombre: data.veterinario_nombre,
      especialidad_nombre: data.especialidad_nombre,
    };

    setCitas((prev) =>
      [...prev, nueva].sort((a, b) =>
        a.hora_inicio.localeCompare(b.hora_inicio)
      )
    );
  };

  const registrarTutorYPaciente = (data: NuevoTutorPacienteInput) => {
    const nextClienteId =
      tutores.reduce((max, t) => Math.max(max, t.id_cliente), 10) + 1;
    const nextMascotaId =
      tutores
        .flatMap((t) => t.mascotas)
        .reduce((max, m) => Math.max(max, m.id_mascota), 10) + 1;
    const today = new Date().toLocaleDateString("en-CA");

    const nuevoTutor: TutorConMascotas = {
      id_cliente: nextClienteId,
      id_usuario: nextClienteId + 100,
      nombre_completo: data.nombre_completo.trim(),
      correo: data.correo.trim().toLowerCase(),
      telefono1: data.telefono1.trim(),
      direccion: data.direccion?.trim(),
      mascotas: [
        {
          id_mascota: nextMascotaId,
          id_especie: data.especie === "perro" ? 1 : 2,
          nombre_mascota: data.nombre_mascota.trim(),
          sexo: data.sexo,
          fecha_nacimiento: data.fecha_nacimiento,
          estado: "Activo",
          fecha_registro: today,
          especie: {
            id_especie: data.especie === "perro" ? 1 : 2,
            nombre_especie: data.especie,
            raza: data.raza.trim() || "Mestizo",
          },
        },
      ],
    };

    setTutores((prev) => [nuevoTutor, ...prev]);
  };

  const actualizarEstadoCobro = (
    idAtencion: number,
    estado: "pendiente" | "pagado",
    medioPago?: string,
    nroComprobante?: string
  ) => {
    setCobros((prev) =>
      prev.map((item) =>
        item.id_atencion === idAtencion
          ? {
              ...item,
              cobro: {
                ...item.cobro,
                estado,
                medio_pago: medioPago ?? item.cobro.medio_pago,
                nro_comprobante_externo:
                  nroComprobante ?? item.cobro.nro_comprobante_externo,
                fecha_registro: new Date().toISOString(),
              },
            }
          : item
      )
    );
  };

  return (
    <RecepcionistaContext.Provider
      value={{
        citas,
        cobros,
        tutores,
        marcarEnEspera,
        cancelarCita,
        reprogramarCita,
        agendarCitaRecepcion,
        registrarTutorYPaciente,
        actualizarEstadoCobro,
      }}
    >
      {children}
    </RecepcionistaContext.Provider>
  );
}

export function useRecepcionista() {
  const ctx = useContext(RecepcionistaContext);
  if (!ctx) {
    throw new Error(
      "useRecepcionista debe usarse dentro de RecepcionistaProvider"
    );
  }
  return ctx;
}