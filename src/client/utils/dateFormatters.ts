const MESES_CORTOS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

const MESES_MAYUS = [
  "ENE", "FEB", "MAR", "ABR", "MAY", "JUN",
  "JUL", "AGO", "SEP", "OCT", "NOV", "DIC",
];

export function formatFechaCorta(fechaIso: string): string {
  const [anio, mes, dia] = fechaIso.split("-");
  return `${Number(dia)} ${MESES_CORTOS[Number(mes) - 1]} ${anio}`;
}

export function desglosarFechaTabla(fechaIso: string) {
  const [anio, mes, dia] = fechaIso.split("-");
  return {
    diaMes: `${dia} ${MESES_MAYUS[Number(mes) - 1]}`,
    anio,
  };
}

export function calcularEdad(fechaNacimiento: string): string {
  const hoy = new Date();
  const nacimiento = new Date(`${fechaNacimiento}T00:00:00`);
  let anios = hoy.getFullYear() - nacimiento.getFullYear();
  const diffMes = hoy.getMonth() - nacimiento.getMonth();

  if (diffMes < 0 || (diffMes === 0 && hoy.getDate() < nacimiento.getDate())) {
    anios--;
  }

  if (anios <= 0) {
    const meses = Math.max(
      1,
      (hoy.getFullYear() - nacimiento.getFullYear()) * 12 + diffMes
    );
    return `${meses} ${meses === 1 ? "mes" : "meses"}`;
  }

  return `${anios} ${anios === 1 ? "año" : "años"}`;
}