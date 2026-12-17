import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { ProtectedRoute } from "./auth/components/ProtectedRoute";

import { InicioSesion } from "./auth/pages/InicioSesion";
import { AuthLayout } from "./auth/layouts/AuthLayout";
//layouts
const AdminLayout = lazy(() => import("./admin/layouts/AdminLayout"));
const ClientLayout = lazy(() => import("./client/layouts/ClientLayout"));
const VetLayout = lazy(() => import("./veterinario/layouts/VetLayout"));
const RecepcLayout = lazy(() => import("./recepcionista/layouts/RecepcLayout"));
const RegistroCliente = lazy(() => import("./auth/pages/Registrarse"));
//Pages
const Citas = lazy(() => import("./client/pages/Citas"));
const ReservarHora = lazy(() => import("./client/pages/ReservarHora"));
const Mascotas = lazy(() => import("./client/pages/Mascotas"));
const AgendaGeneral = lazy(() => import("./recepcionista/pages/AgendaGeneral"));
const GestionPacientes = lazy(
  () => import("./recepcionista/pages/GestionPacientes"),
);
const RegistroCobros = lazy(
  () => import("./recepcionista/pages/RegistroCobros"),
);
const AtencionClinica = lazy(
  () => import("./veterinario/pages/AtencionClinica"),
);
const Insumos = lazy(() => import("./veterinario/pages/Insumos"));
const MiAgenda = lazy(() => import("./veterinario/pages/MiAgenda"));
const ResumenGeneral = lazy(() => import("./admin/pages/ResumenGeneral"));
const PersonalYServicios = lazy(
  () => import("./admin/pages/PersonalYServicios"),
);
const InventarioYCompras = lazy(
  () => import("./admin/pages/InventarioYCompras"),
);
const Auditoria = lazy(() => import("./admin/pages/Auditoria"));
const AgendaMensual = lazy(() => import("./admin/pages/AgendaMensual"));

export const appRouter = createBrowserRouter([
  {
    //default route
    path: "/",
    element: <Navigate to="/auth/InicioSesion" />,
  },

  {
    //auth routes
    path: "/auth",
    element: <AuthLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/auth/InicioSesion" />,
      },
      {
        path: "InicioSesion",
        element: <InicioSesion />,
      },
      {
        path: "RegistroCliente",
        element: <RegistroCliente />,
      },
      {
        path: "Registrarse",
        element: <RegistroCliente />,
      },
    ],
  },

  {
    // administrador routes (rol 4)
    path: "/admin",
    element: (
      <ProtectedRoute allowedRole={4}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/admin/ResumenGeneral" replace />,
      },
      {
        path: "ResumenGeneral",
        element: <ResumenGeneral />,
      },
      {
        path: "PersonalYServicios",
        element: <PersonalYServicios />,
      },
      {
        path: "InventarioYCompras",
        element: <InventarioYCompras />,
      },
      {
        path: "Auditoria",
        element: <Auditoria />,
      },
      {
        path: "AgendaMensual",
        element: <AgendaMensual />,
      },
    ],
  },

  {
    // client routes
    path: "/client",
    element: (
      <ProtectedRoute allowedRole={1}>
        <ClientLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/client/Mascotas" replace />,
      },
      {
        path: "Mascotas",
        element: <Mascotas />,
      },
      {
        path: "Citas",
        element: <Citas />,
      },
      {
        path: "ReservarHora",
        element: <ReservarHora />,
      },
    ],
  },

  {
    // veterinario routes (rol 3)
    path: "/veterinario",
    element: (
      <ProtectedRoute allowedRole={3}>
        <VetLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/veterinario/AtencionClinica" replace />,
      },
      {
        path: "AtencionClinica",
        element: <AtencionClinica />,
      },
      {
        path: "Insumos",
        element: <Insumos />,
      },
      {
        path: "MiAgenda",
        element: <MiAgenda />,
      },
    ],
  },
  {
    // recepcionista routes (rol 2)
    path: "/recepcionista",
    element: (
      <ProtectedRoute allowedRole={2}>
        <RecepcLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/recepcionista/AgendaGeneral" replace />,
      },
      {
        path: "AgendaGeneral",
        element: <AgendaGeneral />,
      },
      {
        path: "GestionPacientes",
        element: <GestionPacientes />,
      },
      {
        path: "RegistroCobros",
        element: <RegistroCobros />,
      },
    ],
  },
]);

//14 PAGINAS
