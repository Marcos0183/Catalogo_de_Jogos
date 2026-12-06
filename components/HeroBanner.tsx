"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Star } from "@phosphor-icons/react";
import type { FeaturedGame, Game } from "@/lib/data";
import { WishlistButton } from "./WishlistButton";

interface HeroBannerProps {
  game: FeaturedGame;
}

export function HeroBanner({ game }: HeroBannerProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(game.backgroundImage) && !imageFailed;

  const heroWishlistItem: Game = {
    id: game.id ?? 3498,
    title: game.title,
    genre: game.genre ?? "Catálogo",
    tag: game.badge,
    rating: game.rating ?? "4.5",
    platforms: game.platforms ?? ["PC", "PS", "Xbox"],
    price: game.price,
    isFree: false,
    coverGradient: "linear-gradient(135deg, #18181b, #27272a)",
    backgroundImage: game.backgroundImage ?? null,
    released: game.released ?? null,
  };

  const detailsHref = game.id ? `/jogos/${game.id}` : "#catalogo";

  return (
    <section
      id="inicio"
      className="border-b border-zinc-800/80 bg-[#09090b]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="flex flex-col gap-5 lg:col-span-5"
        >
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#cf7d3e]" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              {game.badge}
            </span>
          </div>

          <h1 className="text-4xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-5xl lg:text-6xl">
            {game.title}
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
            {game.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-zinc-800/80 py-3 font-mono text-xs text-zinc-300">
            {game.rating && (
              <span className="inline-flex items-center gap-1.5">
                <Star
                  size={14}
                  weight="fill"
                  className="text-[#cf7d3e]"
                  aria-hidden="true"
                />
                <span>{game.rating}</span>
              </span>
            )}
            {game.genre && <span className="text-zinc-400">{game.genre}</span>}
            {game.released && (
              <span className="text-zinc-500">{game.released.slice(0, 4)}</span>
            )}
            <span className="text-zinc-400">{game.price}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={detailsHref}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#cf7d3e] px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] active:scale-[0.98]"
            >
              <span>Explorar ficha</span>
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </Link>
            <WishlistButton
              game={heroWishlistItem}
              addLabel="Salvar na lista"
              savedLabel="Na sua lista"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.05 }}
          className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900 lg:col-span-7"
        >
          {showImage && game.backgroundImage ? (
            <Image
              src={game.backgroundImage}
              alt={game.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                background:
                  "linear-gradient(135deg, #18181b 0%, #27272a 55%, #111114 100%)",
              }}
            />
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/20 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none hidden lg:block absolute inset-0 bg-gradient-to-r from-[#09090b]/80 via-transparent to-transparent"
            aria-hidden="true"
          />

          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {(game.platforms ?? ["PC", "PS", "Xbox"]).map((platform) => (
                <span
                  key={platform}
                  className="rounded border border-zinc-700/80 bg-zinc-950/80 px-2 py-0.5 font-mono text-[11px] text-zinc-300 backdrop-blur-sm"
                >
                  {platform}
                </span>
              ))}
            </div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">
              RAWG / DESTAQUE
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
