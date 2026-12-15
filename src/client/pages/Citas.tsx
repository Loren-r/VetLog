import { useState } from "react";
import { useNavigate } from "react-router";
import { AppointmentsTable } from "../components/AppointmentsTable";
import { useClient } from "../context/ClientContext";

export default function Citas() {
  const { reservas, cancelarReserva } = useClient();
  const [filtro, setFiltro] = useState<"proximas" | "canceladas">("proximas");
  const navigate = useNavigate();

  const reservasFiltradas = reservas.filter((r) =>
    filtro === "proximas"
      ? r.estado === "confirmada" || r.estado === "pendiente"
      : r.estado === "cancelada"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-xl font-bold text-[#25372E]">Próximas Citas</h2>
          <span className="text-xs font-medium text-[#65726A]">
            {reservasFiltradas.length}{" "}
            {reservasFiltradas.length === 1 ? "cita" : "citas"}
          </span>
        </div>

        <div className="inline-flex rounded-xl border border-[#EAE3D9] bg-white p-1">
          <button
            type="button"
            onClick={() => setFiltro("proximas")}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filtro === "proximas"
                ? "bg-[#25372E] text-white"
                : "text-[#65726A] hover:text-[#25372E]"
            }`}
          >
            Programadas
          </button>
          <button
            type="button"
            onClick={() => setFiltro("canceladas")}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filtro === "canceladas"
                ? "bg-[#25372E] text-white"
                : "text-[#65726A] hover:text-[#25372E]"
            }`}
          >
            Canceladas
          </button>
        </div>
      </div>

      <AppointmentsTable
        reservas={reservasFiltradas}
        showActions={filtro === "proximas"}
        onModify={(nroReserva) =>
          navigate(`/client/ReservarHora?reprogramar=${nroReserva}`)
        }
        onCancel={cancelarReserva}
      />
    </div>
  );
}