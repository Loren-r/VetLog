import { Button } from "@/components/ui/button";
import type { Disponibilidad } from "@/types/vetlog.types";

interface BookingSummaryCardProps {
  isEditing: boolean;
  mascotaNombre: string;
  especialidadNombre: string;
  fecha: string;
  bloqueActivo?: Disponibilidad;
  puedeEnviar: boolean;
  onCancelEdit?: () => void;
}

export function BookingSummaryCard({
  isEditing,
  mascotaNombre,
  especialidadNombre,
  fecha,
  bloqueActivo,
  puedeEnviar,
  onCancelEdit,
}: BookingSummaryCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#EAE3D9] bg-white p-6 lg:col-span-5">
      <div className="space-y-4">
        <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
          {isEditing ? "Nuevo resumen de cita" : "Resumen de tu hora"}
        </p>

        <div className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2] p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-[#65726A]">Paciente</span>
            <span className="font-bold text-[#25372E]">{mascotaNombre}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#65726A]">Especialidad</span>
            <span className="font-semibold text-[#25372E]">
              {especialidadNombre}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#65726A]">Profesional</span>
            <span className="font-semibold text-[#25372E]">
              {bloqueActivo?.veterinario_nombre ?? "Dra. Valentina Rojas"}
            </span>
          </div>
          <div className="border-t border-[#EAE3D9] pt-3">
            <p className="font-bold text-[#25372E]">
              {mascotaNombre} · {especialidadNombre}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#A84B21]">
              {fecha} ·{" "}
              {bloqueActivo
                ? `${bloqueActivo.hora_inicio.slice(0, 5)}–${bloqueActivo.hora_termino.slice(0, 5)}`
                : "Selecciona un bloque"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        <Button
          type="submit"
          disabled={!puedeEnviar}
          className="h-12 w-full cursor-pointer rounded-xl bg-[#A84B21] text-base font-medium text-white hover:bg-[#8E3D19]"
        >
          {isEditing ? "Guardar nueva hora" : "Confirmar reserva"}
        </Button>

        {isEditing && onCancelEdit && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancelEdit}
            className="h-11 w-full cursor-pointer rounded-xl border-[#E2DBD0] text-sm"
          >
            Volver sin cambios
          </Button>
        )}

        <p className="text-center text-xs text-[#65726A]">
          Recibirás la confirmación en tu correo.
        </p>
      </div>
    </div>
  );
}