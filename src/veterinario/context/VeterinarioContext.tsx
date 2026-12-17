import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { appendAuditoria } from "@/lib/audit";
import { getFechaHoyCorta, getHoyISOLocal } from "@/lib/date";
import { readStorageJSON, STORAGE_KEYS } from "@/lib/storageKeys";
import { validarNumeroPositivo } from "@/lib/validators";
import {
  MOCK_AGENDAS_MENSUALES,
  MOCK_SERVICIOS_ADMIN,
} from "@/mocks/administrador.mocks";
import {
  MOCK_BLOQUES_VET,
  MOCK_CITAS_VET_DIA,
  MOCK_CONSULTA_INICIAL,
  MOCK_DISPONIBILIDAD_SEMANAS,
  MOCK_INSUMOS_VET,
  MOCK_SOLICITUDES_VET,
  MOCK_VET_PROFILE,
  type BloqueHorario,
  type CitaAgendaVet,
  type ConsultaEnCurso,
  type InsumoClinico,
  type InsumoUsadoConsulta,
  type SemanaDisponibilidad,
} from "@/mocks/veterinario.mocks";
import type {
  AgendaMensual,
  Atencion,
  DetalleAtencion,
  Insumo,
  ServicioClinico,
  SolicitudInsumo,
  Reserva,
} from "@/types/vetlog.types";
import { apiFetch } from "@/lib/api";

export interface ResultadoVetOperacion {
  ok: boolean;
  error?: string;
  mensaje?: string;
}

export interface RegistrarAtencionInput {
  nro_reserva: number;
  motivo_consulta: string;
  peso_actual: number;
  temperatura?: number;
  servicios: { id_servicio: number; cantidad: number }[];
}

export interface SolicitudInsumoItemInput {
  id_insumo: number;
  cantidad: number | string;
}

export interface BloqueInput {
  id_agenda: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
}

interface VeterinarioContextValue {
  consulta: ConsultaEnCurso;
  insumos: InsumoClinico[];
  serviciosCatalogo: ServicioClinico[];
  citasDia: CitaAgendaVet[];
  semanas: SemanaDisponibilidad[];
  agendasVet: AgendaMensual[];
  bloques: BloqueHorario[];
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
    >,
  ) => void;
  agregarServicioConsulta: (
    idServicio: number,
    cantidad?: number,
  ) => ResultadoVetOperacion;
  cambiarCantidadServicioConsulta: (
    idServicio: number,
    delta: number,
  ) => void;
  quitarServicioConsulta: (idServicio: number) => void;
  agregarInsumoConsulta: (idInsumo: number) => void;
  cambiarCantidadInsumoConsulta: (idInsumo: number, delta: number) => void;
  quitarInsumoConsulta: (idInsumo: number) => void;
  guardarBorrador: () => void;
  registrarAtencion: (data: RegistrarAtencionInput) => ResultadoVetOperacion;
  finalizarAtencion: () => ResultadoVetOperacion;
  actualizarAlergiasAntecedentes: (
    alergias: string,
    antecedentes: string,
  ) => ResultadoVetOperacion;
  cargarPacienteEnAtencion: (nroReserva: number) => ResultadoVetOperacion;
  ingresarStockInsumo: (idInsumo: number, cantidad: number) => void;
  descontarStockInsumo: (idInsumo: number, cantidad: number) => void;
  solicitarReposicion: (
    idInsumo: number,
    cantidad: number,
    descripcion: string,
  ) => void;
  solicitarReposicionMultiple: (
    items: SolicitudInsumoItemInput[],
    descripcion: string,
  ) => ResultadoVetOperacion;
  toggleBloqueDisponibilidad: (semanaId: string, keyBloque: string) => void;
  registrarBloqueDisponibilidad: (data: BloqueInput) => ResultadoVetOperacion;
  editarBloqueDisponibilidad: (
    idBloque: number,
    data: Omit<BloqueInput, "id_agenda">,
  ) => ResultadoVetOperacion;
  eliminarBloqueDisponibilidad: (idBloque: number) => ResultadoVetOperacion;
  toggleBloqueEstado: (idBloque: number) => ResultadoVetOperacion;
}

const VeterinarioContext = createContext<VeterinarioContextValue | null>(
  null,
);

function parseHoraMinutos(hhmm: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function readInsumosVetStorage(): InsumoClinico[] {
  const adminSaved = localStorage.getItem(STORAGE_KEYS.INSUMOS);
  if (adminSaved) {
    const adminItems = readStorageJSON<Insumo[]>(STORAGE_KEYS.INSUMOS, []);
    const vetMocksById = new Map(
      MOCK_INSUMOS_VET.map((item) => [item.id_insumo, item]),
    );
    return adminItems
      .filter((i) => i.estado === "Activo")
      .map((i) => {
        const ref = vetMocksById.get(i.id_insumo);
        return {
          id_insumo: i.id_insumo,
          codigo: i.codigo,
          nombre_insumo: i.nombre_insumo,
          categoria: ref?.categoria ?? "Insumo clínico",
          unidad_corta: i.unidad_medida,
          valor_unitario: i.valor_unitario,
          disponible: i.stock_actual,
          minimo: i.stock_critico,
        };
      });
  }
  return readStorageJSON<InsumoClinico[]>(
    STORAGE_KEYS.VET_INSUMOS,
    MOCK_INSUMOS_VET,
  );
}

function readSolicitudesVetStorage(): SolicitudInsumo[] {
  const vetSaved = localStorage.getItem(STORAGE_KEYS.SOLICITUDES_VET_LEGACY);
  if (vetSaved) {
    return readStorageJSON<SolicitudInsumo[]>(
      STORAGE_KEYS.SOLICITUDES_VET_LEGACY,
      MOCK_SOLICITUDES_VET,
    );
  }
  const adminSaved = localStorage.getItem(STORAGE_KEYS.SOLICITUDES);
  if (adminSaved) {
    return readStorageJSON<SolicitudInsumo[]>(
      STORAGE_KEYS.SOLICITUDES,
      MOCK_SOLICITUDES_VET,
    );
  }
  return MOCK_SOLICITUDES_VET;
}

function readConsultaStorage(): ConsultaEnCurso {
  const saved = readStorageJSON<ConsultaEnCurso>(
    STORAGE_KEYS.VET_CONSULTA,
    MOCK_CONSULTA_INICIAL,
  );
  return {
    ...saved,
    antecedentes: saved.antecedentes ?? MOCK_CONSULTA_INICIAL.antecedentes,
    servicios_usados: Array.isArray(saved.servicios_usados)
      ? saved.servicios_usados
      : MOCK_CONSULTA_INICIAL.servicios_usados,
  };
}

export function VeterinarioProvider({ children }: { children: ReactNode }) {
  const [consulta, setConsulta] =
    useState<ConsultaEnCurso>(readConsultaStorage);
  const [insumos, setInsumos] = useState<InsumoClinico[]>(
    readInsumosVetStorage,
  );
  const [serviciosCatalogo, setServiciosCatalogo] = useState<ServicioClinico[]>(() =>
    readStorageJSON<ServicioClinico[]>(
      STORAGE_KEYS.SERVICIOS,
      MOCK_SERVICIOS_ADMIN,
    ).filter((s) => s.estado === "Activo"),
  );
  const [citasDia, setCitasDia] = useState<CitaAgendaVet[]>(() =>
    readStorageJSON(STORAGE_KEYS.VET_CITAS, MOCK_CITAS_VET_DIA),
  );
  const [semanas, setSemanas] = useState<SemanaDisponibilidad[]>(() =>
    readStorageJSON(STORAGE_KEYS.VET_SEMANAS, MOCK_DISPONIBILIDAD_SEMANAS),
  );
  const [agendas, setAgendas] = useState<AgendaMensual[]>(() =>
    readStorageJSON(STORAGE_KEYS.AGENDAS, MOCK_AGENDAS_MENSUALES),
  );
  const [bloques, setBloques] = useState<BloqueHorario[]>(() =>
    readStorageJSON(STORAGE_KEYS.VET_BLOQUES, MOCK_BLOQUES_VET),
  );
  const [solicitudes, setSolicitudes] = useState<SolicitudInsumo[]>(
    readSolicitudesVetStorage,
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [insumosApi, serviciosApi, solicitudesApi, agendasApi] = await Promise.all([
          apiFetch<Insumo[]>("/insumos").catch(() => []),
          apiFetch<ServicioClinico[]>("/servicios").catch(() => []),
          apiFetch<SolicitudInsumo[]>("/solicitudes").catch(() => []),
          apiFetch<AgendaMensual[]>("/agendas").catch(() => []),
        ]);
        if (insumosApi.length) {
          setInsumos(
            insumosApi
              .filter((i) => i.estado === "Activo")
              .map((i) => ({
                id_insumo: i.id_insumo,
                codigo: i.codigo,
                nombre_insumo: i.nombre_insumo,
                categoria: "Insumo clínico",
                unidad_corta: i.unidad_medida,
                valor_unitario: i.valor_unitario,
                disponible: i.stock_actual,
                minimo: i.stock_critico,
              })),
          );
        }
        if (serviciosApi.length) setServiciosCatalogo(serviciosApi.filter((s) => s.estado === "Activo"));
        if (solicitudesApi.length) setSolicitudes(solicitudesApi);
        if (agendasApi.length) setAgendas(agendasApi);
      } catch {
        // Caché local conservado si el API no está disponible.
      }
    };
    void cargar();
  }, []);

  const agendasVet = agendas.filter(
    (a) => a.id_veterinario === MOCK_VET_PROFILE.id_veterinario,
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VET_CONSULTA, JSON.stringify(consulta));
  }, [consulta]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VET_INSUMOS, JSON.stringify(insumos));
    const adminSaved = localStorage.getItem(STORAGE_KEYS.INSUMOS);
    if (adminSaved) {
      const adminItems = readStorageJSON<Insumo[]>(STORAGE_KEYS.INSUMOS, []);
      const mapDisp = new Map(
        insumos.map((i) => [i.id_insumo, i.disponible]),
      );
      const synced = adminItems.map((item) =>
        mapDisp.has(item.id_insumo)
          ? { ...item, stock_actual: mapDisp.get(item.id_insumo)! }
          : item,
      );
      localStorage.setItem(STORAGE_KEYS.INSUMOS, JSON.stringify(synced));
    }
  }, [insumos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VET_CITAS, JSON.stringify(citasDia));
  }, [citasDia]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VET_SEMANAS, JSON.stringify(semanas));
  }, [semanas]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VET_BLOQUES, JSON.stringify(bloques));
  }, [bloques]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AGENDAS, JSON.stringify(agendas));
  }, [agendas]);

  useEffect(() => {
    const serialized = JSON.stringify(solicitudes);
    localStorage.setItem(STORAGE_KEYS.SOLICITUDES_VET_LEGACY, serialized);
    localStorage.setItem(STORAGE_KEYS.SOLICITUDES, serialized);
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
    >,
  ) => {
    setConsulta((prev) => ({ ...prev, ...campos }));
    setHasUnsavedChanges(true);
  };

  const agregarServicioConsulta = (
    idServicio: number,
    cantidad = 1,
  ): ResultadoVetOperacion => {
    const srv = serviciosCatalogo.find(
      (s) => s.id_servicio === idServicio && s.estado === "Activo",
    );
    if (!srv) {
      return { ok: false, error: "Debe agregar al menos un servicio clínico" };
    }
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      return { ok: false, error: "La cantidad debe ser mayor a cero" };
    }

    setConsulta((prev) => {
      const existe = prev.servicios_usados.find(
        (s) => s.id_servicio === idServicio,
      );
      const actualizados: DetalleAtencion[] = existe
        ? prev.servicios_usados.map((s) =>
            s.id_servicio === idServicio
              ? { ...s, cantidad: s.cantidad + cantidad }
              : s,
          )
        : [
            ...prev.servicios_usados,
            {
              id_atencion: prev.id_atencion,
              id_servicio: srv.id_servicio,
              nombre_servicio: srv.nombre_servicio,
              cantidad,
              valor_unitario: srv.valor_unitario,
            },
          ];
      return { ...prev, servicios_usados: actualizados };
    });
    setHasUnsavedChanges(true);
    return { ok: true };
  };

  const cambiarCantidadServicioConsulta = (
    idServicio: number,
    delta: number,
  ) => {
    setConsulta((prev) => ({
      ...prev,
      servicios_usados: prev.servicios_usados
        .map((item) =>
          item.id_servicio === idServicio
            ? { ...item, cantidad: item.cantidad + delta }
            : item,
        )
        .filter((item) => item.cantidad > 0),
    }));
    setHasUnsavedChanges(true);
  };

  const quitarServicioConsulta = (idServicio: number) => {
    setConsulta((prev) => ({
      ...prev,
      servicios_usados: prev.servicios_usados.filter(
        (item) => item.id_servicio !== idServicio,
      ),
    }));
    setHasUnsavedChanges(true);
  };

  const agregarInsumoConsulta = (idInsumo: number) => {
    const catalogo = insumos.find((i) => i.id_insumo === idInsumo);
    if (!catalogo) return;

    setConsulta((prev) => {
      const existe = prev.insumos_usados.find((i) => i.id_insumo === idInsumo);
      const actualizados: InsumoUsadoConsulta[] = existe
        ? prev.insumos_usados.map((i) =>
            i.id_insumo === idInsumo ? { ...i, cantidad: i.cantidad + 1 } : i,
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
            : item,
        )
        .filter((item) => item.cantidad > 0),
    }));
    setHasUnsavedChanges(true);
  };

  const quitarInsumoConsulta = (idInsumo: number) => {
    setConsulta((prev) => ({
      ...prev,
      insumos_usados: prev.insumos_usados.filter(
        (item) => item.id_insumo !== idInsumo,
      ),
    }));
    setHasUnsavedChanges(true);
  };

  const guardarBorrador = () => {
    setHasUnsavedChanges(false);
  };

  // RF-23: Registrar atención desde reserva con llegada confirmada
  const registrarAtencion = (
    data: RegistrarAtencionInput,
  ): ResultadoVetOperacion => {
    const cita = citasDia.find((c) => c.nro_reserva === data.nro_reserva);
    if (!cita) {
      return { ok: false, error: "Reserva no encontrada" };
    }
    if (cita.estado === "confirmada") {
      return { ok: false, error: "La llegada del paciente no ha sido confirmada" };
    }
    if (cita.estado === "atendida" || cita.estado === "en_atencion") {
      return {
        ok: false,
        error: "Esta reserva ya cuenta con una atención registrada",
      };
    }
    if (!data.motivo_consulta.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const pesoActual = validarNumeroPositivo(data.peso_actual);
    if (typeof pesoActual === "string")
      return { ok: false, error: pesoActual };
    if (data.servicios.length === 0) {
      return { ok: false, error: "Debe agregar al menos un servicio clínico" };
    }

    const reservaCompartida = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    ).find((item) => item.nro_reserva === cita.nro_reserva);
    const detalles: DetalleAtencion[] = [];
    const nextAtencion = consulta.id_atencion + 1;
    for (const s of data.servicios) {
      if (!Number.isFinite(s.cantidad) || s.cantidad <= 0) {
        return { ok: false, error: "La cantidad debe ser mayor a cero" };
      }
      const srvRef = serviciosCatalogo.find(
        (cat) => cat.id_servicio === s.id_servicio && cat.estado === "Activo",
      );
      if (!srvRef) {
        return { ok: false, error: "Debe agregar al menos un servicio clínico" };
      }
      detalles.push({
        id_atencion: nextAtencion,
        id_servicio: srvRef.id_servicio,
        nombre_servicio: srvRef.nombre_servicio,
        cantidad: s.cantidad,
        valor_unitario: srvRef.valor_unitario,
      });
    }

    setConsulta((prev) => ({
      ...prev,
      id_atencion: nextAtencion,
      codigo_atencion: `#AT-0${nextAtencion}`,
      nro_reserva: cita.nro_reserva,
      ficha_paciente: cita.ficha_paciente,
      id_mascota: reservaCompartida?.id_mascota ?? cita.id_mascota ?? prev.id_mascota,
      mascota_nombre: cita.mascota_nombre,
      especie_raza_sexo: cita.especie_raza_sexo,
      edad_peso_chip: cita.edad_peso_chip,
      alergias: cita.alergias,
      tutor_nombre: cita.tutor_nombre,
      tutor_telefono: cita.tutor_telefono,
      tutor_correo: cita.tutor_correo,
      fecha: getFechaHoyCorta(),
      peso_actual: pesoActual,
      temperatura: data.temperatura ?? prev.temperatura,
      motivo_consulta: data.motivo_consulta.trim(),
      diagnostico: "",
      tratamiento: "",
      estado: "en_curso",
      servicios_usados: detalles,
      insumos_usados: [],
    }));

    setCitasDia((prev) =>
      prev.map((c) =>
        c.nro_reserva === cita.nro_reserva
          ? { ...c, estado: "en_atencion" }
          : c,
      ),
    );
    setHasUnsavedChanges(true);
    appendAuditoria({
      modulo: "Atención",
      accion: "Crear",
      elemento: `Atención #AT-0${nextAtencion}`,
      detalle: `Inició atención para ${cita.mascota_nombre} (reserva #${cita.nro_reserva})`,
    });
    return { ok: true, mensaje: "Atención registrada correctamente" };
  };

  // RF-24 y RF-30: Validación atómica de ficha e insumos antes de descontar stock
  const finalizarAtencion = (): ResultadoVetOperacion => {
    if (consulta.estado === "cerrada") {
      return { ok: false, error: "La atención ya tiene su ficha registrada" };
    }
    if (!consulta.motivo_consulta.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const pesoActual = validarNumeroPositivo(consulta.peso_actual);
    if (typeof pesoActual === "string")
      return { ok: false, error: pesoActual };
    if (consulta.servicios_usados.length === 0) {
      return { ok: false, error: "Debe agregar al menos un servicio clínico" };
    }
    if (consulta.servicios_usados.some((s) => s.cantidad <= 0)) {
      return { ok: false, error: "La cantidad debe ser mayor a cero" };
    }
    if (!consulta.diagnostico.trim() || !consulta.tratamiento.trim()) {
      return {
        ok: false,
        error: "Debe ingresar el diagnóstico y el tratamiento",
      };
    }

    // RF-30: Validar todos los insumos antes de descontar cualquiera
    for (const usado of consulta.insumos_usados) {
      if (!Number.isFinite(usado.cantidad) || usado.cantidad <= 0) {
        return { ok: false, error: "La cantidad debe ser mayor a cero" };
      }
      const stockItem = insumos.find((i) => i.id_insumo === usado.id_insumo);
      if (!stockItem || usado.cantidad > stockItem.disponible) {
        return {
          ok: false,
          error: "Stock insuficiente para el insumo seleccionado",
        };
      }
    }

    // Descuento automático del stock (permite llegar a 0)
    setInsumos((prev) =>
      prev.map((ins) => {
        const usado = consulta.insumos_usados.find(
          (u) => u.id_insumo === ins.id_insumo,
        );
        if (!usado) return ins;
        return {
          ...ins,
          disponible: ins.disponible - usado.cantidad,
        };
      }),
    );

    setConsulta((prev) => ({
      ...prev,
      estado: "cerrada",
      fichas_anteriores: [
        {
          id_atencion: prev.id_atencion,
          codigo_atencion: prev.codigo_atencion,
          fecha: prev.fecha,
          motivo: prev.motivo_consulta.trim(),
          diagnostico: prev.diagnostico.trim(),
          tratamiento: prev.tratamiento.trim(),
          veterinario: MOCK_VET_PROFILE.nombre_completo,
        },
        ...prev.fichas_anteriores,
      ],
    }));

    setCitasDia((prev) =>
      prev.map((c) =>
        c.nro_reserva === consulta.nro_reserva
          ? { ...c, estado: "atendida" }
          : c,
      ),
    );
    const atenciones = readStorageJSON<Atencion[]>(
      STORAGE_KEYS.ATENCIONES,
      [],
    );
    const reservaCompartida = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    ).find((item) => item.nro_reserva === consulta.nro_reserva);
    const nuevaAtencion: Atencion = {
      id_atencion: consulta.id_atencion,
      nro_reserva: consulta.nro_reserva,
      id_agenda: reservaCompartida?.id_agenda ?? 0,
      id_mascota: consulta.id_mascota,
      fecha: getHoyISOLocal(),
      peso_actual: consulta.peso_actual,
      temperatura: consulta.temperatura,
      observaciones: consulta.motivo_consulta.trim(),
      estado: "cerrada",
      detalles: consulta.servicios_usados.map((detalle) => ({
        ...detalle,
        diagnostico: consulta.diagnostico.trim(),
        tratamiento: consulta.tratamiento.trim(),
      })),
      insumos: consulta.insumos_usados.map((insumo) => ({
        id_atencion: consulta.id_atencion,
        id_servicio: 0,
        id_insumo: insumo.id_insumo,
        nombre_insumo: insumo.nombre_insumo,
        cantidad: insumo.cantidad,
        valor_unitario: insumo.valor_unitario,
      })),
    };
    localStorage.setItem(
      STORAGE_KEYS.ATENCIONES,
      JSON.stringify([
        ...atenciones.filter(
          (item) => item.id_atencion !== nuevaAtencion.id_atencion,
        ),
        nuevaAtencion,
      ]),
    );
    const reservasCompartidas = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    );
    localStorage.setItem(
      STORAGE_KEYS.RESERVAS,
      JSON.stringify(
        reservasCompartidas.map((item) =>
          item.nro_reserva === consulta.nro_reserva
            ? { ...item, estado: "atendida" }
            : item,
        ),
      ),
    );
    setHasUnsavedChanges(false);
    appendAuditoria({
      modulo: "Atención",
      accion: "Crear",
      elemento: `Ficha ${consulta.codigo_atencion}`,
      detalle: `Registró ficha clínica de ${consulta.mascota_nombre}`,
    });
    if (consulta.id_atencion > 0 && localStorage.getItem("vetlog_access_token")) {
      void apiFetch(`/atenciones/${consulta.id_atencion}/inclose`, { method: "POST" }).catch(() => undefined);
    }
    return { ok: true, mensaje: "Ficha registrada correctamente" };
  };

  // RF-25: Editar únicamente alergias y antecedentes (sin auditar si no hay cambios)
  const actualizarAlergiasAntecedentes = (
    alergias: string,
    antecedentes: string,
  ): ResultadoVetOperacion => {
    const nuevasAlergias = alergias.trim() || "Sin alergias registradas";
    const nuevosAntecedentes = antecedentes.trim();
    const sinCambios =
      nuevasAlergias === consulta.alergias.trim() &&
      nuevosAntecedentes === (consulta.antecedentes ?? "").trim();

    if (sinCambios) {
      return { ok: true, mensaje: "Ficha médica actualizada correctamente" };
    }

    setConsulta((prev) => ({
      ...prev,
      alergias: nuevasAlergias,
      antecedentes: nuevosAntecedentes,
    }));
    setCitasDia((prev) =>
      prev.map((c) =>
        c.nro_reserva === consulta.nro_reserva
          ? { ...c, alergias: nuevasAlergias }
          : c,
      ),
    );
    appendAuditoria({
      modulo: "Clientes",
      accion: "Modificar",
      elemento: `Paciente ${consulta.mascota_nombre}`,
      detalle: `Actualizó alergias/antecedentes de ${consulta.mascota_nombre}`,
    });
    return { ok: true, mensaje: "Ficha médica actualizada correctamente" };
  };

  const cargarPacienteEnAtencion = (
    nroReserva: number,
  ): ResultadoVetOperacion => {
    const cita = citasDia.find((c) => c.nro_reserva === nroReserva);
    if (!cita) return { ok: false, error: "Reserva no encontrada" };
    if (cita.estado === "confirmada") {
      return {
        ok: false,
        error: "La llegada del paciente no ha sido confirmada",
      };
    }

    const nextAtencion = consulta.id_atencion + 1;
    const reservaCompartida = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    ).find((item) => item.nro_reserva === cita.nro_reserva);
    const srvDefault = serviciosCatalogo[0] ?? MOCK_SERVICIOS_ADMIN[0];
    setConsulta({
      id_atencion: nextAtencion,
      codigo_atencion: `#AT-0${nextAtencion}`,
      nro_reserva: cita.nro_reserva,
      ficha_paciente: cita.ficha_paciente,
      id_mascota:
        reservaCompartida?.id_mascota ??
        cita.id_mascota ??
        consulta.id_mascota,
      mascota_nombre: cita.mascota_nombre,
      especie_raza_sexo: cita.especie_raza_sexo,
      edad_peso_chip: cita.edad_peso_chip,
      alergias: cita.alergias,
      antecedentes: "Sin antecedentes quirúrgicos relevantes.",
      tutor_nombre: cita.tutor_nombre,
      tutor_telefono: cita.tutor_telefono,
      tutor_correo: cita.tutor_correo,
      fecha: getFechaHoyCorta(),
      peso_actual: 13.8,
      temperatura: 38.4,
      motivo_consulta: cita.motivo,
      diagnostico: "",
      tratamiento: "",
      estado: "en_curso",
      servicios_usados: srvDefault
        ? [
            {
              id_atencion: nextAtencion,
              id_servicio: srvDefault.id_servicio,
              nombre_servicio: srvDefault.nombre_servicio,
              cantidad: 1,
              valor_unitario: srvDefault.valor_unitario,
            },
          ]
        : [],
      insumos_usados: [],
      fichas_anteriores: consulta.fichas_anteriores,
    });

    setCitasDia((prev) =>
      prev.map((c) =>
        c.nro_reserva === nroReserva ? { ...c, estado: "en_atencion" } : c,
      ),
    );
    setHasUnsavedChanges(true);
    return { ok: true };
  };

  const ingresarStockInsumo = (idInsumo: number, cantidad: number) => {
    if (cantidad <= 0) return;
    setInsumos((prev) =>
      prev.map((ins) =>
        ins.id_insumo === idInsumo
          ? { ...ins, disponible: ins.disponible + cantidad }
          : ins,
      ),
    );
  };

  const descontarStockInsumo = (idInsumo: number, cantidad: number) => {
    if (cantidad <= 0) return;
    setInsumos((prev) =>
      prev.map((ins) =>
        ins.id_insumo === idInsumo
          ? { ...ins, disponible: Math.max(0, ins.disponible - cantidad) }
          : ins,
      ),
    );
  };

  // RF-32: Solicitud con 1 o más insumos
  const solicitarReposicionMultiple = (
    items: SolicitudInsumoItemInput[],
    descripcion: string,
  ): ResultadoVetOperacion => {
    if (items.length === 0) {
      return {
        ok: false,
        error: "Debe agregar al menos un insumo a la solicitud",
      };
    }

    const nextId =
      solicitudes.reduce((max, s) => Math.max(max, s.id_solicitud), 500) + 1;
    const detalles = [];

    for (const item of items) {
      const cantCheck = validarNumeroPositivo(
        item.cantidad,
      );
      if (typeof cantCheck === "string") {
        return { ok: false, error: cantCheck };
      }
      const ins = insumos.find((i) => i.id_insumo === item.id_insumo);
      if (!ins) {
        return { ok: false, error: "Insumo no encontrado" };
      }
      detalles.push({
        id_solicitud: nextId,
        id_insumo: ins.id_insumo,
        nombre_insumo: ins.nombre_insumo,
        unidad_medida: ins.unidad_corta,
        cantidad: cantCheck,
      });
    }

    const nueva: SolicitudInsumo = {
      id_solicitud: nextId,
      id_veterinario: MOCK_VET_PROFILE.id_veterinario,
      fecha: new Date().toISOString(),
      descripcion:
        descripcion.trim() ||
        `Solicitud de reposición (${detalles.length} insumo(s))`,
      estado: "pendiente",
      detalles,
    };

    setSolicitudes((prev) => [nueva, ...prev]);
    appendAuditoria({
      modulo: "Solicitudes",
      accion: "Crear",
      elemento: `Solicitud #${nextId}`,
      detalle: `Creó solicitud #${nextId} con ${detalles.length} insumo(s)`,
    });
    return { ok: true, mensaje: "Solicitud enviada correctamente" };
  };

  const solicitarReposicion = (
    idInsumo: number,
    cantidad: number,
    descripcion: string,
  ) => {
    solicitarReposicionMultiple([{ id_insumo: idInsumo, cantidad }], descripcion);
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
          : sem,
      ),
    );
  };

  const syncBloquesCountEnAgenda = (
    idAgenda: number,
    nextBloques: BloqueHorario[],
  ) => {
    const count = nextBloques.filter((b) => b.id_agenda === idAgenda).length;
    setAgendas((prev) =>
      prev.map((a) =>
        a.id_agenda === idAgenda ? { ...a, bloques_registrados: count } : a,
      ),
    );
  };

  // RF-12 / RF-38 / RF-39 / RF-40: Bloques horarios validados contra agenda
  const registrarBloqueDisponibilidad = (
    data: BloqueInput,
  ): ResultadoVetOperacion => {
    const agenda = agendasVet.find((a) => a.id_agenda === data.id_agenda);
    if (!agenda) {
      return { ok: false, error: "Agenda no encontrada" };
    }
    if (agenda.estado === "cerrada") {
      return { ok: false, error: "La agenda se encuentra cerrada" };
    }
    if (agenda.estado === "aprobada") {
      return {
        ok: false,
        error: "La agenda ya fue aprobada y no admite cambios",
      };
    }
    const fechaNorm = data.fecha.trim();
    if (
      !fechaNorm ||
      fechaNorm < agenda.fecha_apertura ||
      fechaNorm > agenda.fecha_cierre
    ) {
      return { ok: false, error: "La fecha está fuera de la agenda abierta" };
    }

    const inicioMin = parseHoraMinutos(data.hora_inicio);
    const finMin = parseHoraMinutos(data.hora_termino);
    if (inicioMin === null || finMin === null || finMin <= inicioMin) {
      return {
        ok: false,
        error: "La hora de término debe ser posterior a la hora de inicio",
      };
    }

    const seSolapa = bloques.some((b) => {
      if (
        b.id_veterinario !== MOCK_VET_PROFILE.id_veterinario ||
        b.fecha !== fechaNorm
      ) {
        return false;
      }
      const bIni = parseHoraMinutos(b.hora_inicio);
      const bFin = parseHoraMinutos(b.hora_termino);
      if (bIni === null || bFin === null) return false;
      return inicioMin < bFin && finMin > bIni;
    });
    if (seSolapa) {
      return { ok: false, error: "El bloque se solapa con otro existente" };
    }

    const nextId =
      bloques.reduce((max, b) => Math.max(max, b.id_bloque), 0) + 1;
    const nuevo: BloqueHorario = {
      id_bloque: nextId,
      id_agenda: agenda.id_agenda,
      id_veterinario: MOCK_VET_PROFILE.id_veterinario,
      fecha: fechaNorm,
      hora_inicio: data.hora_inicio.trim(),
      hora_termino: data.hora_termino.trim(),
      estado: "disponible",
    };

    const nextBloques = [...bloques, nuevo];
    setBloques(nextBloques);
    syncBloquesCountEnAgenda(agenda.id_agenda, nextBloques);
    appendAuditoria({
      modulo: "Agenda",
      accion: "Crear",
      elemento: `Bloque #${nextId}`,
      detalle: `Registró disponibilidad ${fechaNorm} ${nuevo.hora_inicio}-${nuevo.hora_termino}`,
    });
    return { ok: true, mensaje: "Disponibilidad registrada correctamente" };
  };

  const editarBloqueDisponibilidad = (
    idBloque: number,
    data: Omit<BloqueInput, "id_agenda">,
  ): ResultadoVetOperacion => {
    const objetivo = bloques.find((b) => b.id_bloque === idBloque);
    if (!objetivo) return { ok: false, error: "Bloque no encontrado" };
    if (objetivo.estado === "reservada") {
      return {
        ok: false,
        error: "No se puede modificar un horario con reserva activa",
      };
    }

    const agenda = agendasVet.find((a) => a.id_agenda === objetivo.id_agenda);
    if (!agenda) return { ok: false, error: "Agenda no encontrada" };
    if (agenda.estado === "cerrada") {
      return { ok: false, error: "La agenda se encuentra cerrada" };
    }
    if (agenda.estado === "aprobada") {
      return {
        ok: false,
        error: "La agenda ya fue aprobada y no admite cambios",
      };
    }
    const fechaNorm = data.fecha.trim();
    if (
      !fechaNorm ||
      fechaNorm < agenda.fecha_apertura ||
      fechaNorm > agenda.fecha_cierre
    ) {
      return { ok: false, error: "La fecha está fuera de la agenda abierta" };
    }

    const inicioMin = parseHoraMinutos(data.hora_inicio);
    const finMin = parseHoraMinutos(data.hora_termino);
    if (inicioMin === null || finMin === null || finMin <= inicioMin) {
      return {
        ok: false,
        error: "La hora de término debe ser posterior a la hora de inicio",
      };
    }

    const seSolapa = bloques.some((b) => {
      if (
        b.id_bloque === idBloque ||
        b.id_veterinario !== MOCK_VET_PROFILE.id_veterinario ||
        b.fecha !== fechaNorm
      ) {
        return false;
      }
      const bIni = parseHoraMinutos(b.hora_inicio);
      const bFin = parseHoraMinutos(b.hora_termino);
      if (bIni === null || bFin === null) return false;
      return inicioMin < bFin && finMin > bIni;
    });
    if (seSolapa) {
      return { ok: false, error: "El bloque se solapa con otro existente" };
    }

    setBloques((prev) =>
      prev.map((b) =>
        b.id_bloque === idBloque
          ? {
              ...b,
              fecha: fechaNorm,
              hora_inicio: data.hora_inicio.trim(),
              hora_termino: data.hora_termino.trim(),
            }
          : b,
      ),
    );
    appendAuditoria({
      modulo: "Agenda",
      accion: "Modificar",
      elemento: `Bloque #${idBloque}`,
      detalle: `Editó disponibilidad a ${fechaNorm} ${data.hora_inicio.trim()}-${data.hora_termino.trim()}`,
    });
    return { ok: true, mensaje: "Disponibilidad actualizada correctamente" };
  };

  const eliminarBloqueDisponibilidad = (
    idBloque: number,
  ): ResultadoVetOperacion => {
    const objetivo = bloques.find((b) => b.id_bloque === idBloque);
    if (!objetivo) return { ok: false, error: "Bloque no encontrado" };
    if (objetivo.estado === "reservada") {
      return {
        ok: false,
        error: "No se puede eliminar un horario con reserva activa",
      };
    }
    const agenda = agendasVet.find((a) => a.id_agenda === objetivo.id_agenda);
    if (agenda?.estado === "cerrada") {
      return { ok: false, error: "La agenda se encuentra cerrada" };
    }
    if (agenda?.estado === "aprobada") {
      return {
        ok: false,
        error: "La agenda ya fue aprobada y no admite cambios",
      };
    }

    const nextBloques = bloques.filter((b) => b.id_bloque !== idBloque);
    setBloques(nextBloques);
    syncBloquesCountEnAgenda(objetivo.id_agenda, nextBloques);
    appendAuditoria({
      modulo: "Agenda",
      accion: "Anular",
      elemento: `Bloque #${idBloque}`,
      detalle: `Eliminó bloque ${objetivo.fecha} ${objetivo.hora_inicio}-${objetivo.hora_termino}`,
    });
    return { ok: true, mensaje: "Disponibilidad eliminada correctamente" };
  };

  // RF-13: Bloquear / desbloquear bloque (rechaza si tiene reserva activa)
  const toggleBloqueEstado = (idBloque: number): ResultadoVetOperacion => {
    const objetivo = bloques.find((b) => b.id_bloque === idBloque);
    if (!objetivo) return { ok: false, error: "Bloque no encontrado" };

    const tieneReservaActiva =
      objetivo.estado === "reservada" ||
      citasDia.some(
        (c) =>
          c.fecha === objetivo.fecha &&
          c.hora_inicio === objetivo.hora_inicio &&
          c.estado !== "atendida",
      );

    if (tieneReservaActiva) {
      return {
        ok: false,
        error: "No se puede bloquear un horario con reserva activa",
      };
    }

    const nuevoEstado =
      objetivo.estado === "bloqueada" ? "disponible" : "bloqueada";
    setBloques((prev) =>
      prev.map((b) =>
        b.id_bloque === idBloque ? { ...b, estado: nuevoEstado } : b,
      ),
    );
    appendAuditoria({
      modulo: "Agenda",
      accion: "Modificar",
      elemento: `Bloque #${idBloque}`,
      detalle:
        nuevoEstado === "bloqueada"
          ? `Bloqueó horario ${objetivo.fecha} ${objetivo.hora_inicio}-${objetivo.hora_termino}`
          : `Desbloqueó horario ${objetivo.fecha} ${objetivo.hora_inicio}-${objetivo.hora_termino}`,
    });
    return {
      ok: true,
      mensaje:
        nuevoEstado === "bloqueada"
          ? "Disponibilidad bloqueada"
          : "Disponibilidad habilitada",
    };
  };

  // Evita warning de variable no usada en builds estrictos si getHoyISOLocal no se usa aquí
  void getHoyISOLocal;

  return (
    <VeterinarioContext.Provider
      value={{
        consulta,
        insumos,
        serviciosCatalogo,
        citasDia,
        semanas,
        agendasVet,
        bloques,
        solicitudes,
        hasUnsavedChanges,
        actualizarCamposConsulta,
        agregarServicioConsulta,
        cambiarCantidadServicioConsulta,
        quitarServicioConsulta,
        agregarInsumoConsulta,
        cambiarCantidadInsumoConsulta,
        quitarInsumoConsulta,
        guardarBorrador,
        registrarAtencion,
        finalizarAtencion,
        actualizarAlergiasAntecedentes,
        cargarPacienteEnAtencion,
        ingresarStockInsumo,
        descontarStockInsumo,
        solicitarReposicion,
        solicitarReposicionMultiple,
        toggleBloqueDisponibilidad,
        registrarBloqueDisponibilidad,
        editarBloqueDisponibilidad,
        eliminarBloqueDisponibilidad,
        toggleBloqueEstado,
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
      "useVeterinario debe usarse dentro de VeterinarioProvider",
    );
  }
  return ctx;
}
