import { MOCK_AUDITORIA_INICIAL } from "@/mocks/administrador.mocks";
import type { RegistroAuditoria } from "@/types/vetlog.types";
import { readStorageJSON, STORAGE_KEYS } from "./storageKeys";

export interface NuevoRegistroAuditoriaInput {
  modulo: RegistroAuditoria["modulo"];
  accion: RegistroAuditoria["accion"];
  elemento: string;
  detalle: string;
  usuario?: string;
}

/** Obtiene el correo del usuario autenticado para trazabilidad (RF-05). */
export function getUsuarioActivoCorreo(fallback = ""): string {
  const email = localStorage.getItem(STORAGE_KEYS.AUTH_EMAIL)?.trim();
  if (email) return email;
  return fallback;
}

export function leerAuditoria(): RegistroAuditoria[] {
  const items = readStorageJSON<RegistroAuditoria[]>(
    STORAGE_KEYS.AUDITORIA,
    MOCK_AUDITORIA_INICIAL,
  );
  return items.map((l) => ({
    ...l,
    elemento: l.elemento ?? l.modulo,
  }));
}

/** Helper append-only de auditoría (RF-05, RF-06, RNF-15). */
export function appendAuditoria(
  entry: NuevoRegistroAuditoriaInput,
  currentLogs?: RegistroAuditoria[],
): RegistroAuditoria[] {
  const base = currentLogs ?? leerAuditoria();
  const nextId = base.reduce((max, l) => Math.max(max, l.id_log), 1000) + 1;
  const nuevo: RegistroAuditoria = {
    id_log: nextId,
    fecha: new Date().toISOString(),
    usuario: entry.usuario?.trim() || getUsuarioActivoCorreo(),
    modulo: entry.modulo,
    accion: entry.accion,
    elemento: entry.elemento,
    detalle: entry.detalle,
  };
  const updated = [nuevo, ...base];
  localStorage.setItem(STORAGE_KEYS.AUDITORIA, JSON.stringify(updated));
  return updated;
}
