const DIAS_SEMANA = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const MESES_LARGOS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MESES_CORTOS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** Ejemplo: "Martes, 15 de diciembre de 2026" */
export function getFechaHoyLarga(fecha = new Date()): string {
  const diaSemana = DIAS_SEMANA[fecha.getDay()];
  const dia = fecha.getDate();
  const mes = MESES_LARGOS[fecha.getMonth()];
  const anio = fecha.getFullYear();
  return `${diaSemana}, ${dia} de ${mes} de ${anio}`;
}

/** Ejemplo: "Martes 15 dic 2026" */
export function getFechaHoyCorta(fecha = new Date()): string {
  const diaSemana = DIAS_SEMANA[fecha.getDay()];
  const dia = fecha.getDate();
  const mes = MESES_CORTOS[fecha.getMonth()];
  const anio = fecha.getFullYear();
  return `${diaSemana} ${dia} ${mes} ${anio}`;
}

/** Fecha local en formato YYYY-MM-DD sin desfase UTC */
export function getHoyISOLocal(fecha = new Date()): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}
