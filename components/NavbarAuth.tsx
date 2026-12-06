"use client";

import Link from "next/link";
import { UserMenu } from "./UserMenu";
import { useWishlist } from "./WishlistProvider";

export function NavbarAuth() {
  const { user, isLoadingAuth } = useWishlist();

  if (isLoadingAuth) {
    return (
      <div
        className="editorial-skeleton h-9 w-36 rounded-lg border border-zinc-800"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/login"
          className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800/80 active:scale-[0.98]"
        >
          Entrar
        </Link>
        <Link
          href="/cadastro"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-[#cf7d3e] px-3.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] active:scale-[0.98]"
        >
          Criar conta
        </Link>
      </div>
    );
  }

  return <UserMenu user={user} />;
}
