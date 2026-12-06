"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowCounterClockwise,
  GameController,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  CATEGORIES,
  FEATURED_GAME,
  type FeaturedGame,
  type Game,
} from "@/lib/data";
import { DEFAULT_PAGE_SIZE, fetchGames } from "@/lib/rawg";
import { HeroBanner } from "./HeroBanner";
import { CategoryBar } from "./CategoryBar";
import { GameCard } from "./GameCard";

interface CatalogPageProps {
  featuredGame?: FeaturedGame;
  categories?: string[];
  initialGames?: Game[];
}

function mergeUniqueGames(current: Game[], incoming: Game[]): Game[] {
  const existingIds = new Set(current.map((game) => game.id));
  const uniqueIncoming = incoming.filter((game) => !existingIds.has(game.id));
  return [...current, ...uniqueIncoming];
}

const gridContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
    },
  },
};

function CatalogSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
    >
      <div className="grid grid-cols-1 gap-6 border-t border-zinc-800/80 pt-6 md:col-span-2 md:grid-cols-12 md:items-center">
        <div className="editorial-skeleton aspect-[16/9] w-full rounded-xl md:col-span-7" />
        <div className="flex flex-col gap-3 md:col-span-5">
          <div className="editorial-skeleton h-3 w-24 rounded" />
          <div className="editorial-skeleton h-7 w-4/5 rounded" />
          <div className="editorial-skeleton h-4 w-1/2 rounded" />
        </div>
      </div>

      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3.5 border-t border-zinc-800/80 pt-5"
        >
          <div className="editorial-skeleton aspect-[4/3] w-full rounded-lg" />
          <div className="editorial-skeleton h-3 w-28 rounded" />
          <div className="editorial-skeleton h-5 w-3/4 rounded" />
        </div>
      ))}
    </div>
  );
}

export function CatalogPage({
  featuredGame = FEATURED_GAME,
  categories = CATEGORIES,
  initialGames = [],
}: CatalogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const [games, setGames] = useState<Game[]>(initialGames);
  const [nextPage, setNextPage] = useState<number | null>(
    initialGames.length > 0 ? 2 : 1
  );
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(
    initialGames.length === 0
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isFetchingMoreRef = useRef(false);
  const skipFirstCategoryEffectRef = useRef(initialGames.length > 0);

  useEffect(() => {
    if (
      skipFirstCategoryEffectRef.current &&
      selectedCategory === "Todos" &&
      reloadKey === 0
    ) {
      skipFirstCategoryEffectRef.current = false;
      return;
    }

    skipFirstCategoryEffectRef.current = false;

    const controller = new AbortController();

    async function loadFirstPage() {
      setIsInitialLoading(true);
      setErrorMessage(null);
      isFetchingMoreRef.current = false;

      try {
        const result = await fetchGames({
          page: 1,
          pageSize: DEFAULT_PAGE_SIZE,
          category: selectedCategory,
          signal: controller.signal,
        });

        setGames(result.games);
        setNextPage(result.nextPage);
        setTotalCount(result.totalCount);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setGames([]);
        setNextPage(null);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Erro ao buscar jogos no catálogo."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsInitialLoading(false);
        }
      }
    }

    loadFirstPage();

    return () => controller.abort();
  }, [selectedCategory, reloadKey]);

  const loadMoreGames = useCallback(async () => {
    if (
      nextPage === null ||
      isInitialLoading ||
      isLoadingMore ||
      isFetchingMoreRef.current
    ) {
      return;
    }

    isFetchingMoreRef.current = true;
    setIsLoadingMore(true);
    setErrorMessage(null);

    try {
      const result = await fetchGames({
        page: nextPage,
        pageSize: DEFAULT_PAGE_SIZE,
        category: selectedCategory,
      });

      setGames((prev) => mergeUniqueGames(prev, result.games));
      setNextPage(result.nextPage);
      setTotalCount(result.totalCount);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar mais jogos."
      );
    } finally {
      isFetchingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [nextPage, isInitialLoading, isLoadingMore, selectedCategory]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || nextPage === null || isInitialLoading) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          void loadMoreGames();
        }
      },
      {
        rootMargin: "320px 0px",
      }
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [loadMoreGames, nextPage, isInitialLoading]);

  return (
    <div className="min-h-[100dvh] bg-[#09090b]">
      <HeroBanner game={featuredGame} />
      <CategoryBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <section
        id="catalogo"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
      >
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              Arquivo / {selectedCategory}
            </span>
            <h2 className="text-2xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-3xl">
              {selectedCategory === "Todos"
                ? "Catálogo em Destaque"
                : `Seleção de ${selectedCategory}`}
            </h2>
          </div>

          <span className="font-mono text-xs text-zinc-400">
            {isInitialLoading
              ? "SINCRONIZANDO..."
              : totalCount !== null
                ? `${String(games.length).padStart(3, "0")} / ${totalCount.toLocaleString("pt-BR")} TÍTULOS`
                : `${String(games.length).padStart(3, "0")} TÍTULOS`}
          </span>
        </div>

        {errorMessage && (
          <div
            className="mb-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-red-500/30 bg-red-950/20 p-5 sm:flex-row sm:items-center"
            role="alert"
          >
            <div className="flex items-start gap-3">
              <WarningCircle
                size={20}
                weight="regular"
                className="mt-0.5 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-red-200">
                  Falha ao consultar o catálogo
                </span>
                <p className="text-sm text-red-300/80">{errorMessage}</p>
              </div>
            </div>

            <button
              type="button"
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-red-500/40 bg-zinc-950 px-3.5 text-sm font-medium text-red-200 transition-colors hover:bg-red-950/40 active:scale-[0.98]"
              onClick={() => {
                if (games.length === 0) {
                  setReloadKey((prev) => prev + 1);
                } else {
                  void loadMoreGames();
                }
              }}
            >
              <ArrowCounterClockwise size={15} weight="regular" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          </div>
        )}

        {isInitialLoading ? (
          <CatalogSkeleton count={6} />
        ) : games.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-800/80 bg-zinc-900/30 px-6 py-16 text-center">
            <GameController
              size={32}
              weight="regular"
              className="text-zinc-500"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-zinc-200">
                Nenhum título encontrado nesta seleção
              </p>
              <p className="text-sm text-zinc-400">
                Limpe o filtro atual para visualizar todo o acervo disponível.
              </p>
            </div>
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-lg bg-[#cf7d3e] px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] active:scale-[0.98]"
              onClick={() => setSelectedCategory("Todos")}
            >
              Ver todos os jogos
            </button>
          </div>
        ) : (
          <motion.div
            key={`${selectedCategory}-${reloadKey}`}
            variants={gridContainerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3"
          >
            {games.map((game, index) => (
              <GameCard
                key={game.id}
                game={game}
                index={index}
                variant={index === 0 ? "featured" : "default"}
              />
            ))}
          </motion.div>
        )}

        {isLoadingMore && (
          <div
            className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
            aria-label="Carregando mais títulos"
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3.5 border-t border-zinc-800/80 pt-5"
              >
                <div className="editorial-skeleton aspect-[4/3] w-full rounded-lg" />
                <div className="editorial-skeleton h-3 w-24 rounded" />
                <div className="editorial-skeleton h-5 w-2/3 rounded" />
              </div>
            ))}
          </div>
        )}

        <div
          ref={sentinelRef}
          className="mt-12 flex min-h-12 items-center justify-center border-t border-zinc-800/80 pt-8"
        >
          {!isInitialLoading &&
            !isLoadingMore &&
            nextPage !== null &&
            games.length > 0 && (
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-lg border border-zinc-800 bg-zinc-900/70 px-5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
                onClick={() => void loadMoreGames()}
              >
                Carregar mais títulos
              </button>
            )}

          {!isInitialLoading &&
            !isLoadingMore &&
            nextPage === null &&
            games.length > 0 && (
              <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                Fim do acervo
              </p>
            )}
        </div>
      </section>
    </div>
  );
}
