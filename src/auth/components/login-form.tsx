import { cn } from "cn";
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
//import { Lock } from "lucide-react";
export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="rounded-3xl border-[#EAE3D9] bg-white p-8 shadow-sm sm:p-10">
        <CardHeader>
          <CardTitle id="login-title">¡Que bueno Verte!</CardTitle>
          <CardDescription id="login-description">
            Ingresa y sigue cuidando de quienes mas quieres
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <FieldGroup>
              <Field>
                <div className="flex gap-2">
                  <Button
                    className="bg-orange-800 text-primary-foreground hover:bg-orange-600"
                    id="client-btn"
                    variant="outline"
                    type="button" 
                  >
                    Soy Cliente
                  </Button>

                  <Button
                    id="medical-btn"
                    variant="secondary"
                    type="button"
                    className="bg-white text-primary border-black-200 hover:bg-gray-200"
                  >
                    Soy Equipo Medico
                  </Button>
                </div>
                <FieldLabel htmlFor="email">Correo Electrónico</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="nombre@correo.com"
                  className="h-12 rounded-xl border-[#E2DBD0] px-4"
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                </div>
                <Input id="password" type="password" className="h-12 rounded-xl border-[#E2DBD0] px-4" required />
                <a
                  href="#"
                  className="ml-auto text-sm underline-offset-4 hover:underline"
                >
                  Olvidaste tu contraseña?
                </a>
              </Field>
              <Field>
                <Button
                  id="login-btn"
                  className="bg-orange-800 text-primary-foreground hover:bg-orange-600"
                  type="submit"
                >
                  Iniciar Sesión {"->"}
                </Button>

                <FieldSeparator />
                <FieldDescription className="text-center">
                  ¿Es tu primera vez en VETLOG?
                </FieldDescription>
                <Button
                  variant="secondary"
                  type="submit"
                  size="default"
                  className="mt-3 bg-white text-primary border-black hover:bg-gray-200"
                >
                  Crear Cuenta Nueva
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
