import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { InicioSesion } from "./auth/pages/InicioSesion";
import { Registrarse } from "./auth/pages/Registrarse";
import { Mascotas } from "./client/pages/Mascotas";
import { Citas } from "./client/pages/Citas";
import { ReservarHora } from "./client/pages/ReservarHora";
import { Agenda } from "./admin/pages/Agenda";
import { Inventario } from "./admin/pages/Inventario";
import { Atencion } from "./veterinario/pages/Atencion";
import { MiAgenda } from "./veterinario/pages/MiAgenda";
import { Insumos } from "./veterinario/pages/Insumos";
import { GestionPacientes } from "./recepcionista/pages/GestionPacientes";
import { InicioRecepcionista } from "./recepcionista/pages/InicioRecepcionista";
import { RegistroCobros } from "./recepcionista/pages/RegistroCobros";
import { ProtectedRoute } from "./auth/components/ProtectedRoute";

const AuthLayout = lazy(() => import("./auth/layouts/AuthLayout"));
const AdminLayout = lazy(() => import("./admin/layouts/AdminLayout"));
const ClientLayout = lazy(() => import("./client/layouts/ClientLayout"));
const VetLayout = lazy(() => import("./veterinario/layouts/VetLayout"));
const RecepcLayout = lazy(() => import("./recepcionista/layouts/RecepcLayout"));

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
        element: <Agenda />,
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
