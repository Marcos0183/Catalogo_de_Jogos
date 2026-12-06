"use client";

import type { Game } from "@/lib/data";
import { useWishlist } from "./WishlistProvider";

interface WishlistButtonProps {
  game: Game;
  variant?: "compact" | "default";
  addLabel?: string;
  savedLabel?: string;
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function WishlistButton({
  game,
  variant = "default",
  addLabel = "+ Lista de Desejos",
  savedLabel = "Na Lista",
}: WishlistButtonProps) {
  const { isInWishlist, pendingIds, toggleWishlist } = useWishlist();
  const saved = isInWishlist(game.id);
  const isPending = pendingIds.includes(game.id);

  const classes = [
    "btn",
    saved ? "btn-wishlist-saved" : "btn-outline",
    variant === "compact" ? "btn-wishlist-compact" : "",
    "active:scale-[0.98]",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classes}
      onClick={() => void toggleWishlist(game)}
      disabled={isPending}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remover ${game.title} da lista de desejos`
          : `Adicionar ${game.title} à lista de desejos`
      }
      title={saved ? "Remover da lista" : "Adicionar à lista de desejos"}
    >
      {isPending ? (
        <span className="btn-spinner" aria-hidden="true" />
      ) : (
        <BookmarkIcon filled={saved} />
      )}
      {variant === "default" && (
        <span>{isPending ? "Salvando..." : saved ? savedLabel : addLabel}</span>
      )}
    </button>
  );
}
