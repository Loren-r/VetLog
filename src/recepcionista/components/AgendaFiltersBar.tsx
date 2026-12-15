import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
} from "lucide-react";
import { MOCK_VETERINARIOS_RECEP } from "@/mocks/recepcionista.mocks";
import { formatFechaAgenda, sumarDias } from "../utils/currencyFormatters";

interface AgendaFiltersBarProps {
  fecha: string;
  fechaJornadaBase: string;
  veterinarioId: string;
  estadoFiltro: string;
  busqueda: string;
  onFechaChange: (nuevaFecha: string) => void;
  onVeterinarioChange: (id: string) => void;
  onEstadoChange: (estado: string) => void;
  onBusquedaChange: (texto: string) => void;
}

export function AgendaFiltersBar({
  fecha,
  fechaJornadaBase,
  veterinarioId,
  estadoFiltro,
  busqueda,
  onFechaChange,
  onVeterinarioChange,
  onEstadoChange,
  onBusquedaChange,
}: AgendaFiltersBarProps) {
  return (
    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Selector de día */}
        <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs font-semibold text-[#25372E]">
          <Calendar className="size-3.5 text-[#65726A]" />
          <span>{formatFechaAgenda(fecha)}</span>
          <div className="ml-1 flex items-center gap-0.5 border-l border-[#F0EAE1] pl-1.5">
            <button
              type="button"
              aria-label="Día anterior"
              onClick={() => onFechaChange(sumarDias(fecha, -1))}
              className="cursor-pointer rounded p-1 text-[#65726A] hover:bg-[#FAF6F2] hover:text-[#25372E]"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label="Día siguiente"
              onClick={() => onFechaChange(sumarDias(fecha, 1))}
              className="cursor-pointer rounded p-1 text-[#65726A] hover:bg-[#FAF6F2] hover:text-[#25372E]"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onFechaChange(fechaJornadaBase)}
          className="h-10 cursor-pointer rounded-xl border border-[#E2DBD0] bg-white px-3.5 text-xs font-semibold text-[#25372E] transition-colors hover:bg-[#FAF6F2]"
        >
          Hoy
        </button>

        {/* Filtro veterinario */}
        <div className="relative inline-flex items-center">
          <Users className="pointer-events-none absolute left-3 size-3.5 text-[#65726A]" />
          <select
            aria-label="Filtrar por veterinario"
            value={veterinarioId}
            onChange={(e) => onVeterinarioChange(e.target.value)}
            className="h-10 rounded-xl border border-[#E2DBD0] bg-white pr-4 pl-8 text-xs font-semibold text-[#25372E] outline-none focus:border-[#A84B21]"
          >
            <option value="todos">Todos los veterinarios</option>
            {MOCK_VETERINARIOS_RECEP.map((vet) => (
              <option
                key={vet.id_veterinario}
                value={String(vet.id_veterinario)}
              >
                {vet.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro estado */}
        <select
          aria-label="Filtrar por estado"
          value={estadoFiltro}
          onChange={(e) => onEstadoChange(e.target.value)}
          className="h-10 rounded-xl border border-[#E2DBD0] bg-white px-3.5 text-xs font-semibold text-[#25372E] outline-none focus:border-[#A84B21]"
        >
          <option value="todos">Todos los estados</option>
          <option value="confirmada">Confirmada</option>
          <option value="en_espera">En espera</option>
          <option value="finalizada">Finalizada</option>
          <option value="cancelada">Cancelada</option>
        </select>
      </div>

      {/* Buscador paciente o tutor */}
      <div className="relative w-full lg:w-64">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#65726A]" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => onBusquedaChange(e.target.value)}
          placeholder="Buscar paciente o tutor"
          className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white pr-4 pl-9 text-xs text-[#25372E] placeholder:text-[#65726A] outline-none focus:border-[#A84B21]"
        />
      </div>
    </div>
  );
}
