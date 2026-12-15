import { Pencil, X } from "lucide-react";
import type { Reserva } from "@/types/vetlog.types";
import { desglosarFechaTabla } from "../utils/dateFormatters";

interface AppointmentsTableProps {
  reservas: Reserva[];
  showActions: boolean;
  onModify: (nroReserva: number) => void;
  onCancel: (nroReserva: number) => void;
}

export function AppointmentsTable({
  reservas,
  showActions,
  onModify,
  onCancel,
}: AppointmentsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
      {reservas.length === 0 ? (
        <div className="p-10 text-center text-sm text-[#65726A]">
          No tienes citas en esta categoría.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0EAE1] text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Hora</th>
                <th className="px-6 py-4">Mascota</th>
                <th className="px-6 py-4">Veterinario</th>
                <th className="px-6 py-4">Estado</th>
                {showActions && <th className="px-6 py-4 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1] text-sm">
              {reservas.map((cita) => {
                const { diaMes, anio } = desglosarFechaTabla(cita.fecha);

                return (
                  <tr
                    key={`${cita.nro_reserva}-${cita.id_agenda}`}
                    className="transition-colors hover:bg-[#FAF6F2]/60"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="font-bold text-[#25372E]">{diaMes}</p>
                      <p className="text-xs text-[#65726A]">{anio}</p>
                    </td>

                    <td className="px-6 py-4 font-semibold whitespace-nowrap text-[#25372E]">
                      {cita.hora_inicio.slice(0, 5)}
                    </td>

                    <td className="px-6 py-4 font-semibold text-[#25372E]">
                      {cita.mascota_nombre}
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#25372E]">
                        {cita.veterinario_nombre}
                      </p>
                      <p className="text-xs text-[#65726A]">
                        {cita.especialidad_nombre}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          cita.estado === "confirmada"
                            ? "bg-emerald-50 text-emerald-700"
                            : cita.estado === "pendiente"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {cita.estado}
                      </span>
                    </td>

                    {showActions && (
                      <td className="px-6 py-4">
                        <div className="flex flex-col items-end gap-1.5 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() => onModify(cita.nro_reserva)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAE3D9] bg-white px-3 py-1.5 text-xs font-medium text-[#25372E] transition-colors hover:bg-[#FAF6F2]"
                          >
                            <Pencil className="size-3.5" />
                            <span>Modificar hora</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onCancel(cita.nro_reserva)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#65726A] transition-colors hover:bg-red-50 hover:text-red-700"
                          >
                            <X className="size-3.5" />
                            <span>Cancelar cita</span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="border-t border-[#F0EAE1] bg-[#FAF6F2]/50 px-6 py-3 text-xs text-[#65726A]">
        Todas las horas corresponden a la hora local de tu clínica.
      </div>
    </div>
  );
}