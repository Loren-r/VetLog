import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  EMAIL_REGEX,
  validarPassword,
  validarTelefonoCL,
} from "@/lib/validators";
import {
  readStorageJSON,
  STORAGE_KEYS,
  type RolUsuario,
  type UsuarioSesion,
} from "@/lib/storageKeys";
import { appendAuditoria } from "@/lib/audit";

export type EstadoCuenta = "Activo" | "Inactivo" | "Bloqueada";

interface RegistroPersonalAuth {
  id_usuario: number;
  nombre_completo: string;
  correo: string;
  telefono: string;
  rol: 2 | 3 | 4;
  rol_nombre: "Recepcionista" | "Veterinario" | "Administrador";
  especialidades_ids?: number[];
  estado: EstadoCuenta;
  intentos_fallidos?: number;
  password_demo?: string;
  fecha_ingreso: string;
}

export interface RegistroClienteAuth {
  rol?: 1;
  id_cliente: number;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
  direccion: string;
  tiene_cuenta_web: boolean;
  estado: EstadoCuenta;
  intentos_fallidos: number;
  password_demo?: string;
  fecha_registro: string;
}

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
  iniciarSesion: (correo: string, password: string) => ResultadoAuth;
  cerrarSesion: (notice?: string) => void;
  registrarClienteWeb: (data: AutorregistroInput) => ResultadoAuth;
  verificarSesionActiva: () => { activa: boolean; notice?: string };
}

const AuthContext = createContext<AuthContextValue | null>(null);

const MAX_INTENTOS_FALLIDOS = 5;
const DEFAULT_DEMO_PASSWORD = "Vetlog2026";

const SEED_PERSONAL: RegistroPersonalAuth[] = [
  {
    id_usuario: 40,
    nombre_completo: "Carolina Fuentes",
    correo: "admin@vetlog.cl",
    telefono: "985004455",
    rol: 4,
    rol_nombre: "Administrador",
    estado: "Activo",
    intentos_fallidos: 0,
    password_demo: DEFAULT_DEMO_PASSWORD,
    fecha_ingreso: "2023-11-01",
  },
  {
    id_usuario: 30,
    nombre_completo: "Camila Torres",
    correo: "recepcion@vetlog.cl",
    telefono: "984003344",
    rol: 2,
    rol_nombre: "Recepcionista",
    estado: "Activo",
    intentos_fallidos: 0,
    password_demo: DEFAULT_DEMO_PASSWORD,
    fecha_ingreso: "2025-01-20",
  },
  {
    id_usuario: 20,
    nombre_completo: "Carlos Muñoz",
    correo: "vet@vetlog.cl",
    telefono: "982001122",
    rol: 3,
    rol_nombre: "Veterinario",
    especialidades_ids: [1],
    estado: "Activo",
    intentos_fallidos: 0,
    password_demo: DEFAULT_DEMO_PASSWORD,
    fecha_ingreso: "2024-03-10",
  },
];

const SEED_CLIENTES: RegistroClienteAuth[] = [
  {
    id_cliente: 1,
    rol: 1,
    nombre: "Pedro",
    apellido: "González",
    telefono: "912345678",
    correo: "pedro.gonzalez@correo.cl",
    direccion: "Av. Prat 450, San Felipe",
    tiene_cuenta_web: false,
    estado: "Activo",
    intentos_fallidos: 0,
    fecha_registro: "2026-03-15",
  },
  {
    id_cliente: 2,
    rol: 1,
    nombre: "Ana",
    apellido: "Rojas",
    telefono: "923456789",
    correo: "ana.rojas@correo.cl",
    direccion: "Av. Brasil 123, San Felipe",
    tiene_cuenta_web: true,
    estado: "Activo",
    intentos_fallidos: 0,
    password_demo: DEFAULT_DEMO_PASSWORD,
    fecha_registro: "2026-04-02",
  },
];

function getPersonalPersistido(): RegistroPersonalAuth[] {
  const actual = readStorageJSON<RegistroPersonalAuth[] | null>(
    STORAGE_KEYS.PERSONAL,
    null,
  );
  if (actual && actual.length > 0) return actual;
  localStorage.setItem(STORAGE_KEYS.PERSONAL, JSON.stringify(SEED_PERSONAL));
  return SEED_PERSONAL;
}

function getClientesPersistidos(): RegistroClienteAuth[] {
  const actual = readStorageJSON<RegistroClienteAuth[] | null>(
    STORAGE_KEYS.CLIENTES,
    null,
  );
  if (actual) return actual;
  localStorage.setItem(STORAGE_KEYS.CLIENTES, JSON.stringify(SEED_CLIENTES));
  return SEED_CLIENTES;
}

function leerSesionInicial(): UsuarioSesion | null {
  const saved = readStorageJSON<UsuarioSesion | null>(
    STORAGE_KEYS.SESSION,
    null,
  );
  if (saved) return saved;
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UsuarioSesion | null>(() =>
    leerSesionInicial(),
  );

  const cerrarSesion = useCallback((notice?: string) => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
    localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
    if (notice) {
      sessionStorage.setItem(STORAGE_KEYS.AUTH_NOTICE, notice);
    }
    setSession(null);
  }, []);

  /** RF-04-07: comprueba el estado vigente en storage antes de permitir acciones o rutas */
  const verificarSesionActiva = useCallback((): {
    activa: boolean;
    notice?: string;
  } => {
    const actual = readStorageJSON<UsuarioSesion | null>(
      STORAGE_KEYS.SESSION,
      null,
    );
    if (!actual) {
      cerrarSesion();
      return { activa: false };
    }

    if (actual.rol === 1) {
      const clientes = getClientesPersistidos();
      const cli = clientes.find(
        (c) => c.correo.toLowerCase() === actual.correo.toLowerCase(),
      );
      if (!cli || !cli.tiene_cuenta_web || cli.estado === "Inactivo") {
        const notice = "Cuenta inactiva, contacte al administrador";
        cerrarSesion(notice);
        return { activa: false, notice };
      }
      if (cli.estado === "Bloqueada") {
        const notice = "Cuenta bloqueada";
        cerrarSesion(notice);
        return { activa: false, notice };
      }
      return { activa: true };
    }

    const personal = getPersonalPersistido();
    const staff = personal.find(
      (p) => p.correo.toLowerCase() === actual.correo.toLowerCase(),
    );
    if (!staff || staff.estado === "Inactivo") {
      const notice = "Cuenta inactiva, contacte al administrador";
      cerrarSesion(notice);
      return { activa: false, notice };
    }
    if (staff.estado === "Bloqueada") {
      const notice = "Cuenta bloqueada";
      cerrarSesion(notice);
      return { activa: false, notice };
    }
    return { activa: true };
  }, [cerrarSesion]);

  // Sincroniza cierre de sesión entre pestañas o si el admin desactiva la cuenta
  useEffect(() => {
    const onStorage = (ev: StorageEvent) => {
      if (
        ev.key === STORAGE_KEYS.PERSONAL ||
        ev.key === STORAGE_KEYS.CLIENTES ||
        ev.key === STORAGE_KEYS.SESSION
      ) {
        const rawSession = localStorage.getItem(STORAGE_KEYS.SESSION);
        if (!rawSession) {
          setSession(null);
          return;
        }
        verificarSesionActiva();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [verificarSesionActiva]);

  const iniciarSesion = useCallback(
    (correo: string, password: string): ResultadoAuth => {
      const correoNorm = correo.trim().toLowerCase();
      if (!correoNorm || !password.trim()) {
        return { ok: false, error: "Debe ingresar correo y contraseña" };
      }

      const personal = getPersonalPersistido();
      const idxStaff = personal.findIndex(
        (p) => p.correo.toLowerCase() === correoNorm,
      );

      // 1) Verifica primero usuarios internos (roles 2, 3, 4)
      if (idxStaff !== -1) {
        const staff = personal[idxStaff];

        if (staff.estado === "Inactivo") {
          return {
            ok: false,
            error: "Cuenta inactiva, contacte al administrador",
          };
        }
        if (staff.estado === "Bloqueada") {
          return { ok: false, error: "Cuenta bloqueada" };
        }

        const claveEsperada = staff.password_demo ?? DEFAULT_DEMO_PASSWORD;
        if (password !== claveEsperada) {
          const intentos = (staff.intentos_fallidos ?? 0) + 1;
          const bloqueada = intentos >= MAX_INTENTOS_FALLIDOS;
          const actualizados = personal.map((p, i) =>
            i === idxStaff
              ? {
                  ...p,
                  intentos_fallidos: intentos,
                  estado: bloqueada ? ("Bloqueada" as const) : p.estado,
                }
              : p,
          );
          localStorage.setItem(
            STORAGE_KEYS.PERSONAL,
            JSON.stringify(actualizados),
          );
          return {
            ok: false,
            error: bloqueada
              ? "Cuenta bloqueada por intentos fallidos"
              : "Correo o contraseña incorrectos. Revisa tus credenciales",
          };
        }

        // Login exitoso: reinicia contador de intentos fallidos (RF-01-08)
        const actualizados = personal.map((p, i) =>
          i === idxStaff ? { ...p, intentos_fallidos: 0 } : p,
        );
        localStorage.setItem(
          STORAGE_KEYS.PERSONAL,
          JSON.stringify(actualizados),
        );

        const nuevaSesion: UsuarioSesion = {
          id_usuario: staff.id_usuario,
          correo: staff.correo,
          nombre_completo: staff.nombre_completo,
          rol: staff.rol as RolUsuario,
        };
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nuevaSesion));
        localStorage.setItem(STORAGE_KEYS.ROLE, String(staff.rol));
        localStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, staff.correo);
        sessionStorage.removeItem(STORAGE_KEYS.AUTH_NOTICE);
        setSession(nuevaSesion);
        return { ok: true, usuario: nuevaSesion };
      }

      // 2) Verifica cuentas web de clientes (rol 1)
      const clientes = getClientesPersistidos();
      const idxCli = clientes.findIndex(
        (c) => c.correo.toLowerCase() === correoNorm && c.tiene_cuenta_web,
      );

      if (idxCli !== -1) {
        const cli = clientes[idxCli];

        if (cli.estado === "Inactivo") {
          return {
            ok: false,
            error: "Cuenta inactiva, contacte al administrador",
          };
        }
        if (cli.estado === "Bloqueada") {
          return { ok: false, error: "Cuenta bloqueada" };
        }

        const claveEsperada = cli.password_demo ?? DEFAULT_DEMO_PASSWORD;
        if (password !== claveEsperada) {
          const intentos = (cli.intentos_fallidos ?? 0) + 1;
          const bloqueada = intentos >= MAX_INTENTOS_FALLIDOS;
          const actualizados = clientes.map((c, i) =>
            i === idxCli
              ? {
                  ...c,
                  intentos_fallidos: intentos,
                  estado: bloqueada ? ("Bloqueada" as const) : c.estado,
                }
              : c,
          );
          localStorage.setItem(
            STORAGE_KEYS.CLIENTES,
            JSON.stringify(actualizados),
          );
          return {
            ok: false,
            error: bloqueada
              ? "Cuenta bloqueada por intentos fallidos"
              : "Correo o contraseña incorrectos. Revisa tus credenciales",
          };
        }

        const actualizados = clientes.map((c, i) =>
          i === idxCli ? { ...c, intentos_fallidos: 0 } : c,
        );
        localStorage.setItem(
          STORAGE_KEYS.CLIENTES,
          JSON.stringify(actualizados),
        );

        const nuevaSesion: UsuarioSesion = {
          id_usuario: 1000 + cli.id_cliente,
          id_cliente: cli.id_cliente,
          correo: cli.correo,
          nombre_completo: `${cli.nombre} ${cli.apellido}`.trim(),
          rol: 1,
        };
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nuevaSesion));
        localStorage.setItem(STORAGE_KEYS.ROLE, "1");
        localStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, cli.correo);
        sessionStorage.removeItem(STORAGE_KEYS.AUTH_NOTICE);
        setSession(nuevaSesion);
        return { ok: true, usuario: nuevaSesion };
      }

      // Correo no registrado (mismo mensaje genérico para no revelar existencia)
      return {
        ok: false,
        error: "Correo o contraseña incorrectos. Revisa tus credenciales",
      };
    },
    [],
  );

  /** RF-10 + RNF-02 + RNF-07: autorregistro de cliente web */
  const registrarClienteWeb = useCallback(
    (data: AutorregistroInput): ResultadoAuth => {
      const nombre = data.nombre.trim();
      const apellido = data.apellido.trim();
      const telefono = data.telefono.trim();
      const correoNorm = data.correo.trim().toLowerCase();
      const direccion = data.direccion.trim();

      if (
        !nombre ||
        !apellido ||
        !telefono ||
        !correoNorm ||
        !direccion ||
        !data.password
      ) {
        return { ok: false, error: "Debe completar los campos obligatorios" };
      }

      if (!EMAIL_REGEX.test(correoNorm)) {
        return { ok: false, error: "Formato de correo no válido" };
      }

      const errTel = validarTelefonoCL(telefono);
      if (errTel) {
        return { ok: false, error: errTel };
      }

      const errPass = validarPassword(data.password);
      if (errPass) {
        return { ok: false, error: errPass };
      }

      if (!data.aceptaPrivacidad) {
        return {
          ok: false,
          error: "Debe aceptar el aviso de privacidad para continuar",
        };
      }

      const personal = getPersonalPersistido();
      const clientes = getClientesPersistidos();
      const correoDuplicado =
        clientes.some((c) => c.correo.toLowerCase() === correoNorm) ||
        personal.some((p) => p.correo.toLowerCase() === correoNorm);

      if (correoDuplicado) {
        return { ok: false, error: "El correo ya está registrado" };
      }

      const nextId =
        clientes.reduce((max, c) => Math.max(max, c.id_cliente), 0) + 1;
      const nuevo: RegistroClienteAuth = {
        id_cliente: nextId,
        rol: 1,
        nombre,
        apellido,
        telefono,
        correo: correoNorm,
        direccion,
        tiene_cuenta_web: true,
        estado: "Activo",
        intentos_fallidos: 0,
        password_demo: data.password,
        fecha_registro: new Date().toLocaleDateString("en-CA"),
      };

      localStorage.setItem(
        STORAGE_KEYS.CLIENTES,
        JSON.stringify([...clientes, nuevo]),
      );

      // RF-05: se registra auditoría solo cuando la operación es exitosa
      appendAuditoria({
        usuario: correoNorm,
        modulo: "Clientes",
        accion: "Crear",
        elemento: `Cliente ${correoNorm}`,
        detalle: `Autorregistro web de ${nombre} ${apellido}`,
      });

      return { ok: true, mensaje: "Registro exitoso" };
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
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}
