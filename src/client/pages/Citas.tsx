import { useState } from "react";
import { useNavigate } from "react-router";
import { AppointmentsTable } from "../components/AppointmentsTable";
import { useClient } from "../context/ClientContext";

export default function Citas() {
  const { reservas, avisos, cancelarReserva } = useClient();
  const [filtro, setFiltro] = useState<"proximas" | "canceladas">("proximas");
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  const reservasFiltradas = reservas.filter((r) =>
    filtro === "proximas"
      ? r.estado === "confirmada" || r.estado === "pendiente"
      : r.estado === "cancelada"
  );

  const handleCancel = (nroReserva: number) => {
    const motivo = window.prompt("Indique el motivo de cancelación");
    if (motivo === null) return;
    const resultado = cancelarReserva(nroReserva, motivo);
    setMensaje(
      resultado.error ?? resultado.mensaje ?? "Reserva cancelada correctamente",
    );
  };

  return (
    <div className="space-y-5">
      {mensaje && (
        <p
          role={mensaje.includes("correctamente") ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-sm ${
            mensaje.includes("correctamente")
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {mensaje}
        </p>
      )}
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
        onCancel={handleCancel}
      />
      {avisos.length > 0 && (
        <section
          aria-label="Avisos de mis reservas"
          className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-white p-5"
        >
          <h3 className="text-base font-bold text-[#25372E]">
            Avisos de mis reservas
          </h3>
          <ul className="space-y-2">
            {avisos.map((aviso) => (
              <li
                key={aviso.id_aviso}
                className="rounded-xl bg-[#FAF6F2] px-4 py-3 text-sm text-[#65726A]"
              >
                {aviso.mensaje}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}