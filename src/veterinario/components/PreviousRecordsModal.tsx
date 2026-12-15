import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FichaAnterior } from "@/mocks/veterinario.mocks";

interface PreviousRecordsModalProps {
  mascotaNombre: string;
  fichas: FichaAnterior[];
  onSaveFicha: (ficha: FichaAnterior) => void;
  onClose: () => void;
}

export function PreviousRecordsModal({
  mascotaNombre,
  fichas,
  onSaveFicha,
  onClose,
}: PreviousRecordsModalProps) {
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [diagnosticoEdit, setDiagnosticoEdit] = useState("");
  const [tratamientoEdit, setTratamientoEdit] = useState("");

  const iniciarEdicion = (ficha: FichaAnterior) => {
    setEditandoId(ficha.id_atencion);
    setDiagnosticoEdit(ficha.diagnostico);
    setTratamientoEdit(ficha.tratamiento);
  };

  const guardarEdicion = (ficha: FichaAnterior) => {
    onSaveFicha({
      ...ficha,
      diagnostico: diagnosticoEdit,
      tratamiento: tratamientoEdit,
    });
    setEditandoId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
              Historial Clínico
            </p>
            <h2 className="text-xl font-bold text-[#25372E]">
              Fichas anteriores de {mascotaNombre}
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

        <div className="mt-5 space-y-4">
          {fichas.map((ficha) => {
            const isEditing = editandoId === ficha.id_atencion;
            return (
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

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => iniciarEdicion(ficha)}
                      className="cursor-pointer rounded-lg border border-[#E2DBD0] bg-white px-3 py-1 text-xs font-semibold text-[#25372E] hover:bg-[#FAF6F2]"
                    >
                      Editar nota
                    </button>
                  )}
                </div>

                <p className="text-xs text-[#65726A]">
                  <strong className="text-[#25372E]">Motivo:</strong>{" "}
                  {ficha.motivo}
                </p>

                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={diagnosticoEdit}
                      onChange={(e) => setDiagnosticoEdit(e.target.value)}
                      className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      value={tratamientoEdit}
                      onChange={(e) => setTratamientoEdit(e.target.value)}
                      className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditandoId(null)}
                        className="h-8 cursor-pointer rounded-lg text-xs"
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="button"
                        onClick={() => guardarEdicion(ficha)}
                        className="h-8 cursor-pointer rounded-lg bg-[#A84B21] text-xs text-white"
                      >
                        Guardar cambios
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-[#65726A]">
                      <strong className="text-[#25372E]">Diagnóstico:</strong>{" "}
                      {ficha.diagnostico}
                    </p>
                    <p className="text-xs text-[#65726A]">
                      <strong className="text-[#25372E]">Tratamiento:</strong>{" "}
                      {ficha.tratamiento}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}