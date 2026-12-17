import { useState } from "react";
import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { ConsultaEnCurso } from "@/mocks/veterinario.mocks";
import type { ResultadoVetOperacion } from "../context/VeterinarioContext";

interface PatientFichaBannerProps {
  consulta: ConsultaEnCurso;
  onUpdateMedicalNotes?: (
    alergias: string,
    antecedentes: string,
  ) => ResultadoVetOperacion;
}

export function PatientFichaBanner({
  consulta,
  onUpdateMedicalNotes,
}: PatientFichaBannerProps) {
  const [editingNotes, setEditingNotes] = useState(false);
  const [alergias, setAlergias] = useState(consulta.alergias);
  const [antecedentes, setAntecedentes] = useState(consulta.antecedentes);
  const [feedback, setFeedback] = useState("");

  const handleOpenEdit = () => {
    setAlergias(consulta.alergias);
    setAntecedentes(consulta.antecedentes);
    setFeedback("");
    setEditingNotes(true);
  };

  const handleSaveNotes = () => {
    if (!onUpdateMedicalNotes) return;
    const res = onUpdateMedicalNotes(alergias, antecedentes);
    if (res.ok) {
      setEditingNotes(false);
      setFeedback(res.mensaje ?? "Ficha médica actualizada correctamente");
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="space-y-1 md:col-span-6">
          <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
            Paciente · Ficha {consulta.ficha_paciente}
          </p>
          <h2 className="text-2xl font-bold text-[#25372E]">
            {consulta.mascota_nombre}
          </h2>
          <p className="text-sm text-[#65726A]">{consulta.especie_raza_sexo}</p>
          <p className="text-xs text-[#65726A]">{consulta.edad_peso_chip}</p>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[#F0EAE1] pt-4 md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                Tutora
              </p>
              <p className="mt-1 text-base font-bold text-[#25372E]">
                {consulta.tutor_nombre}
              </p>
              <p className="mt-1 text-xs text-[#65726A]">
                {consulta.tutor_telefono}
              </p>
              <p className="text-xs text-[#65726A]">{consulta.tutor_correo}</p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <span className="rounded-xl bg-[#FAF6F2] px-3 py-1.5 text-xs font-medium text-[#65726A]">
                {consulta.alergias}
              </span>
              {onUpdateMedicalNotes && !editingNotes && (
                <button
                  type="button"
                  onClick={handleOpenEdit}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1 text-xs font-medium text-[#25372E] hover:bg-[#FAF6F2]"
                >
                  <Pencil className="size-3" />
                  <span>Editar alergias / antecedentes</span>
                </button>
              )}
            </div>
          </div>

          {consulta.antecedentes && !editingNotes && (
            <p className="text-xs text-[#65726A]">
              <strong className="text-[#25372E]">Antecedentes:</strong>{" "}
              {consulta.antecedentes}
            </p>
          )}
        </div>
      </div>

      {feedback && (
        <p className="flex items-center gap-1.5 rounded-xl bg-[#EEF3EF] px-3.5 py-2 text-xs font-medium text-[#25372E]">
          <Check className="size-3.5 text-emerald-700" />
          <span>{feedback}</span>
        </p>
      )}

      {editingNotes && (
        <div className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2]/70 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="vet-alergias">Alergias</Label>
              <input
                id="vet-alergias"
                type="text"
                value={alergias}
                onChange={(e) => setAlergias(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs text-[#25372E] outline-none focus:border-[#A84B21]"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="vet-antecedentes">Antecedentes</Label>
              <input
                id="vet-antecedentes"
                type="text"
                value={antecedentes}
                onChange={(e) => setAntecedentes(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs text-[#25372E] outline-none focus:border-[#A84B21]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingNotes(false)}
              className="h-9 cursor-pointer rounded-xl border-[#E2DBD0] text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleSaveNotes}
              className="h-9 cursor-pointer rounded-xl bg-[#25372E] px-4 text-xs font-semibold text-white"
            >
              Guardar ficha médica
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
