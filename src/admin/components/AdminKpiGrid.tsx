import { AlertTriangle, DollarSign, Stethoscope, Users } from "lucide-react";
import { formatCLPAdmin } from "../utils/adminFormatters";

interface AdminKpiGridProps {
  ingresosMes: number;
  atencionesMes: number;
  personalActivo: number;
  alertasStock: number;
}

export function AdminKpiGrid({
  ingresosMes,
  atencionesMes,
  personalActivo,
  alertasStock,
}: AdminKpiGridProps) {
  const cards = [
    {
      label: "Ingresos del mes",
      valor: formatCLPAdmin(ingresosMes),
      sub: "Facturación clínica acumulada",
      icon: DollarSign,
      iconStyle: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Atenciones realizadas",
      valor: String(atencionesMes),
      sub: "Consultas y procedimientos",
      icon: Stethoscope,
      iconStyle: "text-[#25372E] bg-[#E6EFEA]",
    },
    {
      label: "Personal activo",
      valor: String(personalActivo).padStart(2, "0"),
      sub: "Equipo médico y operativo",
      icon: Users,
      iconStyle: "text-[#65726A] bg-[#FAF6F2]",
    },
    {
      label: "Alertas de stock",
      valor: String(alertasStock).padStart(2, "0"),
      sub: alertasStock > 0 ? "Insumos bajo mínimo" : "Inventario saludable",
      icon: AlertTriangle,
      iconStyle:
        alertasStock > 0
          ? "text-[#A84B21] bg-[#F6E3D7]"
          : "text-emerald-700 bg-emerald-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, valor, sub, icon: Icon, iconStyle }) => (
        <div
          key={label}
          className="rounded-2xl border border-[#EAE3D9] bg-white p-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#65726A]">{label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#25372E]">
                {valor}
              </p>
            </div>
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
            >
              <Icon className="size-4" />
            </div>
          </div>
          <p className="mt-2 text-xs text-[#65726A]">{sub}</p>
        </div>
      ))}
    </div>
  );
}