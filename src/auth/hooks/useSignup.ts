import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router";
import { MOCK_USERS } from "@/mocks/user.mocks";

export interface SignupData {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  confirmPassword: string;
  petName: string;
  petSex: "Macho" | "Hembra";
  petBirth: string;
  petSpecies: "Perro" | "Gato";
  petBreed: string;
  petColor: string;
  petChip: string;
}

export type SignupErrors = Partial<Record<keyof SignupData, string>>;

const INITIAL_DATA: SignupData = {
  nombre: "",
  apellido: "",
  email: "",
  password: "",
  confirmPassword: "",
  petName: "",
  petSex: "Macho",
  petBirth: "",
  petSpecies: "Perro",
  petBreed: "",
  petColor: "",
  petChip: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useSignup() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<SignupData>(INITIAL_DATA);
  const [errors, setErrors] = useState<SignupErrors>({});
  const navigate = useNavigate();

  // Fecha local en formato YYYY-MM-DD para comparar sin desfases de zona horaria
  const today = new Date().toLocaleDateString("en-CA");

  const updateField = <K extends keyof SignupData>(
    field: K,
    value: SignupData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateStep1 = (): boolean => {
    const newErrors: SignupErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio.";
    }
    if (!formData.apellido.trim()) {
      newErrors.apellido = "El apellido es obligatorio.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "El correo electrónico es obligatorio";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = "Ingresa un correo electrónico válido";
    } else if (
      MOCK_USERS.some(
        (u) => u.email.toLowerCase() === formData.email.trim().toLowerCase(),
      )
    ) {
      newErrors.email = "Este correo ya está registrado";
    }

    if (formData.password.length < 8) {
      newErrors.password = "La contraseña debe tener al menos 8 caracteres.";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: SignupErrors = {};

    if (!formData.petName.trim()) {
      newErrors.petName = "El nombre de tu mascota es obligatorio.";
    }
    if (!formData.petBirth) {
      newErrors.petBirth = "Selecciona la fecha de nacimiento.";
    } else if (formData.petBirth > today) {
      newErrors.petBirth = "La fecha no puede ser posterior a hoy.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (step === 1 && validateStep1()) setStep(2);
    if (step === 2 && validateStep2()) setStep(3);
  };

  const prevStep = () => {
    setErrors({});
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : prev));
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    localStorage.setItem("vetlog_role", "1");
    navigate("/client");
  };

  return {
    step,
    formData,
    errors,
    today,
    updateField,
    nextStep,
    prevStep,
    handleSubmit,
  };
}
