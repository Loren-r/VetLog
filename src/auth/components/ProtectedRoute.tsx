import { useEffect, type ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import { Link, Navigate, Outlet, useLocation } from "react-router";
import {
  getHomeByRole,
  type RolUsuario,
} from "@/lib/storageKeys";
import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
  allowedRole?: RolUsuario;
  allowedRoles?: RolUsuario[];
  children?: ReactNode;
}

export function ProtectedRoute({
  allowedRole,
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { session, verificarSesionActiva } = useAuth();
  const location = useLocation();

  // Revalida estado en cada navegación y en cada interacción de la ruta (RF-04-07)
  useEffect(() => {
    if (session) {
      verificarSesionActiva();
    }
  }, [location.pathname, session, verificarSesionActiva]);

  useEffect(() => {
    if (!session) return;
    const onPointerOrKey = () => {
      verificarSesionActiva();
    };
    window.addEventListener("pointerdown", onPointerOrKey, true);
    window.addEventListener("keydown", onPointerOrKey, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerOrKey, true);
      window.removeEventListener("keydown", onPointerOrKey, true);
    };
  }, [session, verificarSesionActiva]);

  if (!session) {
    return <Navigate to="/auth/InicioSesion" replace state={{ from: location }} />;
  }

  const permitidos =
    allowedRoles ?? (allowedRole !== undefined ? [allowedRole] : [1, 2, 3, 4]);

  if (!permitidos.includes(session.rol)) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#F5EFE6] p-6 text-[#25372E]">
        <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#EAE3D9] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#F6E3D7] text-[#A84B21]">
            <ShieldAlert className="size-6" />
          </div>
          <h1 className="text-xl font-bold text-[#25372E]">
            Acceso restringido
          </h1>
          <p role="alert" className="text-sm text-[#65726A]">
            No tiene permisos para esta acción
          </p>
          <div className="pt-2">
            <Link
              to={getHomeByRole(session.rol)}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#A84B21] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#8E3D19]"
            >
              Volver a mi panel
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children ? <>{children}</> : <Outlet />;
}