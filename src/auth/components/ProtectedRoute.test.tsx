import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import { ProtectedRoute } from "./ProtectedRoute";

function renderWithRouter(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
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
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("redirige al login si no existe vetlog_role en localStorage", () => {
    renderWithRouter("/admin");
    expect(screen.getByText("Pantalla Login")).toBeTruthy();
  });

  it("redirige al panel del usuario si intenta entrar a un rol no autorizado", () => {
    localStorage.setItem("vetlog_role", "1"); // Cliente intentando entrar a /admin
    renderWithRouter("/admin");
    expect(screen.getByText("Panel Cliente")).toBeTruthy();
  });

  it("renderiza el contenido protegido cuando el rol coincide", () => {
    localStorage.setItem("vetlog_role", "4"); // Admin entrando a /admin
    renderWithRouter("/admin");
    expect(screen.getByText("Panel Administrador")).toBeTruthy();
  });
});