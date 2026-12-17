import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { appendAuditoria } from "@/lib/audit";
import { getHoyISOLocal } from "@/lib/date";
import { validarEspecieMascota, validarFechaNacimientoMascota } from "@/lib/validators";
import type {
  AgendaMensual,
  Atencion,
  Disponibilidad,
  Mascota,
  Reserva,
} from "@/types/vetlog.types";
import {
  readStorageJSON,
  STORAGE_KEYS,
  type UsuarioSesion,
} from "@/lib/storageKeys";
import { ApiError, apiFetch } from "@/lib/api";

interface ClientePersistido {
  id_cliente: number;
  correo: string;
  nombre_completo?: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  telefono1?: string;
  direccion?: string;
  estado?: string;
  tiene_cuenta_web?: boolean;
}

export interface PerfilCliente {
  id_cliente: number;
  correo: string;
  nombre_completo: string;
  telefono: string;
  direccion: string;
}

export interface ResultadoCliente<T = void> {
  ok: boolean;
  error?: string;
  mensaje?: string;
  data?: T;
}

export interface AvisoCliente {
  id_aviso: number;
  id_cliente: number;
  nro_reserva: number;
  mensaje: string;
  fecha: string;
  leido: boolean;
  tipo: "confirmacion" | "modificacion" | "cancelacion" | "recordatorio";
}

export interface FiltrosDisponibilidadCliente {
  fecha: string;
  id_veterinario?: number;
  id_especialidad?: number;
  ignorarReserva?: number;
}

interface BloqueCliente extends Omit<Disponibilidad, "estado"> {
  estado: Disponibilidad["estado"] | "Libre";
  nro_reserva?: number;
  id_especialidad?: number;
}

interface AgendaCliente extends AgendaMensual {
  id_especialidad?: number;
}

export interface NuevaMascotaInput {
  nombre_mascota: string;
  especie: "perro" | "gato";
  raza: string;
  sexo: "macho" | "hembra";
  fecha_nacimiento: string;
  color?: string;
  nro_chip?: string;
}

export interface NuevaReservaInput {
  id_agenda: number;
  id_veterinario: number;
  id_especialidad: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  id_mascota: number;
  motivo?: string;
  veterinario_nombre: string;
  especialidad_nombre: string;
}

interface ClientContextValue {
  perfil: PerfilCliente | null;
  mascotas: Mascota[];
  reservas: Reserva[];
  atenciones: Atencion[];
  avisos: AvisoCliente[];
  obtenerBloquesDisponibles: (
    filtros: FiltrosDisponibilidadCliente,
  ) => Disponibilidad[];
  agregarMascota: (data: NuevaMascotaInput) => ResultadoCliente<Mascota>;
  agregarReserva: (
    data: NuevaReservaInput,
  ) => ResultadoCliente<Reserva>;
  cancelarReserva: (
    nroReserva: number,
    motivo: string,
  ) => ResultadoCliente;
  reprogramarReserva: (
    data: ReprogramarReservaInput,
  ) => ResultadoCliente<Reserva>;
}

const ClientContext = createContext<ClientContextValue | null>(null);

const AUTHORIZATION_ERROR = "No tiene permisos para esta acción";

export function getAuthenticatedClientProfile(): PerfilCliente | null {
  const session = readStorageJSON<UsuarioSesion | null>(
    STORAGE_KEYS.SESSION,
    null,
  );
  const email = localStorage
    .getItem(STORAGE_KEYS.AUTH_EMAIL)
    ?.trim()
    .toLowerCase();
  if (
    !session ||
    session.rol !== 1 ||
    !session.id_cliente ||
    !email ||
    session.correo.trim().toLowerCase() !== email
  ) {
    return null;
  }

  const cliente = readStorageJSON<ClientePersistido[]>(
    STORAGE_KEYS.CLIENTES,
    [],
  ).find(
    (item) =>
      item.id_cliente === session.id_cliente &&
      item.correo.trim().toLowerCase() === email,
  );
  if (
    !cliente ||
    cliente.estado === "Inactivo" ||
    cliente.estado === "Bloqueada" ||
    cliente.tiene_cuenta_web === false
  ) {
    return null;
  }

  return {
    id_cliente: cliente.id_cliente,
    correo: cliente.correo,
    nombre_completo:
      cliente.nombre_completo?.trim() ||
      `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`.trim() ||
      session.nombre_completo,
    telefono: cliente.telefono1 ?? cliente.telefono ?? "",
    direccion: cliente.direccion ?? "",
  };
}

function ownsActivePet(clientId: number, petId: number): boolean {
  return readStorageJSON<
    Array<{ id_cliente: number; id_mascota: number; estado: string }>
  >(STORAGE_KEYS.DUENOS_MASCOTA, []).some(
    (owner) =>
      owner.id_cliente === clientId &&
      owner.id_mascota === petId &&
      owner.estado === "Activo",
  );
}

function leerMascotasCliente(profile: PerfilCliente | null): Mascota[] {
  if (!profile) return [];
  const mascotas = readStorageJSON<Mascota[]>(STORAGE_KEYS.MASCOTAS, []);
  const duenos = readStorageJSON<
    Array<{ id_cliente: number; id_mascota: number; estado: string }>
  >(STORAGE_KEYS.DUENOS_MASCOTA, []);
  const ids = new Set(
    duenos
      .filter(
        (dueno) =>
          dueno.id_cliente === profile.id_cliente &&
          dueno.estado === "Activo",
      )
      .map((dueno) => dueno.id_mascota),
  );
  return mascotas.filter(
    (mascota) => ids.has(mascota.id_mascota) && mascota.estado === "Activo",
  );
}

function leerReservasCliente(profile: PerfilCliente | null): Reserva[] {
  if (!profile) return [];
  return readStorageJSON<Reserva[]>(STORAGE_KEYS.RESERVAS, []).filter(
    (reserva) => reserva.id_cliente === profile.id_cliente,
  );
}

function leerAvisosCliente(clientId: number | undefined): AvisoCliente[] {
  if (!clientId) return [];
  return readStorageJSON<AvisoCliente[]>(STORAGE_KEYS.AVISOS, []).filter(
    (aviso) => aviso.id_cliente === clientId,
  );
}

function writeAviso(
  clientId: number,
  nroReserva: number,
  mensaje: string,
  tipo: AvisoCliente["tipo"],
): AvisoCliente {
  const avisos = readStorageJSON<AvisoCliente[]>(STORAGE_KEYS.AVISOS, []);
  const aviso: AvisoCliente = {
    id_aviso: Date.now(),
    id_cliente: clientId,
    nro_reserva: nroReserva,
    mensaje,
    fecha: new Date().toISOString(),
    leido: false,
    tipo,
  };
  localStorage.setItem(
    STORAGE_KEYS.AVISOS,
    JSON.stringify([aviso, ...avisos]),
  );
  return aviso;
}

function leerBloquesDisponibles(
  filtros: FiltrosDisponibilidadCliente,
  reservas: Reserva[],
): Disponibilidad[] {
  if (!filtros.fecha || filtros.fecha < getHoyISOLocal()) return [];
  const agendas = readStorageJSON<AgendaCliente[]>(STORAGE_KEYS.AGENDAS, []);
  const bloques = readStorageJSON<BloqueCliente[]>(
    STORAGE_KEYS.VET_BLOQUES,
    [],
  );
  const personal = readStorageJSON<
    Array<{ id_usuario: number; especialidades_ids?: number[] }>
  >(STORAGE_KEYS.PERSONAL, []);

  return bloques.flatMap((bloque) => {
    const agenda = agendas.find(
      (item) =>
        item.id_agenda === bloque.id_agenda &&
        item.id_veterinario === bloque.id_veterinario &&
        item.estado === "aprobada" &&
        filtros.fecha >= item.fecha_apertura &&
        filtros.fecha <= item.fecha_cierre,
    );
    if (
      !agenda ||
      bloque.fecha !== filtros.fecha ||
      (filtros.id_veterinario !== undefined &&
        bloque.id_veterinario !== filtros.id_veterinario) ||
      (!["Libre", "disponible"].includes(bloque.estado) &&
        !(
          bloque.estado === "reservada" &&
          bloque.nro_reserva === filtros.ignorarReserva
        ))
    ) {
      return [];
    }

    const inicio = new Date(`${bloque.fecha}T${bloque.hora_inicio}`);
    if (!Number.isFinite(inicio.getTime()) || inicio.getTime() <= Date.now()) {
      return [];
    }
    const ocupado = reservas.some(
      (reserva) =>
        reserva.nro_reserva !== filtros.ignorarReserva &&
        reserva.id_veterinario === bloque.id_veterinario &&
        reserva.fecha === bloque.fecha &&
        reserva.hora_inicio.slice(0, 5) ===
          bloque.hora_inicio.slice(0, 5) &&
        reserva.estado !== "cancelada" &&
        reserva.estado !== "no_asiste",
    );
    if (ocupado) return [];

    if (filtros.id_especialidad !== undefined) {
      const veterinario = personal.find(
        (item) => item.id_usuario === bloque.id_veterinario,
      );
      const especialidadBloque =
        bloque.id_especialidad ?? agenda.id_especialidad;
      const coincideEspecialidad =
        especialidadBloque !== undefined
          ? especialidadBloque === filtros.id_especialidad
          : veterinario?.especialidades_ids?.includes(
              filtros.id_especialidad,
            ) ?? false;
      if (!coincideEspecialidad) return [];
    }

    return [
      {
        ...bloque,
        estado: "disponible",
        veterinario_nombre:
          bloque.veterinario_nombre ?? agenda.veterinario_nombre,
      },
    ];
  });
}

export function ClientProvider({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState(getAuthenticatedClientProfile);
  const [mascotas, setMascotas] = useState<Mascota[]>(() =>
    leerMascotasCliente(perfil),
  );
  const [reservas, setReservas] = useState<Reserva[]>(() =>
    leerReservasCliente(perfil),
  );
  const [avisos, setAvisos] = useState<AvisoCliente[]>(() =>
    leerAvisosCliente(perfil?.id_cliente),
  );

  useEffect(() => {
    if (!perfil) return;
    if (!localStorage.getItem("vetlog_access_token")) return;
    let activo = true;

    const cargarApi = async () => {
      try {
        const [perfilApi, mascotasApi, reservasApi, atencionesApi, avisosApi, agendasApi] =
          await Promise.all([
            apiFetch<{
              idCliente: number;
              telefono1?: string;
              direccion?: string;
              usuario?: { correo: string; nombreUsuario: string; apellidoUsuario?: string; telefono?: string };
            }>("/clients/me"),
            apiFetch<Record<string, unknown>[]>(" /pets".trim()),
            apiFetch<Record<string, unknown>[]>(" /reservations".trim()),
            apiFetch<Record<string, unknown>[]>(" /atenciones".trim()),
            apiFetch<Record<string, unknown>[]>(" /avisos".trim()),
            apiFetch<Record<string, unknown>[]>(" /agendas".trim()),
          ]);
        if (!activo) return;

        const usuario = perfilApi.usuario;
        const perfilNormalizado: PerfilCliente = {
          id_cliente: perfilApi.idCliente,
          correo: usuario?.correo ?? perfil.correo,
          nombre_completo: `${usuario?.nombreUsuario ?? ""} ${usuario?.apellidoUsuario ?? ""}`.trim() || perfil.nombre_completo,
          telefono: perfilApi.telefono1 ?? usuario?.telefono ?? perfil.telefono,
          direccion: perfilApi.direccion ?? perfil.direccion,
        };
        setPerfil(perfilNormalizado);

        const mascotasNormalizadas = mascotasApi.map((pet) => ({
          id_mascota: Number(pet.idMascota ?? pet.id_mascota),
          id_especie: Number(pet.idEspecie ?? pet.id_especie ?? 0),
          nombre_mascota: String(pet.nombreMascota ?? pet.nombre_mascota ?? ""),
          sexo: String(pet.sexo ?? "") as Mascota["sexo"],
          fecha_nacimiento: String(pet.fechaNacimiento ?? pet.fecha_nacimiento ?? ""),
          color: (pet.color as string | null) ?? null,
          nro_chip: (pet.nroChip ?? pet.nro_chip as string | null) ?? null,
          estado: String(pet.estado ?? "Activo") as Mascota["estado"],
          fecha_registro: String(pet.fechaRegistro ?? pet.fecha_registro ?? ""),
          especie: pet.especie && typeof pet.especie === "object"
            ? {
                id_especie: Number((pet.especie as Record<string, unknown>).idEspecie ?? (pet.especie as Record<string, unknown>).id_especie),
                nombre_especie: String((pet.especie as Record<string, unknown>).nombreEspecie ?? (pet.especie as Record<string, unknown>).nombre_especie ?? ""),
                raza: String((pet.especie as Record<string, unknown>).raza ?? "Mestizo"),
              }
            : undefined,
        })) as Mascota[];
        setMascotas(mascotasNormalizadas);
        localStorage.setItem(STORAGE_KEYS.MASCOTAS, JSON.stringify(mascotasNormalizadas));

        const reservasNormalizadas = reservasApi.map((reserva) => ({
          ...reserva,
          nro_reserva: Number(reserva.nro_reserva ?? reserva.nroReserva),
          id_agenda: Number(reserva.id_agenda ?? reserva.idAgenda),
          id_veterinario: Number(reserva.id_veterinario ?? reserva.idVeterinarian),
          id_cliente: Number(reserva.id_cliente ?? reserva.idCliente),
          id_mascota: Number(reserva.id_mascota ?? reserva.idMascota),
          fecha: String(reserva.fecha ?? ""),
          hora_inicio: String(reserva.hora_inicio ?? reserva.horaInicio ?? "").slice(0, 5),
          hora_termino: String(reserva.hora_termino ?? reserva.horaTermino ?? "").slice(0, 5),
        })) as unknown as Reserva[];
        setReservas(reservasNormalizadas);
        localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(reservasNormalizadas));

        const atencionesNormalizadas = atencionesApi as unknown as Atencion[];
        localStorage.setItem(STORAGE_KEYS.ATENCIONES, JSON.stringify(atencionesNormalizadas));

        const avisosNormalizados = avisosApi.map((aviso) => ({
          id_aviso: Number(aviso.id_aviso ?? aviso.nro_reserva ?? Date.now()),
          id_cliente: Number(aviso.id_cliente ?? perfilApi.idCliente),
          nro_reserva: Number(aviso.nro_reserva ?? aviso.nroReserva ?? 0),
          mensaje: String(aviso.mensaje ?? ""),
          fecha: String(aviso.fecha ?? new Date().toISOString()),
          leido: false,
          tipo: String(aviso.tipo ?? "confirmacion") as AvisoCliente["tipo"],
        }));
        setAvisos(avisosNormalizados);
        localStorage.setItem(STORAGE_KEYS.AVISOS, JSON.stringify(avisosNormalizados));

        localStorage.setItem(STORAGE_KEYS.AGENDAS, JSON.stringify(agendasApi));
      } catch (error) {
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return;
      }
    };

    void cargarApi();
    return () => { activo = false; };
  }, []);

  const isCurrentClient = () => {
    if (!perfil) return false;
    const session = readStorageJSON<UsuarioSesion | null>(
      STORAGE_KEYS.SESSION,
      null,
    );
    const email = localStorage
      .getItem(STORAGE_KEYS.AUTH_EMAIL)
      ?.trim()
      .toLowerCase();
    return Boolean(
      session &&
        session.rol === 1 &&
        session.id_cliente === perfil.id_cliente &&
        session.correo.trim().toLowerCase() ===
          perfil.correo.trim().toLowerCase() &&
        (!email || session.correo.trim().toLowerCase() === email),
    );
  };

  useEffect(() => {
    if (!perfil) return;
    const shared = readStorageJSON<Mascota[]>(STORAGE_KEYS.MASCOTAS, []);
    const ownedIds = new Set(mascotas.map((mascota) => mascota.id_mascota));
    const merged = [
      ...shared.filter((mascota) => !ownedIds.has(mascota.id_mascota)),
      ...mascotas,
    ];
    localStorage.setItem(STORAGE_KEYS.MASCOTAS, JSON.stringify(merged));
  }, [mascotas, perfil]);

  const persistirReservasCliente = (actualizadas: Reserva[]) => {
    if (!perfil) return;
    const compartidas = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    );
    localStorage.setItem(
      STORAGE_KEYS.RESERVAS,
      JSON.stringify([
        ...compartidas.filter(
          (reserva) => reserva.id_cliente !== perfil.id_cliente,
        ),
        ...actualizadas,
      ]),
    );

    const numerosPropios = new Set([
      ...reservas.map((reserva) => reserva.nro_reserva),
      ...actualizadas.map((reserva) => reserva.nro_reserva),
    ]);
    const citasVet = readStorageJSON<
      Array<Record<string, unknown> & { nro_reserva: number }>
    >(STORAGE_KEYS.VET_CITAS, []).filter(
      (cita) => !numerosPropios.has(cita.nro_reserva),
    );
    for (const reserva of actualizadas) {
      if (reserva.estado === "cancelada" || reserva.estado === "no_asiste") {
        continue;
      }
      citasVet.push({
        nro_reserva: reserva.nro_reserva,
        id_agenda: reserva.id_agenda,
        id_veterinario: reserva.id_veterinario,
        id_mascota: reserva.id_mascota,
        fecha: reserva.fecha,
        hora_inicio: reserva.hora_inicio.slice(0, 5),
        hora_termino: reserva.hora_termino.slice(0, 5),
        ficha_paciente: `Ficha #${reserva.id_mascota}`,
        mascota_nombre: reserva.mascota_nombre ?? "",
        especie_raza_sexo: "",
        edad_peso_chip: "",
        alergias: "",
        tutor_nombre: reserva.tutor_nombre ?? perfil.nombre_completo,
        tutor_telefono: reserva.tutor_telefono ?? perfil.telefono,
        tutor_correo: perfil.correo,
        motivo: reserva.motivo ?? "",
        estado: reserva.estado === "atendida" ? "atendida" : "confirmada",
      });
    }
    localStorage.setItem(STORAGE_KEYS.VET_CITAS, JSON.stringify(citasVet));
    setReservas(actualizadas);
  };

  const actualizarEstadoBloque = (
    reserva: Reserva,
    estado: "Libre" | "reservada",
  ) => {
    const bloques = readStorageJSON<BloqueCliente[]>(
      STORAGE_KEYS.VET_BLOQUES,
      [],
    );
    localStorage.setItem(
      STORAGE_KEYS.VET_BLOQUES,
      JSON.stringify(
        bloques.map((bloque) => {
          if (
            bloque.id_agenda !== reserva.id_agenda ||
            bloque.id_veterinario !== reserva.id_veterinario ||
            bloque.fecha !== reserva.fecha ||
            bloque.hora_inicio.slice(0, 5) !==
              reserva.hora_inicio.slice(0, 5) ||
            (estado === "Libre" &&
              bloque.nro_reserva !== undefined &&
              bloque.nro_reserva !== reserva.nro_reserva)
          ) {
            return bloque;
          }
          return {
            ...bloque,
            estado,
            nro_reserva: estado === "reservada" ? reserva.nro_reserva : undefined,
          };
        }),
      ),
    );
  };

  const agregarMascota = (
    data: NuevaMascotaInput,
  ): ResultadoCliente<Mascota> => {
    if (!isCurrentClient() || !perfil) {
      return { ok: false, error: AUTHORIZATION_ERROR };
    }
    if (!data.nombre_mascota.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const especie = data.especie === "perro" ? "Perro" : "Gato";
    const errorEspecie = validarEspecieMascota(especie);
    if (errorEspecie) return { ok: false, error: errorEspecie };
    const errorFecha = validarFechaNacimientoMascota(data.fecha_nacimiento);
    if (errorFecha) return { ok: false, error: errorFecha };

    const mascotasCompartidas = readStorageJSON<Mascota[]>(
      STORAGE_KEYS.MASCOTAS,
      [],
    );
    const nextId =
      mascotasCompartidas.reduce(
        (max, mascota) => Math.max(max, mascota.id_mascota),
        0,
      ) + 1;
    const today = getHoyISOLocal();

    const nueva: Mascota = {
      id_mascota: nextId,
      id_especie: data.especie === "perro" ? 1 : 2,
      nombre_mascota: data.nombre_mascota.trim(),
      sexo: data.sexo,
      fecha_nacimiento: data.fecha_nacimiento,
      color: data.color?.trim() || null,
      nro_chip: data.nro_chip?.trim() || null,
      estado: "Activo",
      fecha_registro: today,
      especie: {
        id_especie: data.especie === "perro" ? 1 : 2,
        nombre_especie: data.especie,
        raza: data.raza.trim() || "Mestizo",
      },
    };
    setMascotas((prev) => [...prev, nueva]);
    const duenos = readStorageJSON<
      Array<{
        id_cliente: number;
        id_mascota: number;
        estado: "Activo" | "Inactivo";
        fecha_inicio: string;
        fecha_termino?: string;
      }>
    >(STORAGE_KEYS.DUENOS_MASCOTA, []);
    localStorage.setItem(
      STORAGE_KEYS.DUENOS_MASCOTA,
      JSON.stringify([
        ...duenos,
        {
          id_cliente: perfil.id_cliente,
          id_mascota: nextId,
          estado: "Activo",
          fecha_inicio: today,
        },
      ]),
    );
    void apiFetch("/pets", {
      method: "POST",
      body: JSON.stringify({
        nombreMascota: nueva.nombre_mascota,
        especie: nueva.especie?.nombre_especie
          ? String(nueva.especie.nombre_especie).charAt(0).toUpperCase() +
            String(nueva.especie.nombre_especie).slice(1)
          : nueva.especie,
        raza: nueva.especie?.raza,
        sexo: data.sexo,
        fechaNacimiento: data.fecha_nacimiento,
        color: data.color,
        nroChip: data.nro_chip,
      }),
    }).catch(() => undefined);
    appendAuditoria({
      modulo: "Clientes",
      accion: "Crear",
      elemento: `Mascota ${nueva.nombre_mascota}`,
      detalle: `Registró mascota para ${perfil.correo}`,
    });
    return { ok: true, data: nueva };
  };

  const obtenerBloquesDisponibles = (
    filtros: FiltrosDisponibilidadCliente,
  ) =>
    leerBloquesDisponibles(
      filtros,
      readStorageJSON<Reserva[]>(STORAGE_KEYS.RESERVAS, []),
    );

  const agregarReserva = (
    data: NuevaReservaInput,
  ): ResultadoCliente<Reserva> => {
    if (!data.id_mascota) {
      return { ok: false, error: "Debe seleccionar una mascota" };
    }
    if (!perfil) {
      return { ok: false, error: AUTHORIZATION_ERROR };
    }
    if (!ownsActivePet(perfil.id_cliente, data.id_mascota)) {
      return { ok: false, error: AUTHORIZATION_ERROR };
    }
    if (data.fecha < getHoyISOLocal()) {
      return {
        ok: false,
        error: "No se pueden reservar fechas anteriores a la fecha actual",
      };
    }

    const compartidas = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    );
    const mascota = mascotas.find(
      (item) => item.id_mascota === data.id_mascota,
    );
    if (!mascota) {
      return { ok: false, error: "Debe seleccionar una mascota" };
    }
    const bloques = leerBloquesDisponibles(
      {
        fecha: data.fecha,
        id_veterinario: data.id_veterinario,
        id_especialidad: data.id_especialidad,
      },
      compartidas,
    );
    const bloque = bloques.find(
      (item) =>
        item.id_agenda === data.id_agenda &&
        item.hora_inicio.slice(0, 5) === data.hora_inicio.slice(0, 5) &&
        item.hora_termino.slice(0, 5) === data.hora_termino.slice(0, 5),
    );
    if (!bloque) {
      return {
        ok: false,
        error: "El horario seleccionado ya no está disponible",
      };
    }

    const nextNro =
      compartidas.reduce((max, reserva) => Math.max(max, reserva.nro_reserva), 0) +
      1;
    const nueva: Reserva = {
      nro_reserva: nextNro,
      id_agenda: data.id_agenda,
      id_veterinario: data.id_veterinario,
      fecha: data.fecha,
      hora_inicio: data.hora_inicio,
      hora_termino: data.hora_termino,
      id_cliente: perfil.id_cliente,
      id_mascota: data.id_mascota,
      tutor_nombre: perfil.nombre_completo,
      tutor_telefono: perfil.telefono,
      tutor_correo: perfil.correo,
      fecha_reserva: new Date().toISOString(),
      canal: "web",
      motivo: data.motivo?.trim() || null,
      estado: "confirmada",
      mascota_nombre: mascota?.nombre_mascota ?? "Mascota",
      veterinario_nombre: data.veterinario_nombre,
      especialidad_nombre: data.especialidad_nombre,
    };
    persistirReservasCliente([...reservas, nueva]);
    actualizarEstadoBloque(nueva, "reservada");
    void apiFetch("/reservations", {
      method: "POST",
      body: JSON.stringify({
        id_agenda: data.id_agenda,
        id_veterinario: data.id_veterinario,
        id_especialidad: data.id_especialidad,
        fecha: data.fecha,
        hora_inicio: data.hora_inicio,
        hora_termino: data.hora_termino,
        id_mascota: data.id_mascota,
        canal: "web",
        motivo: data.motivo,
      }),
    }).catch(() => undefined);
    const aviso = writeAviso(
      perfil.id_cliente,
      nextNro,
      `Reserva confirmada para ${mascota.nombre_mascota} el ${data.fecha} a las ${data.hora_inicio.slice(0, 5)}`,
      "confirmacion",
    );
    setAvisos((prev) => [aviso, ...prev]);
    appendAuditoria({
      modulo: "Reservas",
      accion: "Crear",
      elemento: `Reserva #${nextNro}`,
      detalle: `Reserva web para ${mascota.nombre_mascota}`,
    });
    return { ok: true, mensaje: "Reserva confirmada", data: nueva };
  };

  const cancelarReserva = (
    nroReserva: number,
    motivo: string,
  ): ResultadoCliente => {
    if (!isCurrentClient() || !perfil) {
      return { ok: false, error: AUTHORIZATION_ERROR };
    }
    const reserva = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    ).find((item) => item.nro_reserva === nroReserva);
    if (!reserva || reserva.id_cliente !== perfil.id_cliente) {
      return { ok: false, error: AUTHORIZATION_ERROR };
    }
    if (reserva.estado === "atendida") {
      return {
        ok: false,
        error: "Solo se pueden modificar o cancelar reservas vigentes",
      };
    }
    if (!["confirmada", "pendiente"].includes(reserva.estado)) {
      return {
        ok: false,
        error: "Solo se pueden modificar o cancelar reservas vigentes",
      };
    }
    if (!motivo.trim()) {
      return { ok: false, error: "Debe indicar el motivo" };
    }
    const cancelada: Reserva = {
      ...reserva,
      estado: "cancelada",
      motivo_cancelacion: motivo.trim(),
    };
    const actualizadas = reservas.map((item) =>
      item.nro_reserva === nroReserva ? cancelada : item,
    );
    persistirReservasCliente(actualizadas);
    actualizarEstadoBloque(reserva, "Libre");
    void apiFetch(`/reservations/${nroReserva}/cancelar`, {
      method: "PATCH",
      body: JSON.stringify({ motivo_cancelacion: motivo.trim(), motivo: motivo.trim() }),
    }).catch(() => undefined);
    const aviso = writeAviso(
      perfil.id_cliente,
      nroReserva,
      `Su reserva del ${reserva.fecha} fue cancelada`,
      "cancelacion",
    );
    setAvisos((prev) => [aviso, ...prev]);
    appendAuditoria({
      modulo: "Reservas",
      accion: "Anular",
      elemento: `Reserva #${nroReserva}`,
      detalle: `Canceló reserva: ${motivo.trim()}`,
    });
    return { ok: true, mensaje: "Reserva cancelada correctamente" };
  };

  const reprogramarReserva = (
    data: ReprogramarReservaInput,
  ): ResultadoCliente<Reserva> => {
    if (!isCurrentClient() || !perfil) {
      return { ok: false, error: AUTHORIZATION_ERROR };
    }
    const reserva = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    ).find((item) => item.nro_reserva === data.nro_reserva);
    if (!reserva || reserva.id_cliente !== perfil.id_cliente) {
      return { ok: false, error: AUTHORIZATION_ERROR };
    }
    if (!["confirmada", "pendiente"].includes(reserva.estado)) {
      return {
        ok: false,
        error: "Solo se pueden modificar o cancelar reservas vigentes",
      };
    }
    if (!data.motivo?.trim()) {
      return { ok: false, error: "Debe indicar el motivo" };
    }
    if (data.fecha < getHoyISOLocal()) {
      return {
        ok: false,
        error: "No se pueden reservar fechas anteriores a la fecha actual",
      };
    }

    const compartidas = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    );
    const bloque = leerBloquesDisponibles(
      {
        fecha: data.fecha,
        id_veterinario: data.id_veterinario,
        id_especialidad: data.id_especialidad,
        ignorarReserva: data.nro_reserva,
      },
      compartidas,
    ).find(
      (item) =>
        item.id_agenda === data.id_agenda &&
        item.hora_inicio.slice(0, 5) === data.hora_inicio.slice(0, 5) &&
        item.hora_termino.slice(0, 5) === data.hora_termino.slice(0, 5),
    );
    if (!bloque) {
      return {
        ok: false,
        error: "El horario seleccionado ya no está disponible",
      };
    }

    const actualizada: Reserva = {
      ...reserva,
      id_agenda: data.id_agenda,
      id_veterinario: data.id_veterinario,
      fecha: data.fecha,
      hora_inicio: data.hora_inicio,
      hora_termino: data.hora_termino,
      motivo: reserva.motivo,
      motivo_modificacion: data.motivo.trim(),
      veterinario_nombre: data.veterinario_nombre,
      especialidad_nombre: data.especialidad_nombre,
      estado: "confirmada",
    };
    const actualizadas = reservas.map((item) =>
      item.nro_reserva === data.nro_reserva ? actualizada : item,
    );
    persistirReservasCliente(actualizadas);
    actualizarEstadoBloque(reserva, "Libre");
    actualizarEstadoBloque(actualizada, "reservada");
    void apiFetch(`/reservations/${data.nro_reserva}/reprogramar`, {
      method: "PATCH",
      body: JSON.stringify({
        id_agenda: data.id_agenda,
        id_veterinario: data.id_veterinario,
        id_especialidad: data.id_especialidad,
        fecha: data.fecha,
        hora_inicio: data.hora_inicio,
        hora_termino: data.hora_termino,
        motivo_modificacion: data.motivo?.trim(),
      }),
    }).catch(() => undefined);
    const aviso = writeAviso(
      perfil.id_cliente,
      data.nro_reserva,
      `Su reserva fue modificada al ${data.fecha} a las ${data.hora_inicio.slice(0, 5)}`,
      "modificacion",
    );
    setAvisos((prev) => [aviso, ...prev]);
    appendAuditoria({
      modulo: "Reservas",
      accion: "Modificar",
      elemento: `Reserva #${data.nro_reserva}`,
      detalle: `Reprogramó reserva: ${data.motivo.trim()}`,
    });
    return { ok: true, mensaje: "Reserva modificada correctamente", data: actualizada };
  };

  const atenciones = readStorageJSON<Atencion[]>(
    STORAGE_KEYS.ATENCIONES,
    [],
  ).filter(
    (atencion) =>
      atencion.estado === "cerrada" &&
      mascotas.some((mascota) => mascota.id_mascota === atencion.id_mascota),
  ).sort((a, b) => b.fecha.localeCompare(a.fecha));

  useEffect(() => {
    if (!perfil) return;
    const avisosActuales = readStorageJSON<AvisoCliente[]>(
      STORAGE_KEYS.AVISOS,
      [],
    );
    const reservasActuales = readStorageJSON<Reserva[]>(
      STORAGE_KEYS.RESERVAS,
      [],
    ).filter(
      (reserva) =>
        reserva.id_cliente === perfil.id_cliente &&
        (reserva.estado === "confirmada" || reserva.estado === "pendiente"),
    );
    const recordatorios: AvisoCliente[] = [];
    for (const reserva of reservasActuales) {
      const inicio = new Date(`${reserva.fecha}T${reserva.hora_inicio}`);
      const horasRestantes = inicio.getTime() - Date.now();
      const yaAvisado = avisosActuales.some(
        (aviso) =>
          aviso.id_cliente === perfil.id_cliente &&
          aviso.nro_reserva === reserva.nro_reserva &&
          aviso.tipo === "recordatorio",
      );
      if (
        !yaAvisado &&
        horasRestantes > 0 &&
        horasRestantes <= 24 * 60 * 60 * 1000
      ) {
        recordatorios.push(
          writeAviso(
            perfil.id_cliente,
            reserva.nro_reserva,
            `Recuerde su hora de mañana a las ${reserva.hora_inicio.slice(0, 5)}`,
            "recordatorio",
          ),
        );
      }
    }
    if (recordatorios.length) {
      setAvisos((prev) => [...recordatorios.reverse(), ...prev]);
    }
  }, [perfil, reservas]);

  return (
    <ClientContext.Provider
      value={{
        perfil,
        mascotas,
        reservas,
        atenciones,
        avisos,
        obtenerBloquesDisponibles,
        agregarMascota,
        agregarReserva,
        reprogramarReserva,
        cancelarReserva,
      }}
    >
      {children}
    </ClientContext.Provider>
  );
}

export interface ReprogramarReservaInput {
  nro_reserva: number;
  id_agenda: number;
  id_veterinario: number;
  id_especialidad: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  motivo?: string;
  veterinario_nombre: string;
  especialidad_nombre: string;
}

export function useClient() {
  const ctx = useContext(ClientContext);
  if (!ctx) {
    throw new Error("useClient debe usarse dentro de ClientProvider");
  }
  return ctx;
}
