import { ChevronRight, PawPrint } from "lucide-react";
import type { Mascota } from "@/types/vetlog.types";
import { calcularEdad } from "../utils/dateFormatters";

interface PetCardProps {
  mascota: Mascota;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

export function PetCard({ mascota, isSelected, onSelect }: PetCardProps) {
  const especieLabel =
    mascota.especie?.nombre_especie === "perro" ? "Canina" : "Felino";

  return (
    <div
      onClick={() => onSelect(mascota.id_mascota)}
      className={`cursor-pointer rounded-2xl border bg-white p-5 transition-all ${
        isSelected
          ? "border-[#A84B21] ring-2 ring-[#A84B21]/15"
          : "border-[#EAE3D9] hover:border-[#D5CBBF]"
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FAF6F2] text-[#A84B21]">
          {mascota.foto_url ? (
            <img
              src={mascota.foto_url}
              alt={mascota.nombre_mascota}
              className="size-full object-cover"
            />
          ) : (
            <PawPrint className="size-8" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-[#25372E]">
            {mascota.nombre_mascota}
          </h3>
          <p className="truncate text-sm text-[#65726A]">
            {especieLabel} · {mascota.especie?.raza ?? "Mestizo"}
          </p>
          <p className="mt-1 text-sm font-medium text-[#25372E]">
            {calcularEdad(mascota.fecha_nacimiento)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(mascota.id_mascota);
        }}
        className="mt-4 flex w-full cursor-pointer items-center justify-between border-t border-[#F0EAE1] pt-3 text-xs font-semibold text-[#25372E] transition-colors hover:text-[#A84B21]"
      >
        <span>Ver Ficha Médica</span>
        <ChevronRight className="size-4 text-[#65726A]" />
      </button>
    </div>
  );
}