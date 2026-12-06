import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthForm } from "@/components/AuthForm";
import { getOptionalUser, sanitizeRedirectPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Entrar | ACERVO",
  description: "Acesse sua conta para gerenciar sua biblioteca pessoal.",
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
        <section className="flex min-h-[calc(100dvh-8rem)] items-center justify-center bg-[#09090b] px-4 py-12">
          <div className="editorial-skeleton h-96 w-full max-w-md rounded-xl border border-zinc-800/80" />
        </section>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
