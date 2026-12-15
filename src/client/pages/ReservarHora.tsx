import { useState, type SyntheticEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  MOCK_DISPONIBILIDAD,
  MOCK_ESPECIALIDADES,
} from "@/mocks/client.mocks";
import { BookingFormCard } from "../components/BookingFormCard";
import { BookingSummaryCard } from "../components/BookingSummaryCard";
import { useClient } from "../context/ClientContext";

export default function ReservarHora() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { mascotas, reservas, agregarReserva, reprogramarReserva } =
    useClient();

  const reprogramarId = Number(searchParams.get("reprogramar"));
  const reservaAEditar = reprogramarId
    ? reservas.find((r) => r.nro_reserva === reprogramarId)
    : undefined;
  const isEditing = Boolean(reservaAEditar);

  const especialidadInicial =
    MOCK_ESPECIALIDADES.find(
      (e) => e.nombre_especialidad === reservaAEditar?.especialidad_nombre
    )?.id_especialidad ??
    MOCK_ESPECIALIDADES[0]?.id_especialidad ??
    1;

  const [petId, setPetId] = useState<number>(
    reservaAEditar?.id_mascota ?? mascotas[0]?.id_mascota ?? 1
  );
  const [especialidadId, setEspecialidadId] =
    useState<number>(especialidadInicial);
  const [fecha, setFecha] = useState<string>(
    reservaAEditar?.fecha ?? "2026-12-16"
  );
  const [selectedSlot, setSelectedSlot] = useState<string>(
    reservaAEditar?.hora_inicio ?? "11:30:00"
  );
  const [motivo, setMotivo] = useState<string>(reservaAEditar?.motivo ?? "");
  const [confirmada, setConfirmada] = useState<boolean>(false);

  const mascotaSeleccionada = mascotas.find((m) => m.id_mascota === petId);
  const especialidadSeleccionada = MOCK_ESPECIALIDADES.find(
    (e) => e.id_especialidad === especialidadId
  );

  const bloquesDelDia = MOCK_DISPONIBILIDAD.filter((d) => d.fecha === fecha);
  const bloquesAMostrar =
    bloquesDelDia.length > 0 ? bloquesDelDia : MOCK_DISPONIBILIDAD;
  const bloqueActivo = bloquesAMostrar.find(
    (b) => b.hora_inicio === selectedSlot
  );

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bloqueActivo) return;

    const payloadComun = {
      id_agenda: bloqueActivo.id_agenda,
      id_veterinario: bloqueActivo.id_veterinario,
      fecha,
      hora_inicio: bloqueActivo.hora_inicio,
      hora_termino: bloqueActivo.hora_termino,
      motivo,
      veterinario_nombre:
        bloqueActivo.veterinario_nombre ?? "Dra. Valentina Rojas",
      especialidad_nombre:
        especialidadSeleccionada?.nombre_especialidad ?? "Medicina general",
    };

    if (reservaAEditar) {
      reprogramarReserva({
        nro_reserva: reservaAEditar.nro_reserva,
        ...payloadComun,
      });
    } else {
      agregarReserva({
        id_mascota: petId,
        ...payloadComun,
      });
    }

    setConfirmada(true);
  };

  if (confirmada) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[#EAE3D9] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="size-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-[#25372E]">
          {isEditing
            ? "¡Hora reprogramada con éxito!"
            : "¡Hora reservada con éxito!"}
        </h2>
        <p className="mt-2 text-sm text-[#65726A]">
          {isEditing ? "Actualizamos la cita de " : "Agendamos a "}
          <strong className="text-[#25372E]">
            {mascotaSeleccionada?.nombre_mascota}
          </strong>{" "}
          para{" "}
          <strong className="text-[#25372E]">
            {especialidadSeleccionada?.nombre_especialidad}
          </strong>{" "}
          el <strong className="text-[#25372E]">{fecha}</strong> a las{" "}
          <strong className="text-[#25372E]">
            {selectedSlot.slice(0, 5)} hrs
          </strong>
          .
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {!isEditing && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmada(false)}
              className="h-11 flex-1 cursor-pointer rounded-xl border-[#E2DBD0]"
            >
              Agendar otra hora
            </Button>
          )}
          <Button
            type="button"
            onClick={() => navigate("/client/Citas")}
            className="h-11 flex-1 cursor-pointer rounded-xl bg-[#A84B21] text-white hover:bg-[#8E3D19]"
          >
            Ver Mis Citas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <BookingFormCard
        isEditing={isEditing}
        mascotas={mascotas}
        especialidades={MOCK_ESPECIALIDADES}
        bloques={bloquesAMostrar}
        petId={petId}
        especialidadId={especialidadId}
        fecha={fecha}
        selectedSlot={selectedSlot}
        motivo={motivo}
        onPetChange={setPetId}
        onEspecialidadChange={setEspecialidadId}
        onFechaChange={setFecha}
        onSlotChange={setSelectedSlot}
        onMotivoChange={setMotivo}
      />

      <BookingSummaryCard
        isEditing={isEditing}
        mascotaNombre={mascotaSeleccionada?.nombre_mascota ?? "Mascota"}
        especialidadNombre={
          especialidadSeleccionada?.nombre_especialidad ?? "Medicina general"
        }
        fecha={fecha}
        bloqueActivo={bloqueActivo}
        onCancelEdit={() => navigate("/client/Citas")}
      />
    </form>
  );
}