import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router";
import {
  MOCK_CITAS_RECEPCION,
  MOCK_COBROS_ATENCION,
  MOCK_TUTORES_PACIENTES,
} from "@/mocks/recepcionista.mocks";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { RecepcionistaProvider } from "./context/RecepcionistaContext";
import AgendaGeneral from "./pages/AgendaGeneral";
import GestionPacientes from "./pages/GestionPacientes";
import RegistroCobros from "./pages/RegistroCobros";

function getLocalDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderRecepcion(initialRoute = "/recepcionista/AgendaGeneral") {
  const fecha = getLocalDate();
  const fechaManana = getLocalDate(1);
  const agendas = [20, 21].map((idVeterinario) => ({
    id_agenda: 2,
    id_veterinario: idVeterinario,
    veterinario_nombre: "",
    periodo: fecha.slice(0, 7),
    fecha_apertura: fecha,
    fecha_cierre: fechaManana,
    estado: "aprobada" as const,
    bloques_registrados: 1,
    creada_por: "test",
    fecha_registro: fecha,
  }));
  localStorage.setItem(
    STORAGE_KEYS.RESERVAS,
    JSON.stringify(MOCK_CITAS_RECEPCION.map((cita) => ({ ...cita, fecha }))),
  );
  localStorage.setItem(
    STORAGE_KEYS.COBROS,
    JSON.stringify(MOCK_COBROS_ATENCION),
  );
  localStorage.setItem(
    STORAGE_KEYS.AGENDAS,
    JSON.stringify(agendas),
  );
  localStorage.setItem(
    STORAGE_KEYS.VET_BLOQUES,
    JSON.stringify([
      {
        id_bloque: 900,
        id_agenda: 2,
        id_veterinario: 20,
        fecha: fechaManana,
        hora_inicio: "16:00",
        hora_termino: "16:30",
        estado: "Libre",
      },
      {
        id_bloque: 901,
        id_agenda: 2,
        id_veterinario: 21,
        fecha: fechaManana,
        hora_inicio: "15:00",
        hora_termino: "15:30",
        estado: "Libre",
      },
    ]),
  );
  localStorage.setItem(
    "vetlog_recep_tutores",
    JSON.stringify(MOCK_TUTORES_PACIENTES),
  );

  return render(
    <RecepcionistaProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route
            path="/recepcionista/AgendaGeneral"
            element={<AgendaGeneral />}
          />
          <Route
            path="/recepcionista/GestionPacientes"
            element={<GestionPacientes />}
          />
          <Route
            path="/recepcionista/RegistroCobros"
            element={<RegistroCobros />}
          />
        </Routes>
      </MemoryRouter>
    </RecepcionistaProvider>,
  );
}

describe("Panel del Recepcionista - Pruebas de Caja Negra", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("filtra la agenda por veterinario y por búsqueda de paciente o tutor", async () => {
    const user = userEvent.setup();
    renderRecepcion("/recepcionista/AgendaGeneral");

    // Filtramos por Dr. Martín Soto (id 21)
    await user.selectOptions(
      screen.getByLabelText(/filtrar por veterinario/i),
      "21",
    );

    const tabla = screen.getByRole("table");
    expect(within(tabla).getByText("Simón")).toBeTruthy();
    expect(within(tabla).queryByText("Luna")).toBeNull();

    // Buscamos por nombre de tutor ("Andrés Vera")
    await user.type(
      screen.getByPlaceholderText(/buscar paciente o tutor/i),
      "Andrés Vera",
    );
    expect(within(tabla).getByText("Rocky")).toBeTruthy();
    expect(within(tabla).queryByText("Simón")).toBeNull();
  });

  it("actualiza los contadores superiores al marcar llegada ('Llegó') y al cancelar una cita", async () => {
    const user = userEvent.setup();
    renderRecepcion("/recepcionista/AgendaGeneral");

    // Inicialmente: 08 citas del día, 04 confirmadas, 01 en espera
    expect(screen.getByText("08")).toBeTruthy();
    expect(screen.getByText("01")).toBeTruthy();

    // Marcamos llegada del primer paciente confirmado (Nala)
    const botonesLlego = screen.getAllByRole("button", {
      name: /^confirmar llegada$/i,
    });
    await user.click(botonesLlego[0]);

    // El contador de "En espera" sube a 02
    expect(screen.getByText("02")).toBeTruthy();

    // Cancelamos una cita activa
    const botonesCancelar = screen.getAllByRole("button", {
      name: /^cancelar$/i,
    });
    vi.spyOn(window, "prompt").mockReturnValue("Solicitud del cliente");
    await user.click(botonesCancelar[0]);

    // El total activo del día baja a 07
    expect(screen.getByText("07")).toBeTruthy();
  });

  it("permite registrar el cobro pendiente de Luna y actualiza los totales en Registro de Cobros", async () => {
    const user = userEvent.setup();
    renderRecepcion("/recepcionista/AgendaGeneral");

    // Por defecto viene seleccionada la atención #AT-0243 de Luna ($41.000)
    expect(screen.getByText(/#AT-0243/i)).toBeTruthy();
    expect(screen.getByText(/\$41\.000/)).toBeTruthy();

    // Cambiamos el estado a "Registrado", ingresamos comprobante y guardamos
    await user.click(screen.getByRole("button", { name: /^registrado$/i }));
    await user.type(
      screen.getByPlaceholderText(/n° boleta \/ voucher/i),
      "BOL-9901",
    );
    await user.click(screen.getByRole("button", { name: /guardar registro/i }));

    expect(screen.getByText(/registro guardado/i)).toBeTruthy();
  });

  it("muestra los totales consolidados y filtra atenciones en Registro de Cobros", async () => {
    const user = userEvent.setup();
    renderRecepcion("/recepcionista/RegistroCobros");

    // Total día: $89.500 CLP | Pendientes: $41.000 CLP
    expect(screen.getByText(/\$89\.500\s*CLP/i)).toBeTruthy();
    expect(screen.getByText(/\$41\.000\s*CLP/i)).toBeTruthy();

    // El primer botón "Registrado" pertenece a la barra de filtros superior
    const [botonFiltroRegistrado] = screen.getAllByRole("button", {
      name: /^registrado$/i,
    });
    await user.click(botonFiltroRegistrado);

    const tabla = screen.getByRole("table");
    expect(within(tabla).getByText("Milo")).toBeTruthy();
    expect(within(tabla).getByText("Simón")).toBeTruthy();
    expect(within(tabla).queryByText("Luna")).toBeNull();
  });

  it("permite registrar un nuevo tutor con su mascota en Gestión de Pacientes", async () => {
    const user = userEvent.setup();
    renderRecepcion("/recepcionista/GestionPacientes");

    await user.click(
      screen.getByRole("button", { name: /nuevo tutor \/ paciente/i }),
    );

    await user.type(
      screen.getByLabelText(/nombre del tutor \*/i),
      "Carla Mendoza",
    );
    await user.type(
      screen.getByLabelText(/teléfono principal \*/i),
      "966554433",
    );
    await user.type(
      screen.getByLabelText(/correo electrónico \*/i),
      "carla@correo.cl",
    );
    await user.type(screen.getByLabelText(/nombre mascota \*/i), "Pelusa");
    await user.selectOptions(screen.getByLabelText(/especie \*/i), "gato");

    await user.click(screen.getByRole("button", { name: /guardar ficha/i }));

    expect(
      screen.getByRole("heading", { name: "Carla Mendoza" }),
    ).toBeTruthy();
    expect(screen.getByText("Pelusa")).toBeTruthy();
  });

  it("abre el modal con ?agendar=1, crea una cita telefónica y navega entre días", async () => {
    const user = userEvent.setup();
    renderRecepcion("/recepcionista/AgendaGeneral?agendar=1");

    // El modal se abre automáticamente por el parámetro de URL
    expect(
      screen.getByText(/nueva hora presencial o telefónica/i),
    ).toBeTruthy();

    // Cambiamos de tutor (Felipe Díaz -> id 2, mascota Milo)
    await user.selectOptions(screen.getByLabelText(/^tutor$/i), "2");
    expect(
      (screen.getByLabelText(/^mascota$/i) as HTMLSelectElement).value,
    ).toBe("2");

    fireEvent.change(screen.getByLabelText(/^fecha$/i), {
      target: { value: getLocalDate(1) },
    });
    await user.selectOptions(screen.getByLabelText(/^bloque$/i), "16:00");
    await user.selectOptions(screen.getByLabelText(/^canal$/i), "telefónica");
    await user.click(screen.getByRole("button", { name: /confirmar cita/i }));

    // Navegamos al día siguiente, donde está la nueva cita.
    await user.click(screen.getByRole("button", { name: /día siguiente/i }));
    expect(screen.getAllByText("01")).toHaveLength(2);

    // Y un día más adelante no hay citas; "Hoy" vuelve a las ocho iniciales.
    await user.click(screen.getByRole("button", { name: /día siguiente/i }));
    expect(
      screen.getByText(
        /no hay citas registradas para los filtros seleccionados/i,
      ),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /^hoy$/i }));
    expect(screen.getByText("08")).toBeTruthy();
  });

  it("permite seleccionar otra atención finalizada ('Ver detalle') y modificar una cita activa", async () => {
    const user = userEvent.setup();
    renderRecepcion("/recepcionista/AgendaGeneral");

    // Pulsamos "Ver detalle" en la atención finalizada de Milo (#AT-0242)
    const botonesDetalle = screen.getAllByRole("button", {
      name: /ver detalle/i,
    });
    await user.click(botonesDetalle[1]);

    expect(screen.getByText(/#AT-0242/i)).toBeTruthy();
    expect(screen.getByText(/\$23\.500/)).toBeTruthy();

    // Pulsamos "Modificar" en la primera cita activa (Rocky)
    const botonesModificar = screen.getAllByRole("button", {
      name: /^modificar$/i,
    });
    await user.click(botonesModificar[0]);

    expect(screen.getByText(/modificar cita de rocky/i)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^fecha$/i), {
      target: { value: getLocalDate(1) },
    });
    await user.selectOptions(screen.getByLabelText(/^bloque$/i), "15:00");
    await user.type(
      screen.getByLabelText(/motivo de modificación/i),
      "Cambio solicitado por el cliente",
    );
    await user.click(screen.getByRole("button", { name: /guardar cambios/i }));

    await user.click(screen.getByRole("button", { name: /día siguiente/i }));
    expect(screen.getAllByText("15:30").length).toBeGreaterThanOrEqual(1);
  });

  it("permite seleccionar filas en Registro de Cobros y navegar a agendar desde Gestión de Pacientes", async () => {
    const user = userEvent.setup();
    const { unmount } = renderRecepcion("/recepcionista/RegistroCobros");

    // Hacemos clic en la fila de Milo (#AT-0242) para cargar su detalle lateral
    await user.click(screen.getByText("#AT-0242"));
    expect(screen.getByText(/atención seleccionada · #AT-0242/i)).toBeTruthy();

    unmount();

    // En Gestión de Pacientes probamos el botón "+ Agendar" de la tarjeta de tutor
    renderRecepcion("/recepcionista/GestionPacientes");
    const botonesAgendar = screen.getAllByRole("button", {
      name: /\+ agendar/i,
    });
    await user.click(botonesAgendar[0]);

    expect(
      screen.getByText(/nueva hora presencial o telefónica/i),
    ).toBeTruthy();
  });
});
