import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthForm } from "@/components/AuthForm";
import { getOptionalUser, sanitizeRedirectPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Criar Conta | NexusPlay",
  description: "Cadastre-se no NexusPlay para salvar e organizar seus jogos.",
};

interface CadastroPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function CadastroContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const { next } = await searchParams;
  const nextPath = sanitizeRedirectPath(next, "/gerenciar");

  const user = await getOptionalUser();
  if (user) {
    redirect(nextPath);
  }

  return <AuthForm mode="signup" nextPath={nextPath} />;
}

export default function CadastroPage({ searchParams }: CadastroPageProps) {
  return (
    <Suspense
      fallback={
        <section className="auth-section">
          <div className="auth-card">
            <p className="auth-subtitle">
              Carregando formulário de cadastro...
            </p>
          </div>
        </section>
      }
    >
      <CadastroContent searchParams={searchParams} />
    </Suspense>
  );
}
