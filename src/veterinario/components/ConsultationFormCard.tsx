import { Label } from "@/components/ui/label";
import type { ConsultaEnCurso } from "@/mocks/veterinario.mocks";

interface ConsultationFormCardProps {
  consulta: ConsultaEnCurso;
  onChange: (
    campos: Partial<
      Pick<ConsultaEnCurso, "motivo_consulta" | "diagnostico" | "tratamiento">
    >,
  ) => void;
  onOpenPreviousRecords: () => void;
}

const TEXTAREA_CLASSES =
  "w-full rounded-xl border border-[#E2DBD0] bg-[#FAF6F2]/60 p-3.5 text-sm text-[#25372E] outline-none transition-colors focus:border-[#A84B21] focus:bg-white disabled:cursor-not-allowed disabled:opacity-75";

export function ConsultationFormCard({
  consulta,
  onChange,
  onOpenPreviousRecords,
}: ConsultationFormCardProps) {
  const isClosed = consulta.estado === "cerrada";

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
          Ver / editar fichas anteriores ({consulta.fichas_anteriores.length})
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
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
