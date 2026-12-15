import { useState } from "react";
import { ConsultationFormCard } from "../components/ConsultationFormCard";
import { ConsultationSuppliesCard } from "../components/ConsultationSuppliesCard";
import { PatientFichaBanner } from "../components/PatientFichaBanner";
import { PreviousRecordsModal } from "../components/PreviousRecordsModal";
import { useVeterinario } from "../context/VeterinarioContext";

export default function AtencionClinica() {
  const {
    consulta,
    insumos,
    hasUnsavedChanges,
    actualizarCamposConsulta,
    agregarInsumoConsulta,
    cambiarCantidadInsumoConsulta,
    quitarInsumoConsulta,
    guardarBorrador,
    finalizarAtencion,
    editarFichaAnterior,
  } = useVeterinario();

  const [showPreviousModal, setShowPreviousModal] = useState(false);

  return (
    <div className="space-y-6">
      <PatientFichaBanner consulta={consulta} />

      <ConsultationFormCard
        consulta={consulta}
        onChange={actualizarCamposConsulta}
        onOpenPreviousRecords={() => setShowPreviousModal(true)}
      />

      <ConsultationSuppliesCard
        catalogo={insumos}
        usados={consulta.insumos_usados}
        disabled={consulta.estado === "cerrada"}
        onAdd={agregarInsumoConsulta}
        onUpdateQty={cambiarCantidadInsumoConsulta}
        onRemove={quitarInsumoConsulta}
      />

      {/* Barra inferior de guardado y cierre de atención */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE3D9] bg-white px-6 py-4 sm:flex-row sm:items-center">
        <p className="text-xs font-medium text-[#65726A]">
          {consulta.estado === "cerrada"
            ? "Atención cerrada · Insumos descontados del inventario"
            : hasUnsavedChanges
              ? "Borrador · Cambios sin guardar"
              : "Borrador guardado correctamente"}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={consulta.estado === "cerrada"}
            onClick={guardarBorrador}
            className="h-11 cursor-pointer rounded-xl border border-[#E2DBD0] bg-white px-5 text-sm font-semibold text-[#25372E] transition-colors hover:bg-[#FAF6F2] disabled:opacity-50"
          >
            Guardar borrador
          </button>

          <button
            type="button"
            disabled={consulta.estado === "cerrada"}
            onClick={finalizarAtencion}
            className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#8E3D19] disabled:opacity-50"
          >
            {consulta.estado === "cerrada"
              ? "Atención finalizada"
              : "Finalizar atención"}
          </button>
        </div>
      </div>

      {showPreviousModal && (
        <PreviousRecordsModal
          mascotaNombre={consulta.mascota_nombre}
          fichas={consulta.fichas_anteriores}
          onSaveFicha={editarFichaAnterior}
          onClose={() => setShowPreviousModal(false)}
        />
      )}
    </div>
  );
}