"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Star } from "@phosphor-icons/react";
import type { Game } from "@/lib/data";
import type { GameDetails } from "@/lib/rawg";
import { WishlistButton } from "./WishlistButton";

interface GameDetailsViewProps {
  game: GameDetails;
}

export function GameDetailsView({ game }: GameDetailsViewProps) {
  const wishlistGame: Game = {
    id: game.id,
    title: game.title,
    genre: game.genre,
    tag: game.metacritic && game.metacritic >= 85 ? "Aclamado" : "Catálogo",
    rating: game.rating,
    platforms: game.platforms,
    price: game.metacritic ? `Metacritic ${game.metacritic}` : "Catálogo",
    isFree: false,
    coverGradient: "linear-gradient(135deg, #18181b, #27272a)",
    backgroundImage: game.backgroundImage,
    released: game.released,
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
        >
          <ArrowLeft size={15} weight="regular" aria-hidden="true" />
          <span>Voltar ao catálogo</span>
        </Link>

        <WishlistButton
          game={wishlistGame}
          addLabel="Salvar na lista"
          savedLabel="Na sua lista"
        />
      </div>

      {game.backgroundImage && (
        <div className="relative mb-10 aspect-[16/9] max-h-[460px] w-full overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900">
          <Image
            src={game.backgroundImage}
            alt={game.title}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/20 to-transparent"
            aria-hidden="true"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-8">
          <div className="flex items-center gap-3">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#cf7d3e]"
              aria-hidden="true"
            />
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              {game.genre}
            </span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-5xl">
            {game.title}
          </h1>

          <div className="border-t border-zinc-800/80 pt-6">
            <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-500">
              Sinopse & Contexto
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base">
              {game.description}
            </p>
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-6">
            <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-zinc-400">
              Ficha Técnica
            </h2>

            <dl className="divide-y divide-zinc-800/80 text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-zinc-400">Avaliação RAWG</dt>
                <dd className="inline-flex items-center gap-1.5 font-mono font-medium text-zinc-100">
                  <Star
                    size={14}
                    weight="fill"
                    className="text-[#cf7d3e]"
                    aria-hidden="true"
                  />
                  <span>{game.rating}</span>
                </dd>
              </div>

              {game.metacritic && (
                <div className="flex items-center justify-between py-3">
                  <dt className="text-zinc-400">Metacritic</dt>
                  <dd className="font-mono font-medium text-zinc-100">
                    {game.metacritic} / 100
                  </dd>
                </div>
              )}

              {game.released && (
                <div className="flex items-center justify-between py-3">
                  <dt className="text-zinc-400">Lançamento</dt>
                  <dd className="font-mono text-zinc-200">{game.released}</dd>
                </div>
              )}

              {game.developers.length > 0 && (
                <div className="flex flex-col gap-1.5 py-3">
                  <dt className="text-zinc-400">Estúdio</dt>
                  <dd className="text-zinc-200">
                    {game.developers.join(", ")}
                  </dd>
                </div>
              )}

              <div className="flex flex-col gap-2 py-3">
                <dt className="text-zinc-400">Plataformas</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {game.platforms.map((platform) => (
                    <span
                      key={platform}
                      className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-xs text-zinc-300"
                    >
                      {platform}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            {game.website && (
              <a
                href={game.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
              >
                <span>Site oficial</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </a>
            )}
          </div>
        </aside>
      </div>
    </motion.article>
  );
}
