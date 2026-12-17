import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  AdministradorProvider,
  useAdministrador,
  type ResultadoOperacion,
} from "./AdministradorContext";
import {
  calcularDiasAgenda,
  calcularPorcentaje,
  formatPeriodoMes,
  validarFechasAgenda,
} from "../utils/adminFormatters";

const wrapper = ({ children }: { children: ReactNode }) => (
  <AdministradorProvider>{children}</AdministradorProvider>
);

describe("adminFormatters - Caja Blanca", () => {
  it("valida fechas de apertura y cierre en hora local sin aceptar fechas iguales, invertidas o inexistentes", () => {
    expect(validarFechasAgenda("", "2027-01-31")).toMatch(
      /debe completar los campos obligatorios/i,
    );
    expect(validarFechasAgenda("2027-02-30", "2027-03-05")).toMatch(
      /no son válidas/i,
    );
    expect(validarFechasAgenda("2027-01-15", "2027-01-15")).toMatch(
      /posterior a la fecha de apertura/i,
    );
    expect(validarFechasAgenda("2027-01-20", "2027-01-10")).toMatch(
      /posterior a la fecha de apertura/i,
    );
    expect(validarFechasAgenda("2027-01-01", "2027-01-31")).toBeNull();
  });

  describe("validación numérica de operaciones administrativas", () => {
    it("rechaza texto no numérico en servicios, insumos, compras y mermas", () => {
      const { result } = renderHook(() => useAdministrador(), { wrapper });
      const errorEsperado = "Debe ingresar un número válido";
      let res!: ResultadoOperacion;

      act(() => {
        res = result.current.guardarServicio({
          codigo: "SRV-TEST",
          nombre_servicio: "Servicio de prueba",
          valor_unitario: "abc",
        });
      });
      expect(res).toMatchObject({ ok: false, error: errorEsperado });

      act(() => {
        res = result.current.crearInsumo({
          codigo: "INS-TEST",
          nombre_insumo: "Insumo de prueba",
          unidad_medida: "unidad",
          valor_unitario: "abc",
          stock_critico: 0,
        });
      });
      expect(res).toMatchObject({ ok: false, error: errorEsperado });

      act(() => {
        res = result.current.crearInsumo({
          codigo: "INS-TEST",
          nombre_insumo: "Insumo de prueba",
          unidad_medida: "unidad",
          valor_unitario: 100,
          stock_critico: "abc",
        });
      });
      expect(res).toMatchObject({ ok: false, error: errorEsperado });

      act(() => {
        res = result.current.registrarCompraInsumo({
          id_insumo: 11,
          cantidad: "abc",
          costo_unitario: 500,
          proveedor: "Prueba",
        });
      });
      expect(res).toMatchObject({ ok: false, error: errorEsperado });

      act(() => {
        res = result.current.registrarCompraInsumo({
          id_insumo: 11,
          cantidad: 1,
          costo_unitario: "abc",
          proveedor: "Prueba",
        });
      });
      expect(res).toMatchObject({ ok: false, error: errorEsperado });

      act(() => {
        res = result.current.registrarMermaInsumo({
          id_insumo: 11,
          cantidad: "abc",
          motivo: "Prueba",
        });
      });
      expect(res).toMatchObject({ ok: false, error: errorEsperado });
    });
  });

  it("calcula días inclusivos, periodos y porcentajes manejando casos borde", () => {
    expect(calcularDiasAgenda("2027-01-01", "2027-01-31")).toBe(31);
    expect(calcularDiasAgenda("2027-01-10", "2027-01-10")).toBe(0);
    expect(calcularDiasAgenda("2027-01-15", "2027-01-10")).toBe(0);
    expect(formatPeriodoMes("2027-01")).toBe("Enero 2027");
    expect(calcularPorcentaje(25, 0)).toBe(0);
    expect(calcularPorcentaje(50, 200)).toBe(25);
  });
});

describe("AdministradorContext - Caja Blanca", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("lanza error si useAdministrador se invoca fuera de AdministradorProvider", () => {
    expect(() => renderHook(() => useAdministrador())).toThrow(
      /useAdministrador debe usarse dentro de AdministradorProvider/i,
    );
  });

  it("valida y abre una agenda mensual por veterinario impidiendo fechas inválidas o traslapes", () => {
    const { result } = renderHook(() => useAdministrador(), { wrapper });
    let res!: ResultadoOperacion;

    // Sin veterinario seleccionado
    act(() => {
      res = result.current.abrirAgendaMensual({
        id_veterinario: "",
        periodo: "2027-01",
        fecha_apertura: "2027-01-01",
        fecha_cierre: "2027-01-31",
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/veterinario/i);

    // Formato de periodo inválido
    act(() => {
      res = result.current.abrirAgendaMensual({
        id_veterinario: 20,
        periodo: "2027-13",
        fecha_apertura: "2027-01-01",
        fecha_cierre: "2027-01-31",
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/mes válido/i);

    // Fecha de cierre igual a la de apertura
    act(() => {
      res = result.current.abrirAgendaMensual({
        id_veterinario: 20,
        periodo: "2027-01",
        fecha_apertura: "2027-01-15",
        fecha_cierre: "2027-01-15",
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/posterior a la fecha de apertura/i);

    // Fecha de cierre anterior a la de apertura
    act(() => {
      res = result.current.abrirAgendaMensual({
        id_veterinario: 20,
        periodo: "2027-01",
        fecha_apertura: "2027-01-20",
        fecha_cierre: "2027-01-10",
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/posterior a la fecha de apertura/i);

    // Apertura válida persistida y auditada
    act(() => {
      res = result.current.abrirAgendaMensual({
        id_veterinario: 20,
        periodo: "2027-01",
        fecha_apertura: "2027-01-01",
        fecha_cierre: "2027-01-31",
        observacion: "Inicio año 2027",
      });
    });
    expect(res.ok).toBe(true);
    expect(result.current.agendas[0].id_agenda).toBe(3);
    expect(result.current.agendas[0].estado).toBe("abierta");
    expect(result.current.auditoria[0].modulo).toBe("Agenda");
    expect(result.current.auditoria[0].accion).toBe("Crear");

    const persistido = JSON.parse(
      localStorage.getItem("vetlog_admin_agendas") ?? "[]",
    );
    expect(persistido[0].periodo).toBe("2027-01");

    // Impide abrir otra agenda que se traslape para el mismo veterinario
    act(() => {
      res = result.current.abrirAgendaMensual({
        id_veterinario: 20,
        periodo: "2027-01",
        fecha_apertura: "2027-01-05",
        fecha_cierre: "2027-01-25",
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/ya tiene una agenda en ese período/i);
  });

  it("actualiza fechas, aprueba/corrige y cierra agendas bloqueando ediciones posteriores", () => {
    const { result } = renderHook(() => useAdministrador(), { wrapper });
    let res!: ResultadoOperacion;

    // ID inexistente
    act(() => {
      res = result.current.actualizarFechasAgenda(
        999,
        "2026-12-01",
        "2026-12-30",
      );
    });
    expect(res.ok).toBe(false);

    // No permite modificar agenda ya cerrada (id 1 = 2026-11)
    act(() => {
      res = result.current.actualizarFechasAgenda(
        1,
        "2026-11-02",
        "2026-11-29",
      );
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/agenda cerrada/i);

    // No permite guardar fechas invertidas en agenda abierta (id 2 = 2026-12)
    act(() => {
      res = result.current.actualizarFechasAgenda(
        2,
        "2026-12-20",
        "2026-12-10",
      );
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/posterior a la fecha de apertura/i);

    // Edición válida y cierre posterior
    act(() => {
      res = result.current.actualizarFechasAgenda(
        2,
        "2026-12-02",
        "2026-12-30",
      );
    });
    expect(res.ok).toBe(true);
    expect(
      result.current.agendas.find((a) => a.id_agenda === 2)?.fecha_cierre,
    ).toBe("2026-12-30");

    act(() => {
      result.current.cerrarAgendaMensual(2);
    });
    expect(
      result.current.agendas.find((a) => a.id_agenda === 2)?.estado,
    ).toBe("cerrada");
    expect(result.current.auditoria[0].modulo).toBe("Agenda");
    expect(result.current.auditoria[0].accion).toBe("Modificar");
  });

  it("gestiona altas, validaciones, especialidades, servicios y bloquea autodesactivación", () => {
    const { result } = renderHook(() => useAdministrador(), { wrapper });
    let res!: ResultadoOperacion;

    // Impide autodesactivar la cuenta del administrador actual
    act(() => {
      res = result.current.toggleEstadoPersonal(40, 40);
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/propia cuenta/i);

    // Alta válida de veterinario con especialidad
    act(() => {
      res = result.current.registrarPersonal({
        nombre_completo: "Dr. Lucas Méndez",
        correo: "LUCAS@VETLOG.CL",
        telefono: "+56 9 7000 1122",
        rol: 3,
        password: "Password123",
        especialidades_ids: [1],
      });
    });
    expect(res.ok).toBe(true);
    expect(result.current.personal[0].id_usuario).toBe(41);
    expect(result.current.personal[0].correo).toBe("lucas@vetlog.cl");
    expect(result.current.personal[0].especialidades_ids).toEqual([1]);

    // Editar a Recepcionista limpia especialidades
    act(() => {
      res = result.current.editarPersonal(41, {
        nombre_completo: "Lucas Méndez",
        correo: "lucas@vetlog.cl",
        telefono: "+56 9 7000 1122",
        rol: 2,
      });
      result.current.toggleEstadoPersonal(41);
    });
    expect(res.ok).toBe(true);
    expect(result.current.personal[0].rol_nombre).toBe("Recepcionista");
    expect(result.current.personal[0].especialidades_ids).toEqual([]);
    expect(result.current.personal[0].estado).toBe("Inactivo");

    // Alta, validación de código único, edición y cambio de estado de servicio clínico
    act(() => {
      res = result.current.guardarServicio({
        codigo: "srv-006",
        nombre_servicio: "Ecografía abdominal",
        valor_unitario: 35000,
      });
    });
    expect(res.ok).toBe(true);
    expect(result.current.servicios.at(-1)?.codigo).toBe("SRV-006");
    expect(result.current.servicios.at(-1)?.id_servicio).toBe(6);

    act(() => {
      res = result.current.guardarServicio({
        codigo: "SRV-006",
        nombre_servicio: "Duplicado",
        valor_unitario: 15000,
      });
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/código ya está registrado/i);

    act(() => {
      result.current.guardarServicio({
        id_servicio: 6,
        codigo: "SRV-006",
        nombre_servicio: "Ecografía abdominal completa",
        valor_unitario: 38000,
      });
      result.current.toggleEstadoServicio(6);
    });
    expect(result.current.servicios).toHaveLength(6);
    expect(result.current.servicios.at(-1)?.valor_unitario).toBe(38000);
    expect(result.current.servicios.at(-1)?.estado).toBe("Inactivo");
  });

  it("crea insumos con stock 0, registra compras y mermas, y recibe solicitudes sin duplicar stock", () => {
    const { result } = renderHook(() => useAdministrador(), { wrapper });
    let res!: ResultadoOperacion;

    act(() => {
      res = result.current.crearInsumo({
        codigo: "ins-015",
        nombre_insumo: "Venda elástica 5cm",
        unidad_medida: "rollo",
        valor_unitario: 2500,
        stock_critico: 4,
      });
    });
    expect(res.ok).toBe(true);
    expect(result.current.insumos.at(-1)?.id_insumo).toBe(15);
    expect(result.current.insumos.at(-1)?.stock_actual).toBe(0);

    // Compra con cantidad 0 se rechaza
    const comprasAntes = result.current.compras.length;
    act(() => {
      res = result.current.registrarCompraInsumo({
        id_insumo: 11,
        cantidad: 0,
        costo_unitario: 500,
        proveedor: "Inválido",
      });
    });
    expect(res.ok).toBe(false);
    expect(result.current.compras).toHaveLength(comprasAntes);

    // Compra válida aumenta stock de Jeringa estéril (84 -> 94)
    act(() => {
      res = result.current.registrarCompraInsumo({
        id_insumo: 11,
        cantidad: 10,
        costo_unitario: 500,
        proveedor: "Insumos del Valle",
      });
    });
    expect(res.ok).toBe(true);
    expect(
      result.current.insumos.find((i) => i.id_insumo === 11)?.stock_actual,
    ).toBe(94);
    expect(result.current.compras[0].codigo_compra).toBe("#CMP-0302");

    // Merma válida descuenta stock (94 -> 90)
    act(() => {
      res = result.current.registrarMermaInsumo({
        id_insumo: 11,
        cantidad: 4,
        motivo: "Envase dañado",
      });
    });
    expect(res.ok).toBe(true);
    expect(
      result.current.insumos.find((i) => i.id_insumo === 11)?.stock_actual,
    ).toBe(90);

    // Aprobar y recibir solicitud #501 suma stock de id 14 (8 -> 23) e id 10 (6 -> 26)
    act(() => {
      res = result.current.actualizarEstadoSolicitud(501, "aprobada");
    });
    expect(res.ok).toBe(true);
    act(() => {
      res = result.current.actualizarEstadoSolicitud(501, "recibida");
    });
    expect(res.ok).toBe(true);
    expect(
      result.current.insumos.find((i) => i.id_insumo === 14)?.stock_actual,
    ).toBe(23);
    expect(
      result.current.insumos.find((i) => i.id_insumo === 10)?.stock_actual,
    ).toBe(26);
    expect(result.current.compras).toHaveLength(5);

    // Una segunda recepción sobre #501 no vuelve a sumar stock
    act(() => {
      res = result.current.actualizarEstadoSolicitud(501, "recibida");
    });
    expect(res.ok).toBe(false);
    expect(
      result.current.insumos.find((i) => i.id_insumo === 14)?.stock_actual,
    ).toBe(23);
  });

  it("actualiza la configuración general y la persiste en auditoría y localStorage", () => {
    const { result } = renderHook(() => useAdministrador(), { wrapper });

    act(() => {
      result.current.actualizarConfiguracion({
        nombre_clinica: "VetLog Aconcagua",
        sede: "Sede San Felipe Centro",
        telefono: "+56 34 251 9999",
        direccion: "Salinas 450, San Felipe",
        horario_atencion: "Lunes a Viernes · 08:30 a 19:00 hrs",
      });
    });

    expect(result.current.configuracion.nombre_clinica).toBe(
      "VetLog Aconcagua",
    );
    expect(result.current.auditoria[0].modulo).toBe("Configuración");
    const saved = JSON.parse(
      localStorage.getItem("vetlog_admin_config") ?? "{}",
    );
    expect(saved.sede).toBe("Sede San Felipe Centro");
  });

  it("gestiona especialidades (RF-35), aprobación/corrección de agendas (RF-38) y validación estricta de solicitudes (RF-33)", () => {
    const { result } = renderHook(() => useAdministrador(), { wrapper });
    let res!: ResultadoOperacion;

    // Especialidades: nombre obligatorio y único
    act(() => {
      res = result.current.crearEspecialidad("");
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("Debe completar los campos obligatorios");

    act(() => {
      res = result.current.crearEspecialidad("Medicina General");
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("La especialidad ya está registrada");

    act(() => {
      res = result.current.crearEspecialidad("Cardiología");
    });
    expect(res.ok).toBe(true);
    expect(res.mensaje).toBe("Especialidad registrada correctamente");

    // Impide dejar a un veterinario con 0 especialidades
    act(() => {
      res = result.current.asignarEspecialidadesVeterinario(20, []);
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe(
      "El veterinario debe tener al menos una especialidad",
    );

    // Agenda: solicitar corrección y aprobar (impide doble aprobación)
    act(() => {
      res = result.current.solicitarCorreccionAgenda(
        2,
        "Faltan bloques de tarde",
      );
    });
    expect(res.ok).toBe(true);
    expect(
      result.current.agendas.find((a) => a.id_agenda === 2)
        ?.observacion_correccion,
    ).toBe("Faltan bloques de tarde");

    act(() => {
      res = result.current.aprobarAgenda(2);
    });
    expect(res.ok).toBe(true);
    expect(
      result.current.agendas.find((a) => a.id_agenda === 2)?.estado,
    ).toBe("aprobada");

    act(() => {
      res = result.current.aprobarAgenda(2);
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("La agenda ya fue aprobada");

    // Solicitud: rechazar exige motivo y no permite aprobar luego ni recibir sin aprobar
    act(() => {
      res = result.current.actualizarEstadoSolicitud(501, "recibida");
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("Solo se pueden recibir solicitudes aprobadas");

    act(() => {
      res = result.current.actualizarEstadoSolicitud(501, "rechazada", "   ");
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("Debe indicar el motivo del rechazo");

    act(() => {
      res = result.current.actualizarEstadoSolicitud(
        501,
        "rechazada",
        "Presupuesto excedido",
      );
    });
    expect(res.ok).toBe(true);

    act(() => {
      res = result.current.actualizarEstadoSolicitud(501, "aprobada");
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("La solicitud ya fue rechazada");
  });
});
