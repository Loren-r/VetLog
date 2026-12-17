import { RouterProvider } from 'react-router';
import { appRouter } from './app.router';
import { Suspense } from 'react';
import { AuthProvider } from './auth/context/AuthContext';

//import { UserContextProvider } from './context/UserContext';

export function VetLog() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center bg-[#F5EFE6] text-sm font-medium text-[#25372E]">
          Cargando VetLog...
        </div>
      }
    >
      <AuthProvider>
        <RouterProvider router={appRouter} />
      </AuthProvider>
    </Suspense>
  );
}