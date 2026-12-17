import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { ReactNode, SyntheticEvent } from "react";
import { useLogin } from "./useLogin";
import {
  AuthProvider,
  useAuth,
} from "../context/AuthContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>
    <AuthProvider>{children}</AuthProvider>
  </MemoryRouter>
);

const fakeSubmitEvent = {
  preventDefault: vi.fn(),
} as unknown as SyntheticEvent<HTMLFormElement>;

describe("useLogin", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("rechaza campos vacíos con el mensaje requerido", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toBe("Debe ingresar correo y contraseña");
  });

  it("autentica contra el almacenamiento unificado y guarda sesión y correo", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setUser(2); // Pestaña Equipo Médico
      result.current.setEmail("admin@vetlog.cl");
      result.current.setPassword("Vetlog2026");
    });

    act(() => {
      result.current.handleSubmit(fakeSubmitEvent);
    });

    expect(result.current.error).toBeNull();
    expect(localStorage.getItem("vetlog_role")).toBe("4");
    expect(localStorage.getItem("vetlog_user_email")).toBe("admin@vetlog.cl");
    expect(JSON.parse(localStorage.getItem("vetlog_session") ?? "{}").rol).toBe(
      4,
    );
  });

  it("reinicia los intentos fallidos tras entrar correctamente", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });

    act(() => {
      result.current.setEmail("admin@vetlog.cl");
      result.current.setPassword("incorrecta");
    });
    for (let i = 0; i < 4; i += 1) {
      act(() => result.current.handleSubmit(fakeSubmitEvent));
    }
    act(() => result.current.setPassword("Vetlog2026"));
    act(() => result.current.handleSubmit(fakeSubmitEvent));
    const personal = JSON.parse(
      localStorage.getItem("vetlog_admin_personal") ?? "[]",
    );
    expect(
      personal.find((item: { correo: string }) => item.correo === "admin@vetlog.cl")
        .intentos_fallidos,
    ).toBe(0);

    act(() => result.current.setPassword("incorrecta"));
    act(() => result.current.handleSubmit(fakeSubmitEvent));
    expect(result.current.error).toBe(
      "Correo o contraseña incorrectos. Revisa tus credenciales",
    );
    expect(
      JSON.parse(localStorage.getItem("vetlog_admin_personal") ?? "[]").find(
        (item: { correo: string }) => item.correo === "admin@vetlog.cl",
      ).intentos_fallidos,
    ).toBe(1);
  });

  it("bloquea recién en el quinto intento consecutivo", () => {
    const { result } = renderHook(() => useLogin(), { wrapper });
    act(() => {
      result.current.setEmail("admin@vetlog.cl");
      result.current.setPassword("incorrecta");
    });

    for (let i = 0; i < 4; i += 1) {
      act(() => result.current.handleSubmit(fakeSubmitEvent));
      expect(result.current.error).toBe(
        "Correo o contraseña incorrectos. Revisa tus credenciales",
      );
    }

    act(() => result.current.handleSubmit(fakeSubmitEvent));
    expect(result.current.error).toBe("Cuenta bloqueada por intentos fallidos");
    const admin = JSON.parse(
      localStorage.getItem("vetlog_admin_personal") ?? "[]",
    ).find((item: { correo: string }) => item.correo === "admin@vetlog.cl");
    expect(admin.estado).toBe("Bloqueada");
    expect(admin.intentos_fallidos).toBe(5);
  });

  it("valida privacidad en autorregistro y solo audita el alta exitosa", () => {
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

    const resultado = result.current.registrarClienteWeb(data);
    expect(resultado.error).toBe(
      "Debe aceptar el aviso de privacidad para continuar",
    );
    expect(localStorage.getItem("vetlog_admin_auditoria")).toBeNull();

    const registro = result.current.registrarClienteWeb({
      ...data,
      aceptaPrivacidad: true,
    });
    expect(registro.mensaje).toBe("Registro exitoso");
    const cliente = JSON.parse(
      localStorage.getItem("vetlog_clientes") ?? "[]",
    ).find((item: { correo: string }) => item.correo === data.correo);
    expect(cliente.rol).toBe(1);
    expect(cliente.tiene_cuenta_web).toBe(true);
    expect(
      JSON.parse(localStorage.getItem("vetlog_admin_auditoria") ?? "[]")[0]
        .usuario,
    ).toBe(data.correo);
  });
});
