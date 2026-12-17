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
    serviciosCatalogo,
    hasUnsavedChanges,
    actualizarCamposConsulta,
    agregarServicioConsulta,
    cambiarCantidadServicioConsulta,
    quitarServicioConsulta,
    agregarInsumoConsulta,
    cambiarCantidadInsumoConsulta,
    quitarInsumoConsulta,
    guardarBorrador,
    finalizarAtencion,
    actualizarAlergiasAntecedentes,
  } = useVeterinario();

  const [showPreviousModal, setShowPreviousModal] = useState(false);
  const [errorAtencion, setErrorAtencion] = useState("");
  const [mensajeOk, setMensajeOk] = useState("");

  const handleFinalizar = () => {
    setErrorAtencion("");
    setMensajeOk("");
    const res = finalizarAtencion();
    if (!res.ok) {
      setErrorAtencion(res.error ?? "No se pudo finalizar la atención.");
      return;
    }
    setMensajeOk(res.mensaje ?? "Ficha registrada correctamente");
  };

  return (
    <div className="space-y-6">
      <PatientFichaBanner
        consulta={consulta}
        onUpdateMedicalNotes={actualizarAlergiasAntecedentes}
      />

      <ConsultationFormCard
        consulta={consulta}
        serviciosCatalogo={serviciosCatalogo}
        onChange={(campos) => {
          setErrorAtencion("");
          actualizarCamposConsulta(campos);
        }}
        onAddService={(id) => {
          setErrorAtencion("");
          agregarServicioConsulta(id);
        }}
        onUpdateServiceQty={cambiarCantidadServicioConsulta}
        onRemoveService={quitarServicioConsulta}
        onOpenPreviousRecords={() => setShowPreviousModal(true)}
      />

      <ConsultationSuppliesCard
        catalogo={insumos}
        usados={consulta.insumos_usados}
        disabled={consulta.estado === "cerrada"}
        onAdd={(id) => {
          setErrorAtencion("");
          agregarInsumoConsulta(id);
        }}
        onUpdateQty={(id, delta) => {
          setErrorAtencion("");
          cambiarCantidadInsumoConsulta(id, delta);
        }}
        onRemove={quitarInsumoConsulta}
      />

      {errorAtencion && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {errorAtencion}
        </p>
      )}

      {mensajeOk && (
        <p className="rounded-xl bg-[#EEF3EF] px-4 py-2.5 text-xs font-medium text-[#25372E]">
          {mensajeOk}
        </p>
      )}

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
            onClick={handleFinalizar}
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
          onClose={() => setShowPreviousModal(false)}
        />
      )}
    </div>
  );
}
