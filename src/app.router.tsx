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
const Mascotas = lazy(() => import("./client/pages/Mascotas"));
const Citas = lazy(() => import("./client/pages/Citas"));
const ReservarHora = lazy(() => import("./client/pages/ReservarHora"));
const Atencion = lazy(() => import("./veterinario/pages/Atencion"));
const Insumos = lazy(() => import("./veterinario/pages/Insumos"));
const MiAgenda = lazy(() => import("./veterinario/pages/MiAgenda"));
const AgendaRecep = lazy(() => import("./recepcionista/pages/AgendaRecep"));
const InicioRecepcionista = lazy(
  () => import("./recepcionista/pages/InicioRecepcionista"),
);
const GestionPacientes = lazy(
  () => import("./recepcionista/pages/GestionPacientes"),
);
const RegistroCobros = lazy(
  () => import("./recepcionista/pages/RegistroCobros"),
);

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
    //client routes
    path: "/client",
    element: (
      <ProtectedRoute allowedRole={1}>
        <ClientLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/client/InicioCliente" />,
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
    //veterinary routes
    path: "/veterinario",
    element: (
      <ProtectedRoute allowedRole={3}>
        <VetLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/veterinario/InicioVeterinario" />,
      },
      {
        path: "Atencion",
        element: <Atencion />,
      },
      {
        path: "MiAgenda",
        element: <MiAgenda />,
      },
      {
        path: "Insumos",
        element: <Insumos />,
      },
    ],
  },
  {
    //recepcionist routes
    path: "/recepcionista",
    element: (
      <ProtectedRoute allowedRole={2}>
        <RecepcLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/recepcionista/InicioRecepcionista" />,
      },
      {
        path: "InicioRecepcionista",
        element: <InicioRecepcionista />,
      },
      {
        path: "Agenda",
        element: <AgendaRecep />,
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
