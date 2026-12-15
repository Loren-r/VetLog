import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router";
import { MOCK_USERS } from "@/mocks/user.mocks";

export const RUTAS_POR_ROL: Record<number, string> = {
  1: "/client",
  2: "/recepcionista",
  3: "/veterinario",
  4: "/admin",
};

export function useLogin() {
  const [user, setUserState] = useState<1 | 2>(1);
  const [email, setEmailState] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const setUser = (newUser: 1 | 2) => {
    setUserState(newUser);
    setError(null);
  };

  const setEmail = (newEmail: string) => {
    setEmailState(newEmail);
    if (error) setError(null);
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const usuarioEncontrado = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    );

    // Verificar Pestaña segun Rol
    if (usuarioEncontrado) {
      if (user === 1 && usuarioEncontrado.rol > 1) {
        setError("Correo o contraseña incorrectos. Revisa tus credenciales.");
        return;
      }

      if (user === 2 && usuarioEncontrado.rol === 1) {
        setError("Correo o contraseña incorrectos. Revisa tus credenciales.");
        return;
      }
    }

    const rol = usuarioEncontrado ? usuarioEncontrado.rol : user === 1 ? 1 : 3;
    localStorage.setItem("vetlog_role", String(rol));

    navigate(RUTAS_POR_ROL[rol] || "/client");
  };

  return {
    user,
    setUser,
    email,
    setEmail,
    password,
    setPassword,
    error,
    handleSubmit,
  };
}
