import { useState, type SyntheticEvent } from "react";
import { X } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MOCK_ESPECIALIDADES } from "@/mocks/client.mocks";
import {
  MOCK_VETERINARIOS_RECEP,
  type CitaRecepcion,
  type TutorConMascotas,
} from "@/mocks/recepcionista.mocks";
import type {
  NuevaCitaRecepcionInput,
  ResultadoRecepcion,
} from "../context/RecepcionistaContext";
import { useRecepcionista } from "../context/RecepcionistaContext";

const SELECT_CLASSES =
  "h-11 w-full rounded-xl border border-[#E2DBD0] bg-white px-3.5 text-sm text-[#25372E] outline-none focus:border-[#A84B21]";

interface NewReceptionBookingModalProps {
  tutores: TutorConMascotas[];
  fechaPorDefecto: string;
  citaAEditar?: CitaRecepcion | null;
  onClose: () => void;
  onCreate: (data: NuevaCitaRecepcionInput) => ResultadoRecepcion;
  onUpdate: (
    nroReserva: number,
    fecha: string,
    horaInicio: string,
    horaTermino: string,
    motivo: string,
  ) => ResultadoRecepcion;
}

export function NewReceptionBookingModal({
  tutores,
  fechaPorDefecto,
  citaAEditar,
  onClose,
  onCreate,
  onUpdate,
}: NewReceptionBookingModalProps) {
  const { obtenerBloquesDisponibles } = useRecepcionista();
  const isEditing = Boolean(citaAEditar);

  const [clienteId, setClienteId] = useState<number>(
    citaAEditar?.id_cliente ?? tutores[0]?.id_cliente ?? 3,
  );
  const tutorActual = tutores.find((t) => t.id_cliente === clienteId);

  const [mascotaId, setMascotaId] = useState<number>(
    citaAEditar?.id_mascota ?? tutorActual?.mascotas[0]?.id_mascota ?? 3,
  );
  const [vetId, setVetId] = useState<number>(
    citaAEditar?.id_veterinario ?? 20,
  );
  const [especialidad, setEspecialidad] = useState<string>(
    citaAEditar?.especialidad_nombre ?? "Consulta general",
  );
  const [fecha, setFecha] = useState<string>(
    citaAEditar?.fecha ?? fechaPorDefecto,
  );
  const [horaInicio, setHoraInicio] = useState<string>(
    citaAEditar?.hora_inicio ?? "",
  );
  const [canal, setCanal] = useState<"presencial" | "telefónica">(
    citaAEditar?.canal === "telefonico" ||
      citaAEditar?.canal === "telefónica"
      ? "telefónica"
      : "presencial",
  );
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");
  const bloquesDisponibles = obtenerBloquesDisponibles(
    vetId,
    fecha,
    citaAEditar?.nro_reserva,
  );
  const bloqueSeleccionado =
    bloquesDisponibles.find((bloque) =>
      bloque.hora_inicio.startsWith(horaInicio.slice(0, 5)),
    ) ?? bloquesDisponibles[0];

  const handleClienteChange = (nuevoClienteId: number) => {
    setClienteId(nuevoClienteId);
    const encontrado = tutores.find((t) => t.id_cliente === nuevoClienteId);
    if (encontrado?.mascotas[0]) {
      setMascotaId(encontrado.mascotas[0].id_mascota);
    }
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (citaAEditar) {
      const resultado = onUpdate(
        citaAEditar.nro_reserva,
        fecha,
        bloqueSeleccionado?.hora_inicio ?? horaInicio,
        bloqueSeleccionado?.hora_termino ?? citaAEditar.hora_termino,
        motivo,
      );
      if (!resultado.ok) {
        setError(resultado.error ?? "No se pudo modificar la reserva");
        return;
      }
      onClose();
      return;
    }

    if (!bloqueSeleccionado) {
      setError("El horario seleccionado ya no está disponible");
      return;
    }

    const mascota = tutorActual?.mascotas.find(
      (m) => m.id_mascota === mascotaId,
    );
    const veterinario = MOCK_VETERINARIOS_RECEP.find(
      (v) => v.id_veterinario === vetId,
    );

    if (!tutorActual) {
      setError("El cliente no está registrado");
      return;
    }
    if (!mascota) {
      setError("Debe seleccionar una mascota");
      return;
    }
    if (!veterinario) {
      setError("El horario seleccionado ya no está disponible");
      return;
    }

    const resultado = onCreate({
      id_cliente: tutorActual.id_cliente,
      id_mascota: mascota.id_mascota,
      mascota_nombre: mascota.nombre_mascota,
      tutor_nombre: tutorActual.nombre_completo,
      tutor_telefono: tutorActual.telefono1,
      id_veterinario: veterinario.id_veterinario,
      veterinario_nombre: veterinario.nombre,
      especialidad_nombre: especialidad,
      fecha,
      hora_inicio: bloqueSeleccionado.hora_inicio,
      hora_termino: bloqueSeleccionado.hora_termino,
      canal,
    });
    if (!resultado.ok) {
      setError(resultado.error ?? "No se pudo registrar la reserva");
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
              {isEditing ? "Reprogramar Hora" : "Agendar en Recepción"}
            </p>
            <h2 className="text-xl font-bold text-[#25372E]">
              {isEditing
                ? `Modificar cita de ${citaAEditar?.mascota_nombre}`
                : "Nueva hora presencial o telefónica"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#65726A] hover:bg-[#FAF6F2]"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
              {error === "El cliente no está registrado" && (
                <>
                  {" "}
                  <Link
                    to="/recepcionista/GestionPacientes"
                    onClick={onClose}
                    className="font-semibold underline"
                  >
                    Registrar cliente
                  </Link>
                </>
              )}
            </p>
          )}
          {!isEditing && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="recep-tutor">Tutor</Label>
                <select
                  id="recep-tutor"
                  value={clienteId}
                  onChange={(e) => handleClienteChange(Number(e.target.value))}
                  className={SELECT_CLASSES}
                >
                  {tutores.map((t) => (
                    <option key={t.id_cliente} value={t.id_cliente}>
                      {t.nombre_completo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="recep-mascota">Mascota</Label>
                <select
                  id="recep-mascota"
                  value={mascotaId}
                  onChange={(e) => setMascotaId(Number(e.target.value))}
                  className={SELECT_CLASSES}
                >
                  {(tutorActual?.mascotas ?? []).map((m) => (
                    <option key={m.id_mascota} value={m.id_mascota}>
                      {m.nombre_mascota}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="recep-vet">Veterinario</Label>
              <select
                id="recep-vet"
                disabled={isEditing}
                value={vetId}
                onChange={(e) => {
                  setVetId(Number(e.target.value));
                  setHoraInicio("");
                }}
                className={SELECT_CLASSES}
              >
                {MOCK_VETERINARIOS_RECEP.map((v) => (
                  <option key={v.id_veterinario} value={v.id_veterinario}>
                    {v.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="recep-esp">Especialidad</Label>
              <select
                id="recep-esp"
                disabled={isEditing}
                value={especialidad}
                onChange={(e) => setEspecialidad(e.target.value)}
                className={SELECT_CLASSES}
              >
                {MOCK_ESPECIALIDADES.map((e) => (
                  <option key={e.id_especialidad} value={e.nombre_especialidad}>
                    {e.nombre_especialidad}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="recep-fecha">Fecha</Label>
              <Input
                id="recep-fecha"
                type="date"
                value={fecha}
                onChange={(e) => {
                  setFecha(e.target.value);
                  setHoraInicio("");
                }}
                className="h-11 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="recep-hora">Bloque</Label>
              <select
                id="recep-hora"
                value={bloqueSeleccionado?.hora_inicio ?? ""}
                onChange={(e) => setHoraInicio(e.target.value)}
                className={SELECT_CLASSES}
              >
                {bloquesDisponibles.map((b) => (
                  <option key={b.id_bloque} value={b.hora_inicio}>
                    {b.hora_inicio.slice(0, 5)} – {b.hora_termino.slice(0, 5)}
                  </option>
                ))}
              </select>
              {bloquesDisponibles.length === 0 && (
                <p className="text-xs text-[#65726A]">
                  No hay bloques libres en agendas aprobadas para esta fecha.
                </p>
              )}
            </div>

            {!isEditing && (
              <div className="space-y-1.5">
                <Label htmlFor="recep-canal">Canal</Label>
                <select
                  id="recep-canal"
                  value={canal}
                  onChange={(e) =>
                    setCanal(e.target.value as "presencial" | "telefónica")
                  }
                  className={SELECT_CLASSES}
                >
                  <option value="presencial">Presencial</option>
                  <option value="telefónica">Telefónico</option>
                </select>
              </div>
            )}
          </div>

          {isEditing && (
            <div className="space-y-1.5">
              <Label htmlFor="recep-motivo">Motivo de modificación *</Label>
              <Input
                id="recep-motivo"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-xl border-[#E2DBD0]"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-white hover:bg-[#8E3D19]"
            >
              {isEditing ? "Guardar cambios" : "Confirmar cita"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
