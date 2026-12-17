export const STORAGE_KEYS = {
  AUTH_ROLE: "vetlog_role",
  AUTH_EMAIL: "vetlog_user_email",
  ROLE: "vetlog_role",
  SESSION: "vetlog_session",
  AUTH_NOTICE: "vetlog_auth_notice", // en sessionStorage
  PERSONAL: "vetlog_admin_personal",
  CLIENTES: "vetlog_clientes",
  MASCOTAS: "vetlog_mascotas",
  DUENOS_MASCOTA: "vetlog_duenos_mascota",
  ESPECIALIDADES: "vetlog_admin_especialidades",
  SERVICIOS: "vetlog_admin_servicios",
  INSUMOS: "vetlog_admin_insumos",
  MERMAS: "vetlog_admin_mermas",
  SOLICITUDES: "vetlog_admin_solicitudes",
  SOLICITUDES_VET_LEGACY: "vetlog_vet_solicitudes",
  COMPRAS: "vetlog_admin_compras",
  CONFIG: "vetlog_admin_config",
  AGENDAS: "vetlog_admin_agendas",
  BLOQUES: "vetlog_vet_bloques",
  RESERVAS: "vetlog_reservas",
  ATENCIONES: "vetlog_atenciones",
  COBROS: "vetlog_cobros",
  AVISOS: "vetlog_avisos_cliente",
  AUDITORIA: "vetlog_admin_auditoria",
  VET_CONSULTA: "vetlog_vet_consulta",
  VET_INSUMOS: "vetlog_vet_insumos",
  VET_CITAS: "vetlog_vet_citas",
  VET_SEMANAS: "vetlog_vet_semanas",
  VET_BLOQUES: "vetlog_vet_bloques",
} as const;

export function readStorageJSON<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export type RolUsuario = 1 | 2 | 3 | 4;

export interface UsuarioSesion {
  id_usuario: number;
  correo: string;
  nombre_completo: string;
  rol: RolUsuario;
  id_cliente?: number;
}

export function getHomeByRole(rol: RolUsuario): string {
  switch (rol) {
    case 1:
      return "/client/Citas";
    case 2:
      return "/recepcionista/AgendaGeneral";
    case 3:
      return "/veterinario/AtencionClinica";
    case 4:
      return "/admin/ResumenGeneral";
  }
}