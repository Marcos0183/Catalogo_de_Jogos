"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "@phosphor-icons/react";
import type { Game } from "@/lib/data";
import { WishlistButton } from "./WishlistButton";

interface GameCardProps {
  game: Game;
  index?: number;
  variant?: "featured" | "default";
}

const cardItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 20,
    },
  },
};

export function GameCard({
  game,
  index,
  variant = "default",
}: GameCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showCoverImage = Boolean(game.backgroundImage) && !imageFailed;
  const formattedIndex =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  if (variant === "featured") {
    return (
      <motion.article
        variants={cardItemVariants}
        className="group md:col-span-2 grid grid-cols-1 gap-6 border-t border-zinc-800/80 pt-6 md:grid-cols-12 md:items-center"
      >
        <Link
          href={`/jogos/${game.id}`}
          className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900 md:col-span-7"
        >
          <div
            className="h-full w-full"
            style={{ background: game.coverGradient }}
          >
            {showCoverImage && game.backgroundImage && (
              <Image
                src={game.backgroundImage}
                alt={game.title}
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                onError={() => setImageFailed(true)}
              />
            )}
          </div>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/80 via-transparent to-transparent"
            aria-hidden="true"
          />
          <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
            {formattedIndex && (
              <span className="rounded bg-zinc-950/85 px-2 py-0.5 font-mono text-[11px] text-zinc-400 backdrop-blur-sm">
                {formattedIndex}
              </span>
            )}
            <span className="rounded bg-zinc-950/85 px-2 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
              {game.tag}
            </span>
          </div>
        </Link>

        <div className="flex flex-col justify-between gap-4 md:col-span-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs uppercase tracking-wider text-[#e09153]">
                {game.genre}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-200">
                <Star
                  size={13}
                  weight="fill"
                  className="text-[#cf7d3e]"
                  aria-hidden="true"
                />
                <span>{game.rating}</span>
              </span>
            </div>

            <Link
              href={`/jogos/${game.id}`}
              className="text-2xl font-semibold tracking-tighter leading-tight text-zinc-100 transition-colors group-hover:text-white sm:text-3xl"
            >
              {game.title}
            </Link>

            <div className="flex flex-wrap gap-1.5">
              {game.platforms.map((platform) => (
                <span
                  key={platform}
                  className="rounded border border-zinc-800 bg-zinc-900/70 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
                >
                  {platform}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-zinc-800/80 pt-4">
            <span className="font-mono text-xs text-zinc-400">
              {game.released ? game.released.slice(0, 4) : game.price}
              {game.released ? ` • ${game.price}` : ""}
            </span>

            <div className="flex items-center gap-2">
              <WishlistButton game={game} variant="compact" />
              <Link
                href={`/jogos/${game.id}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/70 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
              >
                <span>Detalhes</span>
                <ArrowRight size={13} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      variants={cardItemVariants}
      className="group flex flex-col justify-between gap-4 border-t border-zinc-800/80 pt-5"
    >
      <div className="flex flex-col gap-3.5">
        <Link
          href={`/jogos/${game.id}`}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-zinc-800/80 bg-zinc-900"
        >
          <div
            className="h-full w-full"
            style={{ background: game.coverGradient }}
          >
            {showCoverImage && game.backgroundImage && (
              <Image
                src={game.backgroundImage}
                alt={game.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                onError={() => setImageFailed(true)}
              />
            )}
          </div>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/75 via-transparent to-transparent"
            aria-hidden="true"
          />

          <div className="absolute left-3 top-3 right-3 flex items-center justify-between gap-2">
            <span className="rounded bg-zinc-950/85 px-2 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
              {game.tag}
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-zinc-950/85 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-100 backdrop-blur-sm">
              <Star
                size={12}
                weight="fill"
                className="text-[#cf7d3e]"
                aria-hidden="true"
              />
              <span>{game.rating}</span>
            </span>
          </div>
        </Link>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              {game.genre}
            </span>
            {formattedIndex && (
              <span className="font-mono text-[11px] text-zinc-600">
                {formattedIndex}
              </span>
            )}
          </div>

          <Link
            href={`/jogos/${game.id}`}
            className="line-clamp-1 text-lg font-semibold tracking-tight text-zinc-100 transition-colors group-hover:text-white"
          >
            {game.title}
          </Link>

          <div className="flex flex-wrap gap-1.5">
            {game.platforms.slice(0, 3).map((platform) => (
              <span
                key={platform}
                className="rounded border border-zinc-800/90 bg-zinc-900/60 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
              >
                {platform}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <span
          className={`font-mono text-xs ${
            game.isFree ? "text-emerald-400" : "text-zinc-400"
          }`}
        >
          {game.price}
        </span>

        <div className="flex items-center gap-2">
          <WishlistButton game={game} variant="compact" />
          <Link
            href={`/jogos/${game.id}`}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
          >
            <span>Detalhes</span>
            <ArrowRight size={13} weight="regular" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
