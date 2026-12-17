import { describe, it, expect, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router";
import AdminLayout from "./layouts/AdminLayout";
import ResumenGeneral from "./pages/ResumenGeneral";
import AgendaMensual from "./pages/AgendaMensual";
import PersonalYServicios from "./pages/PersonalYServicios";
import InventarioYCompras from "./pages/InventarioYCompras";
import Auditoria from "./pages/Auditoria";

function renderadmin(initialRoute = "/admin/ResumenGeneral") {
  localStorage.setItem("vetlog_role", "4");
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="ResumenGeneral" element={<ResumenGeneral />} />
          <Route path="AgendaMensual" element={<AgendaMensual />} />
          <Route path="PersonalYServicios" element={<PersonalYServicios />} />
          <Route path="InventarioYCompras" element={<InventarioYCompras />} />
          <Route path="Auditoria" element={<Auditoria />} />
        </Route>
        <Route
          path="/auth/InicioSesion"
          element={<div>Pantalla Inicio Sesión</div>}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Panel del admin - Pruebas de Caja Negra", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("muestra KPIs consolidados, agenda vigente y solicitud pendiente en Resumen General", () => {
    renderadmin("/admin/ResumenGeneral");

    expect(screen.getByText("110")).toBeTruthy();
    expect(screen.getByText("04")).toBeTruthy();
    expect(screen.getByText("02")).toBeTruthy();
    expect(screen.getByText("Diciembre 2026")).toBeTruthy();
    expect(screen.getByText("Solicitud #501")).toBeTruthy();
  });

  it("valida apertura de agenda mensual, permite editar fechas y cerrar un periodo reflejándolo en Auditoría", async () => {
    const user = userEvent.setup();
    renderadmin("/admin/AgendaMensual");

    const periodoInput = screen.getByLabelText(/mes \/ periodo/i);
    const aperturaInput = screen.getByLabelText(/fecha de apertura/i);
    const cierreInput = screen.getByLabelText(/fecha de cierre/i);
    const btnAbrir = screen.getByRole("button", {
      name: /abrir agenda mensual/i,
    });

    // 1. Bloquea fecha de cierre igual a fecha de apertura
    fireEvent.change(periodoInput, { target: { value: "2027-01" } });
    fireEvent.change(aperturaInput, { target: { value: "2027-01-15" } });
    fireEvent.change(cierreInput, { target: { value: "2027-01-15" } });
    await user.click(btnAbrir);
    expect(screen.getByRole("alert").textContent).toMatch(
      /posterior a la fecha de apertura/i,
    );

    // 2. Bloquea fecha de cierre anterior a fecha de apertura
    fireEvent.change(aperturaInput, { target: { value: "2027-01-20" } });
    fireEvent.change(cierreInput, { target: { value: "2027-01-10" } });
    await user.click(btnAbrir);
    expect(screen.getByRole("alert").textContent).toMatch(
      /posterior a la fecha de apertura/i,
    );

    // 3. Permite abrir agenda válida (Enero 2027, 31 días)
    fireEvent.change(aperturaInput, { target: { value: "2027-01-01" } });
    fireEvent.change(cierreInput, { target: { value: "2027-01-31" } });
    await user.click(btnAbrir);
    expect(
      screen.getByText(/agenda de enero 2027 abierta correctamente/i),
    ).toBeTruthy();

    // 4. Bloquea apertura traslapada para el mismo veterinario
    await user.click(btnAbrir);
    expect(screen.getByRole("alert").textContent).toMatch(
      /ya tiene una agenda en ese período/i,
    );

    // 5. Edita fechas de Enero 2027 desde la fila de la tabla
    const filaEnero = screen.getByText("1 ene 2027").closest("tr");
    expect(filaEnero).not.toBeNull();
    await user.click(
      within(filaEnero!).getByRole("button", { name: /editar fechas/i }),
    );

    // Índice 1 corresponde a los campos del modal de edición
    const editApertura = screen.getAllByLabelText(/fecha de apertura/i)[1];
    const editCierre = screen.getAllByLabelText(/fecha de cierre/i)[1];
    fireEvent.change(editApertura, { target: { value: "2027-01-02" } });
    fireEvent.change(editCierre, { target: { value: "2027-01-28" } });
    await user.click(screen.getByRole("button", { name: /guardar fechas/i }));
    expect(screen.getByText(/fechas de enero 2027 actualizadas/i)).toBeTruthy();
    expect(screen.getByText("27 días")).toBeTruthy();

    // 6. Cierra la agenda de Enero 2027 y confirma registro en Auditoría
    const filaEneroActualizada = screen.getByText("2 ene 2027").closest("tr");
    await user.click(
      within(filaEneroActualizada!).getByRole("button", { name: /cerrar/i }),
    );
    expect(within(filaEneroActualizada!).getByText(/finalizada/i)).toBeTruthy();

    await user.click(
      screen.getByRole("link", { name: /auditoría y ajustes/i }),
    );
    await user.selectOptions(
      screen.getByLabelText(/filtrar por acción/i),
      "Crear",
    );
    expect(
      screen.getByText(/abrió agenda mensual de enero 2027/i),
    ).toBeTruthy();
  });

  it("permite validar y registrar personal, crear servicios y alternar su estado", async () => {
    const user = userEvent.setup();
    renderadmin("/admin/PersonalYServicios");

    await user.click(
      screen.getByRole("button", { name: /nuevo colaborador/i }),
    );
    await user.type(
      screen.getByLabelText(/nombre completo/i),
      "Dra. Elena Vidal",
    );
    await user.type(
      screen.getByLabelText(/correo electrónico/i),
      "correo-invalido",
    );
    await user.type(screen.getByLabelText(/teléfono/i), "+56 9 7111 2233");
    await user.selectOptions(screen.getByLabelText(/rol del sistema/i), "3");
    await user.type(screen.getByLabelText(/contraseña/i), "Vetlog123");
    await user.click(screen.getByRole("button", { name: /^registrar$/i }));
    expect(
      screen.getByText(/formato de correo no válido/i),
    ).toBeTruthy();

    const correoInput = screen.getByLabelText(/correo electrónico/i);
    await user.clear(correoInput);
    await user.type(correoInput, "elena@vetlog.cl");
    await user.click(screen.getByRole("button", { name: /^registrar$/i }));
    expect(screen.getByText("Dra. Elena Vidal")).toBeTruthy();

    const filaElena = screen.getByText("Dra. Elena Vidal").closest("tr");
    await user.click(
      within(filaElena!).getByRole("button", { name: /desactivar/i }),
    );
    expect(within(filaElena!).getByText("Inactivo")).toBeTruthy();

    // Cambia a pestaña Servicios y crea uno nuevo
    await user.click(
      screen.getByRole("button", { name: /servicios y aranceles/i }),
    );
    await user.click(screen.getByRole("button", { name: /nuevo servicio/i }));
    await user.type(screen.getByLabelText(/código/i), "SRV-006");
    await user.type(
      screen.getByLabelText(/nombre del servicio/i),
      "Ecografía abdominal",
    );
    await user.type(screen.getByLabelText(/valor unitario/i), "35000");
    await user.click(screen.getByRole("button", { name: /crear servicio/i }));
    expect(screen.getByText("Ecografía abdominal")).toBeTruthy();
    expect(screen.getByText(/35\.000/)).toBeTruthy();
  });

  it("aprueba y recibe solicitud de reposición, registra compra y da de alta un insumo", async () => {
    const user = userEvent.setup();
    renderadmin("/admin/InventarioYCompras");

    // 1. Aprobar y recibir solicitud #501 -> elimina las 2 alertas de stock crítico
    await user.click(screen.getByRole("button", { name: /^aprobar$/i }));
    await user.click(
      screen.getByRole("button", { name: /marcar recibida e ingresar stock/i }),
    );
    expect(screen.getByText("23 dosis")).toBeTruthy();
    expect(screen.getByText("26 dosis")).toBeTruthy();

    // 2. Registrar compra manual de 10 un. de Jeringa estéril (84 -> 94)
    await user.click(screen.getByRole("button", { name: /registrar compra/i }));
    await user.selectOptions(screen.getByLabelText(/^insumo$/i), "11");
    const qty = screen.getByLabelText(/^cantidad$/i);
    await user.clear(qty);
    await user.type(qty, "10");
    const costo = screen.getByLabelText(/costo unitario/i);
    await user.clear(costo);
    await user.type(costo, "500");
    await user.type(screen.getByLabelText(/proveedor/i), "Insumos del Valle");
    await user.click(screen.getByRole("button", { name: /confirmar compra/i }));
    expect(screen.getByText("94 un.")).toBeTruthy();
    expect(screen.getByText(/insumos del valle/i)).toBeTruthy();

    // 3. Crear nuevo insumo
    await user.click(screen.getByRole("button", { name: /nuevo insumo/i }));
    await user.type(screen.getByLabelText(/^código$/i), "INS-015");
    await user.type(
      screen.getByLabelText(/nombre del insumo/i),
      "Venda elástica 5cm",
    );
    await user.click(screen.getByRole("button", { name: /guardar insumo/i }));
    expect(screen.getByText("Venda elástica 5cm")).toBeTruthy();
  });

  it("filtra auditoría por acción/usuario, actualiza configuración de sede y permite cerrar sesión", async () => {
    const user = userEvent.setup();
    renderadmin("/admin/Auditoria");

    await user.selectOptions(
      screen.getByLabelText(/filtrar por usuario/i),
      "admin@vetlog.cl",
    );
    await user.selectOptions(
      screen.getByLabelText(/filtrar por acción/i),
      "Crear",
    );
    expect(screen.getAllByText(/compra #CMP-0301/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/solicitud #501/i)).toBeNull();

    const nombreInput = screen.getByLabelText(/nombre de la clínica/i);
    await user.clear(nombreInput);
    await user.type(nombreInput, "VetLog Aconcagua");
    await user.click(
      screen.getByRole("button", { name: /guardar configuración/i }),
    );
    expect(
      screen.getByRole("button", { name: /configuración guardada/i }),
    ).toBeTruthy();
    expect(screen.getByText(/vetlog aconcagua/i)).toBeTruthy();

    const botonesSalir = screen.getAllByRole("button", {
      name: /cerrar sesión/i,
    });
    await user.click(botonesSalir[0]);
    expect(localStorage.getItem("vetlog_role")).toBeNull();
    expect(screen.getByText("Pantalla Inicio Sesión")).toBeTruthy();
  });
});
