import { describe, it, expect } from "vitest";
import { formatCLP, formatFechaAgenda, sumarDias } from "./currencyFormatters";

describe("currencyFormatters - Caja Blanca", () => {
  it("formatea montos enteros en pesos chilenos sin decimales", () => {
    expect(formatCLP(41000)).toMatch(/\$41\.000/);
    expect(formatCLP(0)).toMatch(/\$0/);
  });

  it("formatea fechas ISO al formato corto de agenda", () => {
    expect(formatFechaAgenda("2026-11-24")).toBe("24 nov 2026");
    expect(formatFechaAgenda("2026-01-05")).toBe("5 ene 2026");
  });

  it("desplaza días hacia adelante y atrás respetando cambios de mes", () => {
    expect(sumarDias("2026-11-24", 1)).toBe("2026-11-25");
    expect(sumarDias("2026-11-24", -1)).toBe("2026-11-23");
    expect(sumarDias("2026-11-30", 1)).toBe("2026-12-01");
  });
});
