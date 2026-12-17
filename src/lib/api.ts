export const API_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem("vetlog_access_token");
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const payload: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : "No se pudo completar la operación";
    if (response.status === 401) {
      localStorage.removeItem("vetlog_access_token");
      localStorage.removeItem("vetlog_session");
      localStorage.removeItem("vetlog_role");
      localStorage.removeItem("vetlog_user_email");
      window.dispatchEvent(new Event("vetlog:unauthorized"));
    }
    if (response.status === 403) {
      window.dispatchEvent(new Event("vetlog:forbidden"));
    }
    throw new ApiError(response.status, message);
  }

  return payload as T;
}
