import { Check } from "lucide-react";

interface SignupStepperProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { number: 1, label: "Tus Datos" },
  { number: 2, label: "Tu Mascota" },
  { number: 3, label: "Finalización" },
] as const;

export function SignupStepper({ currentStep }: SignupStepperProps) {
  return (
    <div className="flex w-full items-center justify-between">
      {STEPS.map((item, index) => {
        const isCompleted = currentStep > item.number;
        const isActive = currentStep === item.number;
        const hasLine = index < STEPS.length - 1;

        return (
          <div
            key={item.number}
            className={`flex items-center ${hasLine ? "flex-1" : "shrink-0"}`}
          >
            <div className="flex w-20 flex-col items-center gap-1.5 text-center">
              <div
                className={`flex size-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300 ${
                  isCompleted
                    ? "bg-[#25372E] text-white"
                    : isActive
                      ? "bg-[#A84B21] text-white ring-4 ring-[#A84B21]/20"
                      : "border border-[#DCD5CA] bg-[#FAF6F2] text-[#65726A]"
                }`}
              >
                {isCompleted ? <Check className="size-4" /> : item.number}
              </div>
              <span
                className={`text-xs font-medium transition-colors duration-300 ${
                  isActive ? "text-[#25372E]" : "text-[#65726A]"
                }`}
              >
                {item.label}
              </span>
            </div>

            {hasLine && (
              <div
                className={`mx-1 mb-5 h-[2px] flex-1 transition-colors duration-300 ${
                  currentStep > item.number ? "bg-[#25372E]" : "bg-[#EAE3D9]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}