import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import { ProtectedRoute } from "./ProtectedRoute";
import { AuthProvider } from "../context/AuthContext";

function renderWithRouter(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/auth/InicioSesion" element={<div>Pantalla Login</div>} />
          <Route path="/client" element={<div>Panel Cliente</div>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole={4}>
                <div>Panel Administrador</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("redirige al login si no existe sesión", () => {
    renderWithRouter("/admin");
    expect(screen.getByText("Pantalla Login")).toBeTruthy();
  });

  it("muestra explícitamente el rechazo si el rol no está autorizado", () => {
    localStorage.setItem(
      "vetlog_session",
      JSON.stringify({
        id_usuario: 1002,
        id_cliente: 2,
        correo: "ana.rojas@correo.cl",
        nombre_completo: "Ana Rojas",
        rol: 1,
      }),
    );
    localStorage.setItem(
      "vetlog_clientes",
      JSON.stringify([
        {
          id_cliente: 2,
          nombre: "Ana",
          apellido: "Rojas",
          correo: "ana.rojas@correo.cl",
          telefono: "923456789",
          direccion: "San Felipe",
          tiene_cuenta_web: true,
          estado: "Activo",
          intentos_fallidos: 0,
        },
      ]),
    );
    renderWithRouter("/admin");
    expect(screen.getByText("No tiene permisos para esta acción")).toBeTruthy();
  });

  it("renderiza el contenido protegido cuando la sesión tiene rol permitido", () => {
    localStorage.setItem(
      "vetlog_session",
      JSON.stringify({
        id_usuario: 40,
        correo: "admin@vetlog.cl",
        nombre_completo: "Carolina Fuentes",
        rol: 4,
      }),
    );
    renderWithRouter("/admin");
    expect(screen.getByText("Panel Administrador")).toBeTruthy();
  });
});