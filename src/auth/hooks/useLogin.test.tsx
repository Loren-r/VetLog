import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { ReactNode, SyntheticEvent } from "react";
import { useLogin } from "./useLogin";

vi.mock("@/mocks/user.mocks", () => ({
  MOCK_USERS: [
    { email: "cliente@vetlog.cl", rol: 1, nombre: "Sofía" },
    { email: "recep@vetlog.cl", rol: 2, nombre: "Camila" },
    { email: "vet@vetlog.cl", rol: 3, nombre: "Dr. Juan" },
    { email: "admin@vetlog.cl", rol: 4, nombre: "Dra. Elena" },
  ],
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

const fakeSubmitEvent = {
  preventDefault: vi.fn(),
} as unknown as SyntheticEvent<HTMLFormElement>;

describe("useLogin", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("permite iniciar sesión a un cliente y guarda rol 1", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setEmail("cliente@vetlog.cl");
    });

    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toBeNull();
    expect(localStorage.getItem("vetlog_role")).toBe("1");
  });

  it("permite iniciar sesión al equipo médico y asigna su rol exacto (2, 3 o 4)", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setUser(2); // Pestaña Equipo Médico
      result.current.setEmail("admin@vetlog.cl");
    });

    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toBeNull();
    expect(localStorage.getItem("vetlog_role")).toBe("4");
  });

  it("bloquea el acceso de equipo médico en la pestaña de clientes", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      // user por defecto es 1 (Soy Cliente)
      result.current.setEmail("vet@vetlog.cl");
    });

    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toMatch(/Credenciales inválidas/i);
    expect(localStorage.getItem("vetlog_role")).toBeNull();
  });

  it("bloquea el acceso de clientes en la pestaña de equipo médico", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setUser(2);
      result.current.setEmail("cliente@vetlog.cl");
    });

    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toMatch(/Credenciales inválidas/i);
    expect(localStorage.getItem("vetlog_role")).toBeNull();
  });

  it("limpia el error automáticamente al escribir un nuevo correo o cambiar de pestaña", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setEmail("vet@vetlog.cl");
    });
    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });
    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.setEmail("otro@vetlog.cl");
    });
    expect(result.current.error).toBeNull();
  });
});
