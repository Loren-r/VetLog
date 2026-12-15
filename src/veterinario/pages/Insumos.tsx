import { useState, type SyntheticEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVeterinario } from "../context/VeterinarioContext";

type ModoAccion = "solicitar" | "ingresar" | "descontar" | null;

export default function Insumos() {
  const {
    insumos,
    solicitudes,
    ingresarStockInsumo,
    descontarStockInsumo,
    solicitarReposicion,
  } = useVeterinario();

  const [modo, setModo] = useState<ModoAccion>(null);
  const [selectedInsumoId, setSelectedInsumoId] = useState<number>(
    insumos[1]?.id_insumo ?? insumos[0]?.id_insumo ?? 14,
  );
  const [cantidad, setCantidad] = useState<number>(10);
  const [nota, setNota] = useState<string>("");

  const stockBajoCount = insumos.filter(
    (ins) => ins.disponible <= ins.minimo,
  ).length;

  const handleEjecutarAccion = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cantidad <= 0) return;

    if (modo === "solicitar") {
      solicitarReposicion(selectedInsumoId, cantidad, nota);
    } else if (modo === "ingresar") {
      ingresarStockInsumo(selectedInsumoId, cantidad);
    } else if (modo === "descontar") {
      descontarStockInsumo(selectedInsumoId, cantidad);
    }

    setNota("");
    setModo(null);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Columna principal: Tabla de stock + acciones */}
      <section className="space-y-5 rounded-2xl border border-[#EAE3D9] bg-white p-6 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#25372E]">
              Gestión de Insumos
            </h2>
            <p className="text-xs text-[#65726A]">
              Stock de uso frecuente · Sede principal
            </p>
          </div>

          {stockBajoCount > 0 && (
            <span className="rounded-xl bg-[#F6E3D7] px-3 py-1.5 text-xs font-semibold text-[#A84B21]">
              {stockBajoCount} stock bajo
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                <th className="py-3">Insumo</th>
                <th className="py-3 text-right">Disponible</th>
                <th className="py-3 text-right">Mínimo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1] text-sm">
              {insumos.map((ins) => {
                const esBajo = ins.disponible <= ins.minimo;
                return (
                  <tr
                    key={ins.id_insumo}
                    className={esBajo ? "bg-[#FAF0E8]/80" : ""}
                  >
                    <td className="px-2 py-3.5">
                      <p className="font-bold text-[#25372E]">
                        {ins.nombre_insumo}
                      </p>
                      <p className="text-xs text-[#65726A]">{ins.categoria}</p>
                    </td>
                    <td
                      className={`px-2 py-3.5 text-right font-bold ${
                        esBajo ? "text-[#A84B21]" : "text-[#25372E]"
                      }`}
                    >
                      {ins.disponible} {ins.unidad_corta}
                    </td>
                    <td className="px-2 py-3.5 text-right text-xs font-semibold text-[#65726A]">
                      {ins.minimo}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Botones de acción del diseño */}
        <div className="space-y-2.5 pt-2">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setModo(modo === "solicitar" ? null : "solicitar")}
              className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#8E3D19]"
            >
              Solicitar reposición
            </button>

            <button
              type="button"
              onClick={() => setModo(modo === "ingresar" ? null : "ingresar")}
              className="h-11 cursor-pointer rounded-xl border border-[#E2DBD0] bg-white px-4 text-sm font-semibold text-[#25372E] transition-colors hover:bg-[#FAF6F2]"
            >
              + Ingresar insumos
            </button>
          </div>

          <button
            type="button"
            onClick={() => setModo(modo === "descontar" ? null : "descontar")}
            className="h-11 w-full cursor-pointer rounded-xl border border-[#E2DBD0] bg-white px-4 text-sm font-semibold text-[#25372E] transition-colors hover:bg-[#FAF6F2]"
          >
            Descontar / Modificar stock
          </button>
        </div>

        {/* Formulario operativo desplegable */}
        {modo && (
          <form
            onSubmit={handleEjecutarAccion}
            className="space-y-4 rounded-2xl border border-[#A84B21]/30 bg-[#FAF6F2] p-4"
          >
            <p className="text-xs font-bold tracking-wider text-[#A84B21] uppercase">
              {modo === "solicitar"
                ? "Nueva solicitud de reposición"
                : modo === "ingresar"
                  ? "Ingreso de unidades a bodega"
                  : "Descuento manual / merma de stock"}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="insumo-select">Insumo</Label>
                <select
                  id="insumo-select"
                  value={selectedInsumoId}
                  onChange={(e) => setSelectedInsumoId(Number(e.target.value))}
                  className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-sm"
                >
                  {insumos.map((i) => (
                    <option key={i.id_insumo} value={i.id_insumo}>
                      {i.nombre_insumo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="insumo-cantidad">Cantidad</Label>
                <Input
                  id="insumo-cantidad"
                  type="number"
                  min={1}
                  value={cantidad}
                  onChange={(e) => setCantidad(Number(e.target.value))}
                  className="h-10 rounded-xl border-[#E2DBD0] bg-white"
                  required
                />
              </div>
            </div>

            {modo === "solicitar" && (
              <div className="space-y-1">
                <Label htmlFor="insumo-nota">Observación del pedido</Label>
                <Input
                  id="insumo-nota"
                  placeholder="Ej. Reposición urgente para consultas de la semana"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  className="h-10 rounded-xl border-[#E2DBD0] bg-white"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModo(null)}
                className="h-9 cursor-pointer rounded-xl border border-[#E2DBD0] bg-white px-4 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-9 cursor-pointer rounded-xl bg-[#25372E] px-5 text-xs font-semibold text-white"
              >
                Confirmar
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Columna derecha: Solicitudes de reposición registradas */}
      <aside className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6 lg:col-span-5">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
            Historial de Pedidos
          </p>
          <h3 className="mt-0.5 text-lg font-bold text-[#25372E]">
            Solicitudes de Reposición
          </h3>
        </div>

        <div className="space-y-3">
          {solicitudes.map((sol) => (
            <div
              key={sol.id_solicitud}
              className="space-y-2 rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2]/70 p-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#25372E]">
                  Solicitud #{sol.id_solicitud}
                </span>
                <span className="rounded-full bg-[#F6E3D7] px-2.5 py-0.5 font-semibold text-[#A84B21] capitalize">
                  {sol.estado}
                </span>
              </div>
              <p className="text-[#65726A]">{sol.descripcion}</p>
              <ul className="space-y-1 border-t border-[#EAE3D9] pt-2 text-[#25372E]">
                {sol.detalles.map((d) => (
                  <li key={`${sol.id_solicitud}-${d.id_insumo}`}>
                    • {d.nombre_insumo}:{" "}
                    <strong>
                      {d.cantidad} {d.unidad_medida}
                    </strong>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
