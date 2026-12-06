"use client";

import { BookmarkSimple } from "@phosphor-icons/react";
import type { Game } from "@/lib/data";
import { useWishlist } from "./WishlistProvider";

interface WishlistButtonProps {
  game: Game;
  variant?: "compact" | "default";
  addLabel?: string;
  savedLabel?: string;
}

export function WishlistButton({
  game,
  variant = "default",
  addLabel = "Salvar na lista",
  savedLabel = "Na sua lista",
}: WishlistButtonProps) {
  const { isInWishlist, pendingIds, toggleWishlist } = useWishlist();
  const saved = isInWishlist(game.id);
  const isPending = pendingIds.includes(game.id);

  const baseStyle =
    variant === "compact"
      ? "inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors active:scale-[0.98] disabled:opacity-60"
      : "inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors active:scale-[0.98] disabled:opacity-60";

  const stateStyle = saved
    ? "border-[#cf7d3e]/50 bg-[#cf7d3e]/15 text-[#e69a5e] hover:bg-[#cf7d3e]/25"
    : "border-zinc-800 bg-zinc-900/70 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900";

  return (
    <button
      type="button"
      className={`${baseStyle} ${stateStyle}`}
      onClick={() => void toggleWishlist(game)}
      disabled={isPending}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remover ${game.title} da lista de desejos`
          : `Adicionar ${game.title} à lista de desejos`
      }
      title={saved ? "Remover da lista" : "Salvar na lista"}
    >
      <BookmarkSimple
        size={16}
        weight={saved ? "fill" : "regular"}
        aria-hidden="true"
      />
      {variant === "default" && (
        <span>{isPending ? "Salvando..." : saved ? savedLabel : addLabel}</span>
      )}
    </button>
  );
}
