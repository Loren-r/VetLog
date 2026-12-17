import { useEffect } from "react";
import { useNavigate } from "react-router";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutos exactos

export function useIdleLogout(
  onExpire?: () => void,
  timeoutMs = IDLE_TIMEOUT_MS,
) {
  const navigate = useNavigate();

  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout>;

    const cerrarPorInactividad = () => {
      localStorage.removeItem(STORAGE_KEYS.AUTH_ROLE);
      localStorage.removeItem(STORAGE_KEYS.AUTH_EMAIL);
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      sessionStorage.setItem(
        STORAGE_KEYS.AUTH_NOTICE,
        "Su sesión expiró por inactividad",
      );
      onExpire?.();
      navigate("/auth/InicioSesion", { replace: true });
    };

    const reiniciarTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(cerrarPorInactividad, timeoutMs);
    };

    const eventos = [
      "mousedown",
      "mousemove",
      "keydown",
      "scroll",
      "touchstart",
    ];
    eventos.forEach((ev) => window.addEventListener(ev, reiniciarTimer));
    reiniciarTimer();

    return () => {
      clearTimeout(timerId);
      eventos.forEach((ev) => window.removeEventListener(ev, reiniciarTimer));
    };
  }, [navigate, onExpire, timeoutMs]);
}
