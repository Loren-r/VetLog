import { ArrowRight } from "lucide-react";
import type { CitaRecepcion } from "@/mocks/recepcionista.mocks";

interface AgendaTableProps {
  citas: CitaRecepcion[];
  selectedAtencionId: number | null;
  onSelectAtencion: (idAtencion: number) => void;
  onConfirmarLlegada: (nroReserva: number) => void;
  onMarcarNoAsiste: (nroReserva: number) => void;
  onModificar: (cita: CitaRecepcion) => void;
  onCancelar: (nroReserva: number) => void;
}

const BADGE_STYLES: Record<
  CitaRecepcion["estado_operativo"],
  { label: string; className: string }
> = {
  finalizada: {
    label: "Finalizada",
    className: "bg-[#F3EFEA] text-[#65726A]",
  },
  en_espera: {
    label: "En espera",
    className: "bg-[#F6E3D7] text-[#A84B21]",
  },
  confirmada: {
    label: "Confirmada",
    className: "bg-emerald-50 text-emerald-700",
  },
  cancelada: {
    label: "Cancelada",
    className: "bg-red-50 text-red-700",
  },
  llegada_confirmada: {
    label: "Llegada confirmada",
    className: "bg-blue-50 text-blue-700",
  },
  no_asiste: {
    label: "No asiste",
    className: "bg-red-50 text-red-700",
  },
};

export function AgendaTable({
  citas,
  selectedAtencionId,
  onSelectAtencion,
  onConfirmarLlegada,
  onMarcarNoAsiste,
  onModificar,
  onCancelar,
}: AgendaTableProps) {
  const citaSeleccionada = citas.find(
    (c) => c.id_atencion && c.id_atencion === selectedAtencionId,
  );

  const primeraHora = citas[0]?.hora_inicio.slice(0, 5) ?? "09:00";
  const ultimaHora = citas.at(-1)?.hora_termino.slice(0, 5) ?? "17:30";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
      {citas.length === 0 ? (
        <div className="p-10 text-center text-sm text-[#65726A]">
          No hay citas registradas para los filtros seleccionados.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                <th className="px-5 py-3.5">Hora</th>
                <th className="px-5 py-3.5">Paciente / Atención</th>
                <th className="px-5 py-3.5">Veterinario</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1] text-sm">
              {citas.map((cita) => {
                const isSelected =
                  Boolean(cita.id_atencion) &&
                  cita.id_atencion === selectedAtencionId;
                const badge = BADGE_STYLES[cita.estado_operativo];

                return (
                  <tr
                    key={cita.nro_reserva}
                    onClick={() => {
                      if (cita.id_atencion) {
                        onSelectAtencion(cita.id_atencion);
                      }
                    }}
                    className={`transition-colors ${
                      isSelected
                        ? "border-l-4 border-l-[#A84B21] bg-[#FAF0E8]/80"
                        : "hover:bg-[#FAF6F2]/60"
                    } ${cita.id_atencion ? "cursor-pointer" : ""}`}
                  >
                    {/* Hora */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-bold text-[#25372E]">
                        {cita.hora_inicio.slice(0, 5)}
                      </p>
                      <p className="text-xs text-[#65726A]">
                        {cita.hora_termino.slice(0, 5)}
                      </p>
                    </td>

                    {/* Paciente / Atención */}
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#25372E]">
                        {cita.mascota_nombre}
                      </p>
                      <p className="text-xs text-[#65726A]">
                        {cita.especialidad_nombre} · {cita.tutor_nombre}
                      </p>
                    </td>

                    {/* Veterinario */}
                    <td className="px-5 py-3.5 text-xs font-semibold whitespace-nowrap text-[#25372E]">
                      {cita.veterinario_nombre}
                    </td>

                    {/* Estado */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td
                      className="px-5 py-3.5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {cita.estado_operativo === "finalizada" &&
                        cita.id_atencion && (
                          <button
                            type="button"
                            onClick={() => onSelectAtencion(cita.id_atencion!)}
                            className={`inline-flex cursor-pointer items-center gap-1 text-xs font-semibold transition-colors ${
                              isSelected
                                ? "text-[#A84B21]"
                                : "text-[#65726A] hover:text-[#25372E]"
                            }`}
                          >
                            <span>
                              {isSelected
                                ? "Cobro seleccionado"
                                : "Ver detalle"}
                            </span>
                            {!isSelected && <ArrowRight className="size-3" />}
                          </button>
                        )}

                      {(cita.estado_operativo === "confirmada" ||
                        cita.estado_operativo === "en_espera") && (
                        <div className="inline-flex items-center gap-2">
                          {cita.estado_operativo === "confirmada" && (
                            <button
                              type="button"
                              onClick={() => onConfirmarLlegada(cita.nro_reserva)}
                              className="cursor-pointer rounded-lg bg-[#FAF6F2] px-2.5 py-1 text-xs font-medium text-[#A84B21] hover:bg-[#F6E3D7]"
                            >
                              Confirmar llegada
                            </button>
                          )}
                          {new Date(
                            `${cita.fecha}T${cita.hora_inicio}`,
                          ).getTime() <= Date.now() && (
                              <button
                                type="button"
                                onClick={() => onMarcarNoAsiste(cita.nro_reserva)}
                                className="cursor-pointer rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                              >
                                No asiste
                              </button>
                            )}
                          <button
                            type="button"
                            onClick={() => onModificar(cita)}
                            className="cursor-pointer rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1 text-xs font-medium text-[#25372E] hover:bg-[#FAF6F2]"
                          >
                            Modificar
                          </button>
                          <button
                            type="button"
                            onClick={() => onCancelar(cita.nro_reserva)}
                            className="cursor-pointer px-1.5 py-1 text-xs font-medium text-[#65726A] hover:text-red-700"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pie de la tabla */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EAE1] bg-[#FAF6F2]/50 px-5 py-3 text-xs text-[#65726A]">
        <span>
          {citas.length} {citas.length === 1 ? "cita" : "citas"} · Jornada de{" "}
          {primeraHora} a {ultimaHora}
        </span>

        {citaSeleccionada && (
          <span className="font-semibold text-[#A84B21]">
            ● Detalle de {citaSeleccionada.mascota_nombre} seleccionado
          </span>
        )}
      </div>
    </div>
  );
}
