import { Calendar, LogOut, PawPrint, Plus } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import logoVetlog from "/src/assets/Imagen1.png";
import { useIdleLogout } from "@/hooks/useIdleLogout";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import {
  ClientProvider,
  getAuthenticatedClientProfile,
} from "../context/ClientContext";

const NAV_ITEMS = [
  { to: "/client/Mascotas", label: "Mis Mascotas", icon: PawPrint },
  { to: "/client/Citas", label: "Mis Citas", icon: Calendar },
  { to: "/client/ReservarHora", label: "Reservar Hora", icon: Plus },
];

export default function ClientLayout() {
  useIdleLogout();
  const navigate = useNavigate();
  const perfil = getAuthenticatedClientProfile();

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_ROLE);
    localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    navigate("/auth/InicioSesion", { replace: true });
  };

  return (
    <ClientProvider>
      <div className="flex min-h-svh flex-col bg-[#F5EFE6] text-[#25372E] md:flex-row">
        <aside className="flex w-full flex-col justify-between border-b border-[#EAE3D9] bg-white p-5 md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:p-6">
          <div className="space-y-8">
            <Link to="/client/Mascotas" className="flex justify-center">
              <img
                src={logoVetlog}
                alt="VetLog"
                className="h-20 w-auto object-contain mix-blend-multiply"
              />
            </Link>

            <div className="space-y-2">
              <p className="px-3 text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                Mi Espacio
              </p>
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
              <p className="text-sm font-bold text-[#25372E]">Siempre cerca.</p>
              <p className="mt-1 text-xs leading-relaxed text-[#65726A]">
                El cuidado de tus mascotas, a un clic de distancia.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#65726A] transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="size-4" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 p-6 md:p-10">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                  Portal del Cliente
                </p>
                <h1 className="mt-0.5 text-3xl font-bold text-[#25372E]">
                  Hola, {perfil?.nombre_completo || "Cliente"}
                </h1>
                <p className="mt-1 text-sm text-[#65726A]">
                  {perfil?.correo ?? "Un nuevo día para cuidar de quienes más quieres."}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to="/client/ReservarHora"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#A84B21] px-5 text-sm font-medium text-white transition-colors hover:bg-[#8E3D19]"
                >
                  <Plus className="size-4" />
                  <span>Reservar nueva hora</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  title="Cerrar Sesión"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-[#EAE3D9] bg-white px-3 text-[#65726A] hover:text-red-700 md:hidden"
                >
                  <LogOut className="size-4" />
                </button>
              </div>
            </header>

            <Outlet />
          </main>

          <footer className="border-t border-[#EAE3D9] px-6 py-4 text-xs text-[#65726A] md:px-10">
            VETLOG · Cuidamos el vínculo que los une.
          </footer>
        </div>
      </div>
    </ClientProvider>
  );
}
