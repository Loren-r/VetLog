import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import type { ConsultaEnCurso } from "@/mocks/veterinario.mocks";
import type { ServicioClinico } from "@/types/vetlog.types";

interface ConsultationFormCardProps {
  consulta: ConsultaEnCurso;
  serviciosCatalogo?: ServicioClinico[];
  onChange: (
    campos: Partial<
      Pick<
        ConsultaEnCurso,
        "motivo_consulta" | "diagnostico" | "tratamiento" | "peso_actual"
      >
    >,
  ) => void;
  onAddService?: (idServicio: number) => void;
  onUpdateServiceQty?: (idServicio: number, delta: number) => void;
  onRemoveService?: (idServicio: number) => void;
  onOpenPreviousRecords: () => void;
}

const TEXTAREA_CLASSES =
  "w-full rounded-xl border border-[#E2DBD0] bg-[#FAF6F2]/60 p-3.5 text-sm text-[#25372E] outline-none transition-colors focus:border-[#A84B21] focus:bg-white disabled:cursor-not-allowed disabled:opacity-75";

export function ConsultationFormCard({
  consulta,
  serviciosCatalogo = [],
  onChange,
  onAddService,
  onUpdateServiceQty,
  onRemoveService,
  onOpenPreviousRecords,
}: ConsultationFormCardProps) {
  const isClosed = consulta.estado === "cerrada";
  const [selectedServiceId, setSelectedServiceId] = useState<number>(
    serviciosCatalogo[0]?.id_servicio ?? 1,
  );

  return (
    <section className="space-y-5 rounded-2xl border border-[#EAE3D9] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-[#25372E]">
          Registro de la consulta
        </h3>

        <button
          type="button"
          onClick={onOpenPreviousRecords}
          className="cursor-pointer rounded-xl border border-[#E2DBD0] bg-white px-4 py-2 text-xs font-semibold text-[#25372E] transition-colors hover:bg-[#FAF6F2]"
        >
          Ver fichas anteriores ({consulta.fichas_anteriores.length})
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="space-y-1.5 sm:col-span-3">
            <Label htmlFor="vet-motivo">Motivo de consulta</Label>
            <textarea
              id="vet-motivo"
              rows={2}
              disabled={isClosed}
              value={consulta.motivo_consulta}
              onChange={(e) => onChange({ motivo_consulta: e.target.value })}
              className={TEXTAREA_CLASSES}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="vet-peso">Peso actual (kg)</Label>
            <input
              id="vet-peso"
              type="number"
              step="0.1"
              min="0"
              disabled={isClosed}
              value={consulta.peso_actual}
              onChange={(e) =>
                onChange({
                  peso_actual:
                    e.target.value.trim() === ""
                      ? Number.NaN
                      : Number(e.target.value),
                })
              }
              className="h-11 w-full rounded-xl border border-[#E2DBD0] bg-[#FAF6F2]/60 px-3 text-sm text-[#25372E] outline-none focus:border-[#A84B21] focus:bg-white disabled:opacity-75"
            />
          </div>
        </div>

        {/* Servicios clínicos activos (RF-23 / RF-34) */}
        {serviciosCatalogo.length > 0 && onAddService && (
          <div className="space-y-2.5 rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2]/50 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Label htmlFor="vet-servicio-select">Servicios clínicos</Label>
              <div className="flex gap-2">
                <select
                  id="vet-servicio-select"
                  disabled={isClosed}
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(Number(e.target.value))}
                  className="h-9 rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs font-medium text-[#25372E] outline-none"
                >
                  {serviciosCatalogo.map((s) => (
                    <option key={s.id_servicio} value={s.id_servicio}>
                      {s.nombre_servicio} ($
                      {s.valor_unitario.toLocaleString("es-CL")})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={isClosed}
                  onClick={() => onAddService(selectedServiceId)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl bg-[#25372E] px-3 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Plus className="size-3.5" />
                  <span>Agregar servicio</span>
                </button>
              </div>
            </div>

            {consulta.servicios_usados.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {consulta.servicios_usados.map((srv) => (
                  <div
                    key={srv.id_servicio}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2DBD0] bg-white px-3 py-1.5 text-xs"
                  >
                    <span className="font-semibold text-[#25372E]">
                      {srv.nombre_servicio}
                    </span>
                    {onUpdateServiceQty && (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isClosed}
                          onClick={() =>
                            onUpdateServiceQty(srv.id_servicio, -1)
                          }
                          className="cursor-pointer p-0.5 text-[#65726A] disabled:opacity-40"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="font-bold">{srv.cantidad}</span>
                        <button
                          type="button"
                          disabled={isClosed}
                          onClick={() => onUpdateServiceQty(srv.id_servicio, 1)}
                          className="cursor-pointer p-0.5 text-[#65726A] disabled:opacity-40"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                    )}
                    {onRemoveService && (
                      <button
                        type="button"
                        disabled={isClosed}
                        onClick={() => onRemoveService(srv.id_servicio)}
                        className="cursor-pointer text-[#65726A] hover:text-red-700 disabled:opacity-40"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="vet-diagnostico">Diagnóstico</Label>
          <textarea
            id="vet-diagnostico"
            rows={2}
            disabled={isClosed}
            value={consulta.diagnostico}
            onChange={(e) => onChange({ diagnostico: e.target.value })}
            className={TEXTAREA_CLASSES}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="vet-tratamiento">Tratamiento</Label>
          <textarea
            id="vet-tratamiento"
            rows={3}
            disabled={isClosed}
            value={consulta.tratamiento}
            onChange={(e) => onChange({ tratamiento: e.target.value })}
            className={TEXTAREA_CLASSES}
          />
        </div>
      </div>
    </section>
  );
}
