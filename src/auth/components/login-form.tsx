import { useState } from "react";
import { Link } from "react-router";

import { cn } from "cn";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { UserSelector } from "./typeSelector";
import { useLogin } from "../hooks/useLogin";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const {
    user,
    setUser,
    email,
    setEmail,
    password,
    setPassword,
    error,
    handleSubmit,
  } = useLogin();
  const [notice, setNotice] = useState<string | null>(() => {
    const msg = sessionStorage.getItem(STORAGE_KEYS.AUTH_NOTICE);
    if (msg) {
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_NOTICE);
    }
    return msg;
  });

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="rounded-3xl border-[#EAE3D9] bg-white p-8 shadow-sm sm:p-10">
        <CardHeader>
          <CardTitle id="login-title">¡Qué bueno verte!</CardTitle>
          <CardDescription id="login-description">
            Ingresa y sigue cuidando de quienes más quieres
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            onSubmit={(e) => {
              setNotice(null);
              handleSubmit(e);
            }}
          >
            <FieldGroup>
              {notice && (
                <p
                  role="status"
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-800"
                >
                  {notice}
                </p>
              )}
              <Field>
                <UserSelector user={user} setUser={setUser} />

                <FieldLabel htmlFor="email">Correo Electrónico</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nombre@correo.com"
                  className="h-12 rounded-xl border-[#E2DBD0] px-4"
                />
              </Field>

              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-xl border-[#E2DBD0] px-4"
                />
                <a
                  href="#"
                  className="ml-auto text-sm underline-offset-4 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </Field>
              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <Field>
                <Button
                  id="login-btn"
                  className="h-12 w-full cursor-pointer bg-orange-800 text-primary-foreground hover:bg-orange-600"
                  type="submit"
                >
                  Iniciar Sesión {"->"}
                </Button>

                {user === 1 && (
                  <div
                    className={`grid transition-all duration-500 ease-in-out ${
                      user === 1
                        ? "mt-2 grid-rows-[1fr] opacity-100"
                        : "pointer-events-none grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <FieldSeparator />
                      <FieldDescription className="mt-4 text-center">
                        ¿Es tu primera vez en VETLOG?
                      </FieldDescription>
                      <Button
                        variant="secondary"
                        type="button"
                        size="default"
                        className="mt-3 h-12 w-full border border-black bg-white text-primary hover:bg-gray-200"
                        render={<Link to="/auth/RegistroCliente" />}
                      >
                        Crear Cuenta Nueva
                      </Button>
                    </div>
                  </div>
                )}
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
