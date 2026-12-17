import type {
  AgendaMensual,
  ConfiguracionClinica,
  Especialidad,
  Insumo,
  MermaInsumo,
  OrdenCompraInsumo,
  PersonalClinico,
  RegistroAuditoria,
  ServicioClinico,
  SolicitudInsumo,
} from "@/types/vetlog.types";

export interface IngresoServicioReporte {
  id_servicio: number;
  nombre_servicio: string;
  cantidad: number;
  monto_total: number;
}

export interface ProductividadVeterinario {
  id_usuario: number;
  nombre: string;
  especialidad: string;
  atenciones: number;
  ingresos: number;
}

export const MOCK_ADMIN_PROFILE = {
  id_usuario: 40,
  nombre_completo: "Carolina Fuentes",
  rol_etiqueta: "Administradora",
};

export const MOCK_CONFIG_CLINICA: ConfiguracionClinica = {
  nombre_clinica: "VetLog Clínica Veterinaria",
  sede: "Sede principal · San Felipe",
  telefono: "+56 34 251 4400",
  direccion: "Av. Libertador 1240, San Felipe",
  horario_atencion: "Lunes a Sábado · 09:00 a 18:30 hrs",
};

export const MOCK_ESPECIALIDADES_ADMIN: Especialidad[] = [
  {
    id_especialidad: 1,
    nombre_especialidad: "Medicina General",
    descripcion: "Atención clínica general y medicina preventiva",
  },
  {
    id_especialidad: 2,
    nombre_especialidad: "Dermatología",
    descripcion: "Diagnóstico y tratamiento de afecciones cutáneas",
  },
  {
    id_especialidad: 3,
    nombre_especialidad: "Vacunación",
    descripcion: "Esquemas de inmunización y control sanitario",
  },
  {
    id_especialidad: 4,
    nombre_especialidad: "Cirugía y Trauma",
    descripcion: "Procedimientos quirúrgicos y traumatología",
  },
];

export const MOCK_MERMAS_ADMIN: MermaInsumo[] = [];

export const MOCK_PERSONAL_CLINICO: PersonalClinico[] = [
  {
    id_usuario: 20,
    nombre_completo: "Dra. Sofía Pérez",
    correo: "sofia.perez@vetlog.cl",
    telefono: "+56 9 8200 1122",
    rol: 3,
    rol_nombre: "Veterinario",
    especialidades_ids: [1, 2],
    estado: "Activo",
    intentos_fallidos: 0,
    fecha_ingreso: "2024-03-10",
  },
  {
    id_usuario: 21,
    nombre_completo: "Dr. Martín Soto",
    correo: "martin.soto@vetlog.cl",
    telefono: "+56 9 8300 2233",
    rol: 3,
    rol_nombre: "Veterinario",
    especialidades_ids: [1, 3],
    estado: "Activo",
    intentos_fallidos: 0,
    fecha_ingreso: "2024-06-15",
  },
  {
    id_usuario: 30,
    nombre_completo: "Camila Torres",
    correo: "camila.torres@vetlog.cl",
    telefono: "+56 9 8400 3344",
    rol: 2,
    rol_nombre: "Recepcionista",
    especialidades_ids: [],
    estado: "Activo",
    intentos_fallidos: 0,
    fecha_ingreso: "2025-01-20",
  },
  {
    id_usuario: 40,
    nombre_completo: "Carolina Fuentes",
    correo: "admin@vetlog.cl",
    telefono: "+56 9 8500 4455",
    rol: 4,
    rol_nombre: "Administrador",
    especialidades_ids: [],
    estado: "Activo",
    intentos_fallidos: 0,
    fecha_ingreso: "2023-11-01",
  },
];

export const MOCK_SERVICIOS_ADMIN: ServicioClinico[] = [
  {
    id_servicio: 1,
    codigo: "SRV-001",
    nombre_servicio: "Consulta general",
    valor_unitario: 25000,
    estado: "Activo",
  },
  {
    id_servicio: 2,
    codigo: "SRV-002",
    nombre_servicio: "Aplicación de medicamento",
    valor_unitario: 8000,
    estado: "Activo",
  },
  {
    id_servicio: 3,
    codigo: "SRV-003",
    nombre_servicio: "Vacuna Triple Felina",
    valor_unitario: 22000,
    estado: "Activo",
  },
  {
    id_servicio: 4,
    codigo: "SRV-004",
    nombre_servicio: "Consulta dermatológica",
    valor_unitario: 28000,
    estado: "Activo",
  },
  {
    id_servicio: 5,
    codigo: "SRV-005",
    nombre_servicio: "Curación y limpieza de herida",
    valor_unitario: 15000,
    estado: "Activo",
  },
];

export const MOCK_INSUMOS_ADMIN: Insumo[] = [
  {
    id_insumo: 11,
    codigo: "INS-011",
    nombre_insumo: "Jeringa estéril 3 ml",
    unidad_medida: "un.",
    valor_unitario: 1500,
    stock_actual: 84,
    stock_critico: 20,
    estado: "Activo",
  },
  {
    id_insumo: 14,
    codigo: "INS-014",
    nombre_insumo: "Vacuna séxtuple",
    unidad_medida: "dosis",
    valor_unitario: 18500,
    stock_actual: 8,
    stock_critico: 10,
    estado: "Activo",
  },
  {
    id_insumo: 10,
    codigo: "INS-010",
    nombre_insumo: "Antiparasitario oral · dosis individual",
    unidad_medida: "dosis",
    valor_unitario: 6500,
    stock_actual: 6,
    stock_critico: 12,
    estado: "Activo",
  },
  {
    id_insumo: 12,
    codigo: "INS-012",
    nombre_insumo: "Solución salina estéril 500 ml",
    unidad_medida: "un.",
    valor_unitario: 3800,
    stock_actual: 24,
    stock_critico: 10,
    estado: "Activo",
  },
];

export const MOCK_SOLICITUDES_ADMIN: SolicitudInsumo[] = [
  {
    id_solicitud: 501,
    id_veterinario: 2,
    fecha: "2026-12-15T17:15:00",
    descripcion: "Reposición de vacunas séxtuple y antiparasitarios para Box 2",
    estado: "pendiente",
    detalles: [
      {
        id_solicitud: 501,
        id_insumo: 14,
        nombre_insumo: "Vacuna séxtuple",
        unidad_medida: "dosis",
        cantidad: 15,
      },
      {
        id_solicitud: 501,
        id_insumo: 10,
        nombre_insumo: "Antiparasitario oral · dosis individual",
        unidad_medida: "dosis",
        cantidad: 20,
      },
    ],
  },
  {
    id_solicitud: 500,
    id_veterinario: 2,
    fecha: "2026-12-08T12:00:00",
    descripcion: "Insumos estériles de uso general",
    estado: "recibida",
    detalles: [
      {
        id_solicitud: 500,
        id_insumo: 11,
        nombre_insumo: "Jeringa estéril 3 ml",
        unidad_medida: "un.",
        cantidad: 50,
      },
    ],
  },
];

export const MOCK_COMPRAS_ADMIN: OrdenCompraInsumo[] = [
  {
    id_compra: 301,
    codigo_compra: "#CMP-0301",
    fecha: "2026-12-10T11:20:00",
    proveedor: "Distribuidora VetSur",
    id_insumo: 14,
    nombre_insumo: "Vacuna séxtuple",
    cantidad: 20,
    costo_unitario: 9500,
    total: 190000,
    origen: "Manual",
  },
  {
    id_compra: 300,
    codigo_compra: "#CMP-0300",
    fecha: "2026-12-03T15:40:00",
    proveedor: "Insumos Médicos Chile",
    id_insumo: 11,
    nombre_insumo: "Jeringa estéril 3 ml",
    cantidad: 100,
    costo_unitario: 450,
    total: 45000,
    origen: "Solicitud",
    id_solicitud: 500,
  },
];

export const MOCK_INGRESOS_SERVICIO: IngresoServicioReporte[] = [
  {
    id_servicio: 1,
    nombre_servicio: "Consulta general",
    cantidad: 42,
    monto_total: 1050000,
  },
  {
    id_servicio: 3,
    nombre_servicio: "Vacuna Triple Felina",
    cantidad: 18,
    monto_total: 396000,
  },
  {
    id_servicio: 4,
    nombre_servicio: "Consulta dermatológica",
    cantidad: 14,
    monto_total: 392000,
  },
  {
    id_servicio: 2,
    nombre_servicio: "Aplicación de medicamento",
    cantidad: 26,
    monto_total: 208000,
  },
  {
    id_servicio: 5,
    nombre_servicio: "Curación y limpieza de herida",
    cantidad: 10,
    monto_total: 150000,
  },
];

export const MOCK_PRODUCTIVIDAD_VET: ProductividadVeterinario[] = [
  {
    id_usuario: 20,
    nombre: "Dra. Sofía Pérez",
    especialidad: "Medicina General y Dermatología",
    atenciones: 62,
    ingresos: 1248000,
  },
  {
    id_usuario: 21,
    nombre: "Dr. Martín Soto",
    especialidad: "Medicina General y Vacunación",
    atenciones: 48,
    ingresos: 948000,
  },
];

export const MOCK_AUDITORIA_INICIAL: RegistroAuditoria[] = [
  {
    id_log: 1003,
    fecha: "2026-12-15T17:15:00",
    usuario: "sofia.perez@vetlog.cl",
    modulo: "Solicitudes",
    accion: "Crear",
    elemento: "Solicitud #501",
    detalle:
      "Creó solicitud #501 (Vacuna séxtuple x15, Antiparasitario oral x20)",
  },
  {
    id_log: 1002,
    fecha: "2026-12-10T11:20:00",
    usuario: "admin@vetlog.cl",
    modulo: "Inventario",
    accion: "Crear",
    elemento: "Compra #CMP-0301",
    detalle: "Registró compra #CMP-0301 en Distribuidora VetSur ($190.000)",
  },
  {
    id_log: 1001,
    fecha: "2026-12-08T12:00:00",
    usuario: "admin@vetlog.cl",
    modulo: "Solicitudes",
    accion: "Modificar",
    elemento: "Solicitud #500",
    detalle:
      "Marcó solicitud #500 como recibida e ingresó 50 un. de Jeringa estéril 3 ml",
  },
];

export const MOCK_AGENDAS_MENSUALES: AgendaMensual[] = [
  {
    id_agenda: 2,
    id_veterinario: 20,
    veterinario_nombre: "Dra. Sofía Pérez",
    periodo: "2026-12",
    fecha_apertura: "2026-12-01",
    fecha_cierre: "2026-12-31",
    estado: "abierta",
    bloques_registrados: 24,
    observacion: "Atención regular de cierre de año",
    creada_por: "admin@vetlog.cl",
    fecha_registro: "2026-11-28T10:15:00",
  },
  {
    id_agenda: 1,
    id_veterinario: 20,
    veterinario_nombre: "Dra. Sofía Pérez",
    periodo: "2026-11",
    fecha_apertura: "2026-11-01",
    fecha_cierre: "2026-11-30",
    estado: "cerrada",
    bloques_registrados: 20,
    observacion: "Periodo mensual finalizado",
    creada_por: "admin@vetlog.cl",
    fecha_registro: "2026-10-29T09:30:00",
  },
];
