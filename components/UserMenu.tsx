"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
    <div className="nav-auth-group">
      <Link href="/gerenciar" className="user-pill active:scale-[0.98]">
        <span>{user.name}</span>
        <span className="user-pill-count" aria-label="Jogos na lista">
          {items.length}
        </span>
      </Link>
      <button
        type="button"
        className="btn btn-outline active:scale-[0.98]"
        onClick={() => void handleLogout()}
        disabled={isLoggingOut}
      >
        {isLoggingOut && <span className="btn-spinner" aria-hidden="true" />}
        <span>{isLoggingOut ? "Saindo..." : "Sair"}</span>
      </button>
    </div>
  );
}
