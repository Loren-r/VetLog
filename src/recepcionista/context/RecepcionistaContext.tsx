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
import type { CitaAgendaVet } from "@/mocks/veterinario.mocks";
import { appendAuditoria } from "@/lib/audit";
import { getHoyISOLocal } from "@/lib/date";
import { readStorageJSON, STORAGE_KEYS } from "@/lib/storageKeys";
import {
  validarCorreo,
  validarEspecieMascota,
  validarFechaNacimientoMascota,
  validarPassword,
  validarTelefonoCL,
} from "@/lib/validators";
import type {
  AgendaMensual,
  Atencion,
  Mascota,
  RegistroCobro,
} from "@/types/vetlog.types";
import { ApiError, apiFetch } from "@/lib/api";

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
  canal: "presencial" | "telefonico" | "telefónica";
  motivo?: string;
}

export interface NuevoTutorPacienteInput {
  id_cliente?: number;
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

export interface ResultadoRecepcion {
  ok: boolean;
  error?: string;
  mensaje?: string;
}

export interface MascotaRecepcionInput {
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
  obtenerBloquesDisponibles: (
    idVeterinario: number,
    fecha: string,
    reservaIgnorada?: number,
  ) => BloqueReservaRecepcion[];
  marcarEnEspera: (nroReserva: number) => void;
  cancelarCita: (nroReserva: number, motivo?: string) => ResultadoRecepcion;
  reprogramarCita: (
    nroReserva: number,
    fecha: string,
    horaInicio: string,
    horaTermino: string,
    motivo?: string,
  ) => ResultadoRecepcion;
  agendarCitaRecepcion: (data: NuevaCitaRecepcionInput) => ResultadoRecepcion;
  registrarTutorYPaciente: (data: NuevoTutorPacienteInput) => ResultadoRecepcion;
  guardarCliente: (
    data: Pick<
      NuevoTutorPacienteInput,
      "nombre_completo" | "correo" | "telefono1" | "direccion"
    >,
    idCliente?: number,
  ) => ResultadoRecepcion;
  eliminarCliente: (idCliente: number) => ResultadoRecepcion;
  habilitarCuentaWeb: (idCliente: number, password: string) => ResultadoRecepcion;
  guardarMascota: (
    idCliente: number,
    data: MascotaRecepcionInput,
    idMascota?: number,
  ) => ResultadoRecepcion;
  transferirMascota: (
    idMascota: number,
    idNuevoCliente: number,
  ) => ResultadoRecepcion;
  consultarMascotasCliente: (idCliente: number) => Mascota[];
  confirmarLlegada: (nroReserva: number) => ResultadoRecepcion;
  marcarNoAsiste: (nroReserva: number) => ResultadoRecepcion;
  actualizarEstadoCobro: (
    idAtencion: number,
    estado: "pendiente" | "pagado",
    medioPago?: string,
    nroComprobante?: string
  ) => ResultadoRecepcion;
  registrarCobro: (
    idAtencion: number,
    monto: number | string,
    comprobante: string,
    medioPago?: string,
  ) => ResultadoRecepcion;
  anularCobro: (idAtencion: number, motivo: string) => ResultadoRecepcion;
}

const RecepcionistaContext = createContext<RecepcionistaContextValue | null>(
  null,
);

const KEY_CITAS = STORAGE_KEYS.RESERVAS;
const KEY_COBROS = STORAGE_KEYS.COBROS;
const KEY_TUTORES = STORAGE_KEYS.CLIENTES;
const LEGACY_KEY_CITAS = "vetlog_recep_citas";
const LEGACY_KEY_COBROS = "vetlog_recep_cobros";
const LEGACY_KEY_TUTORES = "vetlog_recep_tutores";

interface DuenoMascotaRegistro {
  id_cliente: number;
  id_mascota: number;
  estado: "Activo" | "Inactivo";
  fecha_inicio: string;
  fecha_termino?: string;
}

export interface BloqueReservaRecepcion {
  id_bloque: number;
  id_agenda: number;
  id_veterinario: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  estado: string;
  nro_reserva?: number;
}

interface ClientePersistido extends Record<string, unknown> {
  id_cliente: number;
  nombre?: string;
  apellido?: string;
  nombre_completo?: string;
  correo: string;
  telefono?: string;
  telefono1?: string;
  direccion?: string;
  tiene_cuenta_web?: boolean;
  estado?: string;
  intentos_fallidos?: number;
  password_demo?: string;
}

function leerTutores(): TutorConMascotas[] {
  const legacy = localStorage.getItem(LEGACY_KEY_TUTORES);
  const legacyTutores = legacy
  ? readStorageJSON<TutorConMascotas[]>(
      LEGACY_KEY_TUTORES,
      MOCK_TUTORES_PACIENTES,
    )
  : [];

  const clientes = readStorageJSON<ClientePersistido[]>(KEY_TUTORES, []);
  const mascotas = readStorageJSON<Mascota[]>(STORAGE_KEYS.MASCOTAS, []);
  const owners = readStorageJSON<DuenoMascotaRegistro[]>(
    STORAGE_KEYS.DUENOS_MASCOTA,
    [],
  );
  const tutores = clientes.map((cliente) => {
    const nombreCompleto =
      cliente.nombre_completo ??
      `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`.trim();
    const mascotasCliente = mascotas.filter((mascota) => {
      const owner = owners.find(
        (item) =>
          item.id_cliente === cliente.id_cliente &&
          item.id_mascota === mascota.id_mascota &&
          item.estado === "Activo",
      );
      return owner
        ? true
        : !owners.some((item) => item.id_mascota === mascota.id_mascota);
    });
    return {
      id_cliente: cliente.id_cliente,
      id_usuario: Number(cliente.id_cliente) + 100,
      nombre_completo: nombreCompleto,
      correo: cliente.correo,
      telefono1: cliente.telefono1 ?? cliente.telefono ?? "",
      direccion: cliente.direccion,
      mascotas: mascotasCliente,
    };
  });

  const merged = [...legacyTutores];
  for (const tutor of tutores) {
    if (!merged.some((item) => item.id_cliente === tutor.id_cliente)) {
      merged.push(tutor);
    }
  }
  for (const mock of MOCK_TUTORES_PACIENTES) {
    if (!merged.some((item) => item.id_cliente === mock.id_cliente)) {
      merged.push(mock);
    }
  }
  return merged;
}

function getCurrentEmail(): string {
  return localStorage.getItem(STORAGE_KEYS.AUTH_EMAIL)?.trim() ?? "";
}

function registrarAuditoria(
  modulo: "Clientes" | "Reservas" | "Cobros",
  accion: "Crear" | "Modificar" | "Anular",
  elemento: string,
  detalle: string,
): void {
  appendAuditoria({
    usuario: getCurrentEmail(),
    modulo,
    accion,
    elemento,
    detalle,
  });
}

function notificarCliente(
  idCliente: number,
  texto: string,
  nroReserva: number,
): void {
  const avisos = readStorageJSON<Array<Record<string, unknown>>>(
    STORAGE_KEYS.AVISOS,
    [],
  );
  localStorage.setItem(
    STORAGE_KEYS.AVISOS,
    JSON.stringify([
      {
        id_aviso: Date.now(),
        id_cliente: idCliente,
        mensaje: texto,
        nro_reserva: nroReserva,
        fecha: new Date().toISOString(),
        leido: false,
      },
      ...avisos,
    ]),
  );
}

function cargarBloques(): BloqueReservaRecepcion[] {
  const key = localStorage.getItem(STORAGE_KEYS.VET_BLOQUES)
    ? STORAGE_KEYS.VET_BLOQUES
    : STORAGE_KEYS.BLOQUES;
  return readStorageJSON<BloqueReservaRecepcion[]>(key, []);
}

function leerCitasRecepcion(): CitaRecepcion[] {
  const saved =
    localStorage.getItem(KEY_CITAS) ??
    localStorage.getItem(LEGACY_KEY_CITAS);
  const reservas = saved
    ? (JSON.parse(saved) as CitaRecepcion[])
    : MOCK_CITAS_RECEPCION;
  const atenciones = readStorageJSON<Atencion[]>(STORAGE_KEYS.ATENCIONES, []);
  return reservas.map((reserva) => {
    const atencion = atenciones.find(
      (item) => item.nro_reserva === reserva.nro_reserva,
    );
    const estadoOperativo =
      reserva.estado_operativo ??
      (reserva.estado === "cancelada"
        ? "cancelada"
        : reserva.estado === "no_asiste"
          ? "no_asiste"
          : reserva.estado === "atendida"
            ? "finalizada"
            : "confirmada");
    return {
      ...reserva,
      tutor_nombre: reserva.tutor_nombre ?? "",
      tutor_telefono: reserva.tutor_telefono ?? "",
      estado_operativo: atencion ? "finalizada" : estadoOperativo,
      id_atencion: atencion?.id_atencion ?? reserva.id_atencion,
    };
  });
}

function leerCobrosRecepcion(): AtencionCobroDetalle[] {
  const saved =
    localStorage.getItem(KEY_COBROS) ??
    localStorage.getItem(LEGACY_KEY_COBROS);
  const parsed: unknown = saved ? JSON.parse(saved) : MOCK_COBROS_ATENCION;
  const actuales =
    Array.isArray(parsed) && parsed.every((item) => "cobro" in item)
      ? (parsed as AtencionCobroDetalle[])
      : MOCK_COBROS_ATENCION;
  const atenciones = readStorageJSON<Atencion[]>(
    STORAGE_KEYS.ATENCIONES,
    [],
  ).filter((item) => item.estado === "cerrada");
  const reservas = readStorageJSON<CitaRecepcion[]>(
    STORAGE_KEYS.RESERVAS,
    MOCK_CITAS_RECEPCION,
  );
  const nuevas: AtencionCobroDetalle[] = [];

  for (const atencion of atenciones) {
    if (actuales.some((item) => item.id_atencion === atencion.id_atencion)) {
      continue;
    }
    const reserva = reservas.find(
      (item) => item.nro_reserva === atencion.nro_reserva,
    );
    const servicios = atencion.detalles ?? [];
    const insumos = atencion.insumos ?? [];
    const total = [...servicios, ...insumos].reduce(
      (sum, item) => sum + item.valor_unitario * item.cantidad,
      0,
    );
    const siguienteId = [...actuales, ...nuevas]
      .flatMap((item) => [
        item.cobro,
        ...(item.historial_cobros ?? []),
      ])
      .reduce((max, cobro) => Math.max(max, cobro.id_cobro), 0);
    nuevas.push({
      id_atencion: atencion.id_atencion,
      codigo_atencion: `#AT-${String(atencion.id_atencion).padStart(4, "0")}`,
      nro_reserva: atencion.nro_reserva,
      fecha: atencion.fecha,
      hora_inicio: reserva?.hora_inicio ?? "",
      mascota_nombre: reserva?.mascota_nombre ?? "",
      tutor_nombre: reserva?.tutor_nombre ?? "",
      veterinario_nombre: reserva?.veterinario_nombre ?? "",
      especialidad_nombre: reserva?.especialidad_nombre ?? "",
      servicios,
      insumos,
      cobro: {
        id_cobro: siguienteId + 1,
        id_atencion: atencion.id_atencion,
        fecha_registro: new Date().toISOString(),
        monto_total: total,
        estado: "pendiente",
      },
    });
  }
  return [...nuevas, ...actuales];
}

function validarHorario(
  data: Pick<
    NuevaCitaRecepcionInput,
    "fecha" | "hora_inicio" | "hora_termino" | "id_veterinario"
  >,
  citas: CitaRecepcion[],
  ignorarReserva?: number,
): { error?: string; bloque?: BloqueReservaRecepcion } {
  const fecha = new Date(`${data.fecha}T${data.hora_inicio}`);
  if (!Number.isFinite(fecha.getTime())) {
    return { error: "El horario seleccionado ya no está disponible" };
  }
  if (fecha.getTime() <= Date.now()) {
    return { error: "El horario seleccionado ya pasó" };
  }

  const agendas = readStorageJSON<AgendaMensual[]>(STORAGE_KEYS.AGENDAS, []);
  const bloques = cargarBloques();
  const bloque = bloques.find((item) => {
    const agenda = agendas.find(
      (candidate) =>
        candidate.id_agenda === item.id_agenda &&
        candidate.estado === "aprobada" &&
        candidate.id_veterinario === data.id_veterinario &&
        data.fecha >= candidate.fecha_apertura &&
        data.fecha <= candidate.fecha_cierre,
    );
    return (
      Boolean(agenda) &&
      item.id_veterinario === data.id_veterinario &&
      item.fecha === data.fecha &&
      item.hora_inicio.slice(0, 5) === data.hora_inicio.slice(0, 5) &&
      item.hora_termino.slice(0, 5) === data.hora_termino.slice(0, 5) &&
      (item.estado === "Libre" ||
        item.estado === "disponible" ||
        (item.estado === "reservada" &&
          item.nro_reserva === ignorarReserva))
    );
  });
  if (!bloque) {
    return { error: "El horario seleccionado ya no está disponible" };
  }
  const ocupado = citas.some(
    (cita) =>
      cita.nro_reserva !== ignorarReserva &&
      cita.id_veterinario === data.id_veterinario &&
      cita.fecha === data.fecha &&
      cita.hora_inicio.slice(0, 5) === data.hora_inicio.slice(0, 5) &&
      cita.estado !== "cancelada" &&
      cita.estado !== "no_asiste",
  );
  return ocupado
    ? { error: "El horario seleccionado ya no está disponible" }
    : { bloque };
}

export function RecepcionistaProvider({ children }: { children: ReactNode }) {
  const [citas, setCitas] = useState<CitaRecepcion[]>(leerCitasRecepcion);
  const [cobros, setCobros] =
    useState<AtencionCobroDetalle[]>(leerCobrosRecepcion);

  const [tutores, setTutores] = useState<TutorConMascotas[]>(leerTutores);
  const [duenos, setDuenos] = useState<DuenoMascotaRegistro[]>(() => {
    const saved = readStorageJSON<DuenoMascotaRegistro[]>(
      STORAGE_KEYS.DUENOS_MASCOTA,
      [],
    );
    if (saved.length) return saved;
    return leerTutores().flatMap((tutor) =>
      tutor.mascotas.map((mascota) => ({
        id_cliente: tutor.id_cliente,
        id_mascota: mascota.id_mascota,
        estado: "Activo" as const,
        fecha_inicio: mascota.fecha_registro || getHoyISOLocal(),
      })),
    );
  });

  useEffect(() => {
    if (!localStorage.getItem("vetlog_access_token")) return;
    let activo = true;
    const cargarApi = async () => {
      try {
        const [petsApi, reservasApi, cobrosApi, atencionesApi, agendasApi] =
          await Promise.all([
            apiFetch<Record<string, unknown>[]>(" /pets".trim()),
            apiFetch<Record<string, unknown>[]>(" /reservations".trim()),
            apiFetch<Record<string, unknown>[]>(" /cobros".trim()),
            apiFetch<Record<string, unknown>[]>(" /atenciones".trim()),
            apiFetch<Record<string, unknown>[]>(" /agendas".trim()),
          ]);
        if (!activo) return;

        const tutoresNormalizados = new Map<number, TutorConMascotas>();
        for (const pet of petsApi) {
          const ownerships = Array.isArray(pet.ownerships)
            ? pet.ownerships as Array<Record<string, unknown>>
            : [];
          const ownership = ownerships.find((item) => item.estado === "Activo");
          const client = ownership?.cliente as Record<string, unknown> | undefined;
          const user = client?.usuario as Record<string, unknown> | undefined;
          const idCliente = Number(ownership?.idCliente ?? ownership?.id_cliente ?? 0);
          if (!idCliente) continue;
          const tutor = tutoresNormalizados.get(idCliente) ?? {
            id_cliente: idCliente,
            id_usuario: Number(user?.idUsuario ?? idCliente + 100),
            nombre_completo: `${String(user?.nombreUsuario ?? "")} ${String(user?.apellidoUsuario ?? "")}`.trim(),
            correo: String(user?.correo ?? ""),
            telefono1: String(user?.telefono ?? ""),
            direccion: "",
            mascotas: [],
          };
          const species = pet.especie as Record<string, unknown> | undefined;
          tutor.mascotas.push({
            id_mascota: Number(pet.idMascota ?? pet.id_mascota),
            id_especie: Number(pet.idEspecie ?? pet.id_especie ?? species?.idEspecie ?? 0),
            nombre_mascota: String(pet.nombreMascota ?? pet.nombre_mascota ?? ""),
            sexo: String(pet.sexo ?? "") as Mascota["sexo"],
            fecha_nacimiento: String(pet.fechaNacimiento ?? pet.fecha_nacimiento ?? ""),
            estado: String(pet.estado ?? "Activo") as Mascota["estado"],
            fecha_registro: String(pet.fechaRegistro ?? pet.fecha_registro ?? ""),
            especie: {
              id_especie: Number(species?.idEspecie ?? species?.id_especie ?? 0),
              nombre_especie: (String(species?.nombreEspecie ?? species?.nombre_especie ?? "").toLowerCase() === "gato"
                ? "gato"
                : "perro"),
              raza: String(species?.raza ?? "Mestizo"),
            },
          });
          tutoresNormalizados.set(idCliente, tutor);
        }
        const tutoresApi = [...tutoresNormalizados.values()];
        setTutores(tutoresApi);
        localStorage.setItem(KEY_TUTORES, JSON.stringify(tutoresApi));
        localStorage.setItem(LEGACY_KEY_TUTORES, JSON.stringify(tutoresApi));
        setDuenos(tutoresApi.flatMap((tutor) => tutor.mascotas.map((mascota) => ({
          id_cliente: tutor.id_cliente,
          id_mascota: mascota.id_mascota,
          estado: "Activo",
          fecha_inicio: mascota.fecha_registro || getHoyISOLocal(),
        }))));

        const citasApi = reservasApi.map((cita) => ({
          ...cita,
          nro_reserva: Number(cita.nro_reserva ?? cita.nroReserva),
          id_agenda: Number(cita.id_agenda ?? cita.idAgenda),
          id_veterinario: Number(cita.id_veterinario ?? cita.idVeterinarian),
          id_cliente: Number(cita.id_cliente ?? cita.idCliente),
          id_mascota: Number(cita.id_mascota ?? cita.idMascota),
          fecha: String(cita.fecha ?? ""),
          hora_inicio: String(cita.hora_inicio ?? cita.horaInicio ?? "").slice(0, 5),
          hora_termino: String(cita.hora_termino ?? cita.horaTermino ?? "").slice(0, 5),
          estado_operativo: String(cita.estado_operativo ?? cita.estado ?? "confirmada"),
          canal: String(cita.canal ?? "presencial") as CitaRecepcion["canal"],
        })) as unknown as CitaRecepcion[];
        setCitas(citasApi);
        localStorage.setItem(KEY_CITAS, JSON.stringify(citasApi));

        const atencionesPorId = new Map(atencionesApi.map((item) => [Number(item.id_atencion ?? item.idAtencion), item]));
        const cobrosApiNormalizados = cobrosApi.map((cobro) => {
          const idAtencion = Number(cobro.id_atencion ?? cobro.idAtencion);
          const atencion = atencionesPorId.get(idAtencion) as Record<string, unknown> | undefined;
          return {
            id_atencion: idAtencion,
            reserva: atencion?.reservation ?? atencion ?? {},
            atencion,
            cobro: {
              id_cobro: Number(cobro.id_cobro ?? cobro.idCobro),
              id_atencion: idAtencion,
              fecha_registro: String(cobro.fecha_registro ?? cobro.fechaRegistro ?? ""),
              monto_total: Number(cobro.monto_total ?? cobro.montoTotal ?? 0),
              medio_pago: String(cobro.medio_pago ?? cobro.medioPago ?? ""),
              nro_comprobante_externo: String(cobro.nro_comprobante_externo ?? cobro.nroComprobante ?? ""),
              estado: String(cobro.estado ?? "pendiente") as RegistroCobro["estado"],
            },
          } as unknown as AtencionCobroDetalle;
        });
        setCobros(cobrosApiNormalizados);
        localStorage.setItem(KEY_COBROS, JSON.stringify(cobrosApiNormalizados));
        localStorage.setItem(STORAGE_KEYS.AGENDAS, JSON.stringify(agendasApi));
        localStorage.setItem(STORAGE_KEYS.ATENCIONES, JSON.stringify(atencionesApi));
      } catch (error) {
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return;
      }
    };
    void cargarApi();
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY_CITAS, JSON.stringify(citas));
    localStorage.setItem(LEGACY_KEY_CITAS, JSON.stringify(citas));
  }, [citas]);

  useEffect(() => {
    localStorage.setItem(KEY_COBROS, JSON.stringify(cobros));
    localStorage.setItem(LEGACY_KEY_COBROS, JSON.stringify(cobros));
  }, [cobros]);

  useEffect(() => {
    const actuales = readStorageJSON<ClientePersistido[]>(KEY_TUTORES, []);
    const clientesActualizados = tutores.map((tutor) => {
      const actual = actuales.find((item) => item.id_cliente === tutor.id_cliente);
      const partes = tutor.nombre_completo.trim().split(/\s+/);
      return {
        ...actual,
        id_cliente: tutor.id_cliente,
        nombre: actual?.nombre ?? partes[0] ?? "",
        apellido: actual?.apellido ?? partes.slice(1).join(" "),
        nombre_completo: tutor.nombre_completo,
        correo: tutor.correo,
        telefono: tutor.telefono1,
        telefono1: tutor.telefono1,
        direccion: tutor.direccion,
        estado: actual?.estado ?? "Activo",
        intentos_fallidos: actual?.intentos_fallidos ?? 0,
        tiene_cuenta_web: actual?.tiene_cuenta_web ?? false,
      };
    });
    localStorage.setItem(KEY_TUTORES, JSON.stringify(clientesActualizados));
    localStorage.setItem(LEGACY_KEY_TUTORES, JSON.stringify(tutores));
    localStorage.setItem(
      STORAGE_KEYS.MASCOTAS,
      JSON.stringify(tutores.flatMap((tutor) => tutor.mascotas)),
    );
    localStorage.setItem(STORAGE_KEYS.DUENOS_MASCOTA, JSON.stringify(duenos));
  }, [duenos, tutores]);

  const persistCitas = (actualizadas: CitaRecepcion[]) => {
    const ordenadas = [...actualizadas].sort(
      (a, b) =>
        a.fecha.localeCompare(b.fecha) ||
        a.hora_inicio.localeCompare(b.hora_inicio),
    );
    setCitas(ordenadas);
    localStorage.setItem(KEY_CITAS, JSON.stringify(ordenadas));
    localStorage.setItem(LEGACY_KEY_CITAS, JSON.stringify(ordenadas));
    const compartidas = readStorageJSON<CitaAgendaVet[]>(
      STORAGE_KEYS.VET_CITAS,
      [],
    );
    const idsRecepcion = new Set(ordenadas.map((item) => item.nro_reserva));
    const citasVet = compartidas.filter(
      (item) => !idsRecepcion.has(item.nro_reserva),
    );
    for (const cita of ordenadas) {
      if (cita.estado === "cancelada" || cita.estado === "no_asiste") continue;
      citasVet.push({
        nro_reserva: cita.nro_reserva,
        id_mascota: cita.id_mascota,
        fecha: cita.fecha,
        hora_inicio: cita.hora_inicio.slice(0, 5),
        hora_termino: cita.hora_termino.slice(0, 5),
        ficha_paciente: `Ficha #${cita.id_mascota}`,
        mascota_nombre: cita.mascota_nombre ?? "",
        especie_raza_sexo: "",
        edad_peso_chip: "",
        alergias: "",
        tutor_nombre: cita.tutor_nombre,
        tutor_telefono: cita.tutor_telefono,
        tutor_correo:
          tutores.find((item) => item.id_cliente === cita.id_cliente)?.correo ??
          "",
        motivo: cita.motivo ?? "",
        estado:
          cita.estado_operativo === "finalizada"
            ? "atendida"
            : cita.estado_operativo === "llegada_confirmada" ||
                cita.estado_operativo === "en_espera"
              ? "en_espera"
              : "confirmada",
      });
    }
    localStorage.setItem(STORAGE_KEYS.VET_CITAS, JSON.stringify(citasVet));
  };

  const persistBloques = (bloques: BloqueReservaRecepcion[]) => {
    const key = localStorage.getItem(STORAGE_KEYS.VET_BLOQUES)
      ? STORAGE_KEYS.VET_BLOQUES
      : STORAGE_KEYS.BLOQUES;
    localStorage.setItem(key, JSON.stringify(bloques));
  };

  const obtenerBloquesDisponibles = (
    idVeterinario: number,
    fecha: string,
    reservaIgnorada?: number,
  ): BloqueReservaRecepcion[] => {
    const agendas = readStorageJSON<AgendaMensual[]>(
      STORAGE_KEYS.AGENDAS,
      [],
    );
    return cargarBloques().filter((bloque) => {
      const agenda = agendas.find(
        (item) =>
          item.id_agenda === bloque.id_agenda &&
          item.id_veterinario === idVeterinario &&
          item.estado === "aprobada" &&
          fecha >= item.fecha_apertura &&
          fecha <= item.fecha_cierre,
      );
      return (
        Boolean(agenda) &&
        bloque.id_veterinario === idVeterinario &&
        bloque.fecha === fecha &&
        (bloque.estado === "disponible" ||
          bloque.estado === "Libre" ||
          (bloque.estado === "reservada" &&
            bloque.nro_reserva === reservaIgnorada)) &&
        new Date(`${bloque.fecha}T${bloque.hora_inicio}`).getTime() > Date.now() &&
        !citas.some(
          (cita) =>
            cita.id_veterinario === idVeterinario &&
            cita.fecha === fecha &&
            cita.nro_reserva !== reservaIgnorada &&
            cita.hora_inicio.slice(0, 5) === bloque.hora_inicio.slice(0, 5) &&
            cita.estado !== "cancelada" &&
            cita.estado !== "no_asiste",
        )
      );
    });
  };

  const marcarEnEspera = (nroReserva: number) => {
    const cita = citas.find((item) => item.nro_reserva === nroReserva);
    if (!cita || cita.estado === "cancelada" || cita.estado === "atendida") {
      return;
    }
    persistCitas(
      citas.map((item) =>
        item.nro_reserva === nroReserva
          ? { ...item, estado_operativo: "en_espera" }
          : item,
      ),
    );
  };

  const liberarBloqueReserva = (cita: CitaRecepcion) => {
    const bloques = cargarBloques();
    persistBloques(
      bloques.map((bloque) =>
        bloque.nro_reserva === cita.nro_reserva
          ? { ...bloque, estado: "disponible", nro_reserva: undefined }
          : bloque,
      ),
    );
  };

  const cancelarCita = (
    nroReserva: number,
    motivo = "",
  ): ResultadoRecepcion => {
    if (!motivo.trim()) return { ok: false, error: "Debe indicar el motivo" };
    const cita = citas.find((item) => item.nro_reserva === nroReserva);
    if (
      !cita ||
      cita.estado === "atendida" ||
      cita.estado === "cancelada" ||
      cita.estado === "no_asiste"
    ) {
      return {
        ok: false,
        error: "Solo se pueden modificar o cancelar reservas vigentes",
      };
    }
    persistCitas(
      citas.map((item) =>
        item.nro_reserva === nroReserva
          ? {
              ...item,
              estado: "cancelada",
              estado_operativo: "cancelada",
              motivo_cancelacion: motivo.trim(),
            }
          : item,
      ),
    );
    liberarBloqueReserva(cita);
    void apiFetch(`/reservations/${nroReserva}/cancelar`, {
      method: "PATCH",
      body: JSON.stringify({ motivo: motivo.trim(), motivo_cancelacion: motivo.trim() }),
    }).catch(() => undefined);
    registrarAuditoria(
      "Reservas",
      "Anular",
      `Reserva ${nroReserva}`,
      `Cancelación: ${motivo.trim()}`,
    );
    notificarCliente(cita.id_cliente, "La reserva fue cancelada", nroReserva);
    return { ok: true, mensaje: "Reserva cancelada correctamente" };
  };

  const reprogramarCita = (
    nroReserva: number,
    fecha: string,
    horaInicio: string,
    horaTermino: string,
    motivo = "",
  ): ResultadoRecepcion => {
    if (!motivo.trim()) return { ok: false, error: "Debe indicar el motivo" };
    const cita = citas.find((item) => item.nro_reserva === nroReserva);
    if (
      !cita ||
      cita.estado === "atendida" ||
      cita.estado === "cancelada" ||
      cita.estado === "no_asiste"
    ) {
      return {
        ok: false,
        error: "Solo se pueden modificar o cancelar reservas vigentes",
      };
    }
    const horario = validarHorario(
      {
        fecha,
        hora_inicio: horaInicio,
        hora_termino: horaTermino,
        id_veterinario: cita.id_veterinario,
      },
      citas,
      nroReserva,
    );
    if (horario.error || !horario.bloque) {
      return { ok: false, error: horario.error };
    }
    persistCitas(
      citas.map((item) =>
        item.nro_reserva === nroReserva
          ? {
              ...item,
              id_agenda: horario.bloque!.id_agenda,
              fecha,
              hora_inicio: horaInicio,
              hora_termino: horaTermino,
              estado: "confirmada",
              estado_operativo: "confirmada",
            }
          : item,
      ),
    );
    liberarBloqueReserva(cita);
    persistBloques(
      cargarBloques().map((bloque) =>
        bloque.id_bloque === horario.bloque!.id_bloque
          ? { ...bloque, estado: "reservada", nro_reserva: nroReserva }
          : bloque,
      ),
    );
    void apiFetch(`/reservations/${nroReserva}/reprogramar`, {
      method: "PATCH",
      body: JSON.stringify({
        fecha,
        hora_inicio: horaInicio,
        hora_termino: horaTermino,
        motivo_modificacion: motivo.trim(),
      }),
    }).catch(() => undefined);
    registrarAuditoria(
      "Reservas",
      "Modificar",
      `Reserva ${nroReserva}`,
      `Reprogramación: ${motivo.trim()}`,
    );
    notificarCliente(
      cita.id_cliente,
      "La reserva fue reprogramada",
      nroReserva,
    );
    return { ok: true, mensaje: "Reserva modificada correctamente" };
  };

  const agendarCitaRecepcion = (
    data: NuevaCitaRecepcionInput,
  ): ResultadoRecepcion => {
    const tutor = tutores.find((item) => item.id_cliente === data.id_cliente);
    if (!tutor) {
      return { ok: false, error: "El cliente no está registrado" };
    }
    if (!data.id_mascota) {
      return { ok: false, error: "Debe seleccionar una mascota" };
    }
    const mascota = tutor.mascotas.find(
      (item) => item.id_mascota === data.id_mascota,
    );
    const duenioActivo = duenos.some(
      (item) =>
        item.id_cliente === data.id_cliente &&
        item.id_mascota === data.id_mascota &&
        item.estado === "Activo",
    );
    if (!mascota || !duenioActivo) {
      return { ok: false, error: "Debe seleccionar una mascota" };
    }
    const horario = validarHorario(data, citas);
    if (horario.error || !horario.bloque) {
      return { ok: false, error: horario.error };
    }
    const nextNro =
      citas.reduce((max, c) => Math.max(max, c.nro_reserva), 100) + 1;

    const nueva: CitaRecepcion = {
      nro_reserva: nextNro,
      id_agenda: horario.bloque.id_agenda,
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

    persistCitas([...citas, nueva]);
    persistBloques(
      cargarBloques().map((bloque) =>
        bloque.id_bloque === horario.bloque!.id_bloque
          ? { ...bloque, estado: "reservada", nro_reserva: nextNro }
          : bloque,
      ),
    );
    void apiFetch("/reservations", {
      method: "POST",
      body: JSON.stringify({
        id_agenda: nueva.id_agenda,
        id_veterinario: nueva.id_veterinario,
        fecha: data.fecha,
        hora_inicio: data.hora_inicio,
        hora_termino: data.hora_termino,
        id_cliente: data.id_cliente,
        id_mascota: data.id_mascota,
        canal: data.canal,
        motivo: data.motivo ?? data.especialidad_nombre,
      }),
    }).catch(() => undefined);
    registrarAuditoria(
      "Reservas",
      "Crear",
      `Reserva ${nextNro}`,
      `Reserva ${data.canal} para ${data.mascota_nombre}`,
    );
    notificarCliente(
      data.id_cliente,
      "Se registró una nueva reserva",
      nextNro,
    );
    return { ok: true, mensaje: "Reserva registrada correctamente" };
  };

  const registrarTutorYPaciente = (
    data: NuevoTutorPacienteInput,
  ): ResultadoRecepcion => {
    const correo = data.correo.trim().toLowerCase();
    if (!data.nombre_completo.trim() || !data.nombre_mascota.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const errorCorreo = validarCorreo(correo);
    if (errorCorreo) return { ok: false, error: errorCorreo };
    const errorTelefono = validarTelefonoCL(data.telefono1);
    if (errorTelefono) return { ok: false, error: errorTelefono };
    if (
      tutores.some((item) => item.correo.toLowerCase() === correo) ||
      readStorageJSON<ClientePersistido[]>(KEY_TUTORES, []).some(
        (item) => item.correo.toLowerCase() === correo,
      )
    ) {
      return { ok: false, error: "El correo ya está registrado" };
    }
    const errorEspecie = validarEspecieMascota(
      data.especie === "perro" ? "Perro" : "Gato",
    );
    if (errorEspecie) return { ok: false, error: errorEspecie };
    const errorFecha = validarFechaNacimientoMascota(data.fecha_nacimiento);
    if (errorFecha) return { ok: false, error: errorFecha };
    const nextClienteId =
      tutores.reduce((max, t) => Math.max(max, t.id_cliente), 10) + 1;
    const nextMascotaId =
      tutores
        .flatMap((t) => t.mascotas)
        .reduce((max, m) => Math.max(max, m.id_mascota), 10) + 1;
    const today = getHoyISOLocal();

    const nuevoTutor: TutorConMascotas = {
      id_cliente: nextClienteId,
      id_usuario: nextClienteId + 100,
      nombre_completo: data.nombre_completo.trim(),
      correo,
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
    setDuenos((prev) => [
      ...prev,
      {
        id_cliente: nextClienteId,
        id_mascota: nextMascotaId,
        estado: "Activo",
        fecha_inicio: today,
      },
    ]);
    void apiFetch("/pets", {
      method: "POST",
      body: JSON.stringify({
        idCliente: nextClienteId,
        nombreMascota: nuevoTutor.mascotas[0].nombre_mascota,
        especie: nuevoTutor.mascotas[0].especie?.nombre_especie,
        raza: nuevoTutor.mascotas[0].especie?.raza,
        sexo: nuevoTutor.mascotas[0].sexo,
        fechaNacimiento: nuevoTutor.mascotas[0].fecha_nacimiento,
      }),
    }).catch(() => undefined);
    registrarAuditoria(
      "Clientes",
      "Crear",
      `Cliente ${correo}`,
      `Registro de ${nuevoTutor.nombre_completo} y mascota ${data.nombre_mascota.trim()}`,
    );
    return { ok: true, mensaje: "Cliente registrado correctamente" };
  };

  const guardarCliente = (
    data: Pick<
      NuevoTutorPacienteInput,
      "nombre_completo" | "correo" | "telefono1" | "direccion"
    >,
    idCliente?: number,
  ): ResultadoRecepcion => {
    const nombre = data.nombre_completo.trim();
    const correo = data.correo.trim().toLowerCase();
    if (!nombre || !correo || !data.telefono1.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const errorCorreo = validarCorreo(correo);
    if (errorCorreo) return { ok: false, error: errorCorreo };
    const errorTelefono = validarTelefonoCL(data.telefono1);
    if (errorTelefono) return { ok: false, error: errorTelefono };
    if (
      tutores.some(
        (item) =>
          item.correo.toLowerCase() === correo &&
          item.id_cliente !== idCliente,
      )
    ) {
      return { ok: false, error: "El correo ya está registrado" };
    }

    if (idCliente !== undefined) {
      const actual = tutores.find((item) => item.id_cliente === idCliente);
      if (!actual) return { ok: false, error: "El cliente no está registrado" };
      if (
        actual.nombre_completo === nombre &&
        actual.correo.toLowerCase() === correo &&
        actual.telefono1 === data.telefono1.trim() &&
        actual.direccion === data.direccion?.trim()
      ) {
        return { ok: true, mensaje: "Cliente modificado correctamente" };
      }
      setTutores((prev) =>
        prev.map((item) =>
          item.id_cliente === idCliente
            ? {
                ...item,
                nombre_completo: nombre,
                correo,
                telefono1: data.telefono1.trim(),
                direccion: data.direccion?.trim(),
              }
            : item,
        ),
      );
      registrarAuditoria(
        "Clientes",
        "Modificar",
        `Cliente ${correo}`,
        `Actualización de datos de ${nombre}`,
      );
      return { ok: true, mensaje: "Cliente modificado correctamente" };
    }

    const nextId =
      tutores.reduce((max, item) => Math.max(max, item.id_cliente), 0) + 1;
    setTutores((prev) => [
      {
        id_cliente: nextId,
        id_usuario: nextId + 100,
        nombre_completo: nombre,
        correo,
        telefono1: data.telefono1.trim(),
        direccion: data.direccion?.trim(),
        mascotas: [],
      },
      ...prev,
    ]);
    registrarAuditoria("Clientes", "Crear", `Cliente ${correo}`, `Registro de ${nombre}`);
    return { ok: true, mensaje: "Cliente registrado correctamente" };
  };

  const eliminarCliente = (idCliente: number): ResultadoRecepcion => {
    const tutor = tutores.find((item) => item.id_cliente === idCliente);
    if (!tutor) return { ok: false, error: "El cliente no está registrado" };
    const tieneReservas = citas.some((item) => item.id_cliente === idCliente);
    const tieneMascotas = tutor.mascotas.length > 0;
    if (tieneReservas || tieneMascotas) {
      return {
        ok: false,
        error: "No se puede eliminar: el cliente tiene registros asociados",
      };
    }
    setTutores((prev) => prev.filter((item) => item.id_cliente !== idCliente));
    registrarAuditoria(
      "Clientes",
      "Anular",
      `Cliente ${tutor.correo}`,
      "Eliminación de ficha sin registros asociados",
    );
    return { ok: true };
  };

  const habilitarCuentaWeb = (
    idCliente: number,
    password: string,
  ): ResultadoRecepcion => {
    const tutor = tutores.find((item) => item.id_cliente === idCliente);
    if (!tutor) return { ok: false, error: "El cliente no está registrado" };
    const clientes = readStorageJSON<ClientePersistido[]>(KEY_TUTORES, []);
    const cuenta = clientes.find((item) => item.id_cliente === idCliente);
    if (cuenta?.tiene_cuenta_web) {
      return { ok: false, error: "El cliente ya tiene una cuenta web" };
    }
    const errorPassword = validarPassword(password);
    if (errorPassword) return { ok: false, error: errorPassword };
    const actualizados = clientes.map((item) =>
      item.id_cliente === idCliente
        ? {
            ...item,
            tiene_cuenta_web: true,
            password_demo: password,
            estado: "Activo",
            intentos_fallidos: 0,
          }
        : item,
    );
    localStorage.setItem(KEY_TUTORES, JSON.stringify(actualizados));
    registrarAuditoria(
      "Clientes",
      "Modificar",
      `Cliente ${tutor.correo}`,
      "Habilitó cuenta web",
    );
    return { ok: true, mensaje: "Cuenta web habilitada correctamente" };
  };

  const guardarMascota = (
    idCliente: number,
    data: MascotaRecepcionInput,
    idMascota?: number,
  ): ResultadoRecepcion => {
    const tutor = tutores.find((item) => item.id_cliente === idCliente);
    if (!tutor) {
      return {
        ok: false,
        error: "Debe seleccionar el cliente dueño de la mascota",
      };
    }
    if (!data.nombre_mascota.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const errorEspecie = validarEspecieMascota(
      data.especie === "perro" ? "Perro" : "Gato",
    );
    if (errorEspecie) return { ok: false, error: errorEspecie };
    const errorFecha = validarFechaNacimientoMascota(data.fecha_nacimiento);
    if (errorFecha) return { ok: false, error: errorFecha };
    const today = getHoyISOLocal();
    const actualId =
      idMascota ??
      tutores.flatMap((item) => item.mascotas).reduce(
        (max, mascota) => Math.max(max, mascota.id_mascota),
        0,
      ) + 1;
    const mascota: Mascota = {
      id_mascota: actualId,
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
    };
    setTutores((prev) =>
      prev.map((item) =>
        item.id_cliente !== idCliente
          ? item
          : {
              ...item,
              mascotas: idMascota
                ? item.mascotas.map((existing) =>
                    existing.id_mascota === idMascota ? mascota : existing,
                  )
                : [...item.mascotas, mascota],
            },
      ),
    );
    if (!idMascota) {
      setDuenos((prev) => [
        ...prev,
        {
          id_cliente: idCliente,
          id_mascota: actualId,
          estado: "Activo",
          fecha_inicio: today,
        },
      ]);
    }
    registrarAuditoria(
      "Clientes",
      idMascota ? "Modificar" : "Crear",
      `Mascota ${mascota.nombre_mascota}`,
      `${idMascota ? "Actualización" : "Registro"} para ${tutor.nombre_completo}`,
    );
    return {
      ok: true,
      mensaje: idMascota
        ? "Mascota modificada correctamente"
        : "Mascota registrada correctamente",
    };
  };

  const transferirMascota = (
    idMascota: number,
    idNuevoCliente: number,
  ): ResultadoRecepcion => {
    const nuevoTutor = tutores.find((item) => item.id_cliente === idNuevoCliente);
    const dueñoActual = duenos.find(
      (item) => item.id_mascota === idMascota && item.estado === "Activo",
    );
    if (!nuevoTutor || !dueñoActual) {
      return { ok: false, error: "Debe seleccionar el cliente dueño de la mascota" };
    }
    if (dueñoActual.id_cliente === idNuevoCliente) {
      return {
        ok: false,
        error: "El cliente ya es el dueño activo de la mascota",
      };
    }
    const mascota = tutores
      .flatMap((item) => item.mascotas)
      .find((item) => item.id_mascota === idMascota);
    if (!mascota) return { ok: false, error: "Debe seleccionar una mascota" };
    const hoy = getHoyISOLocal();
    setDuenos((prev) => [
      ...prev.map((item) =>
        item.id_mascota === idMascota && item.estado === "Activo"
          ? { ...item, estado: "Inactivo" as const, fecha_termino: hoy }
          : item,
      ),
      {
        id_cliente: idNuevoCliente,
        id_mascota: idMascota,
        estado: "Activo",
        fecha_inicio: hoy,
      },
    ]);
    setTutores((prev) =>
      prev.map((item) => {
        if (item.id_cliente === dueñoActual.id_cliente) {
          return {
            ...item,
            mascotas: item.mascotas.filter(
              (pet) => pet.id_mascota !== idMascota,
            ),
          };
        }
        if (item.id_cliente === idNuevoCliente) {
          return { ...item, mascotas: [...item.mascotas, mascota] };
        }
        return item;
      }),
    );
    registrarAuditoria(
      "Clientes",
      "Modificar",
      `Mascota ${mascota.nombre_mascota}`,
      `Transferencia de cliente ${dueñoActual.id_cliente} a ${idNuevoCliente}`,
    );
    return { ok: true, mensaje: "Mascota transferida correctamente" };
  };

  const consultarMascotasCliente = (idCliente: number): Mascota[] =>
    tutores
      .find((item) => item.id_cliente === idCliente)
      ?.mascotas.filter((mascota) =>
        duenos.some(
          (owner) =>
            owner.id_cliente === idCliente &&
            owner.id_mascota === mascota.id_mascota &&
            owner.estado === "Activo",
        ),
      ) ?? [];

  const confirmarLlegada = (nroReserva: number): ResultadoRecepcion => {
    const cita = citas.find((item) => item.nro_reserva === nroReserva);
    if (!cita || cita.estado === "cancelada" || cita.estado === "no_asiste") {
      return { ok: false, error: "La reserva no está vigente" };
    }
    if (cita.estado_operativo === "llegada_confirmada") {
      return { ok: false, error: "La llegada ya fue registrada" };
    }
    if (cita.fecha !== getHoyISOLocal()) {
      return {
        ok: false,
        error: "Solo se pueden confirmar llegadas de reservas del día",
      };
    }
    persistCitas(
      citas.map((item) =>
        item.nro_reserva === nroReserva
          ? {
              ...item,
              estado_operativo: "llegada_confirmada",
              hora_llegada: new Date().toISOString(),
            }
          : item,
      ),
    );
    registrarAuditoria(
      "Reservas",
      "Modificar",
      `Reserva ${nroReserva}`,
      "Llegada confirmada",
    );
    return { ok: true };
  };

  const marcarNoAsiste = (nroReserva: number): ResultadoRecepcion => {
    const cita = citas.find((item) => item.nro_reserva === nroReserva);
    if (!cita || cita.estado === "cancelada" || cita.estado === "no_asiste") {
      return { ok: false, error: "La reserva no está vigente" };
    }
    if (cita.estado_operativo === "llegada_confirmada") {
      return { ok: false, error: "El paciente ya registró su llegada" };
    }
    if (new Date(`${cita.fecha}T${cita.hora_inicio}`).getTime() > Date.now()) {
      return {
        ok: false,
        error: "No se puede marcar inasistencia antes de la hora agendada",
      };
    }
    persistCitas(
      citas.map((item) =>
        item.nro_reserva === nroReserva
          ? {
              ...item,
              estado: "no_asiste",
              estado_operativo: "no_asiste",
            }
          : item,
      ),
    );
    const citasVet = readStorageJSON<
      Array<{ nro_reserva: number; [key: string]: unknown }>
    >(STORAGE_KEYS.VET_CITAS, []);
    localStorage.setItem(
      STORAGE_KEYS.VET_CITAS,
      JSON.stringify(citasVet.filter((item) => item.nro_reserva !== nroReserva)),
    );
    liberarBloqueReserva(cita);
    registrarAuditoria(
      "Reservas",
      "Modificar",
      `Reserva ${nroReserva}`,
      "Marcada como inasistencia",
    );
    return { ok: true };
  };

  const actualizarEstadoCobro = (
    idAtencion: number,
    estado: "pendiente" | "pagado",
    medioPago?: string,
    nroComprobante?: string,
  ): ResultadoRecepcion => {
    const actual = cobros.find((item) => item.id_atencion === idAtencion);
    if (!actual) return { ok: false, error: "Atención no encontrada" };
    if (
      actual.cobro.estado === estado &&
      actual.cobro.medio_pago === medioPago &&
      actual.cobro.nro_comprobante_externo === nroComprobante
    ) {
      return { ok: true };
    }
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
          : item,
      ),
    );
    registrarAuditoria(
      "Cobros",
      "Modificar",
      `Cobro atención ${idAtencion}`,
      `Estado actualizado a ${estado}`,
    );
    return { ok: true };
  };

  const registrarCobro = (
    idAtencion: number,
    monto: number | string,
    comprobante: string,
    medioPago = "Efectivo",
  ): ResultadoRecepcion => {
    const detalle = cobros.find((item) => item.id_atencion === idAtencion);
    if (!detalle) return { ok: false, error: "Atención no encontrada" };
    if (detalle.cobro.estado !== "anulado") {
      return {
        ok: false,
        error: "La atención ya tiene un cobro registrado",
      };
    }
    const textoMonto = String(monto).trim();
    const montoValidado = Number(textoMonto);
    if (!textoMonto || !Number.isFinite(montoValidado)) {
      return { ok: false, error: "Debe ingresar un número válido" };
    }
    if (montoValidado <= 0) {
      return { ok: false, error: "El monto debe ser mayor a cero" };
    }
    if (!comprobante.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const todosCobros = cobros.flatMap((item) => [
      item.cobro,
      ...(item.historial_cobros ?? []),
    ]);
    const nuevo: RegistroCobro = {
      id_cobro:
        todosCobros.reduce((max, item) => Math.max(max, item.id_cobro), 0) + 1,
      id_atencion: idAtencion,
      fecha_registro: new Date().toISOString(),
      monto_total: montoValidado,
      medio_pago: medioPago,
      nro_comprobante_externo: comprobante.trim(),
      estado: "pendiente",
    };
    setCobros((prev) =>
      prev.map((item) =>
        item.id_atencion === idAtencion
          ? {
              ...item,
              historial_cobros: [
                ...(item.historial_cobros ?? []),
                item.cobro,
              ],
              cobro: nuevo,
            }
          : item,
      ),
    );
    void apiFetch(`/cobros/${idAtencion}`, {
      method: "POST",
      body: JSON.stringify({
        monto: montoValidado,
        monto_total: montoValidado,
        medio_pago: medioPago,
        comprobante: comprobante.trim(),
        nro_comprobante: comprobante.trim(),
      }),
    }).catch(() => undefined);
    registrarAuditoria(
      "Cobros",
      "Crear",
      `Cobro atención ${idAtencion}`,
      `Registro de cobro por ${monto}`,
    );
    return { ok: true, mensaje: "Cobro registrado correctamente" };
  };

  const anularCobro = (
    idAtencion: number,
    motivo: string,
  ): ResultadoRecepcion => {
    if (!motivo.trim()) return { ok: false, error: "Debe indicar el motivo" };
    const actual = cobros.find((item) => item.id_atencion === idAtencion);
    if (!actual) return { ok: false, error: "Atención no encontrada" };
    if (actual.cobro.estado === "anulado") {
      return { ok: false, error: "El cobro ya está anulado" };
    }
    setCobros((prev) =>
      prev.map((item) =>
        item.id_atencion === idAtencion
          ? {
              ...item,
              historial_cobros: [
                ...(item.historial_cobros ?? []),
                item.cobro,
              ],
              cobro: {
                ...item.cobro,
                estado: "anulado",
                motivo_anulacion: motivo.trim(),
              },
            }
          : item,
      ),
    );
    void apiFetch(`/cobros/${idAtencion}/anular`, {
      method: "PATCH",
      body: JSON.stringify({ motivo: motivo.trim(), motivo_anulacion: motivo.trim() }),
    }).catch(() => undefined);
    registrarAuditoria(
      "Cobros",
      "Anular",
      `Cobro atención ${idAtencion}`,
      `Anulación: ${motivo.trim()}`,
    );
    return { ok: true };
  };

  return (
    <RecepcionistaContext.Provider
      value={{
        citas,
        cobros,
        tutores,
        obtenerBloquesDisponibles,
        marcarEnEspera,
        cancelarCita,
        reprogramarCita,
        agendarCitaRecepcion,
        registrarTutorYPaciente,
        guardarCliente,
        eliminarCliente,
        habilitarCuentaWeb,
        guardarMascota,
        transferirMascota,
        consultarMascotasCliente,
        confirmarLlegada,
        marcarNoAsiste,
        actualizarEstadoCobro,
        registrarCobro,
        anularCobro,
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