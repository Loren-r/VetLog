import type {
  DetalleAtencion,
  DetalleInsumo,
  Insumo,
  SolicitudInsumo,
} from "@/types/vetlog.types";

export interface BloqueHorario {
  id_bloque: number;
  id_agenda: number;
  id_veterinario: number;
  fecha: string; // YYYY-MM-DD
  hora_inicio: string; // HH:mm
  hora_termino: string; // HH:mm
  estado: "disponible" | "reservada" | "bloqueada";
  nro_reserva?: number;
}

export interface PacienteAgendaVet {
  nro_reserva: number;
  id_agenda: number;
  id_veterinario: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  id_mascota: number;
  mascota_nombre: string;
  especie: "perro" | "gato";
  raza: string;
  sexo: "macho" | "hembra";
  edad_texto: string;
  peso_anterior: number | null;
  tutor_nombre: string;
  tutor_telefono: string;
  motivo: string;
  estado_cita: "confirmada" | "en_espera" | "en_curso" | "atendida";
  id_atencion?: number;
  antecedentes_resumen: string;
}

export interface AtencionClinicaVet {
  id_atencion: number;
  nro_reserva: number;
  id_agenda: number;
  id_mascota: number;
  mascota_nombre: string;
  especie: "perro" | "gato";
  raza: string;
  edad_texto: string;
  tutor_nombre: string;
  antecedentes_resumen: string;
  fecha: string;
  hora_llegada: string;
  hora_atencion: string;
  peso_actual: number | null;
  temperatura: number | null;
  observaciones: string;
  apoyo_tecnico: string;
  estado: "en_curso" | "cerrada";
  servicios: DetalleAtencion[];
  insumos: DetalleInsumo[];
}

export interface InsumoClinico {
  id_insumo: number;
  codigo: string;
  nombre_insumo: string;
  categoria: string;
  unidad_corta: string;
  valor_unitario: number;
  disponible: number;
  minimo: number;
}

export interface InsumoUsadoConsulta {
  id_insumo: number;
  nombre_insumo: string;
  unidad_corta: string;
  cantidad: number;
  valor_unitario: number;
}

export interface FichaAnterior {
  id_atencion: number;
  codigo_atencion: string;
  fecha: string;
  motivo: string;
  diagnostico: string;
  tratamiento: string;
  veterinario: string;
}

export interface ConsultaEnCurso {
  id_atencion: number;
  codigo_atencion: string;
  nro_reserva: number;
  ficha_paciente: string;
  id_mascota: number;
  mascota_nombre: string;
  especie_raza_sexo: string;
  edad_peso_chip: string;
  alergias: string;
  antecedentes: string;
  tutor_nombre: string;
  tutor_telefono: string;
  tutor_correo: string;
  fecha: string;
  peso_actual: number;
  temperatura: number;
  motivo_consulta: string;
  diagnostico: string;
  tratamiento: string;
  estado: "en_curso" | "cerrada";
  servicios_usados: DetalleAtencion[];
  insumos_usados: InsumoUsadoConsulta[];
  fichas_anteriores: FichaAnterior[];
}

export interface CitaAgendaVet {
  nro_reserva: number;
  id_mascota?: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  ficha_paciente: string;
  mascota_nombre: string;
  especie_raza_sexo: string;
  edad_peso_chip: string;
  alergias: string;
  tutor_nombre: string;
  tutor_telefono: string;
  tutor_correo: string;
  motivo: string;
  estado: "en_atencion" | "en_espera" | "confirmada" | "atendida";
}

export interface SemanaDisponibilidad {
  id_semana: string;
  etiqueta: string;
  dias: { key: string; label: string }[];
  horas: string[];
  // clave: `${diaKey}_${hora}`, ej: "lun_09:00"
  bloques: Record<string, boolean>;
}

export const MOCK_VET_PROFILE = {
  id_veterinario: 20,
  correo: "sofia.perez@vetlog.cl",
  nombre_completo: "Dra. Sofía Pérez",
  rol_etiqueta: "Veterinaria",
  fecha_actual: "Martes, 24 de noviembre de 2026",
};

export const MOCK_INSUMOS_VET: InsumoClinico[] = [
  {
    id_insumo: 11,
    codigo: "INS-011",
    nombre_insumo: "Jeringa estéril 3 ml",
    categoria: "Material clínico",
    unidad_corta: "un.",
    valor_unitario: 1500,
    disponible: 84,
    minimo: 20,
  },
  {
    id_insumo: 14,
    codigo: "INS-014",
    nombre_insumo: "Vacuna séxtuple",
    categoria: "Vacunas",
    unidad_corta: "dosis",
    valor_unitario: 18500,
    disponible: 8,
    minimo: 10,
  },
  {
    id_insumo: 10,
    codigo: "INS-010",
    nombre_insumo: "Antiparasitario oral · dosis individual",
    categoria: "Medicamentos",
    unidad_corta: "dosis",
    valor_unitario: 6500,
    disponible: 6,
    minimo: 12,
  },
  {
    id_insumo: 12,
    codigo: "INS-012",
    nombre_insumo: "Solución salina estéril 500 ml",
    categoria: "Material clínico",
    unidad_corta: "un.",
    valor_unitario: 3800,
    disponible: 24,
    minimo: 10,
  },
];

export const MOCK_INSUMOS_CLINICA: Insumo[] = [
  {
    id_insumo: 10,
    codigo: "INS-010",
    nombre_insumo: "Antiparasitario oral",
    unidad_medida: "comprimido",
    valor_unitario: 6500,
    stock_actual: 18,
    stock_critico: 10,
    estado: "Activo",
  },
  {
    id_insumo: 11,
    codigo: "INS-011",
    nombre_insumo: "Jeringa estéril 3ml",
    unidad_medida: "unidad",
    valor_unitario: 1500,
    stock_actual: 9,
    stock_critico: 15,
    estado: "Activo",
  },
  {
    id_insumo: 12,
    codigo: "INS-012",
    nombre_insumo: "Suero fisiológico 500ml",
    unidad_medida: "matraz",
    valor_unitario: 4200,
    stock_actual: 6,
    stock_critico: 8,
    estado: "Activo",
  },
  {
    id_insumo: 13,
    codigo: "INS-013",
    nombre_insumo: "Clorhexidina tópica 250ml",
    unidad_medida: "frasco",
    valor_unitario: 7900,
    stock_actual: 14,
    stock_critico: 5,
    estado: "Activo",
  },
];

export const MOCK_AGENDA_VETERINARIO: PacienteAgendaVet[] = [
  {
    nro_reserva: 102,
    id_agenda: 2,
    id_veterinario: 2,
    fecha: "2026-11-24",
    hora_inicio: "09:30:00",
    hora_termino: "10:00:00",
    id_mascota: 2,
    mascota_nombre: "Milo",
    especie: "gato",
    raza: "Europeo común",
    sexo: "macho",
    edad_texto: "2 años",
    peso_anterior: 4.7,
    tutor_nombre: "Felipe Díaz",
    tutor_telefono: "+56 9 7222 3344",
    motivo: "Vacunación anual",
    estado_cita: "atendida",
    id_atencion: 242,
    antecedentes_resumen: "Sin alergias conocidas. Esquema de vacunas al día.",
  },
  {
    nro_reserva: 103,
    id_agenda: 2,
    id_veterinario: 2,
    fecha: "2026-11-24",
    hora_inicio: "10:00:00",
    hora_termino: "10:30:00",
    id_mascota: 3,
    mascota_nombre: "Luna",
    especie: "perro",
    raza: "Golden retriever",
    sexo: "hembra",
    edad_texto: "3 años",
    peso_anterior: 26.1,
    tutor_nombre: "Camila Ríos",
    tutor_telefono: "+56 9 8765 4321",
    motivo: "Consulta general y control dermatológico",
    estado_cita: "atendida",
    id_atencion: 243,
    antecedentes_resumen:
      "Antecedente de dermatitis leve resuelta en agosto 2026.",
  },
  {
    nro_reserva: 104,
    id_agenda: 2,
    id_veterinario: 2,
    fecha: "2026-11-24",
    hora_inicio: "10:30:00",
    hora_termino: "11:00:00",
    id_mascota: 4,
    mascota_nombre: "Rocky",
    especie: "perro",
    raza: "Bulldog francés",
    sexo: "macho",
    edad_texto: "4 años",
    peso_anterior: 13.8,
    tutor_nombre: "Andrés Vera",
    tutor_telefono: "+56 9 7333 4455",
    motivo: "Control de piel y prurito en orejas",
    estado_cita: "en_espera",
    antecedentes_resumen:
      "Sensibilidad alimentaria a pollo. Control otológico previo.",
  },
  {
    nro_reserva: 105,
    id_agenda: 2,
    id_veterinario: 2,
    fecha: "2026-11-24",
    hora_inicio: "11:00:00",
    hora_termino: "11:30:00",
    id_mascota: 5,
    mascota_nombre: "Nala",
    especie: "gato",
    raza: "Siamés",
    sexo: "hembra",
    edad_texto: "1 año",
    peso_anterior: 3.6,
    tutor_nombre: "Isabel León",
    tutor_telefono: "+56 9 7444 5566",
    motivo: "Control post esterilización",
    estado_cita: "confirmada",
    antecedentes_resumen: "Esterilizada hace 10 días sin complicaciones.",
  },
  {
    nro_reserva: 107,
    id_agenda: 2,
    id_veterinario: 2,
    fecha: "2026-11-24",
    hora_inicio: "15:00:00",
    hora_termino: "15:30:00",
    id_mascota: 7,
    mascota_nombre: "Olivia",
    especie: "perro",
    raza: "Poodle",
    sexo: "hembra",
    edad_texto: "5 años",
    peso_anterior: 6.2,
    tutor_nombre: "Valentina Paz",
    tutor_telefono: "+56 9 7666 7788",
    motivo: "Control general preventivo",
    estado_cita: "confirmada",
    antecedentes_resumen: "Limpieza dental realizada en mayo 2026.",
  },
];

export const MOCK_ATENCIONES_CLINICAS: AtencionClinicaVet[] = [
  {
    id_atencion: 243,
    nro_reserva: 103,
    id_agenda: 2,
    id_mascota: 3,
    mascota_nombre: "Luna",
    especie: "perro",
    raza: "Golden retriever",
    edad_texto: "3 años",
    tutor_nombre: "Camila Ríos",
    antecedentes_resumen:
      "Antecedente de dermatitis leve resuelta en agosto 2026.",
    fecha: "2026-11-24",
    hora_llegada: "09:52:00",
    hora_atencion: "10:02:00",
    peso_actual: 26.4,
    temperatura: 38.5,
    observaciones: "Mucosas rosadas, hidratación normal. Leve eritema dorsal.",
    apoyo_tecnico: "Téc. Javier Muñoz",
    estado: "cerrada",
    servicios: [
      {
        id_atencion: 243,
        id_servicio: 1,
        nombre_servicio: "Consulta general",
        cantidad: 1,
        valor_unitario: 25000,
        diagnostico: "Dermatitis alérgica leve",
        tratamiento: "Baño medicado semanal y control en 15 días",
      },
      {
        id_atencion: 243,
        id_servicio: 2,
        nombre_servicio: "Aplicación de medicamento",
        cantidad: 1,
        valor_unitario: 8000,
        diagnostico: "Desparasitación interna preventiva",
        tratamiento: "Dosis única oral administrada en box",
      },
    ],
    insumos: [
      {
        id_atencion: 243,
        id_servicio: 2,
        id_insumo: 10,
        nombre_insumo: "Antiparasitario oral",
        cantidad: 1,
        valor_unitario: 6500,
      },
      {
        id_atencion: 243,
        id_servicio: 2,
        id_insumo: 11,
        nombre_insumo: "Jeringa estéril 3ml",
        cantidad: 1,
        valor_unitario: 1500,
      },
    ],
  },
  {
    id_atencion: 242,
    nro_reserva: 102,
    id_agenda: 2,
    id_mascota: 2,
    mascota_nombre: "Milo",
    especie: "gato",
    raza: "Europeo común",
    edad_texto: "2 años",
    tutor_nombre: "Felipe Díaz",
    antecedentes_resumen: "Sin alergias conocidas. Esquema de vacunas al día.",
    fecha: "2026-11-24",
    hora_llegada: "09:25:00",
    hora_atencion: "09:32:00",
    peso_actual: 4.8,
    temperatura: 38.3,
    observaciones: "Paciente tranquilo, sin ganglios inflamados.",
    apoyo_tecnico: "Sin apoyo asignado",
    estado: "cerrada",
    servicios: [
      {
        id_atencion: 242,
        id_servicio: 3,
        nombre_servicio: "Vacuna Triple Felina",
        cantidad: 1,
        valor_unitario: 22000,
        diagnostico: "Paciente clínicamente sano",
        tratamiento: "Refuerzo anual subcutáneo",
      },
    ],
    insumos: [
      {
        id_atencion: 242,
        id_servicio: 3,
        id_insumo: 11,
        nombre_insumo: "Jeringa estéril 3ml",
        cantidad: 1,
        valor_unitario: 1500,
      },
    ],
  },
];

export const MOCK_SOLICITUDES_INSUMO: SolicitudInsumo[] = [
  {
    id_solicitud: 501,
    id_veterinario: 2,
    fecha: "2026-11-23T17:15:00",
    descripcion: "Reposición semanal de material estéril para Box 2",
    estado: "pendiente",
    detalles: [
      {
        id_solicitud: 501,
        id_insumo: 11,
        nombre_insumo: "Jeringa estéril 3ml",
        unidad_medida: "unidad",
        cantidad: 30,
      },
      {
        id_solicitud: 501,
        id_insumo: 12,
        nombre_insumo: "Suero fisiológico 500ml",
        unidad_medida: "matraz",
        cantidad: 10,
      },
    ],
  },

  {
    id_solicitud: 500,
    id_veterinario: 2,
    fecha: "2026-11-18T12:00:00",
    descripcion: "Insumos dermatológicos y antiparasitarios",
    estado: "recibida",
    detalles: [
      {
        id_solicitud: 500,
        id_insumo: 10,
        nombre_insumo: "Antiparasitario oral",
        unidad_medida: "comprimido",
        cantidad: 20,
      },
    ],
  },
];

export const MOCK_CONSULTA_INICIAL: ConsultaEnCurso = {
  id_atencion: 243,
  codigo_atencion: "#AT-0243",
  nro_reserva: 103,
  ficha_paciente: "#P-0018",
  id_mascota: 3,
  mascota_nombre: "Luna",
  especie_raza_sexo: "Canina · Mestiza · Hembra esterilizada",
  edad_peso_chip: "4 años · 12,4 kg · Microchip: 985 141 002",
  alergias: "Sin alergias registradas",
  antecedentes: "Sin antecedentes quirúrgicos relevantes.",
  tutor_nombre: "Camila Ríos",
  tutor_telefono: "+56 9 8456 2310",
  tutor_correo: "camila.rios@correo.cl",
  fecha: "Martes 24 nov 2026",
  peso_actual: 12.4,
  temperatura: 38.5,
  motivo_consulta: "Prurito y enrojecimiento de la piel desde hace 3 días.",
  diagnostico: "Dermatitis alérgica presuntiva. Sin lesiones infectadas.",
  tratamiento:
    "Higiene local con solución salina y antiparasitario según peso.\nControl en 7 días para evaluar evolución de las lesiones.",
  estado: "en_curso",
  servicios_usados: [
    {
      id_atencion: 243,
      id_servicio: 1,
      nombre_servicio: "Consulta general",
      cantidad: 1,
      valor_unitario: 25000,
    },
  ],
  insumos_usados: [
    {
      id_insumo: 11,
      nombre_insumo: "Jeringa estéril 3 ml",
      unidad_corta: "un.",
      cantidad: 1,
      valor_unitario: 1500,
    },
    {
      id_insumo: 10,
      nombre_insumo: "Antiparasitario oral · dosis individual",
      unidad_corta: "dosis",
      cantidad: 1,
      valor_unitario: 6500,
    },
  ],
  fichas_anteriores: [
    {
      id_atencion: 198,
      codigo_atencion: "#AT-0198",
      fecha: "12 ago 2026",
      motivo: "Control anual y refuerzo antirrábico",
      diagnostico: "Paciente clínicamente sana",
      tratamiento: "Vacuna antirrábica aplicada sin reacciones.",
      veterinario: "Dra. Sofía Pérez",
    },
    {
      id_atencion: 154,
      codigo_atencion: "#AT-0154",
      fecha: "15 may 2026",
      motivo: "Vacunación polivalente",
      diagnostico: "Sin hallazgos patológicos",
      tratamiento: "Dosis anual óctuple.",
      veterinario: "Dr. Martín Soto",
    },
    {
      id_atencion: 112,
      codigo_atencion: "#AT-0112",
      fecha: "10 ene 2026",
      motivo: "Control digestivo leve",
      diagnostico: "Gastroenteritis aguda leve",
      tratamiento: "Dieta blanda por 48 horas y probióticos.",
      veterinario: "Dra. Sofía Pérez",
    },
  ],
};

export const MOCK_CITAS_VET_DIA: CitaAgendaVet[] = [
  {
    nro_reserva: 102,
    fecha: "2026-11-24",
    hora_inicio: "09:30",
    hora_termino: "10:00",
    ficha_paciente: "#P-0014",
    mascota_nombre: "Milo",
    especie_raza_sexo: "Felino · Europeo común · Macho",
    edad_peso_chip: "2 años · 4,8 kg · Microchip: 985 141 009",
    alergias: "Sin alergias registradas",
    tutor_nombre: "Felipe Díaz",
    tutor_telefono: "+56 9 7222 3344",
    tutor_correo: "felipe.diaz@correo.cl",
    motivo: "Vacunación anual",
    estado: "atendida",
  },
  {
    nro_reserva: 103,
    fecha: "2026-11-24",
    hora_inicio: "10:00",
    hora_termino: "10:30",
    ficha_paciente: "#P-0018",
    mascota_nombre: "Luna",
    especie_raza_sexo: "Canina · Mestiza · Hembra esterilizada",
    edad_peso_chip: "4 años · 12,4 kg · Microchip: 985 141 002",
    alergias: "Sin alergias registradas",
    tutor_nombre: "Camila Ríos",
    tutor_telefono: "+56 9 8456 2310",
    tutor_correo: "camila.rios@correo.cl",
    motivo: "Prurito y enrojecimiento de la piel",
    estado: "en_atencion",
  },
  {
    nro_reserva: 104,
    fecha: "2026-11-24",
    hora_inicio: "10:30",
    hora_termino: "11:00",
    ficha_paciente: "#P-0021",
    mascota_nombre: "Rocky",
    especie_raza_sexo: "Canina · Bulldog francés · Macho",
    edad_peso_chip: "4 años · 13,8 kg · Microchip: 985 141 015",
    alergias: "Sensibilidad al pollo",
    tutor_nombre: "Andrés Vera",
    tutor_telefono: "+56 9 7333 4455",
    tutor_correo: "andres.vera@correo.cl",
    motivo: "Control de piel y otitis externa",
    estado: "en_espera",
  },
  {
    nro_reserva: 105,
    fecha: "2026-11-24",
    hora_inicio: "11:00",
    hora_termino: "11:30",
    ficha_paciente: "#P-0025",
    mascota_nombre: "Nala",
    especie_raza_sexo: "Felino · Siamés · Hembra esterilizada",
    edad_peso_chip: "1 año · 3,6 kg · Microchip: 985 141 022",
    alergias: "Sin alergias registradas",
    tutor_nombre: "Isabel León",
    tutor_telefono: "+56 9 7444 5566",
    tutor_correo: "isabel.leon@correo.cl",
    motivo: "Control post operatorio",
    estado: "confirmada",
  },
];

export const MOCK_DISPONIBILIDAD_SEMANAS: SemanaDisponibilidad[] = [
  {
    id_semana: "sem-1",
    etiqueta: "23 – 27 noviembre 2026",
    dias: [
      { key: "lun", label: "Lun 23" },
      { key: "mar", label: "Mar 24" },
      { key: "mie", label: "Mié 25" },
      { key: "jue", label: "Jue 26" },
      { key: "vie", label: "Vie 27" },
    ],
    horas: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    bloques: {
      "lun_09:00": true,
      "mar_09:00": true,
      "mie_09:00": false,
      "jue_09:00": true,
      "vie_09:00": true,
      "lun_10:00": true,
      "mar_10:00": true,
      "mie_10:00": true,
      "jue_10:00": true,
      "vie_10:00": false,
      "lun_11:00": false,
      "mar_11:00": true,
      "mie_11:00": true,
      "jue_11:00": true,
      "vie_11:00": false,
      "lun_14:00": true,
      "mar_14:00": false,
      "mie_14:00": true,
      "jue_14:00": false,
      "vie_14:00": true,
      "lun_15:00": true,
      "mar_15:00": false,
      "mie_15:00": true,
      "jue_15:00": true,
      "vie_15:00": true,
      "lun_16:00": false,
      "mar_16:00": false,
      "mie_16:00": true,
      "jue_16:00": true,
      "vie_16:00": true,
    },
  },
  {
    id_semana: "sem-2",
    etiqueta: "30 nov – 04 diciembre 2026",
    dias: [
      { key: "lun", label: "Lun 30" },
      { key: "mar", label: "Mar 01" },
      { key: "mie", label: "Mié 02" },
      { key: "jue", label: "Jue 03" },
      { key: "vie", label: "Vie 04" },
    ],
    horas: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    bloques: {
      "lun_09:00": true,
      "mar_09:00": true,
      "mie_09:00": true,
      "jue_09:00": true,
      "vie_09:00": true,
      "lun_10:00": true,
      "mar_10:00": true,
      "mie_10:00": false,
      "jue_10:00": true,
      "vie_10:00": true,
      "lun_11:00": true,
      "mar_11:00": false,
      "mie_11:00": true,
      "jue_11:00": true,
      "vie_11:00": false,
      "lun_14:00": true,
      "mar_14:00": true,
      "mie_14:00": true,
      "jue_14:00": false,
      "vie_14:00": true,
      "lun_15:00": false,
      "mar_15:00": true,
      "mie_15:00": true,
      "jue_15:00": true,
      "vie_15:00": true,
      "lun_16:00": false,
      "mar_16:00": true,
      "mie_16:00": false,
      "jue_16:00": true,
      "vie_16:00": false,
    },
  },
];

export const MOCK_BLOQUES_VET: BloqueHorario[] = [
  {
    id_bloque: 1,
    id_agenda: 2,
    id_veterinario: 20,
    fecha: "2026-12-16",
    hora_inicio: "09:00",
    hora_termino: "09:30",
    estado: "disponible",
  },
  {
    id_bloque: 2,
    id_agenda: 2,
    id_veterinario: 20,
    fecha: "2026-12-16",
    hora_inicio: "10:00",
    hora_termino: "10:30",
    estado: "reservada",
    nro_reserva: 105,
  },
];

export const MOCK_SOLICITUDES_VET: SolicitudInsumo[] = [
  {
    id_solicitud: 501,
    id_veterinario: 20,
    fecha: "2026-11-23T17:15:00",
    descripcion: "Reposición de vacunas séxtuple y antiparasitarios",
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
];
