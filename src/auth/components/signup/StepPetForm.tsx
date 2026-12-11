import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SignupData, SignupErrors } from "../../hooks/useSignup";

interface StepPetFormProps {
  data: SignupData;
  errors: SignupErrors;
  maxDate: string;
  onChange: <K extends keyof SignupData>(
    field: K,
    value: SignupData[K],
  ) => void;
  onNext: () => void;
  onBack: () => void;
}

const SELECT_CLASSES =
  "h-12 w-full rounded-xl border border-[#E2DBD0] bg-transparent px-4 text-sm text-[#25372E] outline-none transition-colors focus:border-[#A84B21] focus:ring-2 focus:ring-[#A84B21]/20" ;

export function StepPetForm({
  data,
  errors,
  maxDate,
  onChange,
  onNext,
  onBack,
}: StepPetFormProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-[#25372E]">
          Cuéntanos de tu mascota
        </h2>
        <p className="text-sm text-[#65726A]">
          Podrás agregar más mascotas luego desde tu perfil.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="petName">Nombre de la mascota</Label>
          <Input
            id="petName"
            placeholder="Ej. Toby"
            value={data.petName}
            onChange={(e) => onChange("petName", e.target.value)}
            className={`h-12 rounded-xl px-4 ${
              errors.petName
                ? "border-red-500 focus-visible:ring-red-500"
                : "border-[#E2DBD0]"
            }`}
          />
          {errors.petName && (
            <p className="text-xs font-medium text-red-600">{errors.petName}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="petSex">Sexo</Label>
            <select
              id="petSex"
              value={data.petSex}
              onChange={(e) =>
                onChange("petSex", e.target.value as SignupData["petSex"])
              }
              className={SELECT_CLASSES}
            >
              <option value="Macho">Macho</option>
              <option value="Hembra">Hembra</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="petBirth">Fecha de Nacimiento</Label>
            <Input
              id="petBirth"
              type="date"
              max={maxDate}
              value={data.petBirth}
              onChange={(e) => onChange("petBirth", e.target.value)}
              className={`h-12 rounded-xl px-4 ${
                errors.petBirth
                  ? "border-red-500 focus-visible:ring-red-500"
                  : "border-[#E2DBD0]"
              }`}
            />
            {errors.petBirth && (
              <p className="text-xs font-medium text-red-600">
                {errors.petBirth}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="petSpecies">Especie</Label>
            <select
              id="petSpecies"
              value={data.petSpecies}
              onChange={(e) =>
                onChange(
                  "petSpecies",
                  e.target.value as SignupData["petSpecies"],
                )
              }
              className={SELECT_CLASSES}
            >
              <option value="Perro">Perro</option>
              <option value="Gato">Gato</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="petBreed">Raza (opcional)</Label>
            <Input
              id="petBreed"
              placeholder="Ej. Mestizo"
              value={data.petBreed}
              onChange={(e) => onChange("petBreed", e.target.value)}
              className="h-12 rounded-xl border-[#E2DBD0] px-4"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="petColor">Color</Label>
            <Input
              id="petColor"
              placeholder="Ej. Café y blanco"
              value={data.petColor}
              onChange={(e) => onChange("petColor", e.target.value)}
              className="h-12 rounded-xl border-[#E2DBD0] px-4"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="petChip">Número de Chip</Label>
            <Input
              id="petChip"
              placeholder="Ej. 981000012345678"
              value={data.petChip}
              onChange={(e) => onChange("petChip", e.target.value)}
              className="h-12 rounded-xl border-[#E2DBD0] px-4"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-12 flex-1 cursor-pointer rounded-xl border-[#E2DBD0] text-[#25372E]"
        >
          <ArrowLeft className="mr-2 size-4" /> Volver
        </Button>
        <Button
          type="button"
          onClick={onNext}
          className="h-12 flex-[2] cursor-pointer rounded-xl bg-[#A84B21] text-base font-medium text-white hover:bg-[#8E3D19]"
        >
          Continuar <ArrowRight className="ml-5 size-4" />
        </Button>
      </div>
    </div>
  );
}
