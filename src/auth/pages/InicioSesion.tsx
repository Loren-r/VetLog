import { Lock } from "lucide-react";
import { LoginForm } from "@/auth/components/login-form";

export const InicioSesion = () => {
  return (
    <main className="min-h-svh w-full bg-[#F5EFE6] px-8 py-8 lg:px-20">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        {/* Mitad Izquierda: Presentación */}
        <section className="hidden h-full flex-col justify-between py-6 lg:flex">
          <p className="text-xs font-medium tracking-[0.2em] text-[#65726A] uppercase">
            Gestión veterinaria, más humana.
          </p>

          <div className="max-w-md space-y-6">
            <div className="h-1 w-8 rounded-full bg-[#A84B21]" />

            <h1 className="text-4xl font-bold leading-tight text-[#25372E] xl:text-5xl">
              Su bienestar, <br />
              en buenas manos.
            </h1>

            <p className="text-base leading-relaxed text-[#65726A]">
              Todo lo que necesitas para acompañar la salud de tus mascotas, en
              un solo lugar.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <span className="rounded-full border border-[#DCD5CA] bg-[#FAF6F2]/60 px-4 py-1.5 text-xs font-medium text-[#4B5D53]">
                Tus mascotas
              </span>
              <span className="rounded-full border border-[#DCD5CA] bg-[#FAF6F2]/60 px-4 py-1.5 text-xs font-medium text-[#4B5D53]">
                Sus citas
              </span>
              <span className="rounded-full border border-[#DCD5CA] bg-[#FAF6F2]/60 px-4 py-1.5 text-xs font-medium text-[#4B5D53]">
                Su historial
              </span>
            </div>
          </div>

          <p className="text-xs text-[#65726A]">
            Cerca de ti. Cerca de quienes más quieres.
          </p>
        </section>

        {/* Mitad Derecha: Logo + Formulario */}
        <section className="flex w-full flex-col items-center justify-center">
          <div className="flex w-full max-w-lg flex-col items-center gap-6">
            <img
              src="/img/Imagen1.png"
              alt="Logo VetLog"
              className="w-40 mix-blend-multiply"
            />

            <LoginForm className="w-full" />

            <p className="flex items-center gap-1.5 text-xs text-[#65726A]">
              <Lock className="size-3.5" />
              Un espacio seguro para ti y tus mascotas.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};
