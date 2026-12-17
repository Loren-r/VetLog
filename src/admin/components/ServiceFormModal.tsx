import { useState, type SyntheticEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ServicioClinico } from "@/types/vetlog.types";
import type {
  ResultadoOperacion,
  ServicioInput,
} from "../context/AdministradorContext";

interface ServiceFormModalProps {
  servicioAEditar?: ServicioClinico | null;
  onClose: () => void;
  onSave: (data: ServicioInput) => ResultadoOperacion;
}

export function ServiceFormModal({
  servicioAEditar,
  onClose,
  onSave,
}: ServiceFormModalProps) {
  const isEditing = Boolean(servicioAEditar);

  const [codigo, setCodigo] = useState(servicioAEditar?.codigo ?? "");
  const [nombre, setNombre] = useState(servicioAEditar?.nombre_servicio ?? "");
  const [valor, setValor] = useState(
    servicioAEditar ? String(servicioAEditar.valor_unitario) : ""
  );
  const [error, setError] = useState("");

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = onSave({
      id_servicio: servicioAEditar?.id_servicio,
      codigo,
      nombre_servicio: nombre,
      valor_unitario: valor,
    });
    if (!res.ok) {
      setError(res.error ?? "No se pudo guardar el servicio.");
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
              Catálogo Clínico
            </p>
            <h2 className="text-xl font-bold text-[#25372E]">
              {isEditing ? "Editar servicio" : "Nuevo servicio clínico"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar modal de servicio"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#65726A] hover:bg-[#FAF6F2]"
          >
            <X className="size-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="srv-codigo">Código *</Label>
            <Input
              id="srv-codigo"
              value={codigo}
              onChange={(e) => {
                setCodigo(e.target.value);
                setError("");
              }}
              placeholder="Ej. SRV-006"
              className="h-11 rounded-xl border-[#E2DBD0]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="srv-nombre">Nombre del servicio *</Label>
            <Input
              id="srv-nombre"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setError("");
              }}
              placeholder="Ej. Ecografía abdominal"
              className="h-11 rounded-xl border-[#E2DBD0]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="srv-valor">Valor unitario (CLP) *</Label>
            <Input
              id="srv-valor"
              type="number"
              min={1}
              value={valor}
              onChange={(e) => {
                setValor(e.target.value);
                setError("");
              }}
              placeholder="35000"
              className="h-11 rounded-xl border-[#E2DBD0]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-xl border-[#E2DBD0]"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-white hover:bg-[#8E3D19]"
            >
              {isEditing ? "Actualizar" : "Crear servicio"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}