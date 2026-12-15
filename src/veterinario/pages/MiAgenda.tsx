import { useState } from "react";
import { useNavigate } from "react-router";
import { Check, ChevronLeft, ChevronRight, Minus } from "lucide-react";
import { useVeterinario } from "../context/VeterinarioContext";

export default function MiAgenda() {
  const {
    citasDia,
    semanas,
    cargarPacienteEnAtencion,
    toggleBloqueDisponibilidad,
  } = useVeterinario();

  const navigate = useNavigate();
  const [semanaIdx, setSemanaIdx] = useState(0);
  const [disponibilidadGuardada, setDisponibilidadGuardada] = useState(false);

  const semanaActual = semanas[semanaIdx] ?? semanas[0];

  const handleAtender = (nroReserva: number) => {
    cargarPacienteEnAtencion(nroReserva);
    navigate("/veterinario/AtencionClinica");
  };

  const handleGuardarDisponibilidad = () => {
    setDisponibilidadGuardada(true);
    setTimeout(() => setDisponibilidadGuardada(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      {/* Columna izquierda: Pacientes programados del día */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white xl:col-span-7">
        <div className="border-b border-[#F0EAE1] px-6 py-4">
          <h2 className="text-lg font-bold text-[#25372E]">
            Pacientes del día
          </h2>
          <p className="text-xs text-[#65726A]">
            Selecciona un paciente en espera para iniciar o continuar su ficha
            clínica.
          </p>
        </div>

        <div className="divide-y divide-[#F0EAE1]">
          {citasDia.map((cita) => (
            <div
              key={cita.nro_reserva}
              className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 shrink-0">
                  <p className="text-sm font-bold text-[#25372E]">
                    {cita.hora_inicio}
                  </p>
                  <p className="text-xs text-[#65726A]">{cita.hora_termino}</p>
                </div>

                <div>
                  <p className="text-sm font-bold text-[#25372E]">
                    {cita.mascota_nombre}{" "}
                    <span className="text-xs font-normal text-[#65726A]">
                      ({cita.ficha_paciente})
                    </span>
                  </p>
                  <p className="text-xs text-[#65726A]">
                    {cita.motivo} · Tutor: {cita.tutor_nombre}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end sm:self-center">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    cita.estado === "en_atencion"
                      ? "bg-[#E6EFEA] text-[#25372E]"
                      : cita.estado === "en_espera"
                        ? "bg-[#F6E3D7] text-[#A84B21]"
                        : cita.estado === "atendida"
                          ? "bg-[#F3EFEA] text-[#65726A]"
                          : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {cita.estado === "en_atencion"
                    ? "En atención"
                    : cita.estado === "en_espera"
                      ? "En espera"
                      : cita.estado === "atendida"
                        ? "Atendida"
                        : "Confirmada"}
                </span>

                {cita.estado !== "atendida" && (
                  <button
                    type="button"
                    onClick={() => handleAtender(cita.nro_reserva)}
                    className="cursor-pointer rounded-xl bg-[#A84B21] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#8E3D19]"
                  >
                    {cita.estado === "en_atencion" ? "Ir a ficha" : "Atender"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Columna derecha: Mi Disponibilidad semanal */}
      <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6 xl:col-span-5">
        <div>
          <h2 className="text-lg font-bold text-[#25372E]">
            Mi Disponibilidad
          </h2>
          <p className="text-xs text-[#65726A]">
            Marca los bloques en que podrás atender.
          </p>
        </div>

        {/* Selector de semana */}
        <div className="flex items-center justify-between rounded-xl border border-[#E2DBD0] bg-[#FAF6F2]/60 px-3 py-2 text-xs font-semibold text-[#25372E]">
          <button
            type="button"
            aria-label="Semana anterior"
            disabled={semanaIdx === 0}
            onClick={() => setSemanaIdx((i) => Math.max(0, i - 1))}
            className="cursor-pointer rounded p-1 text-[#65726A] hover:bg-white disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span>{semanaActual.etiqueta}</span>
          <button
            type="button"
            aria-label="Semana siguiente"
            disabled={semanaIdx === semanas.length - 1}
            onClick={() =>
              setSemanaIdx((i) => Math.min(semanas.length - 1, i + 1))
            }
            className="cursor-pointer rounded p-1 text-[#65726A] hover:bg-white disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Leyenda */}
        <div className="flex items-center gap-5 text-xs text-[#65726A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-[#25372E]" />
            Disponible
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs border border-[#E2DBD0] bg-[#FAF6F2]" />
            No disponible
          </span>
        </div>

        {/* Grilla semanal */}
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1.5 text-center">
            <thead>
              <tr>
                <th className="w-12" />
                {semanaActual.dias.map((dia) => (
                  <th
                    key={dia.key}
                    className={`rounded-lg py-1 text-[11px] font-semibold ${
                      dia.key === "mar"
                        ? "bg-[#F6E3D7] text-[#A84B21]"
                        : "text-[#65726A]"
                    }`}
                  >
                    {dia.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {semanaActual.horas.map((hora) => (
                <tr key={hora}>
                  <td className="pr-1 text-left text-xs font-medium text-[#65726A]">
                    {hora}
                  </td>
                  {semanaActual.dias.map((dia) => {
                    const key = `${dia.key}_${hora}`;
                    const activo = Boolean(semanaActual.bloques[key]);
                    return (
                      <td key={key}>
                        <button
                          type="button"
                          aria-label={`${dia.label} ${hora}`}
                          aria-pressed={activo}
                          onClick={() =>
                            toggleBloqueDisponibilidad(
                              semanaActual.id_semana,
                              key,
                            )
                          }
                          className={`flex h-9 w-full cursor-pointer items-center justify-center rounded-lg transition-colors ${
                            activo
                              ? "bg-[#25372E] text-white hover:bg-[#1B2922]"
                              : "bg-[#FAF6F2] text-[#65726A] hover:bg-[#EFE8DE]"
                          }`}
                        >
                          {activo ? (
                            <Check className="size-3.5" />
                          ) : (
                            <Minus className="size-3.5" />
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-[#65726A]">
          Bloques de 1 hora · Selecciona para cambiar
        </p>

        <button
          type="button"
          onClick={handleGuardarDisponibilidad}
          className="h-11 w-full cursor-pointer rounded-xl bg-[#25372E] text-sm font-semibold text-white transition-colors hover:bg-[#1B2922]"
        >
          {disponibilidadGuardada
            ? "Disponibilidad guardada"
            : "Guardar disponibilidad"}
        </button>
      </section>
    </div>
  );
}
