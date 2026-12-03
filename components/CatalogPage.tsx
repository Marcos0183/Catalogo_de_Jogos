"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CATEGORIES,
  FEATURED_GAME,
  type FeaturedGame,
  type Game,
} from "@/lib/data";
import { DEFAULT_PAGE_SIZE, fetchGames } from "@/lib/rawg";
import { Navbar } from "./Navbar";
import { HeroBanner } from "./HeroBanner";
import { CategoryBar } from "./CategoryBar";
import { GameCard } from "./GameCard";
import { Footer } from "./Footer";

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

export function CatalogPage({
  featuredGame = FEATURED_GAME,
  categories = CATEGORIES,
  initialGames = [],
}: CatalogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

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
  const skipFirstFilterEffectRef = useRef(initialGames.length > 0);

  // Debounce da busca para evitar chamadas excessivas à API RAWG
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Carregamento inicial e recarregamento quando categoria ou busca mudam
  useEffect(() => {
    if (
      skipFirstFilterEffectRef.current &&
      selectedCategory === "Todos" &&
      debouncedSearch === "" &&
      reloadKey === 0
    ) {
      skipFirstFilterEffectRef.current = false;
      return;
    }

    skipFirstFilterEffectRef.current = false;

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
          search: debouncedSearch,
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
  }, [selectedCategory, debouncedSearch, reloadKey]);

  // Carrega a próxima página para a rolagem infinita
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
        search: debouncedSearch,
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
  }, [
    nextPage,
    isInitialLoading,
    isLoadingMore,
    selectedCategory,
    debouncedSearch,
  ]);

  // Observa o sentinela no fim da grade para disparar a rolagem infinita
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

  const handleResetFilters = () => {
    setSelectedCategory("Todos");
    setSearchQuery("");
    setDebouncedSearch("");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="flex-1">
        <HeroBanner game={featuredGame} />
        <CategoryBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <section id="catalogo" className="container">
          <div className="section-header">
            <h2>Catálogo em Destaque</h2>
            <span>
              {isInitialLoading
                ? "Carregando catálogo..."
                : totalCount !== null
                  ? `Exibindo ${games.length} de ${totalCount.toLocaleString("pt-BR")} títulos`
                  : `Exibindo ${games.length} ${games.length === 1 ? "título" : "títulos"}`}
            </span>
          </div>

          {errorMessage && (
            <div className="error-banner" role="alert">
              <p>{errorMessage}</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  if (games.length === 0) {
                    setReloadKey((prev) => prev + 1);
                  } else {
                    void loadMoreGames();
                  }
                }}
              >
                Tentar novamente
              </button>
            </div>
          )}

          {isInitialLoading ? (
            <div className="games-grid" aria-busy="true">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="skeleton-card" />
              ))}
            </div>
          ) : games.length === 0 ? (
            <div className="empty-state">
              <p>Nenhum jogo encontrado para os filtros atuais.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetFilters}
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="games-grid">
              {games.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          )}

          <div ref={sentinelRef} className="load-more-sentinel">
            {isLoadingMore && (
              <div className="catalog-status" role="status" aria-live="polite">
                <span className="loading-spinner" aria-hidden="true" />
                <span>Carregando mais jogos...</span>
              </div>
            )}

            {!isInitialLoading &&
              !isLoadingMore &&
              nextPage !== null &&
              games.length > 0 && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => void loadMoreGames()}
                >
                  Carregar mais jogos
                </button>
              )}

            {!isInitialLoading &&
              !isLoadingMore &&
              nextPage === null &&
              games.length > 0 && (
                <p className="catalog-end">
                  Você chegou ao fim do catálogo.
                </p>
              )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
