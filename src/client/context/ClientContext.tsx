import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  MOCK_CLIENT_USER,
  MOCK_MASCOTAS,
  MOCK_RESERVAS,
} from "@/mocks/client.mocks";
import type { Mascota, Reserva } from "@/types/vetlog.types";

export interface NuevaMascotaInput {
  nombre_mascota: string;
  especie: "perro" | "gato";
  raza: string;
  sexo: "macho" | "hembra";
  fecha_nacimiento: string;
  color?: string;
  nro_chip?: string;
}

export interface NuevaReservaInput {
  id_agenda: number;
  id_veterinario: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  id_mascota: number;
  motivo?: string;
  veterinario_nombre: string;
  especialidad_nombre: string;
}

interface ClientContextValue {
  mascotas: Mascota[];
  reservas: Reserva[];
  agregarMascota: (data: NuevaMascotaInput) => Mascota;
  agregarReserva: (data: NuevaReservaInput) => void;
  cancelarReserva: (nroReserva: number) => void;
  reprogramarReserva: (data: ReprogramarReservaInput) => void;
}

const ClientContext = createContext<ClientContextValue | null>(null);

const STORAGE_MASCOTAS = "vetlog_client_mascotas";
const STORAGE_RESERVAS = "vetlog_client_reservas";

export function ClientProvider({ children }: { children: ReactNode }) {
  const [mascotas, setMascotas] = useState<Mascota[]>(() => {
    const saved = localStorage.getItem(STORAGE_MASCOTAS);
    return saved ? (JSON.parse(saved) as Mascota[]) : MOCK_MASCOTAS;
  });

  const [reservas, setReservas] = useState<Reserva[]>(() => {
    const saved = localStorage.getItem(STORAGE_RESERVAS);
    return saved ? (JSON.parse(saved) as Reserva[]) : MOCK_RESERVAS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_MASCOTAS, JSON.stringify(mascotas));
  }, [mascotas]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RESERVAS, JSON.stringify(reservas));
  }, [reservas]);

  const agregarMascota = (data: NuevaMascotaInput): Mascota => {
    const nextId =
      mascotas.reduce((max, m) => Math.max(max, m.id_mascota), 0) + 1;
    const today = new Date().toLocaleDateString("en-CA");

    const nueva: Mascota = {
      id_mascota: nextId,
      id_especie: data.especie === "perro" ? 1 : 2,
      nombre_mascota: data.nombre_mascota.trim(),
      sexo: data.sexo,
      fecha_nacimiento: data.fecha_nacimiento,
      color: data.color?.trim() || null,
      nro_chip: data.nro_chip?.trim() || null,
      estado: "Activo",
      fecha_registro: today,
      especie: {
        id_especie: data.especie === "perro" ? 1 : 2,
        nombre_especie: data.especie,
        raza: data.raza.trim() || "Mestizo",
      },
    };

    setMascotas((prev) => [...prev, nueva]);
    return nueva;
  };

  const agregarReserva = (data: NuevaReservaInput) => {
    const nextNro =
      reservas.reduce((max, r) => Math.max(max, r.nro_reserva), 0) + 1;
    const mascota = mascotas.find((m) => m.id_mascota === data.id_mascota);

    const nueva: Reserva = {
      nro_reserva: nextNro,
      id_agenda: data.id_agenda,
      id_veterinario: data.id_veterinario,
      fecha: data.fecha,
      hora_inicio: data.hora_inicio,
      hora_termino: data.hora_termino,
      id_cliente: MOCK_CLIENT_USER.cliente.id_cliente,
      id_mascota: data.id_mascota,
      fecha_reserva: new Date().toISOString(),
      canal: "online",
      motivo: data.motivo?.trim() || null,
      estado: "confirmada",
      mascota_nombre: mascota?.nombre_mascota ?? "Mascota",
      veterinario_nombre: data.veterinario_nombre,
      especialidad_nombre: data.especialidad_nombre,
    };

    setReservas((prev) => [...prev, nueva]);
  };

  const cancelarReserva = (nroReserva: number) => {
    setReservas((prev) =>
      prev.map((r) =>
        r.nro_reserva === nroReserva
          ? {
              ...r,
              estado: "cancelada",
              motivo_cancelacion:
                "Cancelada por el cliente desde el portal web",
            }
          : r,
      ),
    );
  };

  const reprogramarReserva = (data: ReprogramarReservaInput) => {
    setReservas((prev) =>
      prev.map((r) =>
        r.nro_reserva === data.nro_reserva
          ? {
              ...r,
              id_agenda: data.id_agenda,
              id_veterinario: data.id_veterinario,
              fecha: data.fecha,
              hora_inicio: data.hora_inicio,
              hora_termino: data.hora_termino,
              motivo: data.motivo?.trim() || r.motivo,
              veterinario_nombre: data.veterinario_nombre,
              especialidad_nombre: data.especialidad_nombre,
              estado: "confirmada",
            }
          : r,
      ),
    );
  };

  return (
    <ClientContext.Provider
      value={{
        mascotas,
        reservas,
        agregarMascota,
        agregarReserva,
        reprogramarReserva,
        cancelarReserva,
      }}
    >
      {children}
    </ClientContext.Provider>
  );
}

export interface ReprogramarReservaInput {
  nro_reserva: number;
  id_agenda: number;
  id_veterinario: number;
  fecha: string;
  hora_inicio: string;
  hora_termino: string;
  motivo?: string;
  veterinario_nombre: string;
  especialidad_nombre: string;
}

export function useClient() {
  const ctx = useContext(ClientContext);
  if (!ctx) {
    throw new Error("useClient debe usarse dentro de ClientProvider");
  }
  return ctx;
}
