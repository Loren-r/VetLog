import type {
  DetalleAtencion,
  DetalleInsumo,
  Mascota,
  RegistroCobro,
  Reserva,
} from "@/types/vetlog.types";

export interface CitaRecepcion extends Reserva {
  tutor_nombre: string;
  tutor_telefono: string;
  estado_operativo:
    | "confirmada"
    | "en_espera"
    | "finalizada"
    | "cancelada"
    | "llegada_confirmada"
    | "no_asiste";
  id_atencion?: number;
}

export interface TutorConMascotas {
  id_cliente: number;
  id_usuario: number;
  nombre_completo: string;
  correo: string;
  telefono1: string;
  direccion?: string;
  mascotas: Mascota[];
}

export interface AtencionCobroDetalle {
  id_atencion: number;
  codigo_atencion: string;
  nro_reserva: number;
  fecha: string;
  hora_inicio: string;
  mascota_nombre: string;
  tutor_nombre: string;
  veterinario_nombre: string;
  especialidad_nombre: string;
  servicios: DetalleAtencion[];
  insumos: DetalleInsumo[];
  cobro: RegistroCobro;
  historial_cobros?: RegistroCobro[];
}

export const MOCK_VETERINARIOS_RECEP = [
  { id_veterinario: 21, nombre: "Dr. Martín Soto" },
  { id_veterinario: 20, nombre: "Dra. Sofía Pérez" },
];

export const MOCK_CITAS_RECEPCION: CitaRecepcion[] = [
  {
    nro_reserva: 101,
    id_agenda: 2,
    id_veterinario: 21,
    fecha: "2026-11-24",
    hora_inicio: "09:00:00",
    hora_termino: "09:30:00",
    id_cliente: 1,
    id_mascota: 1,
    fecha_reserva: "2026-11-20T10:00:00",
    canal: "online",
    motivo: "Control general",
    estado: "atendida",
    estado_operativo: "finalizada",
    mascota_nombre: "Simón",
    tutor_nombre: "Paula Rojas",
    tutor_telefono: "+56 9 7111 2233",
    veterinario_nombre: "Dr. Martín Soto",
    especialidad_nombre: "Control general",
    id_atencion: 241,
  },
  {
    nro_reserva: 102,
    id_agenda: 2,
    id_veterinario: 20,
    fecha: "2026-11-24",
    hora_inicio: "09:30:00",
    hora_termino: "10:00:00",
    id_cliente: 2,
    id_mascota: 2,
    fecha_reserva: "2026-11-21T11:15:00",
    canal: "telefonico",
    motivo: "Vacunación anual",
    estado: "atendida",
    estado_operativo: "finalizada",
    mascota_nombre: "Milo",
    tutor_nombre: "Felipe Díaz",
    tutor_telefono: "+56 9 7222 3344",
    veterinario_nombre: "Dra. Sofía Pérez",
    especialidad_nombre: "Vacunación",
    id_atencion: 242,
  },
  {
    nro_reserva: 103,
    id_agenda: 2,
    id_veterinario: 20,
    fecha: "2026-11-24",
    hora_inicio: "10:00:00",
    hora_termino: "10:30:00",
    id_cliente: 3,
    id_mascota: 3,
    fecha_reserva: "2026-11-21T14:20:00",
    canal: "online",
    motivo: "Consulta general",
    estado: "atendida",
    estado_operativo: "finalizada",
    mascota_nombre: "Luna",
    tutor_nombre: "Camila Ríos",
    tutor_telefono: "+56 9 8765 4321",
    veterinario_nombre: "Dra. Sofía Pérez",
    especialidad_nombre: "Consulta general",
    id_atencion: 243,
  },
  {
    nro_reserva: 104,
    id_agenda: 2,
    id_veterinario: 21,
    fecha: "2026-11-24",
    hora_inicio: "10:30:00",
    hora_termino: "11:00:00",
    id_cliente: 4,
    id_mascota: 4,
    fecha_reserva: "2026-11-22T09:00:00",
    canal: "presencial",
    motivo: "Control de piel",
    estado: "confirmada",
    estado_operativo: "en_espera",
    mascota_nombre: "Rocky",
    tutor_nombre: "Andrés Vera",
    tutor_telefono: "+56 9 7333 4455",
    veterinario_nombre: "Dr. Martín Soto",
    especialidad_nombre: "Control de piel",
  },
  {
    nro_reserva: 105,
    id_agenda: 2,
    id_veterinario: 20,
    fecha: "2026-11-24",
    hora_inicio: "11:00:00",
    hora_termino: "11:30:00",
    id_cliente: 5,
    id_mascota: 5,
    fecha_reserva: "2026-11-22T16:40:00",
    canal: "online",
    motivo: "Consulta general",
    estado: "confirmada",
    estado_operativo: "confirmada",
    mascota_nombre: "Nala",
    tutor_nombre: "Isabel León",
    tutor_telefono: "+56 9 7444 5566",
    veterinario_nombre: "Dra. Sofía Pérez",
    especialidad_nombre: "Consulta general",
  },
  {
    nro_reserva: 106,
    id_agenda: 2,
    id_veterinario: 21,
    fecha: "2026-11-24",
    hora_inicio: "12:00:00",
    hora_termino: "12:30:00",
    id_cliente: 6,
    id_mascota: 6,
    fecha_reserva: "2026-11-23T10:10:00",
    canal: "telefonico",
    motivo: "Vacunación",
    estado: "confirmada",
    estado_operativo: "confirmada",
    mascota_nombre: "Bruno",
    tutor_nombre: "Diego Muñoz",
    tutor_telefono: "+56 9 7555 6677",
    veterinario_nombre: "Dr. Martín Soto",
    especialidad_nombre: "Vacunación",
  },
  {
    nro_reserva: 107,
    id_agenda: 2,
    id_veterinario: 20,
    fecha: "2026-11-24",
    hora_inicio: "15:00:00",
    hora_termino: "15:30:00",
    id_cliente: 7,
    id_mascota: 7,
    fecha_reserva: "2026-11-23T12:30:00",
    canal: "online",
    motivo: "Control general",
    estado: "confirmada",
    estado_operativo: "confirmada",
    mascota_nombre: "Olivia",
    tutor_nombre: "Valentina Paz",
    tutor_telefono: "+56 9 7666 7788",
    veterinario_nombre: "Dra. Sofía Pérez",
    especialidad_nombre: "Control general",
  },
  {
    nro_reserva: 108,
    id_agenda: 2,
    id_veterinario: 21,
    fecha: "2026-11-24",
    hora_inicio: "17:00:00",
    hora_termino: "17:30:00",
    id_cliente: 8,
    id_mascota: 8,
    fecha_reserva: "2026-11-23T18:00:00",
    canal: "online",
    motivo: "Consulta general",
    estado: "confirmada",
    estado_operativo: "confirmada",
    mascota_nombre: "Toby",
    tutor_nombre: "Nicolás Ruiz",
    tutor_telefono: "+56 9 7777 8899",
    veterinario_nombre: "Dr. Martín Soto",
    especialidad_nombre: "Consulta general",
  },
];

export const MOCK_COBROS_ATENCION: AtencionCobroDetalle[] = [
  {
    id_atencion: 243,
    codigo_atencion: "#AT-0243",
    nro_reserva: 103,
    fecha: "2026-11-24",
    hora_inicio: "10:00:00",
    mascota_nombre: "Luna",
    tutor_nombre: "Camila Ríos",
    veterinario_nombre: "Dra. Sofía Pérez",
    especialidad_nombre: "Consulta general",
    servicios: [
      {
        id_atencion: 243,
        id_servicio: 1,
        nombre_servicio: "Consulta general",
        cantidad: 1,
        valor_unitario: 25000,
      },
      {
        id_atencion: 243,
        id_servicio: 2,
        nombre_servicio: "Aplicación de medicamento",
        cantidad: 1,
        valor_unitario: 8000,
      },
    ],
    insumos: [
      {
        id_atencion: 243,
        id_servicio: 2,
        id_insumo: 10,
        nombre_insumo: "Antiparasitario · 1 unidad",
        cantidad: 1,
        valor_unitario: 6500,
      },
      {
        id_atencion: 243,
        id_servicio: 2,
        id_insumo: 11,
        nombre_insumo: "Jeringa estéril · 1 unidad",
        cantidad: 1,
        valor_unitario: 1500,
      },
    ],
    cobro: {
      id_cobro: 1,
      id_atencion: 243,
      fecha_registro: "2026-11-24T10:35:00",
      monto_total: 41000,
      medio_pago: "Débito",
      nro_comprobante_externo: "",
      estado: "pendiente",
    },
  },
  {
    id_atencion: 242,
    codigo_atencion: "#AT-0242",
    nro_reserva: 102,
    fecha: "2026-11-24",
    hora_inicio: "09:30:00",
    mascota_nombre: "Milo",
    tutor_nombre: "Felipe Díaz",
    veterinario_nombre: "Dra. Sofía Pérez",
    especialidad_nombre: "Vacunación",
    servicios: [
      {
        id_atencion: 242,
        id_servicio: 3,
        nombre_servicio: "Vacuna Triple Felina",
        cantidad: 1,
        valor_unitario: 22000,
      },
    ],
    insumos: [
      {
        id_atencion: 242,
        id_servicio: 3,
        id_insumo: 11,
        nombre_insumo: "Jeringa estéril · 1 unidad",
        cantidad: 1,
        valor_unitario: 1500,
      },
    ],
    cobro: {
      id_cobro: 2,
      id_atencion: 242,
      fecha_registro: "2026-11-24T10:02:00",
      monto_total: 23500,
      medio_pago: "Transferencia",
      nro_comprobante_externo: "TRF-99812",
      estado: "pagado",
    },
  },
  {
    id_atencion: 241,
    codigo_atencion: "#AT-0241",
    nro_reserva: 101,
    fecha: "2026-11-24",
    hora_inicio: "09:00:00",
    mascota_nombre: "Simón",
    tutor_nombre: "Paula Rojas",
    veterinario_nombre: "Dr. Martín Soto",
    especialidad_nombre: "Control general",
    servicios: [
      {
        id_atencion: 241,
        id_servicio: 1,
        nombre_servicio: "Consulta general",
        cantidad: 1,
        valor_unitario: 25000,
      },
    ],
    insumos: [],
    cobro: {
      id_cobro: 3,
      id_atencion: 241,
      fecha_registro: "2026-11-24T09:28:00",
      monto_total: 25000,
      medio_pago: "Efectivo",
      nro_comprobante_externo: "BOL-4410",
      estado: "pagado",
    },
  },
];

export const MOCK_TUTORES_PACIENTES: TutorConMascotas[] = [
  {
    id_cliente: 3,
    id_usuario: 13,
    nombre_completo: "Camila Ríos",
    correo: "camila@vetlog.cl",
    telefono1: "+56 9 8765 4321",
    direccion: "Av. Libertador 1240, San Felipe",
    mascotas: [
      {
        id_mascota: 3,
        id_especie: 1,
        nombre_mascota: "Luna",
        sexo: "hembra",
        fecha_nacimiento: "2023-05-14",
        color: "Dorado",
        nro_chip: "981000012345678",
        estado: "Activo",
        fecha_registro: "2023-06-01",
        especie: { id_especie: 1, nombre_especie: "perro", raza: "Golden retriever" },
      },
    ],
  },
  {
    id_cliente: 4,
    id_usuario: 14,
    nombre_completo: "Andrés Vera",
    correo: "andres.vera@correo.cl",
    telefono1: "+56 9 7333 4455",
    direccion: "Calle Merced 452, San Felipe",
    mascotas: [
      {
        id_mascota: 4,
        id_especie: 1,
        nombre_mascota: "Rocky",
        sexo: "macho",
        fecha_nacimiento: "2022-09-10",
        color: "Atigrado",
        nro_chip: "981000055443322",
        estado: "Activo",
        fecha_registro: "2022-10-05",
        especie: { id_especie: 1, nombre_especie: "perro", raza: "Bulldog francés" },
      },
    ],
  },
  {
    id_cliente: 2,
    id_usuario: 12,
    nombre_completo: "Felipe Díaz",
    correo: "felipe.diaz@correo.cl",
    telefono1: "+56 9 7222 3344",
    direccion: "Pasaje Los Aromos 88, San Felipe",
    mascotas: [
      {
        id_mascota: 2,
        id_especie: 2,
        nombre_mascota: "Milo",
        sexo: "macho",
        fecha_nacimiento: "2024-08-20",
        color: "Gris",
        nro_chip: "981000087654321",
        estado: "Activo",
        fecha_registro: "2024-09-10",
        especie: { id_especie: 2, nombre_especie: "gato", raza: "Europeo común" },
      },
    ],
  },
];