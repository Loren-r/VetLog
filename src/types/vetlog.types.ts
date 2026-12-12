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
  // Campos útiles al hacer JOIN con especie
  especie?: Especie;
}

export interface Disponibilidad {
  id_agenda: number;
  id_veterinario: number;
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
}

export interface DetalleAtencion {
  id_atencion: number;
  id_servicio: number;
  cantidad: number;
  valor_unitario: number;
  diagnostico?: string | null;
  tratamiento?: string | null;
}