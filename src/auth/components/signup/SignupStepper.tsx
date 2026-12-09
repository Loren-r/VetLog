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
    <div className="flex items-center justify-between px-10">
      {STEPS.map((item, index) => {
        const isCompleted = currentStep > item.number;
        const isActive = currentStep === item.number;

        return (
          <div key={item.number} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`flex size-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  isCompleted
                    ? "bg-[#25372E] text-white"
                    : isActive
                      ? "bg-[#A84B21] text-white ring-4 ring-[#A84B21]/20"
                      : "border border-[#DCD5CA] bg-[#FAF6F2] text-[#65726A]"
                }`}
              >
                {isCompleted ? <Check className="size-7" /> : item.number}
              </div>
              <span
                className={`text-xs font-medium ${
                  isActive ? "text-[#25372E]" : "text-[#65726A]"
                }`}
              >
                {item.label}
              </span>
            </div>

            {index < STEPS.length - 1 && (
              <div
                className={`mx-1 mb-5 h-[3px] flex-1 transition-colors ${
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