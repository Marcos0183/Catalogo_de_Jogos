"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignOut, User } from "@phosphor-icons/react";
import type { AuthUser } from "@/lib/auth";
import { useWishlist } from "./WishlistProvider";

interface UserMenuProps {
  user: AuthUser;
}

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const { items, clearAuthState } = useWishlist();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      clearAuthState();

      if (
        typeof window !== "undefined" &&
        window.location.pathname.startsWith("/gerenciar")
      ) {
        router.replace("/login");
      }
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href="/gerenciar"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
      >
        <User size={15} weight="regular" className="text-zinc-400" aria-hidden="true" />
        <span className="max-w-[120px] truncate">{user.name}</span>
        <span
          className="rounded-md bg-[#cf7d3e]/15 px-1.5 py-0.5 font-mono text-xs font-medium text-[#e09153]"
          aria-label="Jogos na lista"
        >
          {items.length}
        </span>
      </Link>
      <button
        type="button"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-transparent px-3 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100 active:scale-[0.98] disabled:opacity-60"
        onClick={() => void handleLogout()}
        disabled={isLoggingOut}
      >
        <SignOut size={15} weight="regular" aria-hidden="true" />
        <span>{isLoggingOut ? "Saindo..." : "Sair"}</span>
      </button>
    </div>
  );
}
