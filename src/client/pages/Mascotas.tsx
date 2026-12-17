import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddPetForm } from "../components/AddPetForm";
import { MedicalRecordCard } from "../components/MedicalRecordCard";
import { PetCard } from "../components/PetCard";
import {
  useClient,
  type NuevaMascotaInput,
} from "../context/ClientContext";

export default function Mascotas() {
  const { mascotas, atenciones, agregarMascota } = useClient();
  const [selectedPetId, setSelectedPetId] = useState<number>(
    mascotas[0]?.id_mascota ?? 1
  );
  const [showForm, setShowForm] = useState(false);

  const handleCreatePet = (data: NuevaMascotaInput) => {
    const resultado = agregarMascota(data);
    if (resultado.ok && resultado.data) {
      setSelectedPetId(resultado.data.id_mascota);
      setShowForm(false);
    }
    return resultado;
  };

  const mascotaActiva = mascotas.find((m) => m.id_mascota === selectedPetId);
  const atencionesMascota = atenciones.filter(
    (a) => a.id_mascota === selectedPetId
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="text-xl font-bold text-[#25372E]">Mis Mascotas</h2>
          <span className="text-xs font-medium text-[#65726A]">
            {mascotas.length}{" "}
            {mascotas.length === 1 ? "compañero de vida" : "compañeros de vida"}
          </span>
        </div>

        <Button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          variant={showForm ? "outline" : "default"}
          className={`h-10 cursor-pointer rounded-xl px-4 text-xs font-semibold ${
            showForm
              ? "border-[#E2DBD0] bg-white text-[#25372E]"
              : "bg-[#25372E] text-white hover:bg-[#1B2922]"
          }`}
        >
          {showForm ? (
            <>
              <X className="mr-1.5 size-4" /> Cancelar
            </>
          ) : (
            <>
              <Plus className="mr-1.5 size-4" /> Agregar mascota
            </>
          )}
        </Button>
      </div>

      {showForm && <AddPetForm onCreate={handleCreatePet} />}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {mascotas.map((mascota) => (
          <PetCard
            key={mascota.id_mascota}
            mascota={mascota}
            isSelected={mascota.id_mascota === selectedPetId}
            onSelect={setSelectedPetId}
          />
        ))}
      </div>

      {mascotaActiva && (
        <MedicalRecordCard
          mascota={mascotaActiva}
          atenciones={atencionesMascota}
        />
      )}
    </div>
  );
}