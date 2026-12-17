import { useState } from "react";
import { BillingDetailCard } from "../components/BillingDetailCard";
import { useRecepcionista } from "../context/RecepcionistaContext";
import { formatCLP } from "../utils/currencyFormatters";

export default function RegistroCobros() {
  const {
    cobros,
    actualizarEstadoCobro,
    registrarCobro,
    anularCobro,
  } = useRecepcionista();
  const [filtroEstado, setFiltroEstado] = useState<
    "todos" | "pendiente" | "pagado" | "anulado"
  >("todos");
  const [selectedId, setSelectedId] = useState<number>(
    cobros[0]?.id_atencion ?? 243,
  );

  const cobrosFiltrados = cobros.filter(
    (c) => filtroEstado === "todos" || c.cobro.estado === filtroEstado,
  );

  const totalDia = cobros
    .filter((c) => c.cobro.estado !== "anulado")
    .reduce((acc, c) => acc + c.cobro.monto_total, 0);
  const totalPendiente = cobros
    .filter((c) => c.cobro.estado === "pendiente")
    .reduce((acc, c) => acc + c.cobro.monto_total, 0);

  const seleccionado = cobros.find((c) => c.id_atencion === selectedId);

  return (
    <div className="space-y-6">
      {/* Resumen superior */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <p className="text-xs font-semibold text-[#65726A]">
            Total atenciones del día
          </p>
          <p className="mt-1 text-2xl font-bold text-[#25372E]">
            {formatCLP(totalDia)} CLP
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <p className="text-xs font-semibold text-[#65726A]">
            Pendientes de registro
          </p>
          <p className="mt-1 text-2xl font-bold text-[#A84B21]">
            {formatCLP(totalPendiente)} CLP
          </p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <div>
            <p className="text-xs font-semibold text-[#65726A]">Filtrar por</p>
            <div className="mt-2 inline-flex rounded-xl border border-[#EAE3D9] bg-[#FAF6F2] p-1">
              {(["todos", "pendiente", "pagado", "anulado"] as const).map((est) => (
                <button
                  key={est}
                  type="button"
                  onClick={() => setFiltroEstado(est)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${
                    filtroEstado === est
                      ? "bg-[#25372E] text-white"
                      : "text-[#65726A]"
                  }`}
                >
                  {est === "pagado" ? "Registrado" : est}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabla + Panel de detalle */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white xl:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                  <th className="px-5 py-3.5">Atención</th>
                  <th className="px-5 py-3.5">Paciente / Tutor</th>
                  <th className="px-5 py-3.5">Monto</th>
                  <th className="px-5 py-3.5">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1] text-sm">
                {cobrosFiltrados.map((item) => {
                  const isSelected = item.id_atencion === selectedId;
                  return (
                    <tr
                      key={item.id_atencion}
                      onClick={() => setSelectedId(item.id_atencion)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "border-l-4 border-l-[#A84B21] bg-[#FAF0E8]/80"
                          : "hover:bg-[#FAF6F2]/60"
                      }`}
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#25372E]">
                          {item.codigo_atencion}
                        </p>
                        <p className="text-xs text-[#65726A]">
                          {item.hora_inicio.slice(0, 5)} hrs
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#25372E]">
                          {item.mascota_nombre}
                        </p>
                        <p className="text-xs text-[#65726A]">
                          {item.tutor_nombre} · {item.veterinario_nombre}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-bold text-[#25372E]">
                        {formatCLP(item.cobro.monto_total)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            item.cobro.estado === "pagado"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.cobro.estado === "anulado"
                                ? "bg-red-50 text-red-700"
                                : "bg-[#F6E3D7] text-[#A84B21]"
                          }`}
                        >
                          {item.cobro.estado === "pagado"
                            ? "Registrado"
                            : item.cobro.estado === "anulado"
                              ? "Anulado"
                              : "Pendiente"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4">
          <BillingDetailCard
            detalle={seleccionado}
            onGuardarRegistro={actualizarEstadoCobro}
            onRegistrarCobro={registrarCobro}
            onAnularCobro={anularCobro}
          />
        </div>
      </div>
    </div>
  );
}
