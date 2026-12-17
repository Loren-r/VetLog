import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router";
import VetLayout from "./layouts/VetLayout";
import AtencionClinica from "./pages/AtencionClinica";
import Insumos from "./pages/Insumos";
import MiAgenda from "./pages/MiAgenda";

function renderVeterinario(initialRoute = "/veterinario/AtencionClinica") {
  localStorage.setItem("vetlog_role", "3");
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route path="/veterinario" element={<VetLayout />}>
          <Route path="AtencionClinica" element={<AtencionClinica />} />
          <Route path="Insumos" element={<Insumos />} />
          <Route path="MiAgenda" element={<MiAgenda />} />
        </Route>
        <Route
          path="/auth/InicioSesion"
          element={<div>Pantalla Inicio Sesión</div>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("Panel del Veterinario - Pruebas de Caja Negra", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("permite editar notas clínicas, agregar insumos, finalizar atención y reflejar el descuento en Insumos", async () => {
    const user = userEvent.setup();
    renderVeterinario("/veterinario/AtencionClinica");

    // Verifica datos iniciales de Luna (#P-0018)
    expect(screen.getByText("Luna")).toBeTruthy();
    expect(screen.getByText(/camila ríos/i)).toBeTruthy();

    // Edita diagnóstico y guarda borrador
    const diagInput = screen.getByLabelText(/diagnóstico/i);
    await user.clear(diagInput);
    await user.type(diagInput, "Dermatitis alérgica controlada.");
    await user.click(
      screen.getByRole("button", { name: /guardar borrador/i })
    );
    expect(screen.getByText(/borrador guardado correctamente/i)).toBeTruthy();

    // Busca y agrega Solución salina estéril 500 ml
    await user.type(
      screen.getByPlaceholderText(/buscar por nombre o código/i),
      "Solución salina"
    );
    await user.click(screen.getByRole("button", { name: /^agregar$/i }));
    expect(screen.getByText("Solución salina estéril 500 ml")).toBeTruthy();

    // Incrementa y disminuye cantidad de Jeringa estéril 3 ml
    await user.click(
      screen.getByRole("button", { name: /aumentar jeringa estéril 3 ml/i })
    );
    await user.click(
      screen.getByRole("button", { name: /disminuir jeringa estéril 3 ml/i })
    );

    // Finaliza la atención clínica
    await user.click(
      screen.getByRole("button", { name: /finalizar atención/i })
    );
    expect(
      screen.getByRole("button", { name: /atención finalizada/i })
    ).toBeTruthy();

    // Navega a la página Insumos y comprueba el descuento automático de stock
    await user.click(screen.getByRole("link", { name: /^insumos$/i }));
    expect(screen.getByText("83 un.")).toBeTruthy();
    expect(screen.getByText("5 dosis")).toBeTruthy();
    expect(screen.getByText("23 un.")).toBeTruthy();
  });

  it("muestra fichas anteriores en modo solo lectura y permite editar alergias y antecedentes", async () => {
    const user = userEvent.setup();
    renderVeterinario("/veterinario/AtencionClinica");

    await user.click(
      screen.getByRole("button", { name: /ver fichas anteriores/i }),
    );
    expect(screen.getByText(/fichas anteriores de luna/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /editar nota/i })).toBeNull();

    await user.click(screen.getByRole("button", { name: /cerrar historial/i }));

    await user.click(
      screen.getByRole("button", { name: /editar alergias \/ antecedentes/i }),
    );
    const alergiasInput = screen.getByLabelText(/alergias/i);
    await user.clear(alergiasInput);
    await user.type(alergiasInput, "Alergia a penicilina");
    await user.click(
      screen.getByRole("button", { name: /guardar ficha médica/i }),
    );

    expect(
      screen.getByText(/ficha médica actualizada correctamente/i),
    ).toBeTruthy();
    expect(screen.getByText("Alergia a penicilina")).toBeTruthy();
  });

  it("gestiona stock bajo, reposiciones e ingresos en la página Insumos", async () => {
    const user = userEvent.setup();
    renderVeterinario("/veterinario/Insumos");

    expect(screen.getByText(/2 stock bajo/i)).toBeTruthy();

    // 1. Solicitar reposición
    await user.click(
      screen.getByRole("button", { name: /solicitar reposición/i })
    );
    await user.type(
      screen.getByLabelText(/observación del pedido/i),
      "Reposición urgente de vacunas"
    );
    await user.click(screen.getByRole("button", { name: /^confirmar$/i }));
    expect(screen.getByText(/solicitud #502/i)).toBeTruthy();

    // 2. Ingresar 10 dosis de Vacuna séxtuple (pasa de 8 a 18, bajando alerta a 1 stock bajo)
    await user.click(
      screen.getByRole("button", { name: /\+ ingresar insumos/i })
    );
    await user.selectOptions(screen.getByLabelText(/^insumo$/i), "14");
    const qtyInput = screen.getByLabelText(/^cantidad$/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, "10");
    await user.click(screen.getByRole("button", { name: /^confirmar$/i }));

    expect(screen.getByText("18 dosis")).toBeTruthy();
    expect(screen.getByText(/1 stock bajo/i)).toBeTruthy();
  });

  it("permite configurar bloques semanales en Mi Agenda y pasar un paciente en espera a Atención Clínica", async () => {
    const user = userEvent.setup();
    renderVeterinario("/veterinario/MiAgenda");

    // Alterna disponibilidad de Lun 23 09:00 y navega de semana
    const bloqueLun9 = screen.getByRole("button", { name: "Lun 23 09:00" });
    expect(bloqueLun9.getAttribute("aria-pressed")).toBe("true");
    await user.click(bloqueLun9);
    expect(bloqueLun9.getAttribute("aria-pressed")).toBe("false");

    await user.click(
      screen.getByRole("button", { name: /semana siguiente/i })
    );
    expect(screen.getByText(/30 nov – 04 diciembre 2026/i)).toBeTruthy();

    await user.click(
      screen.getByRole("button", { name: /guardar disponibilidad/i })
    );
    expect(screen.getByText(/disponibilidad guardada/i)).toBeTruthy();

    // Inicia atención del primer paciente disponible (Rocky)
    const botonesAtender = screen.getAllByRole("button", {
      name: /^atender$/i,
    });
    await user.click(botonesAtender[0]);

    // Redirige a Atención Clínica con la ficha de Rocky cargada
    expect(screen.getByText("Rocky")).toBeTruthy();
    expect(screen.getByText(/andrés vera/i)).toBeTruthy();
  });

  it("cierra sesión y limpia vetlog_role desde la barra lateral", async () => {
    const user = userEvent.setup();
    renderVeterinario("/veterinario/AtencionClinica");

    const botonesSalir = screen.getAllByRole("button", {
      name: /cerrar sesión/i,
    });
    await user.click(botonesSalir[0]);

    expect(localStorage.getItem("vetlog_role")).toBeNull();
    expect(screen.getByText("Pantalla Inicio Sesión")).toBeTruthy();
  });
});