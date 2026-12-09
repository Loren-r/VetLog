import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SignupData, SignupErrors } from "../../hooks/useSignup";

interface StepUserFormProps {
  data: SignupData;
  errors: SignupErrors;
  onChange: <K extends keyof SignupData>(field: K, value: SignupData[K]) => void;
  onNext: () => void;
}

export function StepUserForm({ data, errors, onChange, onNext }: StepUserFormProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-[#25372E]">¡Únete a VetLog!</h2>
        <p className="text-sm text-[#65726A]">
          Regístrate y comienza a cuidar de quienes más quieres.
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="nombre">Nombre</Label>
            <Input
              id="nombre"
              placeholder="Ej. José"
              value={data.nombre}
              onChange={(e) => onChange("nombre", e.target.value)}
              className={`h-12 rounded-xl px-4 ${
                errors.nombre ? "border-red-500 focus-visible:ring-red-500" : "border-[#E2DBD0]"
              }`}
            />
            {errors.nombre && (
              <p className="text-xs font-medium text-red-600">{errors.nombre}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apellido">Apellido</Label>
            <Input
              id="apellido"
              placeholder="Ej. Martínez"
              value={data.apellido}
              onChange={(e) => onChange("apellido", e.target.value)}
              className={`h-12 rounded-xl px-4 ${
                errors.apellido ? "border-red-500 focus-visible:ring-red-500" : "border-[#E2DBD0]"
              }`}
            />
            {errors.apellido && (
              <p className="text-xs font-medium text-red-600">{errors.apellido}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            type="email"
            placeholder="nombre@correo.com"
            value={data.email}
            onChange={(e) => onChange("email", e.target.value)}
            className={`h-12 rounded-xl px-4 ${
              errors.email ? "border-red-500 focus-visible:ring-red-500" : "border-[#E2DBD0]"
            }`}
          />
          {errors.email && (
            <p className="text-xs font-medium text-red-600">{errors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            placeholder="Mínimo 8 caracteres"
            value={data.password}
            onChange={(e) => onChange("password", e.target.value)}
            className={`h-12 rounded-xl px-4 ${
              errors.password ? "border-red-500 focus-visible:ring-red-500" : "border-[#E2DBD0]"
            }`}
          />
          {errors.password && (
            <p className="text-xs font-medium text-red-600">{errors.password}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Repite tu contraseña"
            value={data.confirmPassword}
            onChange={(e) => onChange("confirmPassword", e.target.value)}
            className={`h-12 rounded-xl px-4 ${
              errors.confirmPassword
                ? "border-red-500 focus-visible:ring-red-500"
                : "border-[#E2DBD0]"
            }`}
          />
          {errors.confirmPassword && (
            <p className="text-xs font-medium text-red-600">{errors.confirmPassword}</p>
          )}
        </div>
      </div>

      <Button
        type="button"
        onClick={onNext}
        className="h-12 w-full cursor-pointer rounded-xl bg-[#A84B21] text-base font-medium text-white hover:bg-[#8E3D19]"
      >
        Continuar <ArrowRight className="ml-2 size-4" />
      </Button>
    </div>
  );
}