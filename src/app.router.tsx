import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { ProtectedRoute } from "./auth/components/ProtectedRoute";

import { InicioSesion } from "./auth/pages/InicioSesion";
import { Registrarse } from "./auth/pages/Registrarse";
import { AuthLayout } from "./auth/layouts/AuthLayout";
//layouts
const AdminLayout = lazy(() => import("./admin/layouts/AdminLayout"));
const ClientLayout = lazy(() => import("./client/layouts/ClientLayout"));
const VetLayout = lazy(() => import("./veterinario/layouts/VetLayout"));
const RecepcLayout = lazy(() => import("./recepcionista/layouts/RecepcLayout"));
//Pages
const Agenda = lazy(() => import("./admin/pages/Agenda"));
const DashboardPage = lazy(() => import("./admin/pages/DashboardPage"));
const Inventario = lazy(() => import("./admin/pages/Inventario"));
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

// Imports diferidos arriba en app.router.tsx
const AtencionClinica = lazy(
  () => import("./veterinario/pages/AtencionClinica"),
);
const Insumos = lazy(() => import("./veterinario/pages/Insumos"));
const MiAgenda = lazy(() => import("./veterinario/pages/MiAgenda"));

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
        path: "Registrarse",
        element: <Registrarse />,
      },
    ],
  },

  {
    //admin routes
    path: "/admin",
    element: (
      <ProtectedRoute allowedRole={4}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/admin/DashboardPage" />,
      },
      {
        path: "DashboardPage",
        element: <DashboardPage />,
      },
      {
        path: "Agenda",
        element: <Agenda />,
      },
      {
        path: "Inventario",
        element: <Inventario />,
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
