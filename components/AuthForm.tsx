"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Eye, EyeSlash, WarningCircle } from "@phosphor-icons/react";
import { useWishlist } from "./WishlistProvider";

interface AuthFormProps {
  mode: "login" | "signup";
  nextPath?: string;
  initialError?: string;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({
  mode,
  nextPath = "/gerenciar",
  initialError,
}: AuthFormProps) {
  const router = useRouter();
  const { refreshWishlist } = useWishlist();

  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(
    initialError ?? null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateClient(): FieldErrors {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (isSignup) {
      const trimmedName = name.trim();
      if (!trimmedName) {
        errors.name = "Informe seu nome de jogador.";
      } else if (trimmedName.length < 2) {
        errors.name = "O nome deve ter pelo menos 2 caracteres.";
      }
    }

    if (!trimmedEmail) {
      errors.email = "Informe seu e-mail.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Informe um endereço de e-mail válido.";
    }

    if (!password) {
      errors.password = isSignup
        ? "Crie uma senha de acesso."
        : "Informe sua senha.";
    } else if (isSignup && password.length < 8) {
      errors.password = "A senha deve ter pelo menos 8 caracteres.";
    }

    if (isSignup) {
      if (!confirmPassword) {
        errors.confirmPassword = "Confirme sua senha.";
      } else if (confirmPassword !== password) {
        errors.confirmPassword = "As senhas não conferem.";
      }
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignup
        ? {
            name: name.trim(),
            email: email.trim(),
            password,
            confirmPassword,
            next: nextPath,
          }
        : {
            email: email.trim(),
            password,
            next: nextPath,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
        message?: string;
        fieldErrors?: FieldErrors;
        requiresEmailConfirmation?: boolean;
        redirectTo?: string;
      } | null;

      if (!response.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setServerError(
          data?.error ?? "Não foi possível concluir a solicitação."
        );
        return;
      }

      if (data?.requiresEmailConfirmation) {
        setSuccessMessage(
          data.message ??
            "Conta criada. Verifique seu e-mail para confirmar o acesso."
        );
        return;
      }

      await refreshWishlist();
      router.replace(data?.redirectTo || nextPath);
      router.refresh();
    } catch {
      setServerError(
        "Erro de conexão com o servidor. Verifique sua internet e tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const alternateHref = `${isSignup ? "/login" : "/cadastro"}${
    nextPath && nextPath !== "/gerenciar"
      ? `?next=${encodeURIComponent(nextPath)}`
      : ""
  }`;

  const inputBaseClass =
    "h-11 w-full rounded-lg border bg-[#09090b] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors focus:border-[#cf7d3e] disabled:opacity-60";

  return (
    <section className="flex min-h-[calc(100dvh-8rem)] items-center justify-center bg-[#09090b] px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="w-full max-w-md rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-6 sm:p-8"
      >
        <div className="mb-6 flex flex-col gap-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#cf7d3e]">
            {isSignup ? "Novo Registro" : "Acesso à Biblioteca"}
          </span>
          <h1 className="text-2xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-3xl">
            {isSignup ? "Criar conta no ACERVO" : "Entrar no ACERVO"}
          </h1>
          <p className="text-sm text-zinc-400">
            {isSignup
              ? "Salve títulos na sua biblioteca pessoal e acompanhe seu progresso."
              : "Acesse sua biblioteca pessoal e gerencie os títulos salvos."}
          </p>
        </div>

        {serverError && (
          <div
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-500/35 bg-red-950/25 p-3.5 text-sm text-red-200"
            role="alert"
          >
            <WarningCircle
              size={18}
              weight="regular"
              className="mt-0.5 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <span>{serverError}</span>
          </div>
        )}

        {successMessage && (
          <div
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/35 bg-emerald-950/25 p-3.5 text-sm text-emerald-200"
            role="status"
          >
            <Check
              size={18}
              weight="regular"
              className="mt-0.5 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {isSignup && (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="auth-name"
                className="text-sm font-medium text-zinc-200"
              >
                Nome de jogador
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                className={`${inputBaseClass} ${
                  fieldErrors.name ? "border-red-500/60" : "border-zinc-800"
                }`}
                placeholder="Ex.: Thiago"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "auth-name-error" : "auth-name-helper"
                }
                disabled={isSubmitting}
              />
              <span id="auth-name-helper" className="text-xs text-zinc-500">
                Nome exibido no seu perfil e na barra superior.
              </span>
              {fieldErrors.name && (
                <span
                  id="auth-name-error"
                  className="text-xs text-red-300"
                  role="alert"
                >
                  {fieldErrors.name}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label
              htmlFor="auth-email"
              className="text-sm font-medium text-zinc-200"
            >
              E-mail
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              className={`${inputBaseClass} ${
                fieldErrors.email ? "border-red-500/60" : "border-zinc-800"
              }`}
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "auth-email-error" : undefined
              }
              disabled={isSubmitting}
            />
            {fieldErrors.email && (
              <span
                id="auth-email-error"
                className="text-xs text-red-300"
                role="alert"
              >
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="auth-password"
              className="text-sm font-medium text-zinc-200"
            >
              Senha
            </label>
            <div className="relative flex items-center">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                className={`${inputBaseClass} pr-11 ${
                  fieldErrors.password ? "border-red-500/60" : "border-zinc-800"
                }`}
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? "auth-password-error"
                    : isSignup
                      ? "auth-password-helper"
                      : undefined
                }
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                disabled={isSubmitting}
              >
                {showPassword ? (
                  <EyeSlash size={17} weight="regular" aria-hidden="true" />
                ) : (
                  <Eye size={17} weight="regular" aria-hidden="true" />
                )}
              </button>
            </div>
            {isSignup && (
              <span id="auth-password-helper" className="text-xs text-zinc-500">
                Use pelo menos 8 caracteres.
              </span>
            )}
            {fieldErrors.password && (
              <span
                id="auth-password-error"
                className="text-xs text-red-300"
                role="alert"
              >
                {fieldErrors.password}
              </span>
            )}
          </div>

          {isSignup && (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="auth-confirm-password"
                className="text-sm font-medium text-zinc-200"
              >
                Confirmar senha
              </label>
              <div className="relative flex items-center">
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className={`${inputBaseClass} pr-11 ${
                    fieldErrors.confirmPassword
                      ? "border-red-500/60"
                      : "border-zinc-800"
                  }`}
                  placeholder="Repita sua senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={
                    fieldErrors.confirmPassword
                      ? "auth-confirm-password-error"
                      : undefined
                  }
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Ocultar confirmação de senha"
                      : "Mostrar confirmação de senha"
                  }
                  disabled={isSubmitting}
                >
                  {showConfirmPassword ? (
                    <EyeSlash size={17} weight="regular" aria-hidden="true" />
                  ) : (
                    <Eye size={17} weight="regular" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span
                  id="auth-confirm-password-error"
                  className="text-xs text-red-300"
                  role="alert"
                >
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>
          )}

          <button
            type="submit"
            className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#cf7d3e] text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] active:scale-[0.98] disabled:opacity-60"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? isSignup
                ? "Criando conta..."
                : "Entrando..."
              : isSignup
                ? "Criar conta"
                : "Entrar"}
          </button>
        </form>

        <p className="mt-6 border-t border-zinc-800/80 pt-5 text-center text-sm text-zinc-400">
          {isSignup ? "Já possui conta? " : "Ainda não tem conta? "}
          <Link
            href={alternateHref}
            className="font-medium text-[#e09153] hover:underline"
          >
            {isSignup ? "Entrar" : "Criar conta"}
          </Link>
        </p>
      </motion.div>
    </section>
  );
}
