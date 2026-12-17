import { Calendar, Check, Clock, FileText } from "lucide-react";
import type { CitaRecepcion } from "@/mocks/recepcionista.mocks";

interface AgendaStatsGridProps {
  citasDelDia: CitaRecepcion[];
}

export function AgendaStatsGrid({ citasDelDia }: AgendaStatsGridProps) {
  const activas = citasDelDia.filter((c) => c.estado_operativo !== "cancelada");
  const confirmadas = activas.filter(
    (c) => c.estado_operativo === "confirmada",
  ).length;
  const enEspera = activas.filter(
    (c) =>
      c.estado_operativo === "en_espera" ||
      c.estado_operativo === "llegada_confirmada",
  ).length;
  const finalizadas = activas.filter(
    (c) => c.estado_operativo === "finalizada",
  ).length;

  const cards = [
    {
      valor: String(activas.length).padStart(2, "0"),
      titulo: "Citas del día",
      subtitulo: "Todos los veterinarios",
      icon: Calendar,
      iconStyle: "text-[#65726A]",
    },
    {
      valor: String(confirmadas).padStart(2, "0"),
      titulo: "Confirmadas",
      subtitulo: "Próximas atenciones",
      icon: Check,
      iconStyle: "text-emerald-700",
    },
    {
      valor: String(enEspera).padStart(2, "0"),
      titulo: "En espera",
      subtitulo: "Paciente en recepción",
      icon: Clock,
      iconStyle: "text-[#A84B21]",
    },
    {
      valor: String(finalizadas).padStart(2, "0"),
      titulo: "Finalizadas",
      subtitulo: "Atenciones completadas",
      icon: FileText,
      iconStyle: "text-[#25372E]",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ valor, titulo, subtitulo, icon: Icon, iconStyle }) => (
        <div
          key={titulo}
          className="flex items-center gap-4 rounded-2xl border border-[#EAE3D9] bg-white px-5 py-4"
        >
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF6F2] ${iconStyle}`}
          >
            <Icon className="size-4" />
          </div>
          <span className="text-3xl font-bold tracking-tight text-[#25372E]">
            {valor}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#25372E]">
              {titulo}
            </p>
            <p className="truncate text-xs text-[#65726A]">{subtitulo}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
