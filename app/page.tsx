import { Suspense } from "react";
import { CatalogPage } from "@/components/CatalogPage";
import { CATEGORIES, FEATURED_GAME, type Game } from "@/lib/data";
import { fetchRawgGames } from "@/lib/rawg";

async function HomeCatalog() {
  let initialGames: Game[] = [];
  try {
    const result = await fetchRawgGames({ page: 1 });
    initialGames = result.games;
  } catch {
    initialGames = [];
  }

  return (
    <CatalogPage
      featuredGame={FEATURED_GAME}
      categories={CATEGORIES}
      initialGames={initialGames}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: "48px 20px" }}>
          Carregando catálogo...
        </div>
      }
    >
      <HomeCatalog />
    </Suspense>
  );
}