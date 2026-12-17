import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  Minus,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVeterinario } from "../context/VeterinarioContext";

export default function MiAgenda() {
  const {
    citasDia,
    semanas,
    agendasVet,
    bloques,
    cargarPacienteEnAtencion,
    toggleBloqueDisponibilidad,
    registrarBloqueDisponibilidad,
    eliminarBloqueDisponibilidad,
    toggleBloqueEstado,
  } = useVeterinario();

  const navigate = useNavigate();
  const [semanaIdx, setSemanaIdx] = useState(0);
  const [disponibilidadGuardada, setDisponibilidadGuardada] = useState(false);
  const [errorCita, setErrorCita] = useState("");

  // Gestión de bloques horarios por agenda mensual (RF-12, RF-13, RF-38)
  const agendaActivaDefault =
    agendasVet.find((a) => a.estado === "abierta") ?? agendasVet[0];
  const [selectedAgendaId, setSelectedAgendaId] = useState<number>(
    agendaActivaDefault?.id_agenda ?? 2,
  );
  const [bloqueFecha, setBloqueFecha] = useState(
    agendaActivaDefault?.fecha_apertura ?? "2026-12-16",
  );
  const [bloqueInicio, setBloqueInicio] = useState("09:00");
  const [bloqueTermino, setBloqueTermino] = useState("09:30");
  const [errorBloque, setErrorBloque] = useState("");
  const [mensajeBloque, setMensajeBloque] = useState("");

  const semanaActual = semanas[semanaIdx] ?? semanas[0];
  const agendasConCorreccion = agendasVet.filter(
    (a) => Boolean(a.observacion_correccion) && a.estado === "abierta",
  );

  const handleAtender = (nroReserva: number) => {
    setErrorCita("");
    const res = cargarPacienteEnAtencion(nroReserva);
    if (!res.ok) {
      setErrorCita(res.error ?? "No se pudo abrir la atención.");
      return;
    }
    navigate("/veterinario/AtencionClinica");
  };

  const handleGuardarDisponibilidad = () => {
    setDisponibilidadGuardada(true);
    setTimeout(() => setDisponibilidadGuardada(false), 2500);
  };

  const handleRegistrarBloque = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorBloque("");
    setMensajeBloque("");
    const res = registrarBloqueDisponibilidad({
      id_agenda: selectedAgendaId,
      fecha: bloqueFecha,
      hora_inicio: bloqueInicio,
      hora_termino: bloqueTermino,
    });
    if (!res.ok) {
      setErrorBloque(res.error ?? "No se pudo registrar el bloque.");
      return;
    }
    setMensajeBloque(res.mensaje ?? "Disponibilidad registrada correctamente");
  };

  return (
    <div className="space-y-6">
      {/* Alertas de corrección solicitada por administrador (RF-38) */}
      {agendasConCorreccion.map((ag) => (
        <div
          key={ag.id_agenda}
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[#A84B21]/30 bg-[#FAF0E8] px-5 py-3.5 text-xs text-[#25372E]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#A84B21]" />
          <div>
            <p className="font-bold text-[#A84B21]">
              Corrección solicitada en agenda {ag.periodo}
            </p>
            <p className="mt-0.5">{ag.observacion_correccion}</p>
          </div>
        </div>
      ))}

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
            {errorCita && (
              <p
                role="alert"
                className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
              >
                {errorCita}
              </p>
            )}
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
                    <p className="text-xs text-[#65726A]">
                      {cita.hora_termino}
                    </p>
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

      {/* Gestión de bloques horarios por Agenda Mensual (RF-12, RF-13, RF-39, RF-40) */}
      <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6">
        <div>
          <h2 className="text-lg font-bold text-[#25372E]">
            Bloques horarios por Agenda Mensual
          </h2>
          <p className="text-xs text-[#65726A]">
            Registra o bloquea horarios dentro de tus agendas mensuales
            abiertas.
          </p>
        </div>

        {errorBloque && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
          >
            {errorBloque}
          </p>
        )}

        {mensajeBloque && (
          <p className="rounded-xl bg-[#EEF3EF] px-4 py-2.5 text-xs font-medium text-[#25372E]">
            {mensajeBloque}
          </p>
        )}

        <form
          noValidate
          onSubmit={handleRegistrarBloque}
          className="grid grid-cols-1 items-end gap-3 sm:grid-cols-5"
        >
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="bloque-agenda">Agenda mensual</Label>
            <select
              id="bloque-agenda"
              value={selectedAgendaId}
              onChange={(e) => {
                setSelectedAgendaId(Number(e.target.value));
                setErrorBloque("");
              }}
              className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs font-medium text-[#25372E]"
            >
              {agendasVet.map((a) => (
                <option key={a.id_agenda} value={a.id_agenda}>
                  {a.periodo} ({a.fecha_apertura} al {a.fecha_cierre}) ·{" "}
                  {a.estado}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="bloque-fecha">Fecha</Label>
            <Input
              id="bloque-fecha"
              type="date"
              value={bloqueFecha}
              onChange={(e) => {
                setBloqueFecha(e.target.value);
                setErrorBloque("");
              }}
              className="h-10 rounded-xl border-[#E2DBD0]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="bloque-inicio">Inicio</Label>
              <Input
                id="bloque-inicio"
                type="time"
                value={bloqueInicio}
                onChange={(e) => {
                  setBloqueInicio(e.target.value);
                  setErrorBloque("");
                }}
                className="h-10 rounded-xl border-[#E2DBD0]"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bloque-termino">Término</Label>
              <Input
                id="bloque-termino"
                type="time"
                value={bloqueTermino}
                onChange={(e) => {
                  setBloqueTermino(e.target.value);
                  setErrorBloque("");
                }}
                className="h-10 rounded-xl border-[#E2DBD0]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#A84B21] px-4 text-xs font-semibold text-white hover:bg-[#8E3D19]"
          >
            <Plus className="size-4" />
            <span>Registrar bloque</span>
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                <th className="py-2.5 pr-4">Fecha</th>
                <th className="py-2.5 pr-4">Horario</th>
                <th className="py-2.5 pr-4">Estado</th>
                <th className="py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1] text-xs">
              {bloques.map((b) => (
                <tr key={b.id_bloque}>
                  <td className="py-3 pr-4 font-semibold text-[#25372E]">
                    {b.fecha}
                  </td>
                  <td className="py-3 pr-4 text-[#65726A]">
                    {b.hora_inicio} – {b.hora_termino}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        b.estado === "disponible"
                          ? "bg-emerald-50 text-emerald-700"
                          : b.estado === "reservada"
                            ? "bg-[#E6EFEA] text-[#25372E]"
                            : "bg-[#F3EFEA] text-[#65726A]"
                      }`}
                    >
                      {b.estado}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorBloque("");
                          setMensajeBloque("");
                          const res = toggleBloqueEstado(b.id_bloque);
                          if (!res.ok) setErrorBloque(res.error ?? "");
                          else setMensajeBloque(res.mensaje ?? "");
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#25372E] hover:bg-[#FAF6F2]"
                      >
                        {b.estado === "bloqueada" ? (
                          <>
                            <Unlock className="size-3" />
                            <span>Habilitar</span>
                          </>
                        ) : (
                          <>
                            <Lock className="size-3" />
                            <span>Bloquear</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorBloque("");
                          setMensajeBloque("");
                          const res = eliminarBloqueDisponibilidad(b.id_bloque);
                          if (!res.ok) setErrorBloque(res.error ?? "");
                          else setMensajeBloque(res.mensaje ?? "");
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#65726A] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="size-3" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
