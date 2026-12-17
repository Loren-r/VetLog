import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { CitaRecepcion } from "@/mocks/recepcionista.mocks";
import { AgendaFiltersBar } from "../components/AgendaFiltersBar";
import { AgendaStatsGrid } from "../components/AgendaStatsGrid";
import { AgendaTable } from "../components/AgendaTable";
import { BillingDetailCard } from "../components/BillingDetailCard";
import { NewReceptionBookingModal } from "../components/NewReceptionBookingModal";
import { useRecepcionista } from "../context/RecepcionistaContext";
import { getHoyISOLocal } from "@/lib/date";

export default function AgendaGeneral() {
  const {
    citas,
    cobros,
    tutores,
    confirmarLlegada,
    marcarNoAsiste,
    cancelarCita,
    reprogramarCita,
    agendarCitaRecepcion,
    actualizarEstadoCobro,
    registrarCobro,
    anularCobro,
  } = useRecepcionista();

  const [searchParams, setSearchParams] = useSearchParams();
  const [fecha, setFecha] = useState(getHoyISOLocal());
  const [veterinarioId, setVeterinarioId] = useState("todos");
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [selectedAtencionId, setSelectedAtencionId] = useState<number | null>(
    243
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [citaAEditar, setCitaAEditar] = useState<CitaRecepcion | null>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (searchParams.get("agendar") === "1") {
      setCitaAEditar(null);
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const citasDeLaFecha = citas.filter(
    (c) => c.fecha === fecha && c.estado !== "cancelada",
  );

  const citasFiltradas = citasDeLaFecha.filter((cita) => {
    const matchVet =
      veterinarioId === "todos" ||
      String(cita.id_veterinario) === veterinarioId;
    const matchEstado =
      estadoFiltro === "todos" || cita.estado_operativo === estadoFiltro;
    const query = busqueda.trim().toLowerCase();
    const matchTexto =
      !query ||
      cita.mascota_nombre?.toLowerCase().includes(query) ||
      cita.tutor_nombre.toLowerCase().includes(query);

    return matchVet && matchEstado && matchTexto;
  });

  const cobroSeleccionado = cobros.find(
    (c) => c.id_atencion === selectedAtencionId
  );

  return (
    <div className="space-y-6">
      <AgendaStatsGrid citasDelDia={citasDeLaFecha} />
      {feedback && (
        <p role="status" className="text-sm text-[#65726A]">
          {feedback}
        </p>
      )}

      <AgendaFiltersBar
        fecha={fecha}
        fechaJornadaBase={getHoyISOLocal()}
        veterinarioId={veterinarioId}
        estadoFiltro={estadoFiltro}
        busqueda={busqueda}
        onFechaChange={setFecha}
        onVeterinarioChange={setVeterinarioId}
        onEstadoChange={setEstadoFiltro}
        onBusquedaChange={setBusqueda}
      />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <AgendaTable
            citas={citasFiltradas}
            selectedAtencionId={selectedAtencionId}
            onSelectAtencion={setSelectedAtencionId}
            onConfirmarLlegada={(nroReserva) => {
              const resultado = confirmarLlegada(nroReserva);
              setFeedback(resultado.error ?? resultado.mensaje ?? "");
            }}
            onMarcarNoAsiste={(nroReserva) => {
              const resultado = marcarNoAsiste(nroReserva);
              setFeedback(resultado.error ?? resultado.mensaje ?? "");
            }}
            onModificar={(cita) => {
              setCitaAEditar(cita);
              setModalOpen(true);
            }}
            onCancelar={(nroReserva) => {
              const motivo = window.prompt("Motivo de cancelación");
              if (motivo === null) return;
              const resultado = cancelarCita(nroReserva, motivo);
              setFeedback(resultado.error ?? resultado.mensaje ?? "");
            }}
          />
        </div>

        <div className="xl:col-span-4">
          <BillingDetailCard
            detalle={cobroSeleccionado}
            onGuardarRegistro={actualizarEstadoCobro}
            onRegistrarCobro={registrarCobro}
            onAnularCobro={anularCobro}
          />
        </div>
      </div>

      {modalOpen && (
        <NewReceptionBookingModal
          tutores={tutores}
          fechaPorDefecto={fecha}
          citaAEditar={citaAEditar}
          onClose={() => {
            setModalOpen(false);
            setCitaAEditar(null);
          }}
          onCreate={agendarCitaRecepcion}
          onUpdate={reprogramarCita}
        />
      )}
    </div>
  );
}