import { Suspense } from "react";
import Link from "next/link";
import { GameCard } from "@/components/GameCard";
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
      <p style={{ color: "var(--text-muted)" }}>
        Digite o nome de um jogo acima para pesquisar na RAWG.
      </p>
    );
  }

  const { games, totalCount } = await fetchRawgGames({
    search: query,
    page: 1,
    pageSize: 12,
  });

  if (games.length === 0) {
    return (
      <div className="empty-state">
        <p>Nenhum jogo encontrado para &ldquo;{query}&rdquo;.</p>
        <Link href="/" className="btn btn-primary">
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="section-header">
        <h2>Resultados para &ldquo;{query}&rdquo;</h2>
        <span>{totalCount.toLocaleString("pt-BR")} encontrados</span>
      </div>
      <div className="games-grid">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </>
  );
}

export default function BuscarPage({ searchParams }: BuscarPageProps) {
  return (
    <section className="container" style={{ padding: "32px 20px" }}>
      <form
        action="/buscar"
        method="GET"
        style={{ display: "flex", gap: "12px", marginBottom: "32px" }}
      >
        <input
          type="text"
          name="q"
          className="search-box"
          style={{ flex: 1 }}
          placeholder="Pesquisar jogos (ex: Zelda, GTA, Elden Ring)..."
          aria-label="Pesquisar jogos"
        />
        <button type="submit" className="btn btn-primary">
          Pesquisar
        </button>
      </form>

      <Suspense fallback={<p>Pesquisando no servidor...</p>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </section>
  );
}