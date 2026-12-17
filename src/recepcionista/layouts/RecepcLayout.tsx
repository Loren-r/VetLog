import { Calendar, LogOut, Plus, Receipt, Users } from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import logoVetlog from "/src/assets/Imagen1.png";
import { useIdleLogout } from "@/hooks/useIdleLogout";
import { getFechaHoyLarga } from "@/lib/date";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { RecepcionistaProvider } from "../context/RecepcionistaContext";

const NAV_ITEMS = [
  {
    to: "/recepcionista/AgendaGeneral",
    label: "Agenda General",
    icon: Calendar,
  },
  {
    to: "/recepcionista/GestionPacientes",
    label: "Gestión de Pacientes",
    icon: Users,
  },
  {
    to: "/recepcionista/RegistroCobros",
    label: "Registro de Cobros",
    icon: Receipt,
  },
];

const HEADER_META: Record<string, { title: string; subtitle: string }> = {
  "/recepcionista/AgendaGeneral": {
    title: "Agenda del día",
    subtitle: "Un nuevo día para cuidar, coordinar y acompañar.",
  },
  "/recepcionista/GestionPacientes": {
    title: "Gestión de Pacientes",
    subtitle: "Directorio de tutores, contactos y mascotas registradas.",
  },
  "/recepcionista/RegistroCobros": {
    title: "Registro de Cobros",
    subtitle: "Control administrativo de atenciones finalizadas e insumos.",
  },
};

export default function RecepcLayout() {
  useIdleLogout();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const meta =
    HEADER_META[pathname] ?? HEADER_META["/recepcionista/AgendaGeneral"];

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_ROLE);
    localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    navigate("/auth/InicioSesion", { replace: true });
  };

  return (
    <RecepcionistaProvider>
      <div className="flex min-h-svh flex-col bg-[#F5EFE6] text-[#25372E] md:flex-row">
        <aside className="flex w-full flex-col justify-between border-b border-[#EAE3D9] bg-white p-5 md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:p-6">
          <div className="space-y-8">
            <Link
              to="/recepcionista/AgendaGeneral"
              className="flex justify-center"
            >
              <img
                src={logoVetlog}
                alt="VetLog"
                className="h-20 w-auto object-contain mix-blend-multiply"
              />
            </Link>

            <div className="space-y-2">
              <p className="px-3 text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                Recepción
              </p>
              <p className="text-xs text-[#65726A]">{getFechaHoyLarga()}</p>
              <nav className="flex flex-row gap-1.5 overflow-x-auto md:flex-col">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#A84B21] text-white shadow-xs"
                          : "text-[#65726A] hover:bg-[#FAF6F2] hover:text-[#25372E]"
                      }`
                    }
                  >
                    <Icon className="size-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>

          <div className="mt-6 hidden space-y-4 md:block">
            <div className="rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2] p-4">
              <p className="text-sm font-bold text-[#25372E]">
                Cada atención cuenta.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#65726A]">
                Organiza el día y acompaña a quienes llegan a cuidarse.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#65726A] transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="size-4" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-6 md:p-10">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                  Panel del Recepcionista
                </p>
                <h1 className="mt-0.5 text-3xl font-bold text-[#25372E]">
                  {meta.title}
                </h1>
                <p className="mt-1 text-sm text-[#65726A]">{meta.subtitle}</p>
              </div>

              <div className="flex flex-col items-start gap-2.5 sm:items-end">
                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold text-[#25372E]">
                    Recepción
                  </p>
                  <p className="text-xs text-[#65726A]">{getFechaHoyLarga()}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to="/recepcionista/AgendaGeneral?agendar=1"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#A84B21] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#8E3D19]"
                  >
                    <Plus className="size-4" />
                    <span>Agendar hora</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Cerrar sesión"
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-[#EAE3D9] bg-white px-3 text-[#65726A] hover:text-red-700 md:hidden"
                  >
                    <LogOut className="size-4" />
                  </button>
                </div>
              </div>
            </header>

            <Outlet />
          </main>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE3D9] px-6 py-4 text-xs text-[#65726A] md:px-10">
            <span>VETLOG · Cuidamos el vínculo que los une.</span>
            <span>Montos expresados en pesos chilenos (CLP)</span>
          </footer>
        </div>
      </div>
    </RecepcionistaProvider>
  );
}
