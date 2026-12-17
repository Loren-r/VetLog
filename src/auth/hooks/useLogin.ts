import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router";
import { getHomeByRole } from "@/lib/storageKeys";
import { useAuth } from "../context/AuthContext";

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
  const { iniciarSesion } = useAuth();

  const setUser = (newUser: 1 | 2) => {
    setUserState(newUser);
    setError(null);
  };

  const setEmail = (newEmail: string) => {
    setEmailState(newEmail);
    if (error) setError(null);
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const resultado = await iniciarSesion(email, password);
    if (!resultado.ok || !resultado.usuario) {
      setError(resultado.error ?? "Correo o contraseña incorrectos. Revisa tus credenciales");
      return;
    }
    navigate(getHomeByRole(resultado.usuario.rol));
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
