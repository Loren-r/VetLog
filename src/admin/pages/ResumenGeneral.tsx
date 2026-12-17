import { ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router";
import { esStockBajoMinimo } from "@/lib/validators";
import {
  MOCK_INGRESOS_SERVICIO,
  MOCK_PRODUCTIVIDAD_VET,
} from "@/mocks/administrador.mocks";
import { AdminKpiGrid } from "../components/AdminKpiGrid";
import { RevenueBreakdownCard } from "../components/RevenueBreakdownCard";
import { useAdministrador } from "../context/AdministradorContext";
import {
  formatCLPAdmin,
  formatFechaHoraLog,
  formatFechaCortaCL,
  formatPeriodoMes,
} from "../utils/adminFormatters";

export default function ResumenGeneral() {
  const { personal, insumos, solicitudes, auditoria, agendas } =
    useAdministrador();

  const ingresosMes = MOCK_INGRESOS_SERVICIO.reduce(
    (acc, item) => acc + item.monto_total,
    0,
  );
  const atencionesMes = MOCK_INGRESOS_SERVICIO.reduce(
    (acc, item) => acc + item.cantidad,
    0,
  );
  const personalActivo = personal.filter((p) => p.estado === "Activo").length;
  const alertasStock = insumos.filter((i) =>
    esStockBajoMinimo(i.stock_actual, i.stock_critico),
  ).length;
  const solicitudesPendientes = solicitudes.filter(
    (s) => s.estado === "pendiente",
  );

  const agendaVigente = agendas.find(
    (a) => a.estado === "abierta" || a.estado === "aprobada",
  );

  return (
    <div className="space-y-6">
      <AdminKpiGrid
        ingresosMes={ingresosMes}
        atencionesMes={atencionesMes}
        personalActivo={personalActivo}
        alertasStock={alertasStock}
      />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <RevenueBreakdownCard serviciosReporte={MOCK_INGRESOS_SERVICIO} />

          {/* Productividad por veterinario */}
          <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6">
            <div>
              <h2 className="text-lg font-bold text-[#25372E]">
                Desempeño del Equipo Médico
              </h2>
              <p className="text-xs text-[#65726A]">
                Atenciones cerradas e ingresos atribuidos en el periodo.
              </p>
            </div>
            <div className="divide-y divide-[#F0EAE1]">
              {MOCK_PRODUCTIVIDAD_VET.map((vet) => (
                <div
                  key={vet.id_usuario}
                  className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#25372E]">{vet.nombre}</p>
                    <p className="text-xs text-[#65726A]">{vet.especialidad}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#25372E]">
                      {formatCLPAdmin(vet.ingresos)}
                    </p>
                    <p className="text-xs text-[#65726A]">
                      {vet.atenciones} atenciones
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6 xl:col-span-5">
          <section className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#25372E]">
                Agenda Mensual
              </h2>
              <Link
                to="/admin/AgendaMensual"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A84B21] hover:underline"
              >
                <span>Gestionar</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            {agendaVigente ? (
              <div className="rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2] p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#25372E]">
                    {formatPeriodoMes(agendaVigente.periodo)}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold capitalize text-emerald-700">
                    {agendaVigente.estado}
                  </span>
                </div>
                <p className="mt-1.5 text-[#65726A]">
                  {formatFechaCortaCL(agendaVigente.fecha_apertura)} al{" "}
                  {formatFechaCortaCL(agendaVigente.fecha_cierre)}
                </p>
              </div>
            ) : (
              <p className="rounded-xl bg-[#FAF0E8] px-4 py-3 text-xs font-medium text-[#A84B21]">
                No hay ninguna agenda mensual abierta actualmente.
              </p>
            )}
          </section>
          {/* Solicitudes pendientes */}
          <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#25372E]">
                Solicitudes pendientes
              </h2>
              <Link
                to="/admin/InventarioYCompras"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A84B21] hover:underline"
              >
                <span>Gestionar</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {solicitudesPendientes.length === 0 ? (
              <p className="rounded-xl bg-[#EEF3EF] px-4 py-3 text-xs font-medium text-[#25372E]">
                No hay solicitudes pendientes de revisión.
              </p>
            ) : (
              <div className="space-y-3">
                {solicitudesPendientes.map((sol) => (
                  <div
                    key={sol.id_solicitud}
                    className="rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#25372E]">
                        Solicitud #{sol.id_solicitud}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F6E3D7] px-2.5 py-0.5 font-semibold text-[#A84B21]">
                        <Clock className="size-3" />
                        Pendiente
                      </span>
                    </div>
                    <p className="mt-1.5 text-[#65726A]">{sol.descripcion}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Últimos eventos de auditoría */}
          <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#25372E]">
                Actividad reciente
              </h2>
              <Link
                to="/admin/Auditoria"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A84B21] hover:underline"
              >
                <span>Ver auditoría</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {auditoria.slice(0, 4).map((log) => (
                <div
                  key={log.id_log}
                  className="border-b border-[#F0EAE1] pb-3 text-xs last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#25372E]">
                      {log.modulo}
                    </span>
                    <span className="text-[#65726A]">
                      {formatFechaHoraLog(log.fecha)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[#65726A]">{log.detalle}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
