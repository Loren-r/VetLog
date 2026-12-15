import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  MOCK_CITAS_VET_DIA,
  MOCK_CONSULTA_INICIAL,
  MOCK_DISPONIBILIDAD_SEMANAS,
  MOCK_INSUMOS_VET,
  MOCK_SOLICITUDES_VET,
  MOCK_VET_PROFILE,
  type CitaAgendaVet,
  type ConsultaEnCurso,
  type FichaAnterior,
  type InsumoClinico,
  type InsumoUsadoConsulta,
  type SemanaDisponibilidad,
} from "@/mocks/veterinario.mocks";
import type { SolicitudInsumo } from "@/types/vetlog.types";

interface VeterinarioContextValue {
  consulta: ConsultaEnCurso;
  insumos: InsumoClinico[];
  citasDia: CitaAgendaVet[];
  semanas: SemanaDisponibilidad[];
  solicitudes: SolicitudInsumo[];
  hasUnsavedChanges: boolean;
  actualizarCamposConsulta: (
    campos: Partial<
      Pick<
        ConsultaEnCurso,
        | "motivo_consulta"
        | "diagnostico"
        | "tratamiento"
        | "peso_actual"
        | "temperatura"
      >
    >
  ) => void;
  agregarInsumoConsulta: (idInsumo: number) => void;
  cambiarCantidadInsumoConsulta: (idInsumo: number, delta: number) => void;
  quitarInsumoConsulta: (idInsumo: number) => void;
  guardarBorrador: () => void;
  finalizarAtencion: () => void;
  editarFichaAnterior: (ficha: FichaAnterior) => void;
  cargarPacienteEnAtencion: (nroReserva: number) => void;
  ingresarStockInsumo: (idInsumo: number, cantidad: number) => void;
  descontarStockInsumo: (idInsumo: number, cantidad: number) => void;
  solicitarReposicion: (
    idInsumo: number,
    cantidad: number,
    descripcion: string
  ) => void;
  toggleBloqueDisponibilidad: (semanaId: string, keyBloque: string) => void;
}

const VeterinarioContext = createContext<VeterinarioContextValue | null>(
  null
);

const KEY_CONSULTA = "vetlog_vet_consulta";
const KEY_INSUMOS = "vetlog_vet_insumos";
const KEY_CITAS = "vetlog_vet_citas";
const KEY_SEMANAS = "vetlog_vet_semanas";
const KEY_SOLICITUDES = "vetlog_vet_solicitudes";

export function VeterinarioProvider({ children }: { children: ReactNode }) {
  const [consulta, setConsulta] = useState<ConsultaEnCurso>(() => {
    const saved = localStorage.getItem(KEY_CONSULTA);
    return saved ? (JSON.parse(saved) as ConsultaEnCurso) : MOCK_CONSULTA_INICIAL;
  });

  const [insumos, setInsumos] = useState<InsumoClinico[]>(() => {
    const saved = localStorage.getItem(KEY_INSUMOS);
    return saved ? (JSON.parse(saved) as InsumoClinico[]) : MOCK_INSUMOS_VET;
  });

  const [citasDia, setCitasDia] = useState<CitaAgendaVet[]>(() => {
    const saved = localStorage.getItem(KEY_CITAS);
    return saved ? (JSON.parse(saved) as CitaAgendaVet[]) : MOCK_CITAS_VET_DIA;
  });

  const [semanas, setSemanas] = useState<SemanaDisponibilidad[]>(() => {
    const saved = localStorage.getItem(KEY_SEMANAS);
    return saved
      ? (JSON.parse(saved) as SemanaDisponibilidad[])
      : MOCK_DISPONIBILIDAD_SEMANAS;
  });

  const [solicitudes, setSolicitudes] = useState<SolicitudInsumo[]>(() => {
    const saved = localStorage.getItem(KEY_SOLICITUDES);
    return saved
      ? (JSON.parse(saved) as SolicitudInsumo[])
      : MOCK_SOLICITUDES_VET;
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(true);

  useEffect(() => {
    localStorage.setItem(KEY_CONSULTA, JSON.stringify(consulta));
  }, [consulta]);

  useEffect(() => {
    localStorage.setItem(KEY_INSUMOS, JSON.stringify(insumos));
  }, [insumos]);

  useEffect(() => {
    localStorage.setItem(KEY_CITAS, JSON.stringify(citasDia));
  }, [citasDia]);

  useEffect(() => {
    localStorage.setItem(KEY_SEMANAS, JSON.stringify(semanas));
  }, [semanas]);

  useEffect(() => {
    localStorage.setItem(KEY_SOLICITUDES, JSON.stringify(solicitudes));
  }, [solicitudes]);

  const actualizarCamposConsulta = (
    campos: Partial<
      Pick<
        ConsultaEnCurso,
        | "motivo_consulta"
        | "diagnostico"
        | "tratamiento"
        | "peso_actual"
        | "temperatura"
      >
    >
  ) => {
    setConsulta((prev) => ({ ...prev, ...campos }));
    setHasUnsavedChanges(true);
  };

  const agregarInsumoConsulta = (idInsumo: number) => {
    const catalogo = insumos.find((i) => i.id_insumo === idInsumo);
    if (!catalogo) return;

    setConsulta((prev) => {
      const existe = prev.insumos_usados.find((i) => i.id_insumo === idInsumo);
      const actualizados: InsumoUsadoConsulta[] = existe
        ? prev.insumos_usados.map((i) =>
            i.id_insumo === idInsumo ? { ...i, cantidad: i.cantidad + 1 } : i
          )
        : [
            ...prev.insumos_usados,
            {
              id_insumo: catalogo.id_insumo,
              nombre_insumo: catalogo.nombre_insumo,
              unidad_corta: catalogo.unidad_corta,
              cantidad: 1,
              valor_unitario: catalogo.valor_unitario,
            },
          ];
      return { ...prev, insumos_usados: actualizados };
    });
    setHasUnsavedChanges(true);
  };

  const cambiarCantidadInsumoConsulta = (idInsumo: number, delta: number) => {
    setConsulta((prev) => ({
      ...prev,
      insumos_usados: prev.insumos_usados
        .map((item) =>
          item.id_insumo === idInsumo
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0),
    }));
    setHasUnsavedChanges(true);
  };

  const quitarInsumoConsulta = (idInsumo: number) => {
    setConsulta((prev) => ({
      ...prev,
      insumos_usados: prev.insumos_usados.filter(
        (item) => item.id_insumo !== idInsumo
      ),
    }));
    setHasUnsavedChanges(true);
  };

  const guardarBorrador = () => {
    setHasUnsavedChanges(false);
  };

  const finalizarAtencion = () => {
    if (consulta.estado === "cerrada") return;

    // Descuento automático del stock según los insumos utilizados en la consulta
    setInsumos((prev) =>
      prev.map((ins) => {
        const usado = consulta.insumos_usados.find(
          (u) => u.id_insumo === ins.id_insumo
        );
        if (!usado) return ins;
        return {
          ...ins,
          disponible: Math.max(0, ins.disponible - usado.cantidad),
        };
      })
    );

    setConsulta((prev) => ({ ...prev, estado: "cerrada" }));
    setCitasDia((prev) =>
      prev.map((c) =>
        c.nro_reserva === consulta.nro_reserva
          ? { ...c, estado: "atendida" }
          : c
      )
    );
    setHasUnsavedChanges(false);
  };

  const editarFichaAnterior = (fichaEditada: FichaAnterior) => {
    setConsulta((prev) => ({
      ...prev,
      fichas_anteriores: prev.fichas_anteriores.map((f) =>
        f.id_atencion === fichaEditada.id_atencion ? fichaEditada : f
      ),
    }));
  };

  const cargarPacienteEnAtencion = (nroReserva: number) => {
    const cita = citasDia.find((c) => c.nro_reserva === nroReserva);
    if (!cita) return;

    const nextAtencion = consulta.id_atencion + 1;
    setConsulta({
      id_atencion: nextAtencion,
      codigo_atencion: `#AT-0${nextAtencion}`,
      nro_reserva: cita.nro_reserva,
      ficha_paciente: cita.ficha_paciente,
      id_mascota: cita.nro_reserva,
      mascota_nombre: cita.mascota_nombre,
      especie_raza_sexo: cita.especie_raza_sexo,
      edad_peso_chip: cita.edad_peso_chip,
      alergias: cita.alergias,
      tutor_nombre: cita.tutor_nombre,
      tutor_telefono: cita.tutor_telefono,
      tutor_correo: cita.tutor_correo,
      fecha: "Martes 24 nov 2026",
      peso_actual: 13.8,
      temperatura: 38.4,
      motivo_consulta: cita.motivo,
      diagnostico: "",
      tratamiento: "",
      estado: "en_curso",
      insumos_usados: [],
      fichas_anteriores: consulta.fichas_anteriores,
    });

    setCitasDia((prev) =>
      prev.map((c) =>
        c.nro_reserva === nroReserva ? { ...c, estado: "en_atencion" } : c
      )
    );
    setHasUnsavedChanges(true);
  };

  const ingresarStockInsumo = (idInsumo: number, cantidad: number) => {
    if (cantidad <= 0) return;
    setInsumos((prev) =>
      prev.map((ins) =>
        ins.id_insumo === idInsumo
          ? { ...ins, disponible: ins.disponible + cantidad }
          : ins
      )
    );
  };

  const descontarStockInsumo = (idInsumo: number, cantidad: number) => {
    if (cantidad <= 0) return;
    setInsumos((prev) =>
      prev.map((ins) =>
        ins.id_insumo === idInsumo
          ? { ...ins, disponible: Math.max(0, ins.disponible - cantidad) }
          : ins
      )
    );
  };

  const solicitarReposicion = (
    idInsumo: number,
    cantidad: number,
    descripcion: string
  ) => {
    if (cantidad <= 0) return;
    const ins = insumos.find((i) => i.id_insumo === idInsumo);
    if (!ins) return;

    const nextId =
      solicitudes.reduce((max, s) => Math.max(max, s.id_solicitud), 500) + 1;

    const nueva: SolicitudInsumo = {
      id_solicitud: nextId,
      id_veterinario: MOCK_VET_PROFILE.id_veterinario,
      fecha: new Date().toISOString(),
      descripcion:
        descripcion.trim() || `Solicitud de reposición de ${ins.nombre_insumo}`,
      estado: "pendiente",
      detalles: [
        {
          id_solicitud: nextId,
          id_insumo: ins.id_insumo,
          nombre_insumo: ins.nombre_insumo,
          unidad_medida: ins.unidad_corta,
          cantidad,
        },
      ],
    };

    setSolicitudes((prev) => [nueva, ...prev]);
  };

  const toggleBloqueDisponibilidad = (semanaId: string, keyBloque: string) => {
    setSemanas((prev) =>
      prev.map((sem) =>
        sem.id_semana === semanaId
          ? {
              ...sem,
              bloques: {
                ...sem.bloques,
                [keyBloque]: !sem.bloques[keyBloque],
              },
            }
          : sem
      )
    );
  };

  return (
    <VeterinarioContext.Provider
      value={{
        consulta,
        insumos,
        citasDia,
        semanas,
        solicitudes,
        hasUnsavedChanges,
        actualizarCamposConsulta,
        agregarInsumoConsulta,
        cambiarCantidadInsumoConsulta,
        quitarInsumoConsulta,
        guardarBorrador,
        finalizarAtencion,
        editarFichaAnterior,
        cargarPacienteEnAtencion,
        ingresarStockInsumo,
        descontarStockInsumo,
        solicitarReposicion,
        toggleBloqueDisponibilidad,
      }}
    >
      {children}
    </VeterinarioContext.Provider>
  );
}

export function useVeterinario() {
  const ctx = useContext(VeterinarioContext);
  if (!ctx) {
    throw new Error(
      "useVeterinario debe usarse dentro de VeterinarioProvider"
    );
  }
  return ctx;
}