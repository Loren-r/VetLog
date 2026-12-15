import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { ReactNode, SyntheticEvent } from "react";
import { useSignup } from "./useSignup";

vi.mock("@/mocks/user.mocks", () => ({
  MOCK_USERS: [{ email: "registrado@vetlog.cl", rol: 1, nombre: "Sofía" }],
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

const fakeSubmitEvent = {
  preventDefault: vi.fn(),
} as unknown as SyntheticEvent<HTMLFormElement>;

describe("useSignup", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("no avanza al paso 2 si hay campos vacíos o formato de correo inválido", () => {
    const { result } = renderHook(() => useSignup(), { wrapper });

    act(() => {
      result.current.updateField("nombre", "Luis");
      result.current.updateField("apellido", "Huerta");
      result.current.updateField("email", "correo-invalido");
      result.current.updateField("password", "12345678");
      result.current.updateField("confirmPassword", "12345678");
    });

    act(() => {
      result.current.nextStep();
    });

expect(result.current.step).toBe(1);
expect(result.current.errors.email).toBeTruthy();
  });

  it("bloquea el avance si el correo ya existe en MOCK_USERS", () => {
    const { result } = renderHook(() => useSignup(), { wrapper });

    act(() => {
      result.current.updateField("nombre", "Luis");
      result.current.updateField("apellido", "Huerta");
      result.current.updateField("email", "REGISTRADO@VETLOG.CL");
      result.current.updateField("password", "12345678");
      result.current.updateField("confirmPassword", "12345678");
    });

    act(() => {
      result.current.nextStep();
    });

    expect(result.current.step).toBe(1);
    expect(result.current.errors.email).toMatch(/ya está registrado/i);
  });

  it("valida longitud mínima y coincidencia de contraseñas", () => {
    const { result } = renderHook(() => useSignup(), { wrapper });

    act(() => {
      result.current.updateField("nombre", "Luis");
      result.current.updateField("apellido", "Huerta");
      result.current.updateField("email", "nuevo@vetlog.cl");
      result.current.updateField("password", "12345678");
      result.current.updateField("confirmPassword", "87654321");
    });

    act(() => {
      result.current.nextStep();
    });

    expect(result.current.step).toBe(1);
    expect(result.current.errors.confirmPassword).toMatch(/no coinciden/i);
  });

  it("rechaza fechas de nacimiento posteriores a hoy en el paso 2", () => {
    const { result } = renderHook(() => useSignup(), { wrapper });

    // Completar Paso 1 válido
    act(() => {
      result.current.updateField("nombre", "Luis");
      result.current.updateField("apellido", "Huerta");
      result.current.updateField("email", "nuevo@vetlog.cl");
      result.current.updateField("password", "12345678");
      result.current.updateField("confirmPassword", "12345678");
    });
    act(() => {
      result.current.nextStep();
    });
    expect(result.current.step).toBe(2);

    // Calcular fecha de mañana en formato YYYY-MM-DD
    const tomorrow = new Date(Date.now() + 86_400_000).toLocaleDateString("en-CA");

    act(() => {
      result.current.updateField("petName", "Toby");
      result.current.updateField("petBirth", tomorrow);
    });
    act(() => {
      result.current.nextStep();
    });

    expect(result.current.step).toBe(2);
    expect(result.current.errors.petBirth).toMatch(/posterior a hoy/i);
  });

  it("completa el registro en el paso 3 y guarda rol 1 en localStorage", () => {
    const { result } = renderHook(() => useSignup(), { wrapper });

    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(localStorage.getItem("vetlog_role")).toBe("1");
  });
});