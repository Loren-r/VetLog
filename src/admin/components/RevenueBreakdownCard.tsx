import {
  calcularPorcentaje,
  formatCLPAdmin,
} from "../utils/adminFormatters";
import type { IngresoServicioReporte } from "@/mocks/administrador.mocks";

interface RevenueBreakdownCardProps {
  serviciosReporte: IngresoServicioReporte[];
}

export function RevenueBreakdownCard({
  serviciosReporte,
}: RevenueBreakdownCardProps) {
  const totalIngresos = serviciosReporte.reduce(
    (acc, item) => acc + item.monto_total,
    0
  );

  return (
    <section className="space-y-5 rounded-2xl border border-[#EAE3D9] bg-white p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#25372E]">
            Ingresos por Servicio Clínico
          </h2>
          <p className="text-xs text-[#65726A]">
            Participación porcentual sobre la facturación mensual.
          </p>
        </div>
        <span className="text-sm font-bold text-[#25372E]">
          {formatCLPAdmin(totalIngresos)} CLP
        </span>
      </div>

      <div className="space-y-4">
        {serviciosReporte.map((item) => {
          const pct = calcularPorcentaje(item.monto_total, totalIngresos);
          return (
            <div key={item.id_servicio} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#25372E]">
                  {item.nombre_servicio}{" "}
                  <span className="font-normal text-[#65726A]">
                    ({item.cantidad} atenciones)
                  </span>
                </span>
                <span className="font-bold text-[#25372E]">
                  {formatCLPAdmin(item.monto_total)}{" "}
                  <span className="font-normal text-[#65726A]">({pct}%)</span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF6F2]">
                <div
                  className="h-full rounded-full bg-[#A84B21] transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}