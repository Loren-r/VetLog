import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Mail, MapPin, PawPrint, Phone, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RegisterPatientForm } from "../components/RegisterPatientForm";
import {
  useRecepcionista,
  type NuevoTutorPacienteInput,
  type ResultadoRecepcion,
} from "../context/RecepcionistaContext";

export default function GestionPacientes() {
  const {
    tutores,
    registrarTutorYPaciente,
    guardarCliente,
    eliminarCliente,
    habilitarCuentaWeb,
    guardarMascota,
    transferirMascota,
    consultarMascotasCliente,
  } = useRecepcionista();
  const [busqueda, setBusqueda] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [incluirMascota, setIncluirMascota] = useState(true);
  const [clienteAEditar, setClienteAEditar] = useState<
    (typeof tutores)[number] | null
  >(null);
  const [resultado, setResultado] = useState("");
  const [mascotaForm, setMascotaForm] = useState<{
    idCliente: number;
    idMascota?: number;
  } | null>(null);
  const [nombreMascota, setNombreMascota] = useState("");
  const [especieMascota, setEspecieMascota] = useState<"perro" | "gato">(
    "perro",
  );
  const [sexoMascota, setSexoMascota] = useState<"macho" | "hembra">("hembra");
  const [razaMascota, setRazaMascota] = useState("");
  const [fechaNacimientoMascota, setFechaNacimientoMascota] = useState("");
  const [destinosTransferencia, setDestinosTransferencia] = useState<
    Record<number, number>
  >({});
  const navigate = useNavigate();

  const handleRegister = (
    data: NuevoTutorPacienteInput,
    idCliente?: number,
    crearConMascota = true,
  ): ResultadoRecepcion => {
    const res = idCliente
      ? guardarCliente(data, idCliente)
      : crearConMascota
        ? registrarTutorYPaciente(data)
        : guardarCliente(data);
    if (res.ok) {
      setResultado(res.mensaje ?? "");
      setShowForm(false);
      setClienteAEditar(null);
    }
    return res;
  };

  const abrirFormularioMascota = (
    idCliente: number,
    mascota?: (typeof tutores)[number]["mascotas"][number],
  ) => {
    setResultado("");
    setMascotaForm({ idCliente, idMascota: mascota?.id_mascota });
    setNombreMascota(mascota?.nombre_mascota ?? "");
    setEspecieMascota(
      mascota?.especie?.nombre_especie === "gato" ? "gato" : "perro",
    );
    setSexoMascota(mascota?.sexo ?? "hembra");
    setRazaMascota(mascota?.especie?.raza ?? "");
    setFechaNacimientoMascota(mascota?.fecha_nacimiento ?? "");
  };

  const handleSaveMascota = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!mascotaForm) return;
    const res = guardarMascota(
      mascotaForm.idCliente,
      {
        nombre_mascota: nombreMascota,
        especie: especieMascota,
        raza: razaMascota,
        sexo: sexoMascota,
        fecha_nacimiento: fechaNacimientoMascota,
      },
      mascotaForm.idMascota,
    );
    setResultado(res.mensaje ?? res.error ?? "");
    if (res.ok) setMascotaForm(null);
  };

  const query = busqueda.trim().toLowerCase();
  const tutoresFiltrados = tutores.filter(
    (t) =>
      !query ||
      t.nombre_completo.toLowerCase().includes(query) ||
      t.correo.toLowerCase().includes(query)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#65726A]" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white pr-4 pl-10 text-sm text-[#25372E] placeholder:text-[#65726A] outline-none focus:border-[#A84B21]"
          />
        </div>

        <Button
          type="button"
          onClick={() => {
            setClienteAEditar(null);
            setIncluirMascota(true);
            setShowForm((prev) => !prev);
          }}
          variant={showForm ? "outline" : "default"}
          className={`h-10 cursor-pointer rounded-xl px-4 text-xs font-semibold ${
            showForm
              ? "border-[#E2DBD0] bg-white text-[#25372E]"
              : "bg-[#25372E] text-white hover:bg-[#1B2922]"
          }`}
        >
          {showForm ? (
            <>
              <X className="mr-1.5 size-4" /> Cancelar
            </>
          ) : (
            <>
              <Plus className="mr-1.5 size-4" /> Nuevo tutor / paciente
            </>
          )}
        </Button>
        <Button
          type="button"
          onClick={() => {
            setClienteAEditar(null);
            setIncluirMascota(false);
            setShowForm(true);
          }}
          className="h-10 cursor-pointer rounded-xl bg-[#A84B21] px-4 text-xs font-semibold text-white hover:bg-[#8E3D19]"
        >
          Nuevo cliente
        </Button>
      </div>

      {resultado && <p role="status" className="text-sm text-emerald-700">{resultado}</p>}

      {showForm && (
        <RegisterPatientForm
          key={clienteAEditar?.id_cliente ?? "nuevo"}
          clienteAEditar={clienteAEditar}
          incluirMascota={incluirMascota}
          onRegister={handleRegister}
        />
      )}

      {!query && (
        <p role="status" className="text-sm text-[#65726A]">
          Ingrese un nombre o correo para buscar
        </p>
      )}
      {query && tutoresFiltrados.length === 0 && (
        <p role="status" className="text-sm text-[#65726A]">
          No se encontraron clientes para la búsqueda
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {tutoresFiltrados.map((tutor) => (
          <div
            key={tutor.id_cliente}
            className="flex flex-col justify-between rounded-2xl border border-[#EAE3D9] bg-white p-5"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#25372E]">
                    {tutor.nombre_completo}
                  </h3>
                  <div className="mt-1.5 space-y-1 text-xs text-[#65726A]">
                    <p className="flex items-center gap-1.5">
                      <Phone className="size-3.5" />
                      <span>{tutor.telefono1}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="size-3.5" />
                      <span>{tutor.correo}</span>
                    </p>
                    {tutor.direccion && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="size-3.5" />
                        <span>{tutor.direccion}</span>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => abrirFormularioMascota(tutor.id_cliente)}
                  className="cursor-pointer rounded-lg border border-[#EAE3D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#25372E] transition-colors hover:bg-[#FAF6F2]"
                >
                  Agregar mascota
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResultado("");
                    setClienteAEditar(tutor);
                    setShowForm(true);
                  }}
                  className="cursor-pointer rounded-lg border border-[#EAE3D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#25372E] transition-colors hover:bg-[#FAF6F2]"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = eliminarCliente(tutor.id_cliente);
                    setResultado(res.ok ? "Cliente eliminado" : res.error ?? "");
                  }}
                  className="cursor-pointer rounded-lg border border-red-100 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                >
                  Eliminar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const password = window.prompt("Contraseña inicial de la cuenta web");
                    if (password === null) return;
                    const res = habilitarCuentaWeb(tutor.id_cliente, password);
                    setResultado(res.mensaje ?? res.error ?? "");
                  }}
                  className="cursor-pointer rounded-lg border border-[#EAE3D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#A84B21] transition-colors hover:bg-[#FAF6F2]"
                >
                  Habilitar cuenta web
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate("/recepcionista/AgendaGeneral?agendar=1")
                  }
                  className="cursor-pointer rounded-lg border border-[#EAE3D9] bg-[#FAF6F2] px-3 py-1.5 text-xs font-semibold text-[#A84B21] transition-colors hover:bg-[#F6E3D7]"
                >
                  + Agendar
                </button>
              </div>

              {/* Mascotas vinculadas */}
              <div className="mt-4 border-t border-[#F0EAE1] pt-3">
                <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                  Mascotas registradas
                </p>
                <div className="mt-2 space-y-2">
                  {consultarMascotasCliente(tutor.id_cliente).map((m) => (
                    <div
                      key={m.id_mascota}
                      className="flex flex-wrap items-center gap-2 rounded-xl bg-[#FAF6F2] px-3 py-2 text-xs"
                    >
                      <PawPrint className="size-3.5 text-[#A84B21]" />
                      <span className="font-semibold text-[#25372E]">
                        {m.nombre_mascota}
                      </span>
                      <span className="font-normal text-[#65726A]">
                        ({m.especie?.raza ?? m.especie?.nombre_especie})
                      </span>
                      <button
                        type="button"
                        onClick={() => abrirFormularioMascota(tutor.id_cliente, m)}
                        className="ml-auto cursor-pointer text-[#A84B21] underline"
                      >
                        Editar
                      </button>
                      <select
                        aria-label={`Nuevo dueño de ${m.nombre_mascota}`}
                        value={destinosTransferencia[m.id_mascota] ?? ""}
                        onChange={(event) =>
                          setDestinosTransferencia((prev) => ({
                            ...prev,
                            [m.id_mascota]: Number(event.target.value),
                          }))
                        }
                        className="h-8 rounded-lg border border-[#E2DBD0] bg-white px-2"
                      >
                        <option value="">Transferir a cliente...</option>
                        {tutores
                          .filter((cliente) => cliente.id_cliente !== tutor.id_cliente)
                          .map((cliente) => (
                            <option key={cliente.id_cliente} value={cliente.id_cliente}>
                              {cliente.nombre_completo}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const destino = destinosTransferencia[m.id_mascota];
                          if (!destino) return;
                          const res = transferirMascota(
                            m.id_mascota,
                            destino,
                          );
                          setResultado(res.mensaje ?? res.error ?? "");
                        }}
                        disabled={!destinosTransferencia[m.id_mascota]}
                        className="cursor-pointer text-[#A84B21] underline disabled:opacity-40"
                      >
                        Confirmar transferencia
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {mascotaForm && (
                <form
                  onSubmit={handleSaveMascota}
                  className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-white p-5"
                >
                  <h3 className="font-semibold text-[#25372E]">
                    {mascotaForm.idMascota ? "Editar mascota" : "Registrar mascota"}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-5">
                    <input
                      aria-label="Nombre de la mascota"
                      value={nombreMascota}
                      onChange={(event) => setNombreMascota(event.target.value)}
                      placeholder="Nombre"
                      className="h-10 rounded-xl border border-[#E2DBD0] px-3 text-sm"
                      required
                    />
                    <select
                      aria-label="Especie de la mascota"
                      value={especieMascota}
                      onChange={(event) =>
                        setEspecieMascota(event.target.value as "perro" | "gato")
                      }
                      className="h-10 rounded-xl border border-[#E2DBD0] bg-white px-3 text-sm"
                    >
                      <option value="perro">Perro</option>
                      <option value="gato">Gato</option>
                    </select>
                    <select
                      aria-label="Sexo de la mascota"
                      value={sexoMascota}
                      onChange={(event) =>
                        setSexoMascota(event.target.value as "macho" | "hembra")
                      }
                      className="h-10 rounded-xl border border-[#E2DBD0] bg-white px-3 text-sm"
                    >
                      <option value="macho">Macho</option>
                      <option value="hembra">Hembra</option>
                    </select>
                    <input
                      aria-label="Raza de la mascota"
                      value={razaMascota}
                      onChange={(event) => setRazaMascota(event.target.value)}
                      placeholder="Raza"
                      className="h-10 rounded-xl border border-[#E2DBD0] px-3 text-sm"
                    />
                    <input
                      aria-label="Fecha de nacimiento de la mascota"
                      type="date"
                      value={fechaNacimientoMascota}
                      onChange={(event) => setFechaNacimientoMascota(event.target.value)}
                      className="h-10 rounded-xl border border-[#E2DBD0] px-3 text-sm"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setMascotaForm(null)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" className="bg-[#A84B21] text-white">
                      Guardar mascota
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}