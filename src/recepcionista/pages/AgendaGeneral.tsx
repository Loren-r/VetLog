import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { CitaRecepcion } from "@/mocks/recepcionista.mocks";
import { AgendaFiltersBar } from "../components/AgendaFiltersBar";
import { AgendaStatsGrid } from "../components/AgendaStatsGrid";
import { AgendaTable } from "../components/AgendaTable";
import { BillingDetailCard } from "../components/BillingDetailCard";
import { NewReceptionBookingModal } from "../components/NewReceptionBookingModal";
import { useRecepcionista } from "../context/RecepcionistaContext";

const FECHA_JORNADA_BASE = "2026-11-24";

export default function AgendaGeneral() {
  const {
    citas,
    cobros,
    tutores,
    marcarEnEspera,
    cancelarCita,
    reprogramarCita,
    agendarCitaRecepcion,
    actualizarEstadoCobro,
  } = useRecepcionista();

  const [searchParams, setSearchParams] = useSearchParams();
  const [fecha, setFecha] = useState(FECHA_JORNADA_BASE);
  const [veterinarioId, setVeterinarioId] = useState("todos");
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [selectedAtencionId, setSelectedAtencionId] = useState<number | null>(
    243
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [citaAEditar, setCitaAEditar] = useState<CitaRecepcion | null>(null);

  useEffect(() => {
    if (searchParams.get("agendar") === "1") {
      setCitaAEditar(null);
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const citasDeLaFecha = citas.filter((c) => c.fecha === fecha);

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

      <AgendaFiltersBar
        fecha={fecha}
        fechaJornadaBase={FECHA_JORNADA_BASE}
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
            onMarcarEnEspera={marcarEnEspera}
            onModificar={(cita) => {
              setCitaAEditar(cita);
              setModalOpen(true);
            }}
            onCancelar={cancelarCita}
          />
        </div>

        <div className="xl:col-span-4">
          <BillingDetailCard
            detalle={cobroSeleccionado}
            onGuardarRegistro={actualizarEstadoCobro}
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