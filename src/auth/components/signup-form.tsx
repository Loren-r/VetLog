import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { useSignup } from "../hooks/useSignup";
import { SignupStepper } from "./signup/SignupStepper";
import { StepUserForm } from "./signup/StepUserForm";
import { StepPetForm } from "./signup/StepPetForm";
import { StepConfirmation } from "./signup/StepConfirmation";

export function SignupForm({ className = "" }: { className?: string }) {
  const {
    step,
    formData,
    errors,
    today,
    updateField,
    nextStep,
    prevStep,
    handleSubmit,
  } = useSignup();

  return (
    <Card
      className={`rounded-3xl border-[#EAE3D9] bg-white p-8 shadow-sm sm:p-10   ${className}`}
    >
      <CardContent className="space-y-6 p-0 ">
        
        <SignupStepper currentStep={step} />

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <StepUserForm
              data={formData}
              errors={errors}
              onChange={updateField}
              onNext={nextStep}
            />
          )}

          {step === 2 && (
            <StepPetForm
              data={formData}
              errors={errors}
              maxDate={today}
              onChange={updateField}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}

          {step === 3 && <StepConfirmation onBack={prevStep} />}
        </form>

        <p className="pt-2 text-center text-sm text-[#65726A]">
          ¿Ya tienes una cuenta?{" "}
          <Link
            to="/auth/InicioSesion"
            className="font-semibold text-[#A84B21] hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
