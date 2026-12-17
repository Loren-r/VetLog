import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ApiError, apiFetch } from "@/lib/api";
import {
  readStorageJSON,
  STORAGE_KEYS,
  type UsuarioSesion,
} from "@/lib/storageKeys";

export type EstadoCuenta = "Activo" | "Inactivo" | "Bloqueada";

export interface ResultadoAuth {
  ok: boolean;
  error?: string;
  mensaje?: string;
  usuario?: UsuarioSesion;
}

export interface AutorregistroInput {
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
  direccion: string;
  password: string;
  aceptaPrivacidad: boolean;
}

interface AuthContextValue {
  session: UsuarioSesion | null;
  iniciarSesion: (correo: string, password: string) => Promise<ResultadoAuth>;
  cerrarSesion: (notice?: string) => void;
  registrarClienteWeb: (data: AutorregistroInput) => Promise<ResultadoAuth>;
  verificarSesionActiva: () => { activa: boolean; notice?: string };
}

const AuthContext = createContext<AuthContextValue | null>(null);

type LoginPayload = {
  accessToken?: string;
  usuario?: {
    idUsuario: number;
    correo: string;
    nombreCompleto: string;
    rol: "cliente" | "recepcionista" | "veterinario" | "administrador";
    idCliente?: number;
  };
  mensaje?: string;
  message?: string;
};

function leerSesionInicial(): UsuarioSesion | null {
  return readStorageJSON<UsuarioSesion | null>(STORAGE_KEYS.SESSION, null);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UsuarioSesion | null>(leerSesionInicial);

  const cerrarSesion = useCallback((notice?: string) => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
    localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
    localStorage.removeItem("vetlog_access_token");
    if (notice) sessionStorage.setItem(STORAGE_KEYS.AUTH_NOTICE, notice);
    setSession(null);
  }, []);

  const verificarSesionActiva = useCallback((): { activa: boolean; notice?: string } => {
    if (!session) return { activa: false };
    return { activa: true };
  }, [cerrarSesion, session]);

  useEffect(() => {
    const onUnauthorized = () =>
      cerrarSesion("Su sesión expiró. Inicie sesión nuevamente");
    window.addEventListener("vetlog:unauthorized", onUnauthorized);
    return () => window.removeEventListener("vetlog:unauthorized", onUnauthorized);
  }, [cerrarSesion]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.SESSION && !localStorage.getItem(STORAGE_KEYS.SESSION)) {
        setSession(null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const iniciarSesion = useCallback(
    async (correo: string, password: string): Promise<ResultadoAuth> => {
      if (!correo.trim() || !password.trim()) {
        return { ok: false, error: "Debe ingresar correo y contraseña" };
      }
      try {
        const payload = await apiFetch<LoginPayload>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ correo: correo.trim(), password }),
        });
        if (!payload.accessToken || !payload.usuario) {
          return { ok: false, error: "Correo o contraseña incorrectos. Revisa tus credenciales" };
        }
        const rolMap = {
          cliente: 1,
          recepcionista: 2,
          veterinario: 3,
          administrador: 4,
        } as const;
        const nuevaSesion: UsuarioSesion = {
          id_usuario: payload.usuario.idUsuario,
          correo: payload.usuario.correo,
          nombre_completo: payload.usuario.nombreCompleto,
          rol: rolMap[payload.usuario.rol],
          id_cliente: payload.usuario.idCliente,
        };
        localStorage.setItem("vetlog_access_token", payload.accessToken);
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nuevaSesion));
        localStorage.setItem(STORAGE_KEYS.ROLE, String(nuevaSesion.rol));
        localStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, nuevaSesion.correo);
        sessionStorage.removeItem(STORAGE_KEYS.AUTH_NOTICE);
        setSession(nuevaSesion);
        return { ok: true, usuario: nuevaSesion };
      } catch (error) {
        if (error instanceof ApiError) {
          if (error.status === 403) return { ok: false, error: "No tiene permisos para esta acción" };
          return { ok: false, error: error.message };
        }
        return { ok: false, error: "No se pudo conectar con el servidor" };
      }
    },
    [],
  );

  const registrarClienteWeb = useCallback(
    async (data: AutorregistroInput): Promise<ResultadoAuth> => {
      try {
        const payload = await apiFetch<LoginPayload>("/auth/register", {
          method: "POST",
          body: JSON.stringify(data),
        });
        if (!payload.accessToken || !payload.usuario) {
          return { ok: false, error: "No se pudo completar el registro" };
        }
        const nuevaSesion: UsuarioSesion = {
          id_usuario: payload.usuario.idUsuario,
          id_cliente: payload.usuario.idCliente,
          correo: payload.usuario.correo,
          nombre_completo: payload.usuario.nombreCompleto,
          rol: 1,
        };
        localStorage.setItem("vetlog_access_token", payload.accessToken);
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nuevaSesion));
        localStorage.setItem(STORAGE_KEYS.ROLE, "1");
        localStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, nuevaSesion.correo);
        setSession(nuevaSesion);
        return {
          ok: true,
          mensaje: payload.mensaje ?? payload.message ?? "Registro exitoso",
          usuario: nuevaSesion,
        };
      } catch (error) {
        if (error instanceof ApiError) {
          if (error.status === 403) return { ok: false, error: "No tiene permisos para esta acción" };
          return { ok: false, error: error.message };
        }
        return { ok: false, error: "No se pudo conectar con el servidor" };
      }
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        iniciarSesion,
        cerrarSesion,
        registrarClienteWeb,
        verificarSesionActiva,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
