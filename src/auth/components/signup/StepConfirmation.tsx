import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StepConfirmationProps {
  onBack: () => void;
}

export function StepConfirmation({ onBack }: StepConfirmationProps) {
  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#F5EFE6] text-[#25372E]">
        <ShieldCheck className="size-" />
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#25372E]">¡Todo listo!</h2>
        <p className="text-sm text-[#65726A]">
          Finaliza para iniciar el cuidado de quienes más quieres.
        </p>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-12 flex-1 cursor-pointer rounded-xl border-[#E2DBD0] text-[#25372E]"
        >
          Volver
        </Button>
        <Button
          type="submit"
          className="h-12 flex-[2] cursor-pointer rounded-xl bg-[#25372E] text-base font-medium text-white hover:bg-[#4B5D53]"
        >
          Finalizar e iniciar
        </Button>
      </div>
    </div>
  );
}