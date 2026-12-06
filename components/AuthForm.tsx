"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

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

  return (
    <section className="auth-section">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-eyebrow">
            {isSignup ? "Nova Conta" : "Acesso à Conta"}
          </span>
          <h1 className="auth-title">
            {isSignup ? "Criar conta no NexusPlay" : "Entrar no NexusPlay"}
          </h1>
          <p className="auth-subtitle">
            {isSignup
              ? "Salve títulos na sua lista de desejos e acompanhe o que está jogando."
              : "Acesse sua biblioteca pessoal e gerencie sua lista de jogos."}
          </p>
        </div>

        {serverError && (
          <div className="auth-alert auth-alert-error" role="alert">
            {serverError}
          </div>
        )}

        {successMessage && (
          <div className="auth-alert auth-alert-success" role="status">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {isSignup && (
            <div className="form-field gap-2">
              <label htmlFor="auth-name" className="form-label">
                Nome de jogador
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                className="form-input"
                placeholder="Ex.: Thiago"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "auth-name-error" : "auth-name-helper"
                }
                disabled={isSubmitting}
              />
              <span id="auth-name-helper" className="form-helper">
                Nome exibido no seu perfil e na barra superior.
              </span>
              {fieldErrors.name && (
                <span id="auth-name-error" className="form-error" role="alert">
                  {fieldErrors.name}
                </span>
              )}
            </div>
          )}

          <div className="form-field gap-2">
            <label htmlFor="auth-email" className="form-label">
              E-mail
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              className="form-input"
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
              <span id="auth-email-error" className="form-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="form-field gap-2">
            <label htmlFor="auth-password" className="form-label">
              Senha
            </label>
            <div className="form-input-wrapper">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                className="form-input has-toggle"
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
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                disabled={isSubmitting}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {isSignup && (
              <span id="auth-password-helper" className="form-helper">
                Use pelo menos 8 caracteres.
              </span>
            )}
            {fieldErrors.password && (
              <span
                id="auth-password-error"
                className="form-error"
                role="alert"
              >
                {fieldErrors.password}
              </span>
            )}
          </div>

          {isSignup && (
            <div className="form-field gap-2">
              <label htmlFor="auth-confirm-password" className="form-label">
                Confirmar senha
              </label>
              <div className="form-input-wrapper">
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="form-input has-toggle"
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
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Ocultar confirmação de senha"
                      : "Mostrar confirmação de senha"
                  }
                  disabled={isSubmitting}
                >
                  <EyeIcon open={showConfirmPassword} />
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span
                  id="auth-confirm-password-error"
                  className="form-error"
                  role="alert"
                >
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary auth-submit active:scale-[0.98]"
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <span className="btn-spinner" aria-hidden="true" />
            )}
            <span>
              {isSubmitting
                ? isSignup
                  ? "Criando conta..."
                  : "Entrando..."
                : isSignup
                  ? "Criar conta"
                  : "Entrar"}
            </span>
          </button>
        </form>

        <p className="auth-footer">
          {isSignup ? "Já possui conta? " : "Ainda não tem conta? "}
          <Link href={alternateHref} className="auth-link">
            {isSignup ? "Entrar" : "Criar conta"}
          </Link>
        </p>
      </div>
    </section>
  );
}
