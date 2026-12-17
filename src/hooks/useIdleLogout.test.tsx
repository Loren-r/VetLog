import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { ReactNode } from "react";
import { IDLE_TIMEOUT_MS, useIdleLogout } from "./useIdleLogout";

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

describe("useIdleLogout (RNF-03)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("vetlog_role", "4");
    localStorage.setItem("vetlog_user_email", "admin@vetlog.cl");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("cierra sesión tras 15 minutos sin actividad y reinicia con eventos de usuario", () => {
    renderHook(() => useIdleLogout(), { wrapper });
    expect(IDLE_TIMEOUT_MS).toBe(15 * 60 * 1000);

    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000);
      window.dispatchEvent(new Event("keydown"));
    });

    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000);
    });
    expect(localStorage.getItem("vetlog_role")).toBe("4");

    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000);
    });
    expect(localStorage.getItem("vetlog_role")).toBeNull();
    expect(localStorage.getItem("vetlog_user_email")).toBeNull();
    expect(sessionStorage.getItem("vetlog_auth_notice")).toBe(
      "Su sesión expiró por inactividad",
    );
  });
});
