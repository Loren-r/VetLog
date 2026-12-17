import { useState, type SyntheticEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  Especialidad,
  PersonalClinico,
  RolSistema,
} from "@/types/vetlog.types";
import type {
  NuevoPersonalInput,
  ResultadoOperacion,
} from "../context/AdministradorContext";

interface StaffFormModalProps {
  personaAEditar?: PersonalClinico | null;
  especialidades: Especialidad[];
  onClose: () => void;
  onSave: (data: NuevoPersonalInput, idUsuario?: number) => ResultadoOperacion;
}

const SELECT_CLASSES =
  "h-11 w-full rounded-xl border border-[#E2DBD0] bg-white px-3.5 text-sm text-[#25372E] outline-none focus:border-[#A84B21]";

export function StaffFormModal({
  personaAEditar,
  especialidades,
  onClose,
  onSave,
}: StaffFormModalProps) {
  const isEditing = Boolean(personaAEditar);

  const [nombre, setNombre] = useState(personaAEditar?.nombre_completo ?? "");
  const [correo, setCorreo] = useState(personaAEditar?.correo ?? "");
  const [telefono, setTelefono] = useState(personaAEditar?.telefono ?? "");
  const [rol, setRol] = useState<RolSistema | "">(personaAEditar?.rol ?? "");
  const [password, setPassword] = useState("");
  const [especialidadesIds, setEspecialidadesIds] = useState<number[]>(
    personaAEditar?.especialidades_ids?.length
      ? personaAEditar.especialidades_ids
      : especialidades[0]
        ? [especialidades[0].id_especialidad]
        : [],
  );
  const [error, setError] = useState("");

  const toggleEspecialidad = (id: number) => {
    setError("");
    setEspecialidadesIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = onSave(
      {
        nombre_completo: nombre,
        correo,
        telefono,
        rol,
        password: password || undefined,
        especialidades_ids: rol === 3 ? especialidadesIds : [],
      },
      personaAEditar?.id_usuario,
    );

    if (!res.ok) {
      setError(res.error ?? "No se pudo guardar el colaborador.");
      return;
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
              {isEditing ? "Editar Colaborador" : "Nuevo Colaborador"}
            </p>
            <h2 className="text-xl font-bold text-[#25372E]">
              {isEditing ? personaAEditar?.nombre_completo : "Registrar personal"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar modal de personal"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#65726A] hover:bg-[#FAF6F2]"
          >
            <X className="size-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="staff-nombre">Nombre completo *</Label>
            <Input
              id="staff-nombre"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setError("");
              }}
              placeholder="Ej. Dra. Elena Vidal"
              className="h-11 rounded-xl border-[#E2DBD0]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-correo">Correo electrónico *</Label>
              <Input
                id="staff-correo"
                type="email"
                value={correo}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  setError("");
                }}
                placeholder="elena@vetlog.cl"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-tel">Teléfono *</Label>
              <Input
                id="staff-tel"
                value={telefono}
                onChange={(e) => {
                  setTelefono(e.target.value);
                  setError("");
                }}
                placeholder="+56 9 7111 2233"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-rol">Rol del sistema *</Label>
              <select
                id="staff-rol"
                value={rol}
                onChange={(e) => {
                  const nextRol = e.target.value
                    ? (Number(e.target.value) as RolSistema)
                    : "";
                  setRol(nextRol);
                  setError("");
                }}
                className={SELECT_CLASSES}
              >
                <option value="">Selecciona un rol</option>
                <option value={3}>Veterinario</option>
                <option value={2}>Recepcionista</option>
                <option value={4}>Administrador</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-password">
                {isEditing ? "Nueva contraseña (opcional)" : "Contraseña *"}
              </Label>
              <Input
                id="staff-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Mínimo 8 caracteres, letras y números"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>
          </div>

          {rol === 3 && (
            <div className="space-y-2">
              <Label>Especialidades *</Label>
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E2DBD0] bg-[#FAF6F2]/50 p-3 sm:grid-cols-2">
                {especialidades.map((esp) => {
                  const checked = especialidadesIds.includes(
                    esp.id_especialidad,
                  );
                  return (
                    <label
                      key={esp.id_especialidad}
                      className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#25372E]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleEspecialidad(esp.id_especialidad)}
                        className="size-4 accent-[#A84B21]"
                      />
                      <span>{esp.nombre_especialidad}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-xl border-[#E2DBD0]"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-white hover:bg-[#8E3D19]"
            >
              {isEditing ? "Guardar cambios" : "Registrar"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
