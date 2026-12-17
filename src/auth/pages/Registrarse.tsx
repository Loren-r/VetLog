import { useState, type SyntheticEvent } from "react";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { Link } from "react-router";
import logoVetlog from "/src/assets/Imagen1.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "../context/AuthContext";

export default function RegistroCliente() {
  const { registrarClienteWeb } = useAuth();

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [password, setPassword] = useState("");
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);

  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setExito("");

    const res = await registrarClienteWeb({
      nombre,
      apellido,
      telefono,
      correo,
      direccion,
      password,
      aceptaPrivacidad,
    });

    if (!res.ok) {
      setError(res.error ?? "No se pudo completar el registro");
      return;
    }

    setError("");
    setExito(res.mensaje ?? "Registro exitoso");
    setNombre("");
    setApellido("");
    setTelefono("");
    setCorreo("");
    setDireccion("");
    setPassword("");
    setAceptaPrivacidad(false);
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-[#F5EFE6] p-4 sm:p-6">
      <div className="w-full max-w-lg space-y-6 rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <img
            src={logoVetlog}
            alt="VetLog"
            className="mx-auto h-16 w-auto object-contain mix-blend-multiply"
          />
          <h1 className="text-2xl font-bold text-[#25372E]">Crear cuenta</h1>
          <p className="text-sm text-[#65726A]">
            Regístrate para reservar horas y revisar el historial de tus mascotas.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {exito && (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-xl bg-[#EEF3EF] px-4 py-3 text-xs font-medium text-[#25372E]"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-700" />
              <span>{exito}</span>
            </span>
            <Link
              to="/auth/InicioSesion"
              className="font-semibold text-[#A84B21] hover:underline"
            >
              Iniciar sesión
            </Link>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="reg-nombre">Nombre *</Label>
              <Input
                id="reg-nombre"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setError("");
                }}
                placeholder="Ej. Carla"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-apellido">Apellido *</Label>
              <Input
                id="reg-apellido"
                value={apellido}
                onChange={(e) => {
                  setApellido(e.target.value);
                  setError("");
                }}
                placeholder="Ej. Díaz"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="reg-telefono">Teléfono (9 dígitos) *</Label>
              <Input
                id="reg-telefono"
                value={telefono}
                onChange={(e) => {
                  setTelefono(e.target.value);
                  setError("");
                }}
                placeholder="934567890"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-correo">Correo electrónico *</Label>
              <Input
                id="reg-correo"
                type="email"
                value={correo}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  setError("");
                }}
                placeholder="carla.diaz@correo.cl"
                className="h-11 rounded-xl border-[#E2DBD0]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-direccion">Dirección *</Label>
            <Input
              id="reg-direccion"
              value={direccion}
              onChange={(e) => {
                setDireccion(e.target.value);
                setError("");
              }}
              placeholder="Av. Brasil 123, San Felipe"
              className="h-11 rounded-xl border-[#E2DBD0]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-password">Contraseña *</Label>
            <Input
              id="reg-password"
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

          {/* RNF-07: aviso de privacidad obligatorio */}
          <div className="space-y-2 rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2] p-4 text-xs text-[#65726A]">
            <p className="font-semibold text-[#25372E]">
              Aviso de privacidad y protección de datos
            </p>
            <p className="leading-relaxed">
              Conforme a la Ley N.º 19.628 y la Ley N.º 21.719, tus datos
              personales se utilizarán exclusivamente para gestionar tu cuenta,
              agendar horas veterinarias y mantener la comunicación clínica de
              tus mascotas.
            </p>
            <label
              htmlFor="reg-privacidad"
              className="flex cursor-pointer items-center gap-2 pt-1 font-medium text-[#25372E]"
            >
              <input
                id="reg-privacidad"
                type="checkbox"
                checked={aceptaPrivacidad}
                onChange={(e) => {
                  setAceptaPrivacidad(e.target.checked);
                  setError("");
                }}
                className="size-4 accent-[#A84B21]"
              />
              <span>Acepto el aviso de privacidad para el tratamiento de mis datos.</span>
            </label>
          </div>

          <Button
            type="submit"
            className="h-11 w-full cursor-pointer rounded-xl bg-[#A84B21] text-sm font-semibold text-white hover:bg-[#8E3D19]"
          >
            <UserPlus className="mr-2 size-4" />
            Registrarme
          </Button>
        </form>

        <p className="text-center text-xs text-[#65726A]">
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/auth/InicioSesion"
            className="font-semibold text-[#A84B21] hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}