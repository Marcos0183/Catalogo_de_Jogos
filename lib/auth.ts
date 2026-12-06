import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/src/utils/supabase/server";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function mapSupabaseUser(user: User): AuthUser {
  const metadata = user.user_metadata ?? {};
  const rawName =
    (typeof metadata.display_name === "string" && metadata.display_name) ||
    (typeof metadata.full_name === "string" && metadata.full_name) ||
    (typeof metadata.name === "string" && metadata.name) ||
    user.email?.split("@")[0] ||
    "Jogador";

  return {
    id: user.id,
    email: user.email ?? "",
    name: rawName.trim() || "Jogador",
  };
}

export function sanitizeRedirectPath(
  nextPath: string | null | undefined,
  fallback = "/gerenciar"
): string {
  if (!nextPath) {
    return fallback;
  }

  const trimmed = nextPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback;
  }

  return trimmed;
}

export async function getOptionalUser(): Promise<AuthUser | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return mapSupabaseUser(user);
  } catch {
    return null;
  }
}

export async function requireAuthenticatedUser(
  redirectTo = "/login"
): Promise<AuthUser> {
  const user = await getOptionalUser();
  if (!user) {
    redirect(redirectTo);
  }
  return user;
}

export function validateLoginInput(input: {
  email?: unknown;
  password?: unknown;
}): {
  valid: boolean;
  email: string;
  password: string;
  fieldErrors: AuthFieldErrors;
} {
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  const fieldErrors: AuthFieldErrors = {};

  if (!email) {
    fieldErrors.email = "Informe seu e-mail.";
  } else if (!EMAIL_REGEX.test(email)) {
    fieldErrors.email = "Informe um endereço de e-mail válido.";
  }

  if (!password) {
    fieldErrors.password = "Informe sua senha.";
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    email,
    password,
    fieldErrors,
  };
}

export function validateSignupInput(input: {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  confirmPassword?: unknown;
}): {
  valid: boolean;
  name: string;
  email: string;
  password: string;
  fieldErrors: AuthFieldErrors;
} {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  const confirmPassword =
    typeof input.confirmPassword === "string" ? input.confirmPassword : "";
  const fieldErrors: AuthFieldErrors = {};

  if (!name) {
    fieldErrors.name = "Informe seu nome de jogador.";
  } else if (name.length < 2) {
    fieldErrors.name = "O nome deve ter pelo menos 2 caracteres.";
  } else if (name.length > 60) {
    fieldErrors.name = "O nome deve ter no máximo 60 caracteres.";
  }

  if (!email) {
    fieldErrors.email = "Informe seu e-mail.";
  } else if (!EMAIL_REGEX.test(email)) {
    fieldErrors.email = "Informe um endereço de e-mail válido.";
  }

  if (!password) {
    fieldErrors.password = "Crie uma senha de acesso.";
  } else if (password.length < 8) {
    fieldErrors.password = "A senha deve ter pelo menos 8 caracteres.";
  } else if (password.length > 128) {
    fieldErrors.password = "A senha deve ter no máximo 128 caracteres.";
  }

  if (!confirmPassword) {
    fieldErrors.confirmPassword = "Confirme sua senha.";
  } else if (confirmPassword !== password) {
    fieldErrors.confirmPassword = "As senhas não conferem.";
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    name,
    email,
    password,
    fieldErrors,
  };
}

export function translateSupabaseAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "E-mail ou senha inválidos.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.";
  }
  if (
    normalized.includes("user already registered") ||
    normalized.includes("already been registered")
  ) {
    return "Este e-mail já está cadastrado. Tente entrar na sua conta.";
  }
  if (normalized.includes("password should be at least")) {
    return "A senha não atende ao tamanho mínimo exigido.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.";
  }
  if (normalized.includes("invalid email")) {
    return "Endereço de e-mail inválido.";
  }
  if (normalized.includes("signup is disabled")) {
    return "O cadastro de novos usuários está temporariamente desabilitado.";
  }

  return "Não foi possível concluir a autenticação. Tente novamente.";
}
