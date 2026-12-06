import { Suspense } from "react";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { GamesEditorialGrid } from "@/components/GamesEditorialGrid";
import { fetchRawgGames } from "@/lib/rawg";

interface BuscarPageProps {
  searchParams: Promise<{ q?: string }>;
}

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  if (!query) {
    return (
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-8 text-sm text-zinc-400">
        Digite o título de um jogo acima para consultar o acervo em tempo real.
      </div>
    );
  }

  const { games, totalCount } = await fetchRawgGames({
    search: query,
    page: 1,
    pageSize: 12,
  });

  if (games.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-800/80 bg-zinc-900/30 px-6 py-16 text-center">
        <p className="text-base font-medium text-zinc-200">
          Nenhum jogo encontrado para &ldquo;{query}&rdquo;.
        </p>
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-lg bg-[#cf7d3e] px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] active:scale-[0.98]"
        >
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            Pesquisa / RAWG
          </span>
          <h2 className="mt-1 text-2xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-3xl">
            Resultados para &ldquo;{query}&rdquo;
          </h2>
        </div>
        <span className="font-mono text-xs text-zinc-400">
          {totalCount.toLocaleString("pt-BR")} ENCONTRADOS
        </span>
      </div>

      <GamesEditorialGrid games={games} />
    </>
  );
}

export default function BuscarPage({ searchParams }: BuscarPageProps) {
  return (
    <section className="min-h-[100dvh] bg-[#09090b]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 flex flex-col gap-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#cf7d3e]">
            Explorar Acervo
          </span>
          <h1 className="text-3xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-4xl">
            Buscar Jogos
          </h1>
        </div>

        <form
          action="/buscar"
          method="GET"
          className="mb-10 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <MagnifyingGlass
              size={18}
              weight="regular"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="text"
              name="q"
              className="h-11 w-full rounded-lg border border-zinc-800 bg-zinc-900/70 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors focus:border-[#cf7d3e]"
              placeholder="Pesquisar jogos (ex: Elden Ring, Hollow Knight, Portal)..."
              aria-label="Pesquisar jogos"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#cf7d3e] px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] active:scale-[0.98]"
          >
            Pesquisar
          </button>
        </form>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="editorial-skeleton aspect-[4/3] w-full rounded-lg"
                />
              ))}
            </div>
          }
        >
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
