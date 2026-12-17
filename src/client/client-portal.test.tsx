import { describe, it, expect, beforeEach, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router";
import {
  MOCK_ATENCIONES,
  MOCK_MASCOTAS,
  MOCK_RESERVAS,
} from "@/mocks/client.mocks";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { ClientProvider } from "./context/ClientContext";
import Mascotas from "./pages/Mascotas";
import Citas from "./pages/Citas";
import ReservarHora from "./pages/ReservarHora";

function getLocalDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderClientPortal(initialRoute = "/client/Mascotas") {
  const fecha = getLocalDate();
  const tomorrow = getLocalDate(1);
  localStorage.setItem(
    STORAGE_KEYS.SESSION,
    JSON.stringify({
      id_usuario: 1001,
      id_cliente: 1,
      correo: "camila@vetlog.cl",
      nombre_completo: "Camila Ríos",
      rol: 1,
    }),
  );
  localStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, "camila@vetlog.cl");
  localStorage.setItem(
    STORAGE_KEYS.CLIENTES,
    JSON.stringify([
      {
        id_cliente: 1,
        nombre: "Camila",
        apellido: "Ríos",
        correo: "camila@vetlog.cl",
        telefono: "987654321",
        direccion: "Av. Libertador",
        estado: "Activo",
        tiene_cuenta_web: true,
      },
    ]),
  );
  localStorage.setItem(
    STORAGE_KEYS.MASCOTAS,
    JSON.stringify(MOCK_MASCOTAS),
  );
  localStorage.setItem(
    STORAGE_KEYS.DUENOS_MASCOTA,
    JSON.stringify(
      MOCK_MASCOTAS.map((mascota) => ({
        id_cliente: 1,
        id_mascota: mascota.id_mascota,
        estado: "Activo",
        fecha_inicio: fecha,
      })),
    ),
  );
  localStorage.setItem(
    STORAGE_KEYS.RESERVAS,
    JSON.stringify(MOCK_RESERVAS),
  );
  localStorage.setItem(
    STORAGE_KEYS.ATENCIONES,
    JSON.stringify(MOCK_ATENCIONES),
  );
  localStorage.setItem(
    STORAGE_KEYS.AGENDAS,
    JSON.stringify(
      [1, 2].map((id_veterinario) => ({
        id_agenda: 2,
        id_veterinario,
        veterinario_nombre:
          id_veterinario === 1
            ? "Dra. Valentina Rojas"
            : "Dr. Diego Fuentes",
        periodo: fecha.slice(0, 7),
        fecha_apertura: fecha,
        fecha_cierre: tomorrow,
        estado: "aprobada",
        bloques_registrados: 2,
        creada_por: "test",
        fecha_registro: fecha,
      })),
    ),
  );
  localStorage.setItem(
    STORAGE_KEYS.VET_BLOQUES,
    JSON.stringify([
      {
        id_agenda: 2,
        id_veterinario: 1,
        id_especialidad: 3,
        veterinario_nombre: "Dra. Valentina Rojas",
        fecha: tomorrow,
        hora_inicio: "10:00:00",
        hora_termino: "10:30:00",
        estado: "disponible",
      },
      {
        id_agenda: 2,
        id_veterinario: 2,
        id_especialidad: 1,
        veterinario_nombre: "Dr. Diego Fuentes",
        fecha: tomorrow,
        hora_inicio: "11:00:00",
        hora_termino: "11:30:00",
        estado: "disponible",
      },
      {
        id_agenda: 2,
        id_veterinario: 1,
        id_especialidad: 1,
        veterinario_nombre: "Dra. Valentina Rojas",
        fecha: tomorrow,
        hora_inicio: "11:00:00",
        hora_termino: "11:30:00",
        estado: "disponible",
      },
    ]),
  );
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
    const observacionesInternas = MOCK_ATENCIONES[0].observaciones;
    if (observacionesInternas) {
      expect(screen.queryByText(observacionesInternas)).toBeNull();
    }
    expect(screen.getByText(/diagnóstico: paciente sano/i)).toBeTruthy();
    expect(
      screen.getByText(/tratamiento: dosis anual aplicada sin reacciones/i),
    ).toBeTruthy();

    // El usuario hace clic en la tarjeta de Milo
    await user.click(screen.getByText("Milo"));

    expect(screen.getByText(/ficha médica de milo/i)).toBeTruthy();
    expect(screen.getByText("4,8 kg")).toBeTruthy();
    expect(screen.getAllByText(/triple felina/i).length).toBeGreaterThan(0);
  });

  it("rechaza consultar bloques de una fecha pasada con el mensaje requerido", () => {
    renderClientPortal("/client/ReservarHora");
    fireEvent.change(screen.getByLabelText(/^fecha$/i), {
      target: { value: getLocalDate(-1) },
    });

    expect(
      screen.getAllByText("La fecha no puede ser anterior a la fecha actual")
        .length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(
        "No hay horas disponibles para los filtros seleccionados",
      ),
    ).toBeTruthy();
  });

  it("valida fecha futura y permite registrar una nueva mascota visible en la lista", async () => {
    const user = userEvent.setup();
    renderClientPortal("/client/Mascotas");

    await user.click(screen.getByRole("button", { name: /agregar mascota/i }));

    // Valor límite inválido: fecha posterior a hoy
    const tomorrow = getLocalDate(1);
    await user.type(screen.getByLabelText(/nombre \*/i), "Toby");
    await user.type(screen.getByLabelText(/fecha de nacimiento \*/i), tomorrow);
    await user.click(screen.getByRole("button", { name: /guardar mascota/i }));

    expect(
      screen.getByText(
        "La fecha de nacimiento no puede ser posterior a la fecha actual",
      ),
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
    const tomorrow = getLocalDate(1);
    fireEvent.change(screen.getByLabelText(/^fecha$/i), {
      target: { value: tomorrow },
    });
    await user.click(screen.getByRole("button", { name: "10:00" }));
    await user.click(
      screen.getByRole("button", { name: /confirmar reserva/i }),
    );

    expect(screen.getByText("Reserva confirmada")).toBeTruthy();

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
    const tomorrow = getLocalDate(1);
    fireEvent.change(screen.getByLabelText(/^fecha$/i), {
      target: { value: tomorrow },
    });
    await user.click(screen.getByRole("button", { name: "11:00" }));
    await user.type(
      screen.getByLabelText(/motivo de modificación/i),
      "Cambio solicitado por el cliente",
    );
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
    vi.spyOn(window, "prompt").mockReturnValue("Cliente solicita cancelar");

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
