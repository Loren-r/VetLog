import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router";
import { ClientProvider } from "./context/ClientContext";
import Mascotas from "./pages/Mascotas";
import Citas from "./pages/Citas";
import ReservarHora from "./pages/ReservarHora";

function renderClientPortal(initialRoute = "/client/Mascotas") {
  return render(
    <ClientProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/client/Mascotas" element={<Mascotas />} />
          <Route path="/client/Citas" element={<Citas />} />
          <Route path="/client/ReservarHora" element={<ReservarHora />} />
        </Routes>
      </MemoryRouter>
    </ClientProvider>,
  );
}

describe("Portal del Cliente - Pruebas de Caja Negra", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("actualiza dinámicamente la ficha médica al seleccionar otra mascota", async () => {
    const user = userEvent.setup();
    renderClientPortal("/client/Mascotas");

    // Por defecto muestra la ficha de Luna
    expect(screen.getByText(/ficha médica de luna/i)).toBeTruthy();
    expect(screen.getByText("26,4 kg")).toBeTruthy();

    // El usuario hace clic en la tarjeta de Milo
    await user.click(screen.getByText("Milo"));

    expect(screen.getByText(/ficha médica de milo/i)).toBeTruthy();
    expect(screen.getByText("4,8 kg")).toBeTruthy();
    expect(screen.getByText(/triple felina/i)).toBeTruthy();
  });

  it("valida fecha futura y permite registrar una nueva mascota visible en la lista", async () => {
    const user = userEvent.setup();
    renderClientPortal("/client/Mascotas");

    await user.click(screen.getByRole("button", { name: /agregar mascota/i }));

    // Valor límite inválido: fecha posterior a hoy
    const tomorrow = new Date(Date.now() + 86_400_000).toLocaleDateString(
      "en-CA",
    );
    await user.type(screen.getByLabelText(/nombre \*/i), "Toby");
    await user.type(screen.getByLabelText(/fecha de nacimiento \*/i), tomorrow);
    await user.click(screen.getByRole("button", { name: /guardar mascota/i }));

    expect(
      screen.getByText(/fecha de nacimiento válida \(no posterior a hoy\)/i),
    ).toBeTruthy();

    // Corregimos a fecha válida
    const birthInput = screen.getByLabelText(/fecha de nacimiento \*/i);
    await user.clear(birthInput);
    await user.type(birthInput, "2024-05-10");
    await user.click(screen.getByRole("button", { name: /guardar mascota/i }));

    // La nueva tarjeta aparece y su ficha médica se selecciona automáticamente
    expect(screen.getByText(/ficha médica de toby/i)).toBeTruthy();
    expect(screen.getByText(/3 compañeros de vida/i)).toBeTruthy();
  });

  it("permite agendar una hora nueva y verla reflejada en Mis Citas", async () => {
    const user = userEvent.setup();
    renderClientPortal("/client/ReservarHora");

    await user.selectOptions(screen.getByLabelText(/mascota/i), "2"); // Milo
    await user.selectOptions(screen.getByLabelText(/especialidad/i), "3"); // Dermatología
    await user.click(screen.getByRole("button", { name: "10:00" }));
    await user.click(
      screen.getByRole("button", { name: /confirmar reserva/i }),
    );

    expect(screen.getByText(/¡hora reservada con éxito!/i)).toBeTruthy();

    // Navegamos a la tabla de citas desde el botón de confirmación
    await user.click(screen.getByRole("button", { name: /ver mis citas/i }));

    expect(screen.getByText("Dermatología")).toBeTruthy();
    expect(screen.getByText("10:00")).toBeTruthy();
  });

  it("permite reprogramar una cita existente bloqueando el cambio de mascota", async () => {
    const user = userEvent.setup();
    renderClientPortal("/client/Citas");

    // Pulsamos "Modificar hora" en la primera fila (Luna - 10:30)
    const botonesModificar = screen.getAllByRole("button", {
      name: /modificar hora/i,
    });
    await user.click(botonesModificar[0]);

    // En modo edición el select de mascota debe estar deshabilitado
    const selectMascota = screen.getByLabelText(
      /mascota/i,
    ) as HTMLSelectElement;
    expect(selectMascota.disabled).toBe(true);

    // Elegimos nuevo bloque 11:00 y guardamos
    await user.click(screen.getByRole("button", { name: "11:00" }));
    await user.click(
      screen.getByRole("button", { name: /guardar nueva hora/i }),
    );

    expect(screen.getByText(/¡hora reprogramada con éxito!/i)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /ver mis citas/i }));

    expect(screen.getByText("11:00")).toBeTruthy();
  });

  it("mueve una cita de Programadas a Canceladas al pulsar Cancelar cita", async () => {
    const user = userEvent.setup();
    renderClientPortal("/client/Citas");

    const botonesCancelar = screen.getAllByRole("button", {
      name: /cancelar cita/i,
    });
    await user.click(botonesCancelar[0]);

    // Ya no debe aparecer en Programadas (queda 1 sola cita)
    expect(screen.getByText("1 cita")).toBeTruthy();

    // Al cambiar a la pestaña Canceladas debe aparecer la cita de Luna
    await user.click(screen.getByRole("button", { name: /^canceladas$/i }));
    const tabla = screen.getByRole("table");
    expect(within(tabla).getByText("Luna")).toBeTruthy();
    expect(within(tabla).getByText(/cancelada/i)).toBeTruthy();
  });
});
