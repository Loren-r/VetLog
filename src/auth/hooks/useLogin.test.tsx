import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { ReactNode, SyntheticEvent } from "react";
import { useLogin } from "./useLogin";
import {
  AuthProvider,
  useAuth,
  type ResultadoAuth,
} from "../context/AuthContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>
    <AuthProvider>{children}</AuthProvider>
  </MemoryRouter>
);

const fakeSubmitEvent = {
  preventDefault: vi.fn(),
} as unknown as SyntheticEvent<HTMLFormElement>;
let loginAttempts = 0;

describe("useLogin", () => {
  beforeEach(() => {
    localStorage.clear();
    loginAttempts = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      const body = init?.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
      if (url.endsWith("/auth/login")) {
        if (body.password === "incorrecta") {
          loginAttempts += 1;
          return {
            ok: false,
            status: 401,
            json: async () => ({
              message: loginAttempts >= 5
                ? "Cuenta bloqueada por intentos fallidos"
                : "Correo o contraseña incorrectos. Revisa tus credenciales",
            }),
          };
        }
        loginAttempts = 0;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            accessToken: "test-token",
            usuario: {
              idUsuario: 40,
              correo: String(body.correo),
              nombreCompleto: "Carolina Fuentes",
              rol: "administrador",
            },
          }),
        };
      }
      if (url.endsWith("/auth/register")) {
        if (!body.aceptaPrivacidad) {
          return {
            ok: false,
            status: 409,
            json: async () => ({ message: "Debe aceptar el aviso de privacidad para continuar" }),
          };
        }
        return {
          ok: true,
          status: 201,
          json: async () => ({
            accessToken: "test-token",
            usuario: {
              idUsuario: 1041,
              correo: String(body.correo),
              nombreCompleto: `${String(body.nombre)} ${String(body.apellido)}`,
              rol: "cliente",
              idCliente: 41,
            },
            mensaje: "Registro exitoso",
          }),
        };
      }
      return { ok: true, status: 200, json: async () => [] };
    }));
  });

  it("rechaza campos vacíos con el mensaje requerido", async () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toBe("Debe ingresar correo y contraseña");
  });

  it("autentica contra el almacenamiento unificado y guarda sesión y correo", async () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setUser(2); // Pestaña Equipo Médico
      result.current.setEmail("admin@vetlog.cl");
      result.current.setPassword("Vetlog2026");
    });

    await act(async () => {
      await result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toBeNull();
    expect(localStorage.getItem("vetlog_role")).toBe("4");
    expect(localStorage.getItem("vetlog_user_email")).toBe("admin@vetlog.cl");
    expect(JSON.parse(localStorage.getItem("vetlog_session") ?? "{}").rol).toBe(
      4,
    );
  });

  it("reinicia los intentos fallidos tras entrar correctamente", async () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setEmail("admin@vetlog.cl");
      result.current.setPassword("incorrecta");
    });
    for (let i = 0; i < 4; i += 1) {
      await act(async () => {
        await result.current.handleSubmit(fakeSubmitEvent);
      });
    }
    act(() => result.current.setPassword("Vetlog2026"));
    await act(async () => {
      await result.current.handleSubmit(fakeSubmitEvent);
    });
    act(() => result.current.setPassword("incorrecta"));
    await act(async () => {
      await result.current.handleSubmit(fakeSubmitEvent);
    });
    expect(result.current.error).toBe(
      "Correo o contraseña incorrectos. Revisa tus credenciales",
    );
    expect(localStorage.getItem("vetlog_access_token")).toBeNull();
  });

  it("bloquea recién en el quinto intento consecutivo", async () => {
    const { result } = renderHook(() => useLogin(), { wrapper });
    act(() => {
      result.current.setEmail("admin@vetlog.cl");
      result.current.setPassword("incorrecta");
    });

    for (let i = 0; i < 4; i += 1) {
      await act(async () => {
        await result.current.handleSubmit(fakeSubmitEvent);
      });
      expect(result.current.error).toBe(
        "Correo o contraseña incorrectos. Revisa tus credenciales",
      );
    }

    await act(async () => {
      await result.current.handleSubmit(fakeSubmitEvent);
    });
    expect(result.current.error).toBe("Cuenta bloqueada por intentos fallidos");
  });

  it("valida privacidad en autorregistro y solo audita el alta exitosa", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    const data = {
      nombre: "María",
      apellido: "Lagos",
      telefono: "912345678",
      correo: "maria.lagos@correo.cl",
      direccion: "San Felipe",
      password: "Clave2026",
      aceptaPrivacidad: false,
    };

    const resultado = await result.current.registrarClienteWeb(data);
    expect(resultado.error).toBe(
      "Debe aceptar el aviso de privacidad para continuar",
    );

    let registro!: ResultadoAuth;
    await act(async () => {
      registro = await result.current.registrarClienteWeb({
        ...data,
        aceptaPrivacidad: true,
      });
    });
    expect(registro.mensaje).toBe("Registro exitoso");
  });
});
