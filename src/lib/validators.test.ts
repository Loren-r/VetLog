import { describe, it, expect } from "vitest";
import {
  esStockBajoMinimo,
  getMensajeAlertaStock,
  validarCorreo,
  validarEspecieMascota,
  validarFechaNacimientoMascota,
  validarFechasAgenda,
  validarNumeroPositivo,
  validarPassword,
  validarRangoFiltroFechas,
  validarTelefonoCL,
} from "./validators";

describe("validators compartidos (RF / RNF)", () => {
  it("valida contraseña, correo y teléfono chileno con mensajes exactos", () => {
    expect(validarPassword("abc1234")).toBe(
      "La contraseña no cumple los requisitos de seguridad",
    );
    expect(validarPassword("Vetlog123")).toBeNull();

    expect(validarCorreo("invalido")).toBe("Formato de correo no válido");
    expect(validarCorreo("vet@vetlog.cl")).toBeNull();

    expect(validarTelefonoCL("91234abc")).toBe(
      "El teléfono solo debe contener números",
    );
    expect(validarTelefonoCL("91234567")).toBe(
      "El teléfono debe tener 9 dígitos",
    );
    expect(validarTelefonoCL("912345678")).toBeNull();
  });

  it("valida especie, fecha de nacimiento (incluyendo bisiesto) y rangos", () => {
    expect(validarEspecieMascota("Conejo")).toBe(
      "Solo se permiten las especies Perro o Gato",
    );
    expect(validarEspecieMascota("Perro")).toBeNull();

    const hoy = new Date(2026, 11, 16);
    expect(validarFechaNacimientoMascota("1949-12-31", hoy)).toBe(
      "La fecha de nacimiento no puede ser anterior al año 1950",
    );
    expect(validarFechaNacimientoMascota("2026-12-17", hoy)).toBe(
      "La fecha de nacimiento no puede ser posterior a la fecha actual",
    );
    expect(validarFechaNacimientoMascota("2024-02-29", hoy)).toBeNull();

    expect(validarRangoFiltroFechas("2026-12-10", "2026-12-09")).toBe(
      "La fecha de término debe ser igual o posterior a la fecha de inicio",
    );
    expect(validarRangoFiltroFechas("2026-12-10", "2026-12-10")).toBeNull();

    expect(validarFechasAgenda("", "2026-12-02")).toBe(
      "Debe completar los campos obligatorios",
    );
    expect(validarFechasAgenda("2026-12-02", "2026-12-02")).toBe(
      "La fecha de cierre debe ser posterior a la fecha de apertura",
    );
    expect(validarFechasAgenda("2026-12-01", "2026-12-02")).toBeNull();
  });

  it("valida números positivos y alertas de stock estrictamente menor (<)", () => {
    expect(validarNumeroPositivo("abc")).toBe("Debe ingresar un número válido");
    expect(validarNumeroPositivo(0)).toBe("Debe ingresar un número válido");
    expect(validarNumeroPositivo("1")).toBe(1);

    expect(esStockBajoMinimo(10, 10)).toBe(false);
    expect(esStockBajoMinimo(9, 10)).toBe(true);
    expect(getMensajeAlertaStock("Vacuna", 10, 10)).toBeNull();
    expect(getMensajeAlertaStock("Vacuna", 8, 10)).toBe(
      "Stock de Vacuna bajo el mínimo (8 de 10)",
    );
  });
});
