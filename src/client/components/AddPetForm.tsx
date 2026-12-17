import { useState, type SyntheticEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getHoyISOLocal } from "@/lib/date";
import {
  validarEspecieMascota,
  validarFechaNacimientoMascota,
} from "@/lib/validators";
import type {
  NuevaMascotaInput,
  ResultadoCliente,
} from "../context/ClientContext";

const SELECT_CLASSES =
  "h-11 w-full rounded-xl border border-[#E2DBD0] bg-white px-3.5 text-sm text-[#25372E] outline-none transition-colors focus:border-[#A84B21] focus:ring-2 focus:ring-[#A84B21]/20";

interface AddPetFormProps {
  onCreate: (data: NuevaMascotaInput) => ResultadoCliente<unknown>;
}

export function AddPetForm({ onCreate }: AddPetFormProps) {
  const today = getHoyISOLocal();
  const [nombre, setNombre] = useState("");
  const [especie, setEspecie] = useState<"perro" | "gato">("perro");
  const [raza, setRaza] = useState("");
  const [sexo, setSexo] = useState<"macho" | "hembra">("macho");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [color, setColor] = useState("");
  const [nroChip, setNroChip] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!nombre.trim()) {
      setError("Debe completar los campos obligatorios");
      return;
    }
    const errorEspecie = validarEspecieMascota(
      especie === "perro" ? "Perro" : "Gato",
    );
    if (errorEspecie) {
      setError(errorEspecie);
      return;
    }
    const errorFecha = validarFechaNacimientoMascota(fechaNacimiento);
    if (errorFecha) {
      setError(errorFecha);
      return;
    }

    const result = onCreate({
      nombre_mascota: nombre,
      especie,
      raza,
      sexo,
      fecha_nacimiento: fechaNacimiento,
      color,
      nro_chip: nroChip,
    });
    if (!result.ok) {
      setError(result.error ?? "No se pudo registrar la mascota");
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#A84B21]/30 bg-white p-6 shadow-xs"
    >
      <div>
        <h3 className="text-base font-bold text-[#25372E]">
          Registrar nueva mascota
        </h3>
        <p className="text-xs text-[#65726A]">
          Se añadirá a tu perfil y quedará disponible para agendar horas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="new-pet-name">Nombre *</Label>
          <Input
            id="new-pet-name"
            placeholder="Ej. Toby"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="new-pet-species">Especie *</Label>
          <select
            id="new-pet-species"
            value={especie}
            onChange={(e) => setEspecie(e.target.value as "perro" | "gato")}
            className={SELECT_CLASSES}
          >
            <option value="perro">Perro</option>
            <option value="gato">Gato</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="new-pet-breed">Raza</Label>
          <Input
            id="new-pet-breed"
            placeholder="Ej. Mestizo"
            value={raza}
            onChange={(e) => setRaza(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="new-pet-sex">Sexo *</Label>
          <select
            id="new-pet-sex"
            value={sexo}
            onChange={(e) => setSexo(e.target.value as "macho" | "hembra")}
            className={SELECT_CLASSES}
          >
            <option value="macho">Macho</option>
            <option value="hembra">Hembra</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="new-pet-birth">Fecha de nacimiento *</Label>
          <Input
            id="new-pet-birth"
            type="date"
            min="1950-01-01"
            max={today}
            value={fechaNacimiento}
            onChange={(e) => setFechaNacimiento(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="new-pet-color">Color</Label>
          <Input
            id="new-pet-color"
            placeholder="Ej. Blanco y café"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
          />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 pt-2 sm:flex-row sm:items-center">
        <div className="w-full sm:max-w-xs">
          <Input
            id="new-pet-chip"
            placeholder="N° de microchip (opcional)"
            value={nroChip}
            onChange={(e) => setNroChip(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
          />
        </div>

        <Button
          type="submit"
          className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-sm font-medium text-white hover:bg-[#8E3D19]"
        >
          Guardar mascota
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
