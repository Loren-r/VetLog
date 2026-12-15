export type RolUsuario =
  | "cliente"
  | "recepcionista"
  | "veterinario"
  | "administrador"
  | "tecnico_veterinario";

export interface Usuario {
  id_usuario: number;
  nombre_usuario: string;
  apellido_usuario: string | null;
  correo: string;
  rol: RolUsuario;
  estado: "Activo" | "Inactivo";
}

export interface Cliente {
  id_cliente: number;
  id_usuario: number;
  telefono1: string;
  telefono2?: string | null;
  correo2?: string | null;
  direccion?: string | null;
}

export interface Especie {
  id_especie: number;
  nombre_especie: "perro" | "gato";
  raza: string;
}

export interface Mascota {
  id_mascota: number;
  id_especie: number;
  nombre_mascota: string;
  sexo: "macho" | "hembra";
  fecha_nacimiento: string;
  color?: string | null;
  nro_chip?: string | null;
  estado: string;
  fecha_registro: string;
  especie?: Especie;
  foto_url?: string;
}

export interface Especialidad {
  id_especialidad: number;
  nombre_especialidad: string;
  descripcion?: string | null;
}

export interface Disponibilidad {
  id_agenda: number;
  id_veterinario: number;
  veterinario_nombre?: string;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  estado: "disponible" | "reservada" | "bloqueada";
}

export interface Reserva {
  nro_reserva: number;
  id_agenda: number;
  id_veterinario: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  id_cliente: number;
  id_mascota: number;
  fecha_reserva: string;
  canal: "online" | "presencial" | "telefonico";
  motivo?: string | null;
  estado: "pendiente" | "confirmada" | "cancelada" | "atendida";
  motivo_cancelacion?: string | null;
  mascota_nombre?: string;
  veterinario_nombre?: string;
  especialidad_nombre?: string;
}

export interface DetalleAtencion {
  id_atencion: number;
  id_servicio: number;
  nombre_servicio?: string;
  cantidad: number;
  valor_unitario: number;
  diagnostico?: string | null;
  tratamiento?: string | null;
}

export interface Atencion {
  id_atencion: number;
  nro_reserva: number;
  id_agenda: number;
  id_mascota: number;
  fecha: string;
  peso_actual: number | null;
  temperatura: number | null;
  observaciones: string | null;
  estado: "en_curso" | "cerrada";
  detalles: DetalleAtencion[];
}

export interface DetalleInsumo {
  id_atencion: number;
  id_servicio: number;
  id_insumo: number;
  nombre_insumo: string;
  cantidad: number;
  valor_unitario: number;
}

export interface RegistroCobro {
  id_cobro: number;
  id_atencion: number;
  fecha_registro: string;
  monto_total: number;
  medio_pago?: string | null;
  nro_comprobante_externo?: string | null;
  estado: "pendiente" | "pagado" | "anulado";
}

export interface ServicioClinico {
  id_servicio: number;
  codigo: string;
  nombre_servicio: string;
  valor_unitario: number;
  estado: "Activo" | "Inactivo";
}

export interface Insumo {
  id_insumo: number;
  codigo: string;
  nombre_insumo: string;
  unidad_medida: string;
  valor_unitario: number;
  stock_actual: number;
  stock_critico: number;
  estado: "Activo" | "Inactivo";
}

export interface DetalleSolicitud {
  id_solicitud: number;
  id_insumo: number;
  nombre_insumo: string;
  unidad_medida: string;
  cantidad: number;
}

export interface SolicitudInsumo {
  id_solicitud: number;
  id_veterinario: number;
  fecha: string;
  descripcion: string | null;
  estado: "pendiente" | "aprobada" | "rechazada" | "recibida";
  detalles: DetalleSolicitud[];
}
