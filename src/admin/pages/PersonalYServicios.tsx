import { useState, type SyntheticEvent } from "react";
import { Check, Pencil, Plus, Power, Search, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PersonalClinico, ServicioClinico } from "@/types/vetlog.types";
import { ServiceFormModal } from "../components/ServiceFormModal";
import { StaffFormModal } from "../components/StaffFormModal";
import {
  useAdministrador,
  type NuevoPersonalInput,
  type ServicioInput,
} from "../context/AdministradorContext";
import { formatCLPAdmin } from "../utils/adminFormatters";

export default function PersonalYServicios() {
  const {
    personal,
    especialidades,
    servicios,
    registrarPersonal,
    editarPersonal,
    toggleEstadoPersonal,
    crearEspecialidad,
    asignarEspecialidadesVeterinario,
    guardarServicio,
    toggleEstadoServicio,
  } = useAdministrador();

  const [tab, setTab] = useState<"personal" | "especialidades" | "servicios">(
    "personal",
  );
  const [busqueda, setBusqueda] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [mensajeAccion, setMensajeAccion] = useState("");

  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [personaAEditar, setPersonaAEditar] = useState<PersonalClinico | null>(
    null,
  );
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [servicioAEditar, setServicioAEditar] =
    useState<ServicioClinico | null>(null);

  // Estado pestaña Especialidades (RF-35)
  const [espNombre, setEspNombre] = useState("");
  const [espDesc, setEspDesc] = useState("");
  const veterinarios = personal.filter((p) => p.rol === 3);
  const [vetSeleccionadoId, setVetSeleccionadoId] = useState<number>(
    veterinarios[0]?.id_usuario ?? 20,
  );
  const [vetEspIds, setVetEspIds] = useState<number[]>(
    veterinarios[0]?.especialidades_ids ?? [],
  );

  const query = busqueda.trim().toLowerCase();

  const personalFiltrado = personal.filter(
    (p) =>
      !query ||
      p.nombre_completo.toLowerCase().includes(query) ||
      p.correo.toLowerCase().includes(query) ||
      p.rol_nombre.toLowerCase().includes(query),
  );

  const serviciosFiltrados = servicios.filter(
    (s) =>
      !query ||
      s.nombre_servicio.toLowerCase().includes(query) ||
      s.codigo.toLowerCase().includes(query),
  );

  const especialidadesFiltradas = especialidades.filter(
    (e) =>
      !query ||
      e.nombre_especialidad.toLowerCase().includes(query) ||
      (e.descripcion ?? "").toLowerCase().includes(query),
  );

  const handleSavePersonal = (data: NuevoPersonalInput, idUsuario?: number) => {
    setErrorAccion("");
    const res = idUsuario
      ? editarPersonal(idUsuario, data)
      : registrarPersonal(data);
    if (res.ok && res.mensaje) {
      setMensajeAccion(res.mensaje);
    }
    return res;
  };

  const handleSaveServicio = (data: ServicioInput) => {
    setErrorAccion("");
    const res = guardarServicio(data);
    if (res.ok && res.mensaje) {
      setMensajeAccion(res.mensaje);
    }
    return res;
  };

  const handleCrearEspecialidad = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorAccion("");
    setMensajeAccion("");
    const res = crearEspecialidad(espNombre, espDesc);
    if (!res.ok) {
      setErrorAccion(res.error ?? "");
      return;
    }
    setEspNombre("");
    setEspDesc("");
    setMensajeAccion(res.mensaje ?? "Especialidad registrada correctamente");
  };

  const handleSeleccionVet = (idUsuario: number) => {
    setVetSeleccionadoId(idUsuario);
    const vet = veterinarios.find((v) => v.id_usuario === idUsuario);
    setVetEspIds(vet?.especialidades_ids ?? []);
    setErrorAccion("");
    setMensajeAccion("");
  };

  const handleToggleVetEsp = (idEsp: number) => {
    setVetEspIds((prev) =>
      prev.includes(idEsp) ? prev.filter((x) => x !== idEsp) : [...prev, idEsp],
    );
    setErrorAccion("");
    setMensajeAccion("");
  };

  const handleGuardarEspVet = () => {
    setErrorAccion("");
    setMensajeAccion("");
    const res = asignarEspecialidadesVeterinario(vetSeleccionadoId, vetEspIds);
    if (!res.ok) {
      setErrorAccion(res.error ?? "");
      return;
    }
    setMensajeAccion(res.mensaje ?? "Especialidades actualizadas correctamente");
  };

  const getNombresEspecialidades = (ids: number[]) =>
    especialidades
      .filter((esp) => ids.includes(esp.id_especialidad))
      .map((esp) => esp.nombre_especialidad)
      .join(", ");

  return (
    <div className="space-y-6">
      {/* Barra superior con pestañas, buscador y alta */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="inline-flex flex-wrap rounded-xl border border-[#EAE3D9] bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setTab("personal");
              setBusqueda("");
              setErrorAccion("");
              setMensajeAccion("");
            }}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "personal"
                ? "bg-[#25372E] text-white"
                : "text-[#65726A] hover:text-[#25372E]"
            }`}
          >
            Equipo ({personal.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("especialidades");
              setBusqueda("");
              setErrorAccion("");
              setMensajeAccion("");
            }}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "especialidades"
                ? "bg-[#25372E] text-white"
                : "text-[#65726A] hover:text-[#25372E]"
            }`}
          >
            Especialidades ({especialidades.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("servicios");
              setBusqueda("");
              setErrorAccion("");
              setMensajeAccion("");
            }}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "servicios"
                ? "bg-[#25372E] text-white"
                : "text-[#65726A] hover:text-[#25372E]"
            }`}
          >
            Servicios y Aranceles ({servicios.length})
          </button>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#65726A]" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={
                tab === "personal"
                  ? "Buscar colaborador o rol..."
                  : tab === "especialidades"
                    ? "Buscar especialidad..."
                    : "Buscar código o servicio..."
              }
              className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white pr-4 pl-10 text-xs text-[#25372E] outline-none focus:border-[#A84B21]"
            />
          </div>

          {tab === "personal" && (
            <Button
              type="button"
              onClick={() => {
                setPersonaAEditar(null);
                setStaffModalOpen(true);
                setErrorAccion("");
                setMensajeAccion("");
              }}
              className="h-10 cursor-pointer rounded-xl bg-[#A84B21] px-4 text-xs font-semibold text-white hover:bg-[#8E3D19]"
            >
              <Plus className="mr-1.5 size-4" />
              Nuevo colaborador
            </Button>
          )}
          {tab === "servicios" && (
            <Button
              type="button"
              onClick={() => {
                setServicioAEditar(null);
                setServiceModalOpen(true);
                setErrorAccion("");
                setMensajeAccion("");
              }}
              className="h-10 cursor-pointer rounded-xl bg-[#A84B21] px-4 text-xs font-semibold text-white hover:bg-[#8E3D19]"
            >
              <Plus className="mr-1.5 size-4" />
              Nuevo servicio
            </Button>
          )}
        </div>
      </div>

      {errorAccion && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {errorAccion}
        </p>
      )}

      {mensajeAccion && (
        <p className="flex items-center gap-2 rounded-xl bg-[#EEF3EF] px-4 py-2.5 text-xs font-medium text-[#25372E]">
          <Check className="size-4 text-emerald-700" />
          <span>{mensajeAccion}</span>
        </p>
      )}

      {/* Tabla Personal */}
      {tab === "personal" && (
        <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                  <th className="px-5 py-3.5">Colaborador</th>
                  <th className="px-5 py-3.5">Rol / Especialidad</th>
                  <th className="px-5 py-3.5">Contacto</th>
                  <th className="px-5 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1] text-sm">
                {personalFiltrado.map((persona) => (
                  <tr key={persona.id_usuario} className="hover:bg-[#FAF6F2]/60">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#25372E]">
                        {persona.nombre_completo}
                      </p>
                      <p className="text-xs text-[#65726A]">
                        Ingreso: {persona.fecha_ingreso}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-xs font-semibold text-[#25372E]">
                        {persona.rol_nombre}
                      </p>
                      {(persona.especialidades_ids?.length ?? 0) > 0 && (
                        <p className="text-xs text-[#65726A]">
                          {getNombresEspecialidades(
                            persona.especialidades_ids ?? [],
                          )}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#65726A]">
                      <p>{persona.correo}</p>
                      <p>{persona.telefono}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          persona.estado === "Activo"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#F3EFEA] text-[#65726A]"
                        }`}
                      >
                        {persona.estado}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPersonaAEditar(persona);
                            setStaffModalOpen(true);
                            setErrorAccion("");
                            setMensajeAccion("");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#25372E] hover:bg-[#FAF6F2]"
                        >
                          <Pencil className="size-3" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = toggleEstadoPersonal(persona.id_usuario);
                            if (!res.ok) {
                              setErrorAccion(res.error ?? "");
                              setMensajeAccion("");
                            } else {
                              setErrorAccion("");
                              setMensajeAccion(res.mensaje ?? "");
                            }
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#65726A] hover:bg-[#FAF6F2] hover:text-[#A84B21]"
                        >
                          <Power className="size-3" />
                          <span>
                            {persona.estado === "Activo"
                              ? "Desactivar"
                              : "Activar"}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Pestaña Especialidades (RF-35) */}
      {tab === "especialidades" && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <form
              noValidate
              onSubmit={handleCrearEspecialidad}
              className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6"
            >
              <div className="flex items-center gap-2">
                <Stethoscope className="size-4 text-[#A84B21]" />
                <h2 className="text-base font-bold text-[#25372E]">
                  Nueva especialidad clínica
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="esp-nombre">Nombre *</Label>
                  <Input
                    id="esp-nombre"
                    value={espNombre}
                    onChange={(e) => setEspNombre(e.target.value)}
                    placeholder="Ej. Cardiología"
                    className="h-10 rounded-xl border-[#E2DBD0]"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="esp-desc">Descripción</Label>
                  <Input
                    id="esp-desc"
                    value={espDesc}
                    onChange={(e) => setEspDesc(e.target.value)}
                    placeholder="Detalle opcional"
                    className="h-10 rounded-xl border-[#E2DBD0]"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="h-10 cursor-pointer rounded-xl bg-[#A84B21] px-5 text-xs font-semibold text-white hover:bg-[#8E3D19]"
                >
                  Registrar especialidad
                </Button>
              </div>
            </form>

            <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                      <th className="px-5 py-3">Especialidad</th>
                      <th className="px-5 py-3">Descripción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAE1] text-sm">
                    {especialidadesFiltradas.map((esp) => (
                      <tr key={esp.id_especialidad}>
                        <td className="px-5 py-3.5 font-bold text-[#25372E]">
                          {esp.nombre_especialidad}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#65726A]">
                          {esp.descripcion || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6 lg:col-span-5">
            <h2 className="text-base font-bold text-[#25372E]">
              Asignar especialidades a veterinario
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="vet-esp-select">Veterinario</Label>
              <select
                id="vet-esp-select"
                value={vetSeleccionadoId}
                onChange={(e) => handleSeleccionVet(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs font-medium text-[#25372E]"
              >
                {veterinarios.map((vet) => (
                  <option key={vet.id_usuario} value={vet.id_usuario}>
                    {vet.nombre_completo}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 rounded-xl border border-[#E2DBD0] bg-[#FAF6F2]/60 p-3.5">
              {especialidades.map((esp) => (
                <label
                  key={esp.id_especialidad}
                  className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#25372E]"
                >
                  <input
                    type="checkbox"
                    checked={vetEspIds.includes(esp.id_especialidad)}
                    onChange={() => handleToggleVetEsp(esp.id_especialidad)}
                    className="size-4 accent-[#A84B21]"
                  />
                  <span>{esp.nombre_especialidad}</span>
                </label>
              ))}
            </div>

            <Button
              type="button"
              onClick={handleGuardarEspVet}
              className="h-10 w-full cursor-pointer rounded-xl bg-[#25372E] text-xs font-semibold text-white hover:bg-[#1B2922]"
            >
              Guardar asignación
            </Button>
          </aside>
        </div>
      )}

      {/* Tabla Servicios Clínicos */}
      {tab === "servicios" && (
        <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                  <th className="px-5 py-3.5">Código</th>
                  <th className="px-5 py-3.5">Servicio clínico</th>
                  <th className="px-5 py-3.5 text-right">Arancel (CLP)</th>
                  <th className="px-5 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1] text-sm">
                {serviciosFiltrados.map((srv) => (
                  <tr key={srv.id_servicio} className="hover:bg-[#FAF6F2]/60">
                    <td className="px-5 py-4 text-xs font-semibold text-[#65726A]">
                      {srv.codigo}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#25372E]">
                      {srv.nombre_servicio}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-[#25372E]">
                      {formatCLPAdmin(srv.valor_unitario)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          srv.estado === "Activo"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#F3EFEA] text-[#65726A]"
                        }`}
                      >
                        {srv.estado}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setServicioAEditar(srv);
                            setServiceModalOpen(true);
                            setErrorAccion("");
                            setMensajeAccion("");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#25372E] hover:bg-[#FAF6F2]"
                        >
                          <Pencil className="size-3" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleEstadoServicio(srv.id_servicio)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#65726A] hover:bg-[#FAF6F2] hover:text-[#A84B21]"
                        >
                          <Power className="size-3" />
                          <span>
                            {srv.estado === "Activo" ? "Desactivar" : "Activar"}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {staffModalOpen && (
        <StaffFormModal
          personaAEditar={personaAEditar}
          especialidades={especialidades}
          onClose={() => {
            setStaffModalOpen(false);
            setPersonaAEditar(null);
          }}
          onSave={handleSavePersonal}
        />
      )}

      {serviceModalOpen && (
        <ServiceFormModal
          servicioAEditar={servicioAEditar}
          onClose={() => {
            setServiceModalOpen(false);
            setServicioAEditar(null);
          }}
          onSave={handleSaveServicio}
        />
      )}
    </div>
  );
}
