import { useState, type SyntheticEvent } from "react";
import {
  AlertCircle,
  CalendarCheck2,
  CalendarRange,
  Check,
  CheckCircle2,
  Lock,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validarFechasAgenda } from "@/lib/validators";
import type { AgendaMensual as AgendaMensualItem } from "@/types/vetlog.types";
import { useAdministrador } from "../context/AdministradorContext";
import {
  calcularDiasAgenda,
  formatFechaCortaCL,
  formatPeriodoMes,
  getSiguientePeriodoSugerido,
} from "../utils/adminFormatters";

export default function AgendaMensual() {
  const {
    personal,
    agendas,
    abrirAgendaMensual,
    actualizarFechasAgenda,
    solicitarCorreccionAgenda,
    aprobarAgenda,
    cerrarAgendaMensual,
  } = useAdministrador();

  const veterinarios = personal.filter(
    (p) => p.rol === 3 && p.estado === "Activo",
  );
  const [sugerencia] = useState(() => getSiguientePeriodoSugerido());
  const [idVeterinario, setIdVeterinario] = useState<number | "">(
    veterinarios[0]?.id_usuario ?? "",
  );
  const [periodo, setPeriodo] = useState(sugerencia.periodo);
  const [fechaApertura, setFechaApertura] = useState(sugerencia.fechaApertura);
  const [fechaCierre, setFechaCierre] = useState(sugerencia.fechaCierre);
  const [observacion, setObservacion] = useState("");
  const [errorForm, setErrorForm] = useState("");
  const [mensajeOk, setMensajeOk] = useState("");

  // Estado modal de edición de fechas
  const [agendaEditando, setAgendaEditando] =
    useState<AgendaMensualItem | null>(null);
  const [editApertura, setEditApertura] = useState("");
  const [editCierre, setEditCierre] = useState("");
  const [errorEdit, setErrorEdit] = useState("");

  // Estado modal de corrección (RF-38)
  const [agendaCorreccion, setAgendaCorreccion] =
    useState<AgendaMensualItem | null>(null);
  const [obsCorreccion, setObsCorreccion] = useState("");
  const [errorCorreccion, setErrorCorreccion] = useState("");

  const agendasAbiertas = agendas.filter((a) => a.estado === "abierta");
  const diasPreview = calcularDiasAgenda(fechaApertura, fechaCierre);
  const errorPreview =
    fechaApertura && fechaCierre
      ? validarFechasAgenda(fechaApertura, fechaCierre)
      : null;

  const handleAbrirAgenda = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensajeOk("");

    const resultado = abrirAgendaMensual({
      id_veterinario: idVeterinario,
      periodo,
      fecha_apertura: fechaApertura,
      fecha_cierre: fechaCierre,
      observacion,
    });

    if (!resultado.ok) {
      setErrorForm(resultado.error ?? "No se pudo abrir la agenda.");
      return;
    }

    setErrorForm("");
    setObservacion("");
    setMensajeOk(
      `Agenda de ${formatPeriodoMes(periodo)} abierta correctamente.`,
    );
  };

  const abrirModalEdicion = (agenda: AgendaMensualItem) => {
    setAgendaEditando(agenda);
    setEditApertura(agenda.fecha_apertura);
    setEditCierre(agenda.fecha_cierre);
    setErrorEdit("");
  };

  const handleGuardarEdicion = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!agendaEditando) return;

    const resultado = actualizarFechasAgenda(
      agendaEditando.id_agenda,
      editApertura,
      editCierre,
    );

    if (!resultado.ok) {
      setErrorEdit(resultado.error ?? "No se pudieron actualizar las fechas.");
      return;
    }

    setAgendaEditando(null);
    setErrorEdit("");
    setMensajeOk(
      `Fechas de ${formatPeriodoMes(agendaEditando.periodo)} actualizadas.`,
    );
  };

  const handleEnviarCorreccion = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!agendaCorreccion) return;
    const res = solicitarCorreccionAgenda(
      agendaCorreccion.id_agenda,
      obsCorreccion,
    );
    if (!res.ok) {
      setErrorCorreccion(res.error ?? "");
      return;
    }
    setAgendaCorreccion(null);
    setObsCorreccion("");
    setErrorCorreccion("");
    setMensajeOk(res.mensaje ?? "Observación de corrección enviada.");
  };

  const handleAprobar = (agenda: AgendaMensualItem) => {
    const res = aprobarAgenda(agenda.id_agenda);
    if (!res.ok) {
      setErrorForm(res.error ?? "");
      setMensajeOk("");
      return;
    }
    setErrorForm("");
    setMensajeOk(res.mensaje ?? "Agenda aprobada correctamente");
  };

  return (
    <div className="space-y-6">
      {/* Indicadores superiores */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CalendarCheck2 className="size-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#65726A]">
              Agendas abiertas
            </p>
            <p className="text-2xl font-bold text-[#25372E]">
              {String(agendasAbiertas.length).padStart(2, "0")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F6E3D7] text-[#A84B21]">
            <CalendarRange className="size-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#65726A]">
              Última agenda vigente
            </p>
            <p className="text-sm font-bold text-[#25372E]">
              {agendasAbiertas[0]
                ? formatPeriodoMes(agendasAbiertas[0].periodo)
                : "Sin agenda abierta"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE3D9] bg-white p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF6F2] text-[#65726A]">
            <Lock className="size-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#65726A]">
              Periodos registrados
            </p>
            <p className="text-2xl font-bold text-[#25372E]">
              {String(agendas.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      {/* Formulario de apertura de agenda mensual */}
      <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6">
        <div>
          <h2 className="text-lg font-bold text-[#25372E]">
            Abrir nueva agenda mensual
          </h2>
          <p className="text-xs text-[#65726A]">
            Define el veterinario, periodo y ventana de atención. La fecha de
            cierre debe ser estrictamente posterior a la fecha de apertura.
          </p>
        </div>

        {errorForm && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
          >
            {errorForm}
          </p>
        )}

        {mensajeOk && (
          <p className="flex items-center gap-2 rounded-xl bg-[#EEF3EF] px-4 py-2.5 text-xs font-medium text-[#25372E]">
            <Check className="size-4 text-emerald-700" />
            <span>{mensajeOk}</span>
          </p>
        )}

        <form noValidate onSubmit={handleAbrirAgenda} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="agenda-vet">Veterinario *</Label>
              <select
                id="agenda-vet"
                value={idVeterinario}
                onChange={(e) => {
                  setIdVeterinario(
                    e.target.value ? Number(e.target.value) : "",
                  );
                  setErrorForm("");
                  setMensajeOk("");
                }}
                className="h-11 w-full rounded-xl border border-[#E2DBD0] bg-white px-3.5 text-sm text-[#25372E] outline-none focus:border-[#A84B21]"
              >
                <option value="">Selecciona un veterinario</option>
                {veterinarios.map((vet) => (
                  <option key={vet.id_usuario} value={vet.id_usuario}>
                    {vet.nombre_completo}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="agenda-periodo">Mes / Periodo *</Label>
              <Input
                id="agenda-periodo"
                type="month"
                value={periodo}
                onChange={(e) => {
                  setPeriodo(e.target.value);
                  setErrorForm("");
                  setMensajeOk("");
                }}
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="agenda-apertura">Fecha de apertura *</Label>
              <Input
                id="agenda-apertura"
                type="date"
                value={fechaApertura}
                onChange={(e) => {
                  setFechaApertura(e.target.value);
                  setErrorForm("");
                  setMensajeOk("");
                }}
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="agenda-cierre">Fecha de cierre *</Label>
              <Input
                id="agenda-cierre"
                type="date"
                value={fechaCierre}
                onChange={(e) => {
                  setFechaCierre(e.target.value);
                  setErrorForm("");
                  setMensajeOk("");
                }}
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="agenda-obs">Observación (opcional)</Label>
              <Input
                id="agenda-obs"
                value={observacion}
                onChange={(e) => setObservacion(e.target.value)}
                placeholder="Ej. Horario normal salvo festivos del mes"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>

            <Button
              type="submit"
              className="h-11 shrink-0 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-sm font-semibold text-white hover:bg-[#8E3D19]"
            >
              <Plus className="mr-1.5 size-4" />
              Abrir agenda mensual
            </Button>
          </div>

          {errorPreview ? (
            <p className="text-xs font-medium text-[#A84B21]">{errorPreview}</p>
          ) : (
            diasPreview > 0 && (
              <p className="text-xs text-[#65726A]">
                Ventana configurada:{" "}
                <strong className="text-[#25372E]">{diasPreview} días</strong> (
                {formatFechaCortaCL(fechaApertura)} al{" "}
                {formatFechaCortaCL(fechaCierre)})
              </p>
            )
          )}
        </form>
      </section>

      {/* Tabla de agendas mensuales registradas y revisión consolidada */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
        <div className="border-b border-[#F0EAE1] px-6 py-4">
          <h2 className="text-lg font-bold text-[#25372E]">
            Revisión Consolidada e Historial de Agendas
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                <th className="px-5 py-3.5">Periodo / Veterinario</th>
                <th className="px-5 py-3.5">Fecha apertura</th>
                <th className="px-5 py-3.5">Fecha cierre</th>
                <th className="px-5 py-3.5">Duración</th>
                <th className="px-5 py-3.5">Bloques</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1] text-sm">
              {agendas.map((agenda) => {
                const dias = calcularDiasAgenda(
                  agenda.fecha_apertura,
                  agenda.fecha_cierre,
                );
                return (
                  <tr key={agenda.id_agenda} className="hover:bg-[#FAF6F2]/60">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#25372E]">
                        {formatPeriodoMes(agenda.periodo)}
                      </p>
                      <p className="text-xs font-medium text-[#25372E]">
                        {agenda.veterinario_nombre}
                      </p>
                      {agenda.observacion && (
                        <p className="text-xs text-[#65726A]">
                          {agenda.observacion}
                        </p>
                      )}
                      {agenda.observacion_correccion && (
                        <p className="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#FAF0E8] px-2 py-0.5 text-[11px] font-medium text-[#A84B21]">
                          <AlertCircle className="size-3" />
                          Corrección: {agenda.observacion_correccion}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-[#25372E]">
                      {formatFechaCortaCL(agenda.fecha_apertura)}
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-[#25372E]">
                      {formatFechaCortaCL(agenda.fecha_cierre)}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#65726A]">
                      {dias} días
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {agenda.bloques_registrados > 0 ? (
                        <span className="font-semibold text-[#25372E]">
                          {agenda.bloques_registrados} bloques
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-[#FAF0E8] px-2.5 py-0.5 text-[11px] font-semibold text-[#A84B21]">
                          Sin bloques
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          agenda.estado === "abierta"
                            ? "bg-emerald-50 text-emerald-700"
                            : agenda.estado === "aprobada"
                              ? "bg-[#E6EFEA] text-[#25372E]"
                              : "bg-[#F3EFEA] text-[#65726A]"
                        }`}
                      >
                        {agenda.estado}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {agenda.estado !== "cerrada" ? (
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => abrirModalEdicion(agenda)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#25372E] hover:bg-[#FAF6F2]"
                          >
                            <Pencil className="size-3" />
                            <span>Editar fechas</span>
                          </button>

                          {agenda.estado === "abierta" && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setAgendaCorreccion(agenda);
                                  setObsCorreccion(
                                    agenda.observacion_correccion ?? "",
                                  );
                                  setErrorCorreccion("");
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#A84B21] hover:bg-[#FAF0E8]"
                              >
                                <span>Solicitar corrección</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAprobar(agenda)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#25372E] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#1B2922]"
                              >
                                <CheckCircle2 className="size-3" />
                                <span>Aprobar</span>
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              cerrarAgendaMensual(agenda.id_agenda)
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#65726A] hover:bg-red-50 hover:text-red-700"
                          >
                            <Lock className="size-3" />
                            <span>Cerrar</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#65726A]">
                          Finalizada
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal para ajustar fechas */}
      {agendaEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
                  Ajustar Vigencia
                </p>
                <h3 className="text-xl font-bold text-[#25372E]">
                  {formatPeriodoMes(agendaEditando.periodo)}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Cerrar modal de fechas"
                onClick={() => setAgendaEditando(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[#65726A] hover:bg-[#FAF6F2]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              noValidate
              onSubmit={handleGuardarEdicion}
              className="mt-5 space-y-4"
            >
              {errorEdit && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
                >
                  {errorEdit}
                </p>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="edit-apertura">Fecha de apertura *</Label>
                <Input
                  id="edit-apertura"
                  type="date"
                  value={editApertura}
                  onChange={(e) => {
                    setEditApertura(e.target.value);
                    setErrorEdit("");
                  }}
                  className="h-11 rounded-xl border-[#E2DBD0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-cierre">Fecha de cierre *</Label>
                <Input
                  id="edit-cierre"
                  type="date"
                  value={editCierre}
                  onChange={(e) => {
                    setEditCierre(e.target.value);
                    setErrorEdit("");
                  }}
                  className="h-11 rounded-xl border-[#E2DBD0]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAgendaEditando(null)}
                  className="h-11 cursor-pointer rounded-xl border-[#E2DBD0]"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-white hover:bg-[#8E3D19]"
                >
                  Guardar fechas
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para solicitar corrección (RF-38) */}
      {agendaCorreccion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
                  Solicitar Corrección
                </p>
                <h3 className="text-xl font-bold text-[#25372E]">
                  {agendaCorreccion.veterinario_nombre}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Cerrar modal de corrección"
                onClick={() => setAgendaCorreccion(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[#65726A] hover:bg-[#FAF6F2]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              noValidate
              onSubmit={handleEnviarCorreccion}
              className="mt-5 space-y-4"
            >
              {errorCorreccion && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
                >
                  {errorCorreccion}
                </p>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="corr-obs">Observación para el veterinario *</Label>
                <textarea
                  id="corr-obs"
                  rows={3}
                  value={obsCorreccion}
                  onChange={(e) => {
                    setObsCorreccion(e.target.value);
                    setErrorCorreccion("");
                  }}
                  placeholder="Ej. Faltan bloques de atención en horario tarde"
                  className="w-full rounded-xl border border-[#E2DBD0] bg-white p-3 text-sm text-[#25372E] outline-none focus:border-[#A84B21]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAgendaCorreccion(null)}
                  className="h-11 cursor-pointer rounded-xl border-[#E2DBD0]"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-white hover:bg-[#8E3D19]"
                >
                  Enviar observación
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
