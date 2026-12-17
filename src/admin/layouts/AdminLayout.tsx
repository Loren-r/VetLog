import {
  LayoutDashboard,
  LogOut,
  PackageCheck,
  ShieldCheck,
  Users,
  CalendarRange,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import logoVetlog from "/src/assets/Imagen1.png";
import { useIdleLogout } from "@/hooks/useIdleLogout";
import { getFechaHoyLarga } from "@/lib/date";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { MOCK_ADMIN_PROFILE } from "@/mocks/administrador.mocks";
import {
  AdministradorProvider,
  useAdministrador,
} from "../context/AdministradorContext";

const NAV_ITEMS = [
  {
    to: "/admin/ResumenGeneral",
    label: "Resumen General",
    icon: LayoutDashboard,
  },
  {
    to: "/admin/PersonalYServicios",
    label: "Personal y Servicios",
    icon: Users,
  },
  {
    to: "/admin/InventarioYCompras",
    label: "Inventario y Compras",
    icon: PackageCheck,
  },
  {
    to: "/admin/Auditoria",
    label: "Auditoría y Ajustes",
    icon: ShieldCheck,
  },
  {
    to: "/admin/AgendaMensual",
    label: "Agenda Mensual",
    icon: CalendarRange,
  },
];

const HEADER_META: Record<string, { title: string; subtitle: string }> = {
  "/admin/ResumenGeneral": {
    title: "Panel Ejecutivo",
    subtitle: "Indicadores consolidados de ingresos, atenciones y operaciones.",
  },
  "/admin/PersonalYServicios": {
    title: "Personal y Servicios",
    subtitle: "Gestión del equipo de la clínica y catálogo de aranceles.",
  },
  "/admin/InventarioYCompras": {
    title: "Inventario y Compras",
    subtitle:
      "Aprobación de reposiciones, alertas críticas y órdenes de compra.",
  },
  "/admin/Auditoria": {
    title: "Auditoría y Configuración",
    subtitle:
      "Trazabilidad de cambios críticos y parámetros generales de la sede.",
  },
  "/admin/AgendaMensual": {
    title: "Agenda Mensual",
    subtitle: "Apertura y cierre de periodos de atención con fechas validadas.",
  },
};

function AdminShell() {
  useIdleLogout();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { solicitudes, configuracion } = useAdministrador();

  const meta = HEADER_META[pathname] ?? HEADER_META["/admin/ResumenGeneral"];
  const pendientesCount = solicitudes.filter(
    (s) => s.estado === "pendiente",
  ).length;

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_ROLE);
    localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    navigate("/auth/InicioSesion", { replace: true });
  };

  return (
    <div className="flex min-h-svh flex-col bg-[#F5EFE6] text-[#25372E] md:flex-row">
      {/* Sidebar fijo al alto de pantalla */}
      <aside className="flex w-full flex-col justify-between border-b border-[#EAE3D9] bg-white p-5 md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:p-6">
        <div className="space-y-8">
          <Link
            to="/admin/ResumenGeneral"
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
              Administración
            </p>
            <nav className="flex flex-row gap-1.5 overflow-x-auto md:flex-col">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#A84B21] text-white shadow-xs"
                        : "text-[#65726A] hover:bg-[#FAF6F2] hover:text-[#25372E]"
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="size-4" />
                    <span>{label}</span>
                  </span>
                  {label === "Inventario y Compras" && pendientesCount > 0 && (
                    <span className="rounded-full bg-[#F6E3D7] px-2 py-0.5 text-[10px] font-bold text-[#A84B21]">
                      {pendientesCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-6 hidden space-y-4 md:block">
          <div className="rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2] p-4">
            <p className="text-sm font-bold text-[#25372E]">
              Control y transparencia.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#65726A]">
              Cada cambio queda registrado para respaldar la gestión clínica.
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

      {/* Área principal */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-6 md:p-10">
          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
                Panel de Administración
              </p>
              <h1 className="mt-0.5 text-3xl font-bold text-[#25372E]">
                {meta.title}
              </h1>
              <p className="mt-1 text-sm text-[#65726A]">{meta.subtitle}</p>
            </div>

            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
              <div className="text-left sm:text-right">
                <p className="text-xs font-bold text-[#25372E]">
                  {MOCK_ADMIN_PROFILE.nombre_completo} ·{" "}
                  {MOCK_ADMIN_PROFILE.rol_etiqueta}
                </p>
                <p className="text-xs text-[#65726A]">{getFechaHoyLarga()}</p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[#EAE3D9] bg-white px-3 text-[#65726A] hover:text-red-700 md:hidden"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </header>

          <Outlet />
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE3D9] px-6 py-4 text-xs text-[#65726A] md:px-10">
          <span>
            {configuracion.nombre_clinica} · {configuracion.sede}
          </span>
          <span>Montos expresados en pesos chilenos (CLP)</span>
        </footer>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <AdministradorProvider>
      <AdminShell />
    </AdministradorProvider>
  );
}
