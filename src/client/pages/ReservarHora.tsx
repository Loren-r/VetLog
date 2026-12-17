import { useEffect, useState, type SyntheticEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getHoyISOLocal } from "@/lib/date";
import { MOCK_ESPECIALIDADES } from "@/mocks/client.mocks";
import { BookingFormCard } from "../components/BookingFormCard";
import { BookingSummaryCard } from "../components/BookingSummaryCard";
import { useClient } from "../context/ClientContext";

export default function ReservarHora() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    mascotas,
    reservas,
    obtenerBloquesDisponibles,
    agregarReserva,
    reprogramarReserva,
  } = useClient();

  const reprogramarId = Number(searchParams.get("reprogramar"));
  const hasReprogramParam = searchParams.has("reprogramar");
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
    reservaAEditar?.id_mascota ?? mascotas[0]?.id_mascota ?? 0
  );
  const [especialidadId, setEspecialidadId] =
    useState<number>(especialidadInicial);
  const [veterinarioId, setVeterinarioId] = useState<string>(
    reservaAEditar?.id_veterinario
      ? String(reservaAEditar.id_veterinario)
      : "",
  );
  const [fecha, setFecha] = useState<string>(
    reservaAEditar?.fecha ?? getHoyISOLocal()
  );
  const [selectedSlot, setSelectedSlot] = useState<string>(
    reservaAEditar?.hora_inicio ?? ""
  );
  const [motivo, setMotivo] = useState<string>("");
  const [confirmada, setConfirmada] = useState<boolean>(false);
  const [error, setError] = useState("");

  const mascotaSeleccionada = mascotas.find((m) => m.id_mascota === petId);
  const especialidadSeleccionada = MOCK_ESPECIALIDADES.find(
    (e) => e.id_especialidad === especialidadId
  );

  const bloquesCandidatos =
    fecha < getHoyISOLocal()
      ? []
      : obtenerBloquesDisponibles({
          fecha,
          id_especialidad: especialidadId,
          ignorarReserva: reservaAEditar?.nro_reserva,
        });
  const veterinarios = [
    ...new Map(
      bloquesCandidatos.map((bloque) => [
        bloque.id_veterinario,
        {
          id_veterinario: bloque.id_veterinario,
          nombre: bloque.veterinario_nombre ?? `Veterinario #${bloque.id_veterinario}`,
        },
      ]),
    ).values(),
  ];
  const bloquesAMostrar = bloquesCandidatos.filter(
    (bloque) =>
      !veterinarioId || String(bloque.id_veterinario) === veterinarioId,
  );
  const bloqueActivo =
    bloquesAMostrar.find((b) => b.hora_inicio === selectedSlot) ??
    bloquesAMostrar[0];

  useEffect(() => {
    if (!bloquesAMostrar.some((bloque) => bloque.hora_inicio === selectedSlot)) {
      setSelectedSlot(bloquesAMostrar[0]?.hora_inicio ?? "");
    }
  }, [bloquesAMostrar, selectedSlot]);

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!mascotaSeleccionada) {
      setError("Debe seleccionar una mascota");
      return;
    }
    if (fecha < getHoyISOLocal()) {
      setError("No se pueden reservar fechas anteriores a la fecha actual");
      return;
    }
    if (isEditing && !motivo.trim()) {
      setError("Debe indicar el motivo");
      return;
    }
    if (!bloqueActivo) {
      setError("El horario seleccionado ya no está disponible");
      return;
    }

    const payloadComun = {
      id_agenda: bloqueActivo.id_agenda,
      id_veterinario: bloqueActivo.id_veterinario,
      id_especialidad: especialidadId,
      fecha,
      hora_inicio: bloqueActivo.hora_inicio,
      hora_termino: bloqueActivo.hora_termino,
      motivo,
      veterinario_nombre:
        bloqueActivo.veterinario_nombre ?? "Dra. Valentina Rojas",
      especialidad_nombre:
        especialidadSeleccionada?.nombre_especialidad ?? "Medicina general",
    };

    let resultado;
    if (reservaAEditar) {
      resultado = reprogramarReserva({
        nro_reserva: reservaAEditar.nro_reserva,
        ...payloadComun,
        motivo,
      });
    } else {
      resultado = agregarReserva({
        id_mascota: petId,
        ...payloadComun,
      });
    }

    if (!resultado.ok) {
      setError(resultado.error ?? "El horario seleccionado ya no está disponible");
      return;
    }
    setConfirmada(true);
  };

  if (
    hasReprogramParam &&
    (!reservaAEditar ||
      !["confirmada", "pendiente"].includes(reservaAEditar.estado))
  ) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        {!reservaAEditar
          ? "No tiene permisos para esta acción"
          : "Solo se pueden modificar o cancelar reservas vigentes"}
      </p>
    );
  }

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
        <p role="status" className="mt-2 text-sm text-emerald-700">
          {isEditing ? "Reserva modificada correctamente" : "Reserva confirmada"}
        </p>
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
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 lg:col-span-12"
        >
          {error}
        </p>
      )}
      {fecha < getHoyISOLocal() && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 lg:col-span-12"
        >
          La fecha no puede ser anterior a la fecha actual
        </p>
      )}
      <BookingFormCard
        isEditing={isEditing}
        mascotas={mascotas}
        especialidades={MOCK_ESPECIALIDADES}
        bloques={bloquesAMostrar}
        veterinarios={veterinarios}
        petId={petId}
        especialidadId={especialidadId}
        veterinarioId={veterinarioId}
        fecha={fecha}
        selectedSlot={selectedSlot}
        motivo={motivo}
        onPetChange={setPetId}
        onEspecialidadChange={(id) => {
          setEspecialidadId(id);
          setSelectedSlot("");
        }}
        onVeterinarioChange={(id) => {
          setVeterinarioId(id);
          setSelectedSlot("");
        }}
        onFechaChange={(nuevaFecha) => {
          setFecha(nuevaFecha);
          setSelectedSlot("");
          setError(
            nuevaFecha < getHoyISOLocal()
              ? "La fecha no puede ser anterior a la fecha actual"
              : "",
          );
        }}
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
        puedeEnviar={!mascotaSeleccionada || Boolean(bloqueActivo)}
        onCancelEdit={() => navigate("/client/Citas")}
      />
    </form>
  );
}