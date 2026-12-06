import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthForm } from "@/components/AuthForm";
import { getOptionalUser, sanitizeRedirectPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Entrar | NexusPlay",
  description: "Acesse sua conta para gerenciar sua lista de jogos.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  await connection();
  const { next, error } = await searchParams;
  const nextPath = sanitizeRedirectPath(next, "/gerenciar");

  const user = await getOptionalUser();
  if (user) {
    redirect(nextPath);
  }

  const initialError =
    error === "callback"
      ? "O link de confirmação expirou ou já foi utilizado. Tente entrar novamente."
      : undefined;

  return (
    <AuthForm mode="login" nextPath={nextPath} initialError={initialError} />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <section className="auth-section">
          <div className="auth-card">
            <p className="auth-subtitle">Carregando formulário de acesso...</p>
          </div>
        </section>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
