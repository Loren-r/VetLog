import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  appendAuditoria,
  getUsuarioActivoCorreo,
  leerAuditoria,
} from "@/lib/audit";
import { getHoyISOLocal } from "@/lib/date";
import { readStorageJSON, STORAGE_KEYS } from "@/lib/storageKeys";
import {
  EMAIL_REGEX,
  validarFechasAgenda,
  validarNumeroPositivo,
  validarPassword,
} from "@/lib/validators";
import {
  MOCK_AGENDAS_MENSUALES,
  MOCK_COMPRAS_ADMIN,
  MOCK_CONFIG_CLINICA,
  MOCK_ESPECIALIDADES_ADMIN,
  MOCK_INSUMOS_ADMIN,
  MOCK_MERMAS_ADMIN,
  MOCK_PERSONAL_CLINICO,
  MOCK_SERVICIOS_ADMIN,
  MOCK_SOLICITUDES_ADMIN,
} from "@/mocks/administrador.mocks";
import type {
  AgendaMensual,
  ConfiguracionClinica,
  Especialidad,
  Insumo,
  MermaInsumo,
  OrdenCompraInsumo,
  PersonalClinico,
  RegistroAuditoria,
  RolSistema,
  ServicioClinico,
  SolicitudInsumo,
} from "@/types/vetlog.types";

import { formatPeriodoMes } from "../utils/adminFormatters";
import { apiFetch } from "@/lib/api";

const validarNumeroNoNegativo = (raw: number | string): number | string => {
  const texto = String(raw).trim();
  const numero = Number(texto);
  if (!texto || !Number.isFinite(numero)) {
    return "Debe ingresar un número válido";
  }
  if (numero < 0) return "El stock mínimo no puede ser negativo";
  return numero;
};

export interface NuevoPersonalInput {
  nombre_completo: string;
  correo: string;
  telefono: string;
  rol: RolSistema | "";
  password?: string;
  especialidades_ids?: number[];
}

export interface ServicioInput {
  id_servicio?: number;
  codigo: string;
  nombre_servicio: string;
  valor_unitario: number | string;
}

export interface NuevoInsumoInput {
  codigo: string;
  nombre_insumo: string;
  unidad_medida: string;
  valor_unitario: number | string;
  stock_critico: number | string;
}

export interface ActualizarInsumoInput {
  nombre_insumo: string;
  valor_unitario: number | string;
  stock_critico: number | string;
}

export interface NuevaCompraInput {
  id_insumo: number;
  cantidad: number | string;
  costo_unitario: number | string;
  proveedor: string;
}

export interface NuevaMermaInput {
  id_insumo: number;
  cantidad: number | string;
  motivo: string;
}

export interface AbrirAgendaInput {
  id_veterinario: number | "";
  periodo: string;
  fecha_apertura: string;
  fecha_cierre: string;
  observacion?: string;
}

export interface ResultadoOperacion {
  ok: boolean;
  error?: string;
  mensaje?: string;
}

interface AdministradorContextValue {
  personal: PersonalClinico[];
  especialidades: Especialidad[];
  servicios: ServicioClinico[];
  insumos: Insumo[];
  mermas: MermaInsumo[];
  solicitudes: SolicitudInsumo[];
  compras: OrdenCompraInsumo[];
  auditoria: RegistroAuditoria[];
  configuracion: ConfiguracionClinica;
  agendas: AgendaMensual[];
  registrarPersonal: (data: NuevoPersonalInput) => ResultadoOperacion;
  editarPersonal: (
    idUsuario: number,
    data: NuevoPersonalInput,
  ) => ResultadoOperacion;
  toggleEstadoPersonal: (
    idUsuario: number,
    adminActualId?: number,
  ) => ResultadoOperacion;
  crearEspecialidad: (
    nombre: string,
    descripcion?: string,
  ) => ResultadoOperacion;
  asignarEspecialidadesVeterinario: (
    idUsuario: number,
    ids: number[],
  ) => ResultadoOperacion;
  guardarServicio: (data: ServicioInput) => ResultadoOperacion;
  toggleEstadoServicio: (idServicio: number) => ResultadoOperacion;
  crearInsumo: (data: NuevoInsumoInput) => ResultadoOperacion;
  actualizarInsumo: (
    idInsumo: number,
    data: ActualizarInsumoInput,
  ) => ResultadoOperacion;
  registrarCompraInsumo: (data: NuevaCompraInput) => ResultadoOperacion;
  registrarMermaInsumo: (data: NuevaMermaInput) => ResultadoOperacion;
  actualizarEstadoSolicitud: (
    idSolicitud: number,
    nuevoEstado: "aprobada" | "rechazada" | "recibida",
    motivoRechazo?: string,
  ) => ResultadoOperacion;
  actualizarConfiguracion: (data: ConfiguracionClinica) => ResultadoOperacion;
  abrirAgendaMensual: (data: AbrirAgendaInput) => ResultadoOperacion;
  actualizarFechasAgenda: (
    idAgenda: number,
    fechaApertura: string,
    fechaCierre: string,
  ) => ResultadoOperacion;
  solicitarCorreccionAgenda: (
    idAgenda: number,
    observacion: string,
  ) => ResultadoOperacion;
  aprobarAgenda: (idAgenda: number) => ResultadoOperacion;
  cerrarAgendaMensual: (idAgenda: number) => ResultadoOperacion;
}

const AdministradorContext = createContext<AdministradorContextValue | null>(
  null,
);

function mapRolNombre(rol: RolSistema): PersonalClinico["rol_nombre"] {
  if (rol === 2) return "Recepcionista";
  if (rol === 3) return "Veterinario";
  return "Administrador";
}

function readPersonalStorage(): PersonalClinico[] {
  const items = readStorageJSON<PersonalClinico[]>(
    STORAGE_KEYS.PERSONAL,
    MOCK_PERSONAL_CLINICO,
  );
  return items.map((p) => ({
    ...p,
    especialidades_ids: Array.isArray(p.especialidades_ids)
      ? p.especialidades_ids
      : p.rol === 3
        ? [1]
        : [],
    intentos_fallidos:
      typeof p.intentos_fallidos === "number" ? p.intentos_fallidos : 0,
  }));
}

function readAgendasStorage(): AgendaMensual[] {
  const items = readStorageJSON<AgendaMensual[]>(
    STORAGE_KEYS.AGENDAS,
    MOCK_AGENDAS_MENSUALES,
  );
  return items.map((a) => ({
    ...a,
    id_veterinario: a.id_veterinario ?? 20,
    veterinario_nombre: a.veterinario_nombre ?? "Dra. Sofía Pérez",
    bloques_registrados:
      typeof a.bloques_registrados === "number" ? a.bloques_registrados : 0,
  }));
}

function readSolicitudesStorage(): SolicitudInsumo[] {
  const adminSaved = localStorage.getItem(STORAGE_KEYS.SOLICITUDES);
  if (adminSaved) {
    return readStorageJSON<SolicitudInsumo[]>(
      STORAGE_KEYS.SOLICITUDES,
      MOCK_SOLICITUDES_ADMIN,
    );
  }
  const vetSaved = localStorage.getItem(STORAGE_KEYS.SOLICITUDES_VET_LEGACY);
  if (vetSaved) {
    return readStorageJSON<SolicitudInsumo[]>(
      STORAGE_KEYS.SOLICITUDES_VET_LEGACY,
      MOCK_SOLICITUDES_ADMIN,
    );
  }
  return MOCK_SOLICITUDES_ADMIN;
}

export function AdministradorProvider({ children }: { children: ReactNode }) {
  const [personal, setPersonal] = useState<PersonalClinico[]>(
    readPersonalStorage,
  );
  const [especialidades, setEspecialidades] = useState<Especialidad[]>(() =>
    readStorageJSON(STORAGE_KEYS.ESPECIALIDADES, MOCK_ESPECIALIDADES_ADMIN),
  );
  const [servicios, setServicios] = useState<ServicioClinico[]>(() =>
    readStorageJSON(STORAGE_KEYS.SERVICIOS, MOCK_SERVICIOS_ADMIN),
  );
  const [insumos, setInsumos] = useState<Insumo[]>(() =>
    readStorageJSON(STORAGE_KEYS.INSUMOS, MOCK_INSUMOS_ADMIN),
  );
  const [mermas, setMermas] = useState<MermaInsumo[]>(() =>
    readStorageJSON(STORAGE_KEYS.MERMAS, MOCK_MERMAS_ADMIN),
  );
  const [solicitudes, setSolicitudes] = useState<SolicitudInsumo[]>(
    readSolicitudesStorage,
  );
  const [compras, setCompras] = useState<OrdenCompraInsumo[]>(() =>
    readStorageJSON(STORAGE_KEYS.COMPRAS, MOCK_COMPRAS_ADMIN),
  );
  const [auditoria, setAuditoria] = useState<RegistroAuditoria[]>(leerAuditoria);
  const [configuracion, setConfiguracion] = useState<ConfiguracionClinica>(() =>
    readStorageJSON(STORAGE_KEYS.CONFIG, MOCK_CONFIG_CLINICA),
  );
  const [agendas, setAgendas] = useState<AgendaMensual[]>(readAgendasStorage);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [personalApi, especialidadesApi, serviciosApi, insumosApi, mermasApi, solicitudesApi, comprasApi, auditoriaApi, configuracionApi, agendasApi] =
          await Promise.all([
            apiFetch<PersonalClinico[]>("/personal").catch(() => []),
            apiFetch<Especialidad[]>("/especialidades").catch(() => []),
            apiFetch<ServicioClinico[]>("/servicios").catch(() => []),
            apiFetch<Insumo[]>("/insumos").catch(() => []),
            apiFetch<MermaInsumo[]>("/mermas").catch(() => []),
            apiFetch<SolicitudInsumo[]>("/solicitudes").catch(() => []),
            apiFetch<OrdenCompraInsumo[]>("/compras").catch(() => []),
            apiFetch<RegistroAuditoria[]>("/auditoria").catch(() => []),
            apiFetch<ConfiguracionClinica>("/configuracion").catch(() => null),
            apiFetch<AgendaMensual[]>("/agendas").catch(() => []),
          ]);
        if (personalApi.length) setPersonal(personalApi);
        if (especialidadesApi.length) setEspecialidades(especialidadesApi);
        if (serviciosApi.length) setServicios(serviciosApi);
        if (insumosApi.length) setInsumos(insumosApi);
        if (mermasApi.length) setMermas(mermasApi);
        if (solicitudesApi.length) setSolicitudes(solicitudesApi);
        if (comprasApi.length) setCompras(comprasApi);
        if (auditoriaApi.length) setAuditoria(auditoriaApi);
        if (configuracionApi) setConfiguracion(configuracionApi);
        if (agendasApi.length) setAgendas(agendasApi);
      } catch {
        // Caché local conservado si el API no está disponible.
      }
    };
    void cargar();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PERSONAL, JSON.stringify(personal));
  }, [personal]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.ESPECIALIDADES,
      JSON.stringify(especialidades),
    );
  }, [especialidades]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SERVICIOS, JSON.stringify(servicios));
  }, [servicios]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INSUMOS, JSON.stringify(insumos));
  }, [insumos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MERMAS, JSON.stringify(mermas));
  }, [mermas]);

  useEffect(() => {
    const serialized = JSON.stringify(solicitudes);
    localStorage.setItem(STORAGE_KEYS.SOLICITUDES, serialized);
    localStorage.setItem(STORAGE_KEYS.SOLICITUDES_VET_LEGACY, serialized);
  }, [solicitudes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPRAS, JSON.stringify(compras));
  }, [compras]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUDITORIA, JSON.stringify(auditoria));
  }, [auditoria]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(configuracion));
  }, [configuracion]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AGENDAS, JSON.stringify(agendas));
  }, [agendas]);

  // Helper de auditoría append-only alineado con RF-05 / RF-06 / RNF-15
  const registrarLog = (
    modulo: RegistroAuditoria["modulo"],
    accion: RegistroAuditoria["accion"],
    elemento: string,
    detalle: string,
    usuarioCorreo = getUsuarioActivoCorreo(),
  ) => {
    setAuditoria((prev) =>
      appendAuditoria(
        {
          modulo,
          accion,
          elemento,
          detalle,
          usuario: usuarioCorreo,
        },
        prev,
      ),
    );
  };

  // RF-02: Registrar usuario interno (nombre, correo único, rol, contraseña)
  const registrarPersonal = (data: NuevoPersonalInput): ResultadoOperacion => {
    if (!data.nombre_completo.trim() || !data.correo.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    if (!data.rol) {
      return { ok: false, error: "Debe seleccionar un rol" };
    }
    const correoNorm = data.correo.trim().toLowerCase();
    if (!EMAIL_REGEX.test(correoNorm)) {
      return { ok: false, error: "Formato de correo no válido" };
    }
    if (personal.some((p) => p.correo.toLowerCase() === correoNorm)) {
      return { ok: false, error: "El correo ingresado ya está registrado" };
    }
    const errPass = validarPassword(data.password ?? "");
    if (errPass) {
      return { ok: false, error: errPass };
    }
    if (
      data.rol === 3 &&
      (!data.especialidades_ids || data.especialidades_ids.length === 0)
    ) {
      return {
        ok: false,
        error: "El veterinario debe tener al menos una especialidad",
      };
    }

    const nextId =
      personal.reduce((max, p) => Math.max(max, p.id_usuario), 40) + 1;
    const nuevo: PersonalClinico = {
      id_usuario: nextId,
      nombre_completo: data.nombre_completo.trim(),
      correo: correoNorm,
      telefono: data.telefono.trim(),
      rol: data.rol,
      rol_nombre: mapRolNombre(data.rol),
      especialidades_ids: data.rol === 3 ? data.especialidades_ids! : [],
      estado: "Activo",
      intentos_fallidos: 0,
      password_demo: data.password,
      fecha_ingreso: getHoyISOLocal(),
    };

    setPersonal((prev) => [nuevo, ...prev]);
    if (localStorage.getItem("vetlog_access_token")) {
      void apiFetch("/personal", { method: "POST", body: JSON.stringify(data) }).catch(() => undefined);
    }
    registrarLog(
      "Personal",
      "Crear",
      `Usuario ${correoNorm}`,
      `Registró a ${nuevo.nombre_completo} (${nuevo.rol_nombre})`,
    );
    return { ok: true, mensaje: "Usuario registrado correctamente" };
  };

  const editarPersonal = (
    idUsuario: number,
    data: NuevoPersonalInput,
  ): ResultadoOperacion => {
    const objetivo = personal.find((p) => p.id_usuario === idUsuario);
    if (!objetivo) {
      return { ok: false, error: "Usuario no encontrado" };
    }
    if (!data.nombre_completo.trim() || !data.correo.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    if (!data.rol) {
      return { ok: false, error: "Debe seleccionar un rol" };
    }
    const correoNorm = data.correo.trim().toLowerCase();
    if (!EMAIL_REGEX.test(correoNorm)) {
      return { ok: false, error: "Formato de correo no válido" };
    }
    if (
      personal.some(
        (p) =>
          p.correo.toLowerCase() === correoNorm && p.id_usuario !== idUsuario,
      )
    ) {
      return { ok: false, error: "El correo ingresado ya está registrado" };
    }
    if (data.password?.trim()) {
      const errPass = validarPassword(data.password);
      if (errPass) return { ok: false, error: errPass };
    }
    if (
      data.rol === 3 &&
      (!data.especialidades_ids || data.especialidades_ids.length === 0)
    ) {
      return {
        ok: false,
        error: "El veterinario debe tener al menos una especialidad",
      };
    }

    const rolNombre = mapRolNombre(data.rol);
    setPersonal((prev) =>
      prev.map((p) =>
        p.id_usuario === idUsuario
          ? {
              ...p,
              nombre_completo: data.nombre_completo.trim(),
              correo: correoNorm,
              telefono: data.telefono.trim(),
              rol: data.rol as RolSistema,
              rol_nombre: rolNombre,
              especialidades_ids:
                data.rol === 3 ? data.especialidades_ids! : [],
              ...(data.password?.trim()
                ? { password_demo: data.password }
                : {}),
            }
          : p,
      ),
    );
    registrarLog(
      "Personal",
      "Modificar",
      `Usuario ${correoNorm}`,
      `Actualizó ficha de ${data.nombre_completo.trim()} (${rolNombre})`,
    );
    return { ok: true, mensaje: "Usuario actualizado correctamente" };
  };

  // RF-04: Activar/desactivar impidiendo autodesactivar la cuenta del admin actual
  const toggleEstadoPersonal = (
    idUsuario: number,
    adminActualId?: number,
  ): ResultadoOperacion => {
    const objetivo = personal.find((p) => p.id_usuario === idUsuario);
    if (!objetivo) return { ok: false, error: "Usuario no encontrado" };

    const activeCorreo = getUsuarioActivoCorreo().toLowerCase();
    const esCuentaPropia =
      adminActualId !== undefined
        ? idUsuario === adminActualId
        : objetivo.correo.toLowerCase() === activeCorreo || idUsuario === 40;

    if (esCuentaPropia && objetivo.estado === "Activo") {
      return { ok: false, error: "No puede desactivar su propia cuenta" };
    }

    const nuevoEstado = objetivo.estado === "Activo" ? "Inactivo" : "Activo";
    setPersonal((prev) =>
      prev.map((p) =>
        p.id_usuario === idUsuario ? { ...p, estado: nuevoEstado } : p,
      ),
    );
    registrarLog(
      "Personal",
      "Modificar",
      `Usuario ${objetivo.correo}`,
      `Cambió estado a ${nuevoEstado}`,
    );
    return {
      ok: true,
      mensaje:
        nuevoEstado === "Inactivo"
          ? "Usuario desactivado correctamente"
          : "Usuario activado correctamente",
    };
  };

  // RF-35: Especialidades (CRUD + mínimo 1 por veterinario)
  const crearEspecialidad = (
    nombre: string,
    descripcion = "",
  ): ResultadoOperacion => {
    if (!nombre.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    if (
      especialidades.some(
        (e) =>
          e.nombre_especialidad.toLowerCase() === nombre.trim().toLowerCase(),
      )
    ) {
      return { ok: false, error: "La especialidad ya está registrada" };
    }
    const nextId =
      especialidades.reduce((max, e) => Math.max(max, e.id_especialidad), 0) +
      1;
    setEspecialidades((prev) => [
      ...prev,
      {
        id_especialidad: nextId,
        nombre_especialidad: nombre.trim(),
        descripcion: descripcion.trim(),
      },
    ]);
    registrarLog(
      "Especialidades",
      "Crear",
      `Especialidad ${nombre.trim()}`,
      "Alta en catálogo",
    );
    return { ok: true, mensaje: "Especialidad registrada correctamente" };
  };

  const asignarEspecialidadesVeterinario = (
    idUsuario: number,
    ids: number[],
  ): ResultadoOperacion => {
    const vet = personal.find(
      (p) => p.id_usuario === idUsuario && p.rol === 3,
    );
    if (!vet) {
      return { ok: false, error: "Veterinario no encontrado" };
    }
    if (ids.length === 0) {
      return {
        ok: false,
        error: "El veterinario debe tener al menos una especialidad",
      };
    }
    setPersonal((prev) =>
      prev.map((p) =>
        p.id_usuario === idUsuario ? { ...p, especialidades_ids: ids } : p,
      ),
    );
    registrarLog(
      "Especialidades",
      "Modificar",
      `Veterinario #${idUsuario}`,
      `Asignó ${ids.length} especialidad(es) a ${vet.nombre_completo}`,
    );
    return { ok: true, mensaje: "Especialidades actualizadas correctamente" };
  };

  // RF-34: Código único obligatorio en servicios clínicos
  const guardarServicio = (data: ServicioInput): ResultadoOperacion => {
    const cod = data.codigo.trim().toUpperCase();
    if (!cod || !data.nombre_servicio.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const valorUnitario = validarNumeroPositivo(data.valor_unitario);
    if (typeof valorUnitario === "string")
      return { ok: false, error: valorUnitario };
    const duplicado = servicios.some(
      (s) =>
        s.codigo.toUpperCase() === cod && s.id_servicio !== data.id_servicio,
    );
    if (duplicado) {
      return { ok: false, error: "El código ya está registrado" };
    }

    if (data.id_servicio) {
      setServicios((prev) =>
        prev.map((s) =>
          s.id_servicio === data.id_servicio
            ? {
                ...s,
                codigo: cod,
                nombre_servicio: data.nombre_servicio.trim(),
                valor_unitario: valorUnitario,
              }
            : s,
        ),
      );
      registrarLog(
        "Servicios",
        "Modificar",
        `Servicio ${cod}`,
        `Actualizó ${data.nombre_servicio.trim()} ($${valorUnitario.toLocaleString("es-CL")})`,
      );
      return { ok: true, mensaje: "Servicio registrado correctamente" };
    }

    const nextId =
      servicios.reduce((max, s) => Math.max(max, s.id_servicio), 0) + 1;
    const nuevo: ServicioClinico = {
      id_servicio: nextId,
      codigo: cod,
      nombre_servicio: data.nombre_servicio.trim(),
      valor_unitario: valorUnitario,
      estado: "Activo",
    };
    setServicios((prev) => [...prev, nuevo]);
    registrarLog(
      "Servicios",
      "Crear",
      `Servicio ${cod}`,
      `${nuevo.nombre_servicio} ($${nuevo.valor_unitario.toLocaleString("es-CL")})`,
    );
    return { ok: true, mensaje: "Servicio registrado correctamente" };
  };

  const toggleEstadoServicio = (idServicio: number): ResultadoOperacion => {
    const objetivo = servicios.find((s) => s.id_servicio === idServicio);
    if (!objetivo) return { ok: false, error: "Servicio no encontrado" };
    const nuevoEstado = objetivo.estado === "Activo" ? "Inactivo" : "Activo";

    setServicios((prev) =>
      prev.map((s) =>
        s.id_servicio === idServicio ? { ...s, estado: nuevoEstado } : s,
      ),
    );
    registrarLog(
      "Servicios",
      "Modificar",
      `Servicio ${objetivo.codigo}`,
      `Marcó servicio ${objetivo.nombre_servicio} como ${nuevoEstado}`,
    );
    return { ok: true };
  };

  // RF-28: Crear insumo siempre con stock_actual = 0 y validaciones estrictas
  const crearInsumo = (data: NuevoInsumoInput): ResultadoOperacion => {
    if (!data.nombre_insumo.trim() || !data.unidad_medida.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const existe = insumos.some(
      (i) =>
        i.nombre_insumo.trim().toLowerCase() ===
        data.nombre_insumo.trim().toLowerCase(),
    );
    if (existe) {
      return { ok: false, error: "El insumo ya está registrado" };
    }
    const valorUnitario = validarNumeroPositivo(data.valor_unitario);
    if (typeof valorUnitario === "string")
      return { ok: false, error: valorUnitario };
    const stockCritico = validarNumeroNoNegativo(data.stock_critico);
    if (typeof stockCritico === "string")
      return { ok: false, error: stockCritico };

    const nextId =
      insumos.reduce((max, i) => Math.max(max, i.id_insumo), 14) + 1;
    const codigoNorm =
      data.codigo.trim().toUpperCase() ||
      `INS-${String(nextId).padStart(3, "0")}`;
    const nuevo: Insumo = {
      id_insumo: nextId,
      codigo: codigoNorm,
      nombre_insumo: data.nombre_insumo.trim(),
      unidad_medida: data.unidad_medida.trim(),
      valor_unitario: valorUnitario,
      stock_actual: 0, // RF-28: SIEMPRE inicia en cero
      stock_critico: stockCritico,
      estado: "Activo",
    };
    setInsumos((prev) => [...prev, nuevo]);
    registrarLog(
      "Inventario",
      "Crear",
      `Insumo ${nuevo.nombre_insumo}`,
      "Registrado con stock 0",
    );
    return { ok: true, mensaje: "Insumo registrado correctamente" };
  };

  // RF-42: Actualizar insumo sin modificar históricos en atenciones
  const actualizarInsumo = (
    idInsumo: number,
    data: ActualizarInsumoInput,
  ): ResultadoOperacion => {
    if (!data.nombre_insumo.trim()) {
      return { ok: false, error: "Debe completar los campos obligatorios" };
    }
    const valorUnitario = validarNumeroPositivo(data.valor_unitario);
    if (typeof valorUnitario === "string")
      return { ok: false, error: valorUnitario };
    const stockCritico = validarNumeroNoNegativo(data.stock_critico);
    if (typeof stockCritico === "string")
      return { ok: false, error: stockCritico };
    const existe = insumos.some((i) => i.id_insumo === idInsumo);
    if (!existe) {
      return { ok: false, error: "Insumo no encontrado" };
    }
    setInsumos((prev) =>
      prev.map((i) =>
        i.id_insumo === idInsumo
          ? {
              ...i,
              nombre_insumo: data.nombre_insumo.trim(),
              valor_unitario: valorUnitario,
              stock_critico: stockCritico,
            }
          : i,
      ),
    );
    registrarLog(
      "Inventario",
      "Modificar",
      `Insumo #${idInsumo}`,
      `Actualizó valor a $${valorUnitario}`,
    );
    return { ok: true, mensaje: "Insumo actualizado correctamente" };
  };

  // RF-29: Registrar compra (cantidad > 0) y merma (cantidad > 0, sin bajar de 0)
  const registrarCompraInsumo = (
    data: NuevaCompraInput,
  ): ResultadoOperacion => {
    const insumo = insumos.find((i) => i.id_insumo === data.id_insumo);
    if (!insumo) {
      return { ok: false, error: "Insumo no encontrado" };
    }
    const cantCheck = validarNumeroPositivo(data.cantidad);
    if (typeof cantCheck === "string") {
      return { ok: false, error: cantCheck };
    }
    const costoUnitario = validarNumeroPositivo(data.costo_unitario);
    if (typeof costoUnitario === "string")
      return { ok: false, error: costoUnitario };

    const nextId =
      compras.reduce((max, c) => Math.max(max, c.id_compra), 300) + 1;
    const total = cantCheck * costoUnitario;
    const nuevaCompra: OrdenCompraInsumo = {
      id_compra: nextId,
      codigo_compra: `#CMP-0${nextId}`,
      fecha: new Date().toISOString(),
      proveedor: data.proveedor.trim() || "Proveedor externo",
      id_insumo: insumo.id_insumo,
      nombre_insumo: insumo.nombre_insumo,
      cantidad: cantCheck,
      costo_unitario: costoUnitario,
      total,
      origen: "Manual",
    };

    setCompras((prev) => [nuevaCompra, ...prev]);
    setInsumos((prev) =>
      prev.map((i) =>
        i.id_insumo === insumo.id_insumo
          ? { ...i, stock_actual: i.stock_actual + cantCheck }
          : i,
      ),
    );
    registrarLog(
      "Inventario",
      "Crear",
      `Compra ${nuevaCompra.codigo_compra}`,
      `Registró compra ${nuevaCompra.codigo_compra}: ${cantCheck} ${insumo.unidad_medida} de ${insumo.nombre_insumo}`,
    );
    return { ok: true, mensaje: "Compra registrada correctamente" };
  };

  const registrarMermaInsumo = (data: NuevaMermaInput): ResultadoOperacion => {
    const ins = insumos.find((i) => i.id_insumo === data.id_insumo);
    if (!ins) return { ok: false, error: "Insumo no encontrado" };
    const cantCheck = validarNumeroPositivo(data.cantidad);
    if (typeof cantCheck === "string") {
      return { ok: false, error: cantCheck };
    }
    if (cantCheck > ins.stock_actual) {
      return { ok: false, error: "Stock insuficiente" };
    }
    if (!data.motivo.trim()) {
      return { ok: false, error: "Debe indicar el motivo" };
    }

    setInsumos((prev) =>
      prev.map((i) =>
        i.id_insumo === ins.id_insumo
          ? { ...i, stock_actual: i.stock_actual - cantCheck }
          : i,
      ),
    );
    setMermas((prev) => [
      {
        id_merma: prev.reduce((max, m) => Math.max(max, m.id_merma), 0) + 1,
        fecha: new Date().toISOString(),
        id_insumo: ins.id_insumo,
        nombre_insumo: ins.nombre_insumo,
        cantidad: cantCheck,
        motivo: data.motivo.trim(),
      },
      ...prev,
    ]);
    registrarLog(
      "Inventario",
      "Anular",
      `Merma ${ins.nombre_insumo}`,
      `Descontó ${cantCheck} ${ins.unidad_medida} · ${data.motivo.trim()}`,
    );
    return { ok: true, mensaje: "Merma registrada correctamente" };
  };

  // RF-33: Máquina de estados estricta para solicitudes de compra
  const actualizarEstadoSolicitud = (
    idSolicitud: number,
    nuevoEstado: "aprobada" | "rechazada" | "recibida",
    motivoRechazo?: string,
  ): ResultadoOperacion => {
    const sol = solicitudes.find((s) => s.id_solicitud === idSolicitud);
    if (!sol) return { ok: false, error: "Solicitud no encontrada" };

    if (sol.estado === "recibida") {
      return { ok: false, error: "La solicitud ya fue recibida" };
    }
    if (nuevoEstado === "rechazada" && !motivoRechazo?.trim()) {
      return { ok: false, error: "Debe indicar el motivo del rechazo" };
    }
    if (nuevoEstado === "aprobada" && sol.estado === "rechazada") {
      return { ok: false, error: "La solicitud ya fue rechazada" };
    }
    if (nuevoEstado === "recibida" && sol.estado !== "aprobada") {
      return {
        ok: false,
        error: "Solo se pueden recibir solicitudes aprobadas",
      };
    }

    setSolicitudes((prev) =>
      prev.map((s) =>
        s.id_solicitud === idSolicitud
          ? {
              ...s,
              estado: nuevoEstado,
              motivo_rechazo:
                nuevoEstado === "rechazada" ? motivoRechazo!.trim() : undefined,
            }
          : s,
      ),
    );

    if (nuevoEstado === "recibida") {
      setInsumos((prev) =>
        prev.map((ins) => {
          const detalle = sol.detalles.find(
            (d) => d.id_insumo === ins.id_insumo,
          );
          if (!detalle) return ins;
          return {
            ...ins,
            stock_actual: ins.stock_actual + detalle.cantidad,
          };
        }),
      );

      setCompras((prev) => {
        let maxId = prev.reduce((max, c) => Math.max(max, c.id_compra), 300);
        const generadas: OrdenCompraInsumo[] = sol.detalles.map((d) => {
          maxId += 1;
          const ref = insumos.find((i) => i.id_insumo === d.id_insumo);
          const costo = Math.round((ref?.valor_unitario ?? 1000) * 0.5);
          return {
            id_compra: maxId,
            codigo_compra: `#CMP-0${maxId}`,
            fecha: new Date().toISOString(),
            proveedor: "Reposición autorizada",
            id_insumo: d.id_insumo,
            nombre_insumo: d.nombre_insumo,
            cantidad: d.cantidad,
            costo_unitario: costo,
            total: costo * d.cantidad,
            origen: "Solicitud",
            id_solicitud: idSolicitud,
          };
        });
        return [...generadas, ...prev];
      });
    }

    registrarLog(
      "Solicitudes",
      "Modificar",
      `Solicitud #${idSolicitud}`,
      `Cambió estado a ${nuevoEstado}${motivoRechazo ? ` · ${motivoRechazo.trim()}` : ""}`,
    );
    return { ok: true };
  };

  const actualizarConfiguracion = (
    data: ConfiguracionClinica,
  ): ResultadoOperacion => {
    setConfiguracion({
      nombre_clinica: data.nombre_clinica.trim(),
      sede: data.sede.trim(),
      telefono: data.telefono.trim(),
      direccion: data.direccion.trim(),
      horario_atencion: data.horario_atencion.trim(),
    });
    registrarLog(
      "Configuración",
      "Modificar",
      "Sede Clínica",
      `Actualizó parámetros generales de ${data.nombre_clinica.trim()}`,
    );
    return { ok: true, mensaje: "Configuración actualizada correctamente" };
  };

  // RF-11: Abrir agenda por veterinario sin traslapes de fecha
  const abrirAgendaMensual = (data: AbrirAgendaInput): ResultadoOperacion => {
    if (!data.id_veterinario) {
      return { ok: false, error: "Debe seleccionar un veterinario" };
    }
    const periodoNorm = data.periodo.trim();
    if (periodoNorm && !/^\d{4}-(0[1-9]|1[0-2])$/.test(periodoNorm)) {
      return { ok: false, error: "Selecciona un mes válido." };
    }

    const errorFechas = validarFechasAgenda(
      data.fecha_apertura,
      data.fecha_cierre,
    );
    if (errorFechas) {
      return { ok: false, error: errorFechas };
    }

    const vet = personal.find(
      (p) => p.id_usuario === Number(data.id_veterinario) && p.rol === 3,
    );
    if (!vet) return { ok: false, error: "Debe seleccionar un veterinario" };

    const seCruza = agendas.some(
      (a) =>
        a.id_veterinario === vet.id_usuario &&
        a.fecha_apertura <= data.fecha_cierre &&
        a.fecha_cierre >= data.fecha_apertura,
    );
    if (seCruza) {
      return {
        ok: false,
        error: "El veterinario ya tiene una agenda en ese período",
      };
    }

    const nextId =
      agendas.reduce((max, a) => Math.max(max, a.id_agenda), 0) + 1;
    const periodoFinal = periodoNorm || data.fecha_apertura.slice(0, 7);
    const nueva: AgendaMensual = {
      id_agenda: nextId,
      id_veterinario: vet.id_usuario,
      veterinario_nombre: vet.nombre_completo,
      periodo: periodoFinal,
      fecha_apertura: data.fecha_apertura.trim(),
      fecha_cierre: data.fecha_cierre.trim(),
      estado: "abierta",
      bloques_registrados: 0,
      observacion: data.observacion?.trim() || undefined,
      creada_por: getUsuarioActivoCorreo(),
      fecha_registro: new Date().toISOString(),
    };

    setAgendas((prev) => [nueva, ...prev]);
    registrarLog(
      "Agenda",
      "Crear",
      `Agenda ${vet.nombre_completo}`,
      `Abrió agenda mensual de ${formatPeriodoMes(periodoFinal)} (${nueva.fecha_apertura} al ${nueva.fecha_cierre})`,
    );
    return { ok: true, mensaje: "Agenda creada correctamente" };
  };

  const actualizarFechasAgenda = (
    idAgenda: number,
    fechaApertura: string,
    fechaCierre: string,
  ): ResultadoOperacion => {
    const objetivo = agendas.find((a) => a.id_agenda === idAgenda);
    if (!objetivo) {
      return { ok: false, error: "No se encontró la agenda seleccionada." };
    }
    if (objetivo.estado === "cerrada") {
      return {
        ok: false,
        error: "No se pueden modificar las fechas de una agenda cerrada.",
      };
    }

    const errorFechas = validarFechasAgenda(fechaApertura, fechaCierre);
    if (errorFechas) {
      return { ok: false, error: errorFechas };
    }

    const seCruza = agendas.some(
      (a) =>
        a.id_agenda !== idAgenda &&
        a.id_veterinario === objetivo.id_veterinario &&
        a.fecha_apertura <= fechaCierre &&
        a.fecha_cierre >= fechaApertura,
    );
    if (seCruza) {
      return {
        ok: false,
        error: "El veterinario ya tiene una agenda en ese período",
      };
    }

    setAgendas((prev) =>
      prev.map((a) =>
        a.id_agenda === idAgenda
          ? {
              ...a,
              fecha_apertura: fechaApertura.trim(),
              fecha_cierre: fechaCierre.trim(),
            }
          : a,
      ),
    );
    registrarLog(
      "Agenda",
      "Modificar",
      `Agenda #${idAgenda}`,
      `Actualizó fechas de ${formatPeriodoMes(objetivo.periodo)} (${fechaApertura.trim()} al ${fechaCierre.trim()})`,
    );
    return { ok: true };
  };

  // RF-38: Solicitar corrección o aprobar agenda (publica horas)
  const solicitarCorreccionAgenda = (
    idAgenda: number,
    observacion: string,
  ): ResultadoOperacion => {
    const objetivo = agendas.find((a) => a.id_agenda === idAgenda);
    if (!objetivo) return { ok: false, error: "Agenda no encontrada" };
    if (objetivo.estado === "cerrada") {
      return { ok: false, error: "La agenda se encuentra cerrada" };
    }
    if (objetivo.estado === "aprobada") {
      return { ok: false, error: "La agenda ya fue aprobada" };
    }
    if (!observacion.trim()) {
      return { ok: false, error: "Debe indicar el motivo" };
    }
    setAgendas((prev) =>
      prev.map((a) =>
        a.id_agenda === idAgenda
          ? {
              ...a,
              estado: "abierta",
              observacion_correccion: observacion.trim(),
            }
          : a,
      ),
    );
    registrarLog(
      "Agenda",
      "Modificar",
      `Agenda #${idAgenda}`,
      `Solicitó corrección: ${observacion.trim()}`,
    );
    return { ok: true, mensaje: "Observación de corrección enviada" };
  };

  const aprobarAgenda = (idAgenda: number): ResultadoOperacion => {
    const objetivo = agendas.find((a) => a.id_agenda === idAgenda);
    if (!objetivo) return { ok: false, error: "Agenda no encontrada" };
    if (objetivo.estado === "cerrada") {
      return { ok: false, error: "La agenda se encuentra cerrada" };
    }
    if (objetivo.estado === "aprobada") {
      return { ok: false, error: "La agenda ya fue aprobada" };
    }
    setAgendas((prev) =>
      prev.map((a) =>
        a.id_agenda === idAgenda
          ? { ...a, estado: "aprobada", observacion_correccion: undefined }
          : a,
      ),
    );
    registrarLog(
      "Agenda",
      "Modificar",
      `Agenda #${idAgenda}`,
      `Aprobó agenda de ${objetivo.veterinario_nombre}`,
    );
    return { ok: true, mensaje: "Agenda aprobada correctamente" };
  };

  const cerrarAgendaMensual = (idAgenda: number): ResultadoOperacion => {
    const objetivo = agendas.find((a) => a.id_agenda === idAgenda);
    if (!objetivo) return { ok: false, error: "Agenda no encontrada" };
    if (objetivo.estado === "cerrada") {
      return { ok: false, error: "La agenda ya está cerrada" };
    }

    setAgendas((prev) =>
      prev.map((a) =>
        a.id_agenda === idAgenda ? { ...a, estado: "cerrada" } : a,
      ),
    );
    registrarLog(
      "Agenda",
      "Modificar",
      `Agenda #${idAgenda}`,
      `Cerró la agenda mensual de ${formatPeriodoMes(objetivo.periodo)}`,
    );
    return { ok: true };
  };

  return (
    <AdministradorContext.Provider
      value={{
        personal,
        especialidades,
        servicios,
        insumos,
        mermas,
        solicitudes,
        compras,
        auditoria,
        configuracion,
        agendas,
        registrarPersonal,
        editarPersonal,
        toggleEstadoPersonal,
        crearEspecialidad,
        asignarEspecialidadesVeterinario,
        guardarServicio,
        toggleEstadoServicio,
        crearInsumo,
        actualizarInsumo,
        registrarCompraInsumo,
        registrarMermaInsumo,
        actualizarEstadoSolicitud,
        actualizarConfiguracion,
        abrirAgendaMensual,
        actualizarFechasAgenda,
        solicitarCorreccionAgenda,
        aprobarAgenda,
        cerrarAgendaMensual,
      }}
    >
      {children}
    </AdministradorContext.Provider>
  );
}

export function useAdministrador() {
  const ctx = useContext(AdministradorContext);
  if (!ctx) {
    throw new Error(
      "useAdministrador debe usarse dentro de AdministradorProvider",
    );
  }
  return ctx;
}
