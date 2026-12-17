import { useState, type SyntheticEvent } from "react";
import { Check, Settings2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validarRangoFiltroFechas } from "@/lib/validators";
import type { RegistroAuditoria } from "@/types/vetlog.types";
import { useAdministrador } from "../context/AdministradorContext";
import { formatFechaHoraLog } from "../utils/adminFormatters";

const ACCIONES: ("Todas" | RegistroAuditoria["accion"])[] = [
  "Todas",
  "Crear",
  "Modificar",
  "Anular",
];

export default function Auditoria() {
  const { auditoria, personal, configuracion, actualizarConfiguracion } =
    useAdministrador();

  const [usuarioFiltro, setUsuarioFiltro] = useState("Todos");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [accionFiltro, setAccionFiltro] = useState<
    "Todas" | RegistroAuditoria["accion"]
  >("Todas");

  const [nombreClinica, setNombreClinica] = useState(
    configuracion.nombre_clinica,
  );
  const [sede, setSede] = useState(configuracion.sede);
  const [telefono, setTelefono] = useState(configuracion.telefono);
  const [direccion, setDireccion] = useState(configuracion.direccion);
  const [horario, setHorario] = useState(configuracion.horario_atencion);
  const [guardadoOk, setGuardadoOk] = useState(false);

  const usuariosDisponibles = Array.from(
    new Set([
      ...personal.map((p) => p.correo),
      ...auditoria.map((l) => l.usuario),
    ]),
  ).sort();

  const errorRangoFechas = validarRangoFiltroFechas(fechaDesde, fechaHasta);

  const logsFiltrados = errorRangoFechas
    ? []
    : [...auditoria]
        .sort(
          (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
        )
        .filter((log) => {
          const matchUsuario =
            usuarioFiltro === "Todos" ||
            log.usuario.toLowerCase() === usuarioFiltro.toLowerCase();
          const matchAccion =
            accionFiltro === "Todas" || log.accion === accionFiltro;
          const fechaLog = log.fecha.slice(0, 10);
          const matchDesde = !fechaDesde || fechaLog >= fechaDesde;
          const matchHasta = !fechaHasta || fechaLog <= fechaHasta;
          return matchUsuario && matchAccion && matchDesde && matchHasta;
        });

  const handleSaveConfig = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    actualizarConfiguracion({
      nombre_clinica: nombreClinica,
      sede,
      telefono,
      direccion,
      horario_atencion: horario,
    });
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      {/* Registro de auditoría (solo lectura: RF-05, RF-06, RNF-15) */}
      <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6 xl:col-span-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-[#A84B21]" />
          <div>
            <h2 className="text-lg font-bold text-[#25372E]">
              Registro de Auditoría
            </h2>
            <p className="text-xs text-[#65726A]">
              {logsFiltrados.length}{" "}
              {logsFiltrados.length === 1 ? "evento" : "eventos"} encontrados ·
              Solo lectura
            </p>
          </div>
        </div>

        {/* Filtros: Usuario, Fecha Desde, Fecha Hasta, Acción */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <Label htmlFor="audit-usuario" className="text-[11px]">
              Usuario
            </Label>
            <select
              id="audit-usuario"
              aria-label="Filtrar por usuario"
              value={usuarioFiltro}
              onChange={(e) => setUsuarioFiltro(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs font-medium text-[#25372E] outline-none"
            >
              <option value="Todos">Todos</option>
              {usuariosDisponibles.map((correo) => (
                <option key={correo} value={correo}>
                  {correo}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="audit-desde" className="text-[11px]">
              Fecha desde
            </Label>
            <input
              id="audit-desde"
              type="date"
              aria-label="Fecha desde"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs text-[#25372E] outline-none focus:border-[#A84B21]"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="audit-hasta" className="text-[11px]">
              Fecha hasta
            </Label>
            <input
              id="audit-hasta"
              type="date"
              aria-label="Fecha hasta"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs text-[#25372E] outline-none focus:border-[#A84B21]"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="audit-accion" className="text-[11px]">
              Acción
            </Label>
            <select
              id="audit-accion"
              aria-label="Filtrar por acción"
              value={accionFiltro}
              onChange={(e) =>
                setAccionFiltro(
                  e.target.value as "Todas" | RegistroAuditoria["accion"],
                )
              }
              className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs font-medium text-[#25372E] outline-none"
            >
              {ACCIONES.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {errorRangoFechas && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {errorRangoFechas}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                <th className="py-3 pr-4">Fecha</th>
                <th className="py-3 pr-4">Módulo / Acción</th>
                <th className="py-3 pr-4">Usuario</th>
                <th className="py-3 pr-4">Elemento</th>
                <th className="py-3">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1] text-xs">
              {logsFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-xs text-[#65726A]"
                  >
                    No se encontraron registros para los filtros seleccionados
                  </td>
                </tr>
              ) : (
                logsFiltrados.map((log) => (
                  <tr key={log.id_log}>
                    <td className="py-3 pr-4 whitespace-nowrap text-[#65726A]">
                      {formatFechaHoraLog(log.fecha)}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="font-bold text-[#25372E]">
                        {log.modulo}
                      </span>
                      <span className="ml-1.5 rounded-full bg-[#FAF6F2] px-2 py-0.5 text-[10px] font-semibold text-[#A84B21]">
                        {log.accion}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap font-medium text-[#25372E]">
                      {log.usuario}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap font-semibold text-[#25372E]">
                      {log.elemento}
                    </td>
                    <td className="py-3 text-[#65726A]">{log.detalle}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Parámetros generales de la clínica */}
      <aside className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6 xl:col-span-4">
        <div className="flex items-center gap-2">
          <Settings2 className="size-5 text-[#25372E]" />
          <h2 className="text-lg font-bold text-[#25372E]">
            Configuración de Sede
          </h2>
        </div>

        <form onSubmit={handleSaveConfig} className="space-y-3.5">
          <div className="space-y-1">
            <Label htmlFor="cfg-nombre">Nombre de la clínica</Label>
            <Input
              id="cfg-nombre"
              value={nombreClinica}
              onChange={(e) => setNombreClinica(e.target.value)}
              className="h-10 rounded-xl border-[#E2DBD0]"
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="cfg-sede">Sede</Label>
            <Input
              id="cfg-sede"
              value={sede}
              onChange={(e) => setSede(e.target.value)}
              className="h-10 rounded-xl border-[#E2DBD0]"
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="cfg-tel">Teléfono</Label>
            <Input
              id="cfg-tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              className="h-10 rounded-xl border-[#E2DBD0]"
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="cfg-dir">Dirección</Label>
            <Input
              id="cfg-dir"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              className="h-10 rounded-xl border-[#E2DBD0]"
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="cfg-horario">Horario de atención</Label>
            <Input
              id="cfg-horario"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="h-10 rounded-xl border-[#E2DBD0]"
              required
            />
          </div>

          <Button
            type="submit"
            className="mt-2 h-11 w-full cursor-pointer rounded-xl bg-[#25372E] text-sm font-semibold text-white hover:bg-[#1B2922]"
          >
            {guardadoOk ? (
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4" /> Configuración guardada
              </span>
            ) : (
              "Guardar configuración"
            )}
          </Button>
        </form>
      </aside>
    </div>
  );
}
