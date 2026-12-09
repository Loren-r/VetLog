import { SignupForm } from "../components/signup-form";

export function Registrarse() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-[#F5EFE6] p-6 md:p-10">
      <img
        src="/img/Imagen1.png"
        alt="VetLog"
        className="h-25 w-auto object-contain mix-blend-multiply"
      />

      <div className="w-full max-w-md">
        <SignupForm />
      </div>
    </div>
  );
}