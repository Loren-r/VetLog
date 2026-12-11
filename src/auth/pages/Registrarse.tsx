import { SignupForm } from "../components/signup-form";

export const Registrarse = () => {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-[#F5EFE6] p-6 md:p-10">
      <img
        src="/img/Imagen1.png"
        alt="VetLog"
        className="h-25 w-auto object-contain mix-blend-multiply"
      />

      <div className="w-full max-w-xl">
        <SignupForm />
      </div>
    </div>
  );
};
