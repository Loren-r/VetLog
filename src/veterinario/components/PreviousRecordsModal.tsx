import { X } from "lucide-react";
import type { FichaAnterior } from "@/mocks/veterinario.mocks";

interface PreviousRecordsModalProps {
  mascotaNombre: string;
  fichas: FichaAnterior[];
  onClose: () => void;
}

export function PreviousRecordsModal({
  mascotaNombre,
  fichas,
  onClose,
}: PreviousRecordsModalProps) {
  // RF-26: Ordenado de más reciente a más antiguo, estrictamente solo lectura (RF-25)
  const fichasOrdenadas = [...fichas].sort(
    (a, b) => b.id_atencion - a.id_atencion,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
              Historial Clínico · Solo lectura
            </p>
            <h2 className="text-xl font-bold text-[#25372E]">
              Fichas anteriores de {mascotaNombre}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar historial"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#65726A] hover:bg-[#FAF6F2]"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {fichasOrdenadas.length === 0 ? (
            <p className="rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2]/70 p-6 text-center text-sm font-medium text-[#65726A]">
              La mascota no registra atenciones
            </p>
          ) : (
            fichasOrdenadas.map((ficha) => (
              <div
                key={ficha.id_atencion}
                className="space-y-2.5 rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2]/70 p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-[#25372E]">
                      {ficha.codigo_atencion}
                    </span>{" "}
                    <span className="text-xs text-[#65726A]">
                      · {ficha.fecha} · {ficha.veterinario}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#65726A]">
                  <strong className="text-[#25372E]">Motivo:</strong>{" "}
                  {ficha.motivo}
                </p>
                <p className="text-xs text-[#65726A]">
                  <strong className="text-[#25372E]">Diagnóstico:</strong>{" "}
                  {ficha.diagnostico}
                </p>
                <p className="text-xs text-[#65726A]">
                  <strong className="text-[#25372E]">Tratamiento:</strong>{" "}
                  {ficha.tratamiento}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
