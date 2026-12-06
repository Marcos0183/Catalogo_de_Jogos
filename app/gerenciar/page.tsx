import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ManageWishlistClient } from "@/components/ManageWishlistClient";
import { mapSupabaseUser } from "@/lib/auth";
import { getWishlistForUser } from "@/lib/wishlist";
import { createClient } from "@/src/utils/supabase/server";

export const metadata: Metadata = {
  title: "Minha Lista | ACERVO",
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
        <section className="min-h-[100dvh] bg-[#09090b] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-8">
            <div className="editorial-skeleton h-28 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="editorial-skeleton aspect-[4/3] w-full rounded-lg"
                />
              ))}
            </div>
          </div>
        </section>
      }
    >
      <ManageContent />
    </Suspense>
  );
}
