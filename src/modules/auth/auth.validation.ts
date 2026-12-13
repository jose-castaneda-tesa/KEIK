
import type { LoginCredentials } from "./auth.types";

const MAX_USERNAME_LENGTH = 80;
const MAX_PASSWORD_LENGTH = 128;

export interface ValidationResult<T> {
  valid: boolean;
  data?: T;
  error?: string;
}

export function validateLoginCredentials(
  input: unknown
): ValidationResult<LoginCredentials> {
  if (
    typeof input !== "object" ||
    input === null ||
    Array.isArray(input)
  ) {
    return {
      valid: false,
      error: "Los datos de acceso no son válidos."
    };
  }

  const data = input as Record<string, unknown>;

  if (
    typeof data.username !== "string" ||
    typeof data.password !== "string"
  ) {
    return {
      valid: false,
      error: "Debes proporcionar usuario y contraseña."
    };
  }

  const username = data.username.trim();
  const password = data.password;

  if (
    username.length < 3 ||
    username.length > MAX_USERNAME_LENGTH
  ) {
    return {
      valid: false,
      error: "El nombre de usuario no es válido."
    };
  }

  if (
    password.length < 1 ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    return {
      valid: false,
      error: "La contraseña no cumple los requisitos."
    };
  }

  return {
    valid: true,
    data: {
      username,
      password
    }
  };
}
