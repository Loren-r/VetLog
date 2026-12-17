import { useState, type SyntheticEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  NuevoTutorPacienteInput,
  ResultadoRecepcion,
} from "../context/RecepcionistaContext";
import type { TutorConMascotas } from "@/mocks/recepcionista.mocks";

const SELECT_CLASSES =
  "h-11 w-full rounded-xl border border-[#E2DBD0] bg-white px-3.5 text-sm text-[#25372E] outline-none focus:border-[#A84B21]";

interface RegisterPatientFormProps {
  clienteAEditar?: TutorConMascotas | null;
  incluirMascota?: boolean;
  onRegister: (
    data: NuevoTutorPacienteInput,
    idCliente?: number,
    incluirMascota?: boolean,
  ) => ResultadoRecepcion;
}

export function RegisterPatientForm({
  clienteAEditar,
  incluirMascota = true,
  onRegister,
}: RegisterPatientFormProps) {
  const today = new Date().toLocaleDateString("en-CA");

  const [nombreCompleto, setNombreCompleto] = useState(
    clienteAEditar?.nombre_completo ?? "",
  );
  const [correo, setCorreo] = useState(clienteAEditar?.correo ?? "");
  const [telefono1, setTelefono1] = useState(clienteAEditar?.telefono1 ?? "");
  const [direccion, setDireccion] = useState(clienteAEditar?.direccion ?? "");
  const [nombreMascota, setNombreMascota] = useState("");
  const [especie, setEspecie] = useState<"perro" | "gato">("perro");
  const [raza, setRaza] = useState("");
  const [sexo, setSexo] = useState<"macho" | "hembra">("macho");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    if (
      !nombreCompleto.trim() ||
      !telefono1.trim() ||
      !correo.trim() ||
      (!clienteAEditar && incluirMascota && !nombreMascota.trim())
    ) {
      setError("Debe completar los campos obligatorios");
      return;
    }

    const resultado = onRegister({
      id_cliente: clienteAEditar?.id_cliente,
      nombre_completo: nombreCompleto,
      correo,
      telefono1,
      direccion,
      nombre_mascota: nombreMascota,
      especie,
      raza,
      sexo,
      fecha_nacimiento: fechaNacimiento || today,
    }, clienteAEditar?.id_cliente, incluirMascota);
    if (!resultado.ok) {
      setError(resultado.error ?? "No se pudo completar la operación");
      return;
    }
    setMensaje(
      resultado.mensaje ??
        (clienteAEditar
          ? "Cliente modificado correctamente"
          : "Cliente registrado correctamente"),
    );
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[#A84B21]/30 bg-white p-6 shadow-xs"
    >
      <div>
        <h3 className="text-base font-bold text-[#25372E]">
          {clienteAEditar ? "Editar cliente"           : incluirMascota
            ? "Alta de cliente y mascota"
            : "Alta de cliente"}
        </h3>
        <p className="text-xs text-[#65726A]">
          {clienteAEditar
            ? "Actualiza los datos de contacto del cliente."
            : incluirMascota
              ? "Crea la ficha del cliente y vincula su mascota para agendarle hora."
              : "Crea la ficha de contacto del cliente."}
        </p>
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {mensaje && <p role="status" className="text-sm text-emerald-700">{mensaje}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="tut-nombre">Nombre del tutor *</Label>
          <Input
            id="tut-nombre"
            placeholder="Ej. María González"
            value={nombreCompleto}
            onChange={(e) => setNombreCompleto(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tut-tel">Teléfono principal *</Label>
          <Input
            id="tut-tel"
            placeholder="934567890"
            value={telefono1}
            onChange={(e) => setTelefono1(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tut-correo">Correo electrónico *</Label>
          <Input
            id="tut-correo"
            type="email"
            placeholder="maria@correo.cl"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tut-dir">Dirección</Label>
          <Input
            id="tut-dir"
            placeholder="Calle, comuna"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
            className="h-11 rounded-xl border-[#E2DBD0]"
          />
        </div>
      </div>

      {!clienteAEditar && incluirMascota && (
        <div className="grid grid-cols-1 gap-4 border-t border-[#F0EAE1] pt-4 sm:grid-cols-5">
          <div className="space-y-1.5">
            <Label htmlFor="pac-nombre">Nombre mascota *</Label>
            <Input
              id="pac-nombre"
              placeholder="Ej. Max"
              value={nombreMascota}
              onChange={(e) => setNombreMascota(e.target.value)}
              className="h-11 rounded-xl border-[#E2DBD0]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pac-especie">Especie *</Label>
            <select
              id="pac-especie"
              value={especie}
              onChange={(e) => setEspecie(e.target.value as "perro" | "gato")}
              className={SELECT_CLASSES}
            >
              <option value="perro">Perro</option>
              <option value="gato">Gato</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pac-raza">Raza</Label>
            <Input
              id="pac-raza"
              placeholder="Ej. Mestizo"
              value={raza}
              onChange={(e) => setRaza(e.target.value)}
              className="h-11 rounded-xl border-[#E2DBD0]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pac-sexo">Sexo *</Label>
            <select
              id="pac-sexo"
              value={sexo}
              onChange={(e) => setSexo(e.target.value as "macho" | "hembra")}
              className={SELECT_CLASSES}
            >
              <option value="macho">Macho</option>
              <option value="hembra">Hembra</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pac-nac">Nacimiento</Label>
            <Input
              id="pac-nac"
              type="date"
              max={today}
              value={fechaNacimiento}
              onChange={(e) => setFechaNacimiento(e.target.value)}
              className="h-11 rounded-xl border-[#E2DBD0]"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-sm font-medium text-white hover:bg-[#8E3D19]"
        >
          {clienteAEditar ? "Guardar cambios" : "Guardar ficha"}
        </Button>
      </div>
    </form>
  );
}
