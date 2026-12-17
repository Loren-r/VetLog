export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
export const PHONE_9_DIGITS_REGEX = /^\d{9}$/;

export function parseFechaISO(iso: string): Date | null {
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

/** RF-02 / RF-07: validación de formato de correo electrónico */
export function validarCorreo(correo: string): string | null {
  if (!EMAIL_REGEX.test(correo.trim())) {
    return "Formato de correo no válido";
  }
  return null;
}

/** RF-02 / RF-10 / RNF-02: mínimo 8 caracteres, letras y números */
export function validarPassword(password: string): string | null {
  if (!PASSWORD_REGEX.test(password)) {
    return "La contraseña no cumple los requisitos de seguridad";
  }
  return null;
}

/** RF-07 / RF-09: solo números y exactamente 9 dígitos */
export function validarTelefonoCL(telefono: string): string | null {
  const limpio = telefono.trim();
  if (!/^\d+$/.test(limpio)) {
    return "El teléfono solo debe contener números";
  }
  if (!PHONE_9_DIGITS_REGEX.test(limpio)) {
    return "El teléfono debe tener 9 dígitos";
  }
  return null;
}

/** RF-08 / RF-09: especie solo Perro o Gato, nacimiento >= 1950 y <= hoy */
export function validarEspecieMascota(especie: string): string | null {
  if (especie !== "Perro" && especie !== "Gato") {
    return "Solo se permiten las especies Perro o Gato";
  }
  return null;
}

export function validarFechaNacimientoMascota(
  iso: string,
  hoy = new Date()
): string | null {
  const fecha = parseFechaISO(iso);
  if (!fecha) return "Debe completar los campos obligatorios";

  const limiteMin = new Date(1950, 0, 1);
  if (fecha.getTime() < limiteMin.getTime()) {
    return "La fecha de nacimiento no puede ser anterior al año 1950";
  }

  const hoySinHora = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (fecha.getTime() > hoySinHora.getTime()) {
    return "La fecha de nacimiento no puede ser posterior a la fecha actual";
  }
  return null;
}

/** RF-06-07: rango inclusivo (Hasta >= Desde) */
export function validarRangoFiltroFechas(
  desde: string,
  hasta: string
): string | null {
  if (!desde || !hasta) return null;
  const fDesde = parseFechaISO(desde);
  const fHasta = parseFechaISO(hasta);
  if (!fDesde || !fHasta) return null;
  if (fHasta.getTime() < fDesde.getTime()) {
    return "La fecha de término debe ser igual o posterior a la fecha de inicio";
  }
  return null;
}

/** RF-11: cierre estrictamente posterior a apertura (Cierre > Apertura) */
export function validarFechasAgenda(
  fechaApertura: string,
  fechaCierre: string
): string | null {
  if (!fechaApertura.trim() || !fechaCierre.trim()) {
    return "Debe completar los campos obligatorios";
  }
  const apertura = parseFechaISO(fechaApertura);
  const cierre = parseFechaISO(fechaCierre);
  if (!apertura || !cierre) return "Las fechas ingresadas no son válidas.";
  if (cierre.getTime() <= apertura.getTime()) {
    return "La fecha de cierre debe ser posterior a la fecha de apertura";
  }
  return null;
}

/** RNF-06: validación numérica explícita */
export function validarNumeroPositivo(
  raw: string | number,
  mensajeError = "Debe ingresar un número válido"
): number | string {
  const texto = String(raw).trim();
  if (!texto || Number.isNaN(Number(texto))) return mensajeError;
  const num = Number(texto);
  if (!Number.isFinite(num) || num <= 0) return mensajeError;
  return num;
}

/** RF-31: alerta estrictamente bajo el mínimo (<) */
export function esStockBajoMinimo(
  stockActual: number,
  stockMinimo: number
): boolean {
  return stockActual < stockMinimo;
}

export function getMensajeAlertaStock(
  nombreInsumo: string,
  stockActual: number,
  stockMinimo: number
): string | null {
  if (!esStockBajoMinimo(stockActual, stockMinimo)) return null;
  return `Stock de ${nombreInsumo} bajo el mínimo (${stockActual} de ${stockMinimo})`;
}