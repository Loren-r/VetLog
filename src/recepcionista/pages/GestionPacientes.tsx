import { useState } from "react";
import { useNavigate } from "react-router";
import { Mail, MapPin, PawPrint, Phone, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RegisterPatientForm } from "../components/RegisterPatientForm";
import {
  useRecepcionista,
  type NuevoTutorPacienteInput,
} from "../context/RecepcionistaContext";

export default function GestionPacientes() {
  const { tutores, registrarTutorYPaciente } = useRecepcionista();
  const [busqueda, setBusqueda] = useState("");
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const handleRegister = (data: NuevoTutorPacienteInput) => {
    registrarTutorYPaciente(data);
    setShowForm(false);
  };

  const query = busqueda.trim().toLowerCase();
  const tutoresFiltrados = tutores.filter(
    (t) =>
      !query ||
      t.nombre_completo.toLowerCase().includes(query) ||
      t.telefono1.toLowerCase().includes(query) ||
      t.correo.toLowerCase().includes(query) ||
      t.mascotas.some((m) => m.nombre_mascota.toLowerCase().includes(query))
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
            placeholder="Buscar por tutor, teléfono o mascota..."
            className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white pr-4 pl-10 text-sm text-[#25372E] placeholder:text-[#65726A] outline-none focus:border-[#A84B21]"
          />
        </div>

        <Button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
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
      </div>

      {showForm && <RegisterPatientForm onRegister={handleRegister} />}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {tutoresFiltrados.map((tutor) => (
          <div
            key={tutor.id_cliente}
            className="flex flex-col justify-between rounded-2xl border border-[#EAE3D9] bg-white p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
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
                <div className="mt-2 flex flex-wrap gap-2">
                  {tutor.mascotas.map((m) => (
                    <span
                      key={m.id_mascota}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF6F2] px-3 py-1.5 text-xs font-semibold text-[#25372E]"
                    >
                      <PawPrint className="size-3.5 text-[#A84B21]" />
                      <span>{m.nombre_mascota}</span>
                      <span className="font-normal text-[#65726A]">
                        ({m.especie?.raza ?? m.especie?.nombre_especie})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}