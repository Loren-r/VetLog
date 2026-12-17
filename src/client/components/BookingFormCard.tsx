import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  Disponibilidad,
  Especialidad,
  Mascota,
} from "@/types/vetlog.types";

const SELECT_CLASSES =
  "h-12 w-full rounded-xl border border-[#E2DBD0] bg-white px-4 text-sm text-[#25372E] outline-none transition-colors focus:border-[#A84B21] focus:ring-2 focus:ring-[#A84B21]/20 disabled:cursor-not-allowed disabled:bg-[#FAF6F2] disabled:text-[#65726A]";

interface BookingFormCardProps {
  isEditing: boolean;
  mascotas: Mascota[];
  especialidades: Especialidad[];
  bloques: Disponibilidad[];
  veterinarios: Array<{ id_veterinario: number; nombre: string }>;
  petId: number;
  especialidadId: number;
  veterinarioId: string;
  fecha: string;
  selectedSlot: string;
  motivo: string;
  onPetChange: (id: number) => void;
  onEspecialidadChange: (id: number) => void;
  onVeterinarioChange: (id: string) => void;
  onFechaChange: (fecha: string) => void;
  onSlotChange: (horaInicio: string) => void;
  onMotivoChange: (motivo: string) => void;
}

export function BookingFormCard({
  isEditing,
  mascotas,
  especialidades,
  bloques,
  veterinarios,
  petId,
  especialidadId,
  veterinarioId,
  fecha,
  selectedSlot,
  motivo,
  onPetChange,
  onEspecialidadChange,
  onVeterinarioChange,
  onFechaChange,
  onSlotChange,
  onMotivoChange,
}: BookingFormCardProps) {
  const today = new Date().toLocaleDateString("en-CA");

  return (
    <div className="space-y-5 rounded-2xl border border-[#EAE3D9] bg-white p-6 lg:col-span-7">
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
          {isEditing ? "Modificar Reserva" : "Nueva Reserva"}
        </p>
        <h2 className="mt-0.5 text-xl font-bold text-[#25372E]">
          {isEditing ? "Elige un nuevo horario" : "Un momento para su salud"}
        </h2>
        <p className="text-sm text-[#65726A]">
          {isEditing
            ? "Actualiza la fecha, especialidad o bloque disponible para esta cita."
            : "Elige cómo y cuándo quieres atenderle."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reserva-mascota">Mascota</Label>
          <select
            id="reserva-mascota"
            value={petId}
            disabled={isEditing}
            onChange={(e) => onPetChange(Number(e.target.value))}
            className={SELECT_CLASSES}
          >
            <option value="">Selecciona una mascota</option>
            {mascotas.map((m) => (
              <option key={m.id_mascota} value={m.id_mascota}>
                {m.nombre_mascota}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reserva-especialidad">Especialidad</Label>
          <select
            id="reserva-especialidad"
            value={especialidadId}
            onChange={(e) => onEspecialidadChange(Number(e.target.value))}
            className={SELECT_CLASSES}
          >
            {especialidades.map((esp) => (
              <option key={esp.id_especialidad} value={esp.id_especialidad}>
                {esp.nombre_especialidad}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="reserva-veterinario">Veterinario</Label>
          <select
            id="reserva-veterinario"
            value={veterinarioId}
            onChange={(e) => onVeterinarioChange(e.target.value)}
            className={SELECT_CLASSES}
          >
            <option value="">Todos los veterinarios</option>
            {veterinarios.map((veterinario) => (
              <option
                key={veterinario.id_veterinario}
                value={veterinario.id_veterinario}
              >
                {veterinario.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reserva-fecha">Fecha</Label>
        <Input
          id="reserva-fecha"
          type="date"
          min={today}
          value={fecha}
          onChange={(e) => onFechaChange(e.target.value)}
          className="h-12 rounded-xl border-[#E2DBD0] px-4"
          required
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label>Bloque horario</Label>
          <span className="text-xs text-[#65726A]">Horas disponibles</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {bloques.map((bloque) => {
            const isSelected = bloque.hora_inicio === selectedSlot;
            return (
              <button
                key={`${bloque.fecha}-${bloque.hora_inicio}`}
                type="button"
                onClick={() => onSlotChange(bloque.hora_inicio)}
                className={`flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-all ${
                  isSelected
                    ? "border-[#A84B21] bg-[#A84B21] text-white"
                    : "border-[#E2DBD0] bg-white text-[#25372E] hover:border-[#A84B21]/60"
                }`}
              >
                <span>{bloque.hora_inicio.slice(0, 5)}</span>
                {isSelected && <Check className="size-4" />}
              </button>
            );
          })}
        </div>
        {bloques.length === 0 && (
          <p role="status" className="text-sm text-[#65726A]">
            No hay horas disponibles para los filtros seleccionados
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reserva-motivo">
          {isEditing ? "Motivo de modificación *" : "Motivo de consulta (opcional)"}
        </Label>
        <Input
          id="reserva-motivo"
          placeholder={
            isEditing
              ? "Indica el motivo del cambio"
              : "Ej. Control preventivo, revisión de piel..."
          }
          value={motivo}
          onChange={(e) => onMotivoChange(e.target.value)}
          className="h-12 rounded-xl border-[#E2DBD0] px-4"
          required={isEditing}
        />
      </div>
    </div>
  );
}
