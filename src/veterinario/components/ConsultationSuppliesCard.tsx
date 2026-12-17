import { useState } from "react";
import { Check, Minus, Plus, Search, X } from "lucide-react";
import type {
  InsumoClinico,
  InsumoUsadoConsulta,
} from "@/mocks/veterinario.mocks";

interface ConsultationSuppliesCardProps {
  catalogo: InsumoClinico[];
  usados: InsumoUsadoConsulta[];
  disabled: boolean;
  onAdd: (idInsumo: number) => void;
  onUpdateQty: (idInsumo: number, delta: number) => void;
  onRemove: (idInsumo: number) => void;
}

export function ConsultationSuppliesCard({
  catalogo,
  usados,
  disabled,
  onAdd,
  onUpdateQty,
  onRemove,
}: ConsultationSuppliesCardProps) {
  const [busqueda, setBusqueda] = useState("");
  const [selectedId, setSelectedId] = useState<number>(
    catalogo[0]?.id_insumo ?? 11,
  );

  const coincidencias = catalogo.filter((ins) => {
    const q = busqueda.trim().toLowerCase();
    return (
      !q ||
      ins.nombre_insumo.toLowerCase().includes(q) ||
      ins.codigo.toLowerCase().includes(q)
    );
  });

  const handleAgregar = () => {
    const existeSeleccion = coincidencias.some(
      (ins) => ins.id_insumo === selectedId,
    );
    const objetivo = existeSeleccion
      ? selectedId
      : busqueda.trim()
        ? coincidencias[0]?.id_insumo
        : undefined;

    if (objetivo) {
      onAdd(objetivo);
      setBusqueda("");
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6">
      <div>
        <h3 className="text-lg font-bold text-[#25372E]">
          Insumos utilizados en la consulta
        </h3>
        <p className="text-xs text-[#65726A]">
          Agrega medicamentos, vacunas y materiales con su cantidad.
        </p>
      </div>

      {/* Buscador + Selector + Botón Agregar */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#65726A]" />
          <input
            type="text"
            disabled={disabled}
            value={busqueda}
            onChange={(e) => {
              const texto = e.target.value;
              setBusqueda(texto);
              const match = catalogo.find(
                (ins) =>
                  ins.nombre_insumo
                    .toLowerCase()
                    .includes(texto.trim().toLowerCase()) ||
                  ins.codigo.toLowerCase().includes(texto.trim().toLowerCase()),
              );
              if (match) setSelectedId(match.id_insumo);
            }}
            placeholder="Buscar por nombre o código de insumo..."
            className="h-11 w-full rounded-xl border border-[#E2DBD0] bg-[#FAF6F2]/50 pr-4 pl-10 text-sm text-[#25372E] outline-none focus:border-[#A84B21] focus:bg-white disabled:opacity-70"
          />
        </div>

        <select
          aria-label="Seleccionar insumo"
          disabled={disabled}
          value={selectedId}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          className="h-11 rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs font-medium text-[#25372E] outline-none"
        >
          {coincidencias.map((ins) => (
            <option key={ins.id_insumo} value={ins.id_insumo}>
              {ins.nombre_insumo} ({ins.disponible} {ins.unidad_corta})
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={disabled || coincidencias.length === 0}
          onClick={handleAgregar}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#25372E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B2922] disabled:opacity-50"
        >
          <Plus className="size-4" />
          <span>Agregar</span>
        </button>
      </div>

      {/* Tabla de insumos utilizados */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
              <th className="py-3">Insumo</th>
              <th className="py-3 text-center">Cantidad</th>
              <th className="py-3 text-right">Stock actual</th>
              <th className="w-10 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EAE1] text-sm">
            {usados.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-6 text-center text-xs text-[#65726A]"
                >
                  Aún no has agregado insumos a esta atención.
                </td>
              </tr>
            ) : (
              usados.map((item) => {
                const stockInfo = catalogo.find(
                  (c) => c.id_insumo === item.id_insumo,
                );
                return (
                  <tr key={item.id_insumo}>
                    <td className="py-3.5 font-semibold text-[#25372E]">
                      {item.nombre_insumo}
                    </td>
                    <td className="py-3.5">
                      <div className="mx-auto flex w-24 items-center justify-between rounded-xl border border-[#E2DBD0] bg-[#FAF6F2] px-2 py-1">
                        <button
                          type="button"
                          aria-label={`Disminuir ${item.nombre_insumo}`}
                          disabled={disabled}
                          onClick={() => onUpdateQty(item.id_insumo, -1)}
                          className="cursor-pointer p-0.5 text-[#65726A] hover:text-[#25372E] disabled:opacity-40"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="text-xs font-bold text-[#25372E]">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar ${item.nombre_insumo}`}
                          disabled={disabled}
                          onClick={() => onUpdateQty(item.id_insumo, 1)}
                          className="cursor-pointer p-0.5 text-[#65726A] hover:text-[#25372E] disabled:opacity-40"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 text-right text-xs font-medium text-[#65726A]">
                      {stockInfo?.disponible ?? 0} {item.unidad_corta}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        aria-label={`Quitar ${item.nombre_insumo}`}
                        disabled={disabled}
                        onClick={() => onRemove(item.id_insumo)}
                        className="cursor-pointer rounded p-1 text-[#65726A] hover:text-red-700 disabled:opacity-40"
                      >
                        <X className="size-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-[#EEF3EF] px-4 py-2.5 text-xs font-medium text-[#25372E]">
        <Check className="size-4 text-emerald-700" />
        <span>
          Se descontarán automáticamente del inventario al finalizar la
          atención.
        </span>
      </div>
    </section>
  );
}
