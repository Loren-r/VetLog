import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { RUTAS_POR_ROL } from "../hooks/useLogin";

interface ProtectedRouteProps {
  allowedRole: number;
  children: ReactNode;
}

export function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const storedRole = localStorage.getItem("vetlog_role");

  // 1. Si no ha iniciado sesión, redirige al login
  if (!storedRole) {
    return <Navigate to="/auth/InicioSesion" replace />;
  }

  const role = Number(storedRole);

  // 2. Si tiene sesión pero intenta entrar a un rol distinto, vuelve a su ruta
  if (role !== allowedRole) {
    return <Navigate to={RUTAS_POR_ROL[role] || "/auth/InicioSesion"} replace />;
  }

  return <>{children}</>;
}