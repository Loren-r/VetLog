import type { ConsultaEnCurso } from "@/mocks/veterinario.mocks";

interface PatientFichaBannerProps {
  consulta: ConsultaEnCurso;
}

export function PatientFichaBanner({ consulta }: PatientFichaBannerProps) {
  return (
    <section className="grid grid-cols-1 gap-6 rounded-2xl border border-[#EAE3D9] bg-white p-6 md:grid-cols-12">
      <div className="space-y-1 md:col-span-6">
        <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
          Paciente · Ficha {consulta.ficha_paciente}
        </p>
        <h2 className="text-2xl font-bold text-[#25372E]">
          {consulta.mascota_nombre}
        </h2>
        <p className="text-sm text-[#65726A]">{consulta.especie_raza_sexo}</p>
        <p className="text-xs text-[#65726A]">{consulta.edad_peso_chip}</p>
      </div>

      <div className="flex flex-col justify-between gap-3 border-t border-[#F0EAE1] pt-4 md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
              Tutora
            </p>
            <p className="mt-1 text-base font-bold text-[#25372E]">
              {consulta.tutor_nombre}
            </p>
            <p className="mt-1 text-xs text-[#65726A]">
              {consulta.tutor_telefono}
            </p>
            <p className="text-xs text-[#65726A]">{consulta.tutor_correo}</p>
          </div>

          <span className="rounded-xl bg-[#FAF6F2] px-3 py-1.5 text-xs font-medium text-[#65726A]">
            {consulta.alergias}
          </span>
        </div>
      </div>
    </section>
  );
}