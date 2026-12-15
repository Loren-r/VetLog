import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  calcularEdad,
  desglosarFechaTabla,
  formatFechaCorta,
} from "./dateFormatters";

describe("dateFormatters - Caja Blanca", () => {
  beforeEach(() => {
    // Fijamos la fecha del sistema al 15 de diciembre de 2026
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-15T12:00:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("formatea fechas cortas y desglosa fechas de tabla correctamente", () => {
    expect(formatFechaCorta("2026-11-05")).toBe("5 nov 2026");
    expect(desglosarFechaTabla("2026-12-22")).toEqual({
      diaMes: "22 DIC",
      anio: "2026",
    });
  });

  it("calcula edad en años (singular y plural) considerando si ya pasó su cumpleaños", () => {
    expect(calcularEdad("2023-05-14")).toBe("3 años");
    expect(calcularEdad("2025-12-10")).toBe("1 año");
    // Nació el 20 de diciembre de 2024: aún no cumple los 2 años el 15 de dic
    expect(calcularEdad("2024-12-20")).toBe("1 año");
  });

  it("calcula edad en meses cuando la mascota tiene menos de un año", () => {
    expect(calcularEdad("2026-06-01")).toBe("6 meses");
    expect(calcularEdad("2026-12-01")).toBe("1 mes");
  });
});