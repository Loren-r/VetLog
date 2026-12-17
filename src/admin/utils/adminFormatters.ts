const MESES_CORTOS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

export function formatCLPAdmin(monto: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(monto);
}

export function formatFechaHoraLog(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  const dia = fecha.getDate();
  const mes = MESES_CORTOS[fecha.getMonth()];
  const anio = fecha.getFullYear();
  const hh = String(fecha.getHours()).padStart(2, "0");
  const mm = String(fecha.getMinutes()).padStart(2, "0");
  return `${dia} ${mes} ${anio} · ${hh}:${mm}`;
}

export function calcularPorcentaje(parte: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((parte / total) * 100);
}

const MESES_LARGOS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

function parseFechaLocal(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const fecha = new Date(anio, mes - 1, dia);
  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return null;
  }
  return fecha;
}

function toISODateLocal(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

export { validarFechasAgenda } from "@/lib/validators";

export function calcularDiasAgenda(
  fechaApertura: string,
  fechaCierre: string
): number {
  const apertura = parseFechaLocal(fechaApertura);
  const cierre = parseFechaLocal(fechaCierre);
  if (!apertura || !cierre || cierre.getTime() <= apertura.getTime()) {
    return 0;
  }
  return Math.round((cierre.getTime() - apertura.getTime()) / 86_400_000) + 1;
}

export function formatFechaCortaCL(isoDate: string): string {
  const fecha = parseFechaLocal(isoDate);
  if (!fecha) return isoDate;
  return `${fecha.getDate()} ${MESES_CORTOS[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

export function formatPeriodoMes(periodo: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(periodo.trim());
  if (!match) return periodo;
  const anio = match[1];
  const mesIdx = Number(match[2]) - 1;
  if (mesIdx < 0 || mesIdx > 11) return periodo;
  return `${MESES_LARGOS[mesIdx]} ${anio}`;
}

export function getSiguientePeriodoSugerido(hoy = new Date()) {
  const primerDia = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
  const ultimoDia = new Date(
    primerDia.getFullYear(),
    primerDia.getMonth() + 1,
    0
  );
  const periodo = `${primerDia.getFullYear()}-${String(
    primerDia.getMonth() + 1
  ).padStart(2, "0")}`;

  return {
    periodo,
    fechaApertura: toISODateLocal(primerDia),
    fechaCierre: toISODateLocal(ultimoDia),
  };
}