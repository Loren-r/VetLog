import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { ReactNode, SyntheticEvent } from "react";
import { useLogin } from "./useLogin";

vi.mock("@/mocks/user.mocks", () => ({
  MOCK_USERS: [
    {
      email: "cliente@vetlog.cl",
      rol: 1,
      nombre: "Sofía",
      password: "12345678",
    },
    {
      email: "recep@vetlog.cl",
      rol: 2,
      nombre: "Camila",
      password: "12345678",
    },
    {
      email: "vet@vetlog.cl",
      rol: 3,
      nombre: "Dr. Juan",
      password: "12345678",
    },
    {
      email: "admin@vetlog.cl",
      rol: 4,
      nombre: "Dra. Elena",
      password: "12345678",
    },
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
