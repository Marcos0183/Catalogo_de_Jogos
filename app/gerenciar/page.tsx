import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ManageWishlistClient } from "@/components/ManageWishlistClient";
import { mapSupabaseUser } from "@/lib/auth";
import { getWishlistForUser } from "@/lib/wishlist";
import { createClient } from "@/src/utils/supabase/server";

export const metadata: Metadata = {
  title: "Minha Lista | NexusPlay",
  description: "Gerencie os jogos salvos na sua biblioteca pessoal.",
};

async function ManageContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login?next=/gerenciar");
  }

  const initialItems = await getWishlistForUser(supabase, user);
  const authUser = mapSupabaseUser(user);

  return <ManageWishlistClient user={authUser} initialItems={initialItems} />;
}

export default function GerenciarPage() {
  return (
    <Suspense
      fallback={
        <section className="container manage-section">
          <div className="manage-header">
            <p className="manage-user-meta">
              Verificando sessão e carregando sua lista de jogos...
            </p>
          </div>
        </section>
      }
    >
      <ManageContent />
    </Suspense>
  );
}
