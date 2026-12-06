import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthForm } from "@/components/AuthForm";
import { getOptionalUser, sanitizeRedirectPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Criar Conta | ACERVO",
  description: "Cadastre-se no ACERVO para salvar e organizar seus jogos.",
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
        <section className="flex min-h-[calc(100dvh-8rem)] items-center justify-center bg-[#09090b] px-4 py-12">
          <div className="editorial-skeleton h-[460px] w-full max-w-md rounded-xl border border-zinc-800/80" />
        </section>
      }
    >
      <CadastroContent searchParams={searchParams} />
    </Suspense>
  );
}
