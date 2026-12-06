import { Suspense } from "react";
import { CatalogPage } from "@/components/CatalogPage";
import {
  CATEGORIES,
  FEATURED_GAME,
  type FeaturedGame,
  type Game,
} from "@/lib/data";
import { fetchRawgGames } from "@/lib/rawg";

function mapLeadGameToFeatured(game: Game): FeaturedGame {
  return {
    id: game.id,
    badge: "Edição em Foco",
    title: game.title,
    description: `${game.genre} • Disponível em ${game.platforms.join(", ")}. Explore a ficha técnica completa, notas da crítica e salve na sua biblioteca.`,
    price: game.price,
    genre: game.genre,
    rating: game.rating,
    platforms: game.platforms,
    backgroundImage: game.backgroundImage ?? null,
    released: game.released ?? null,
  };
}

async function HomeCatalog() {
  let initialGames: Game[] = [];
  let featuredGame: FeaturedGame = FEATURED_GAME;

  try {
    const result = await fetchRawgGames({ page: 1 });
    if (result.games.length > 0) {
      featuredGame = mapLeadGameToFeatured(result.games[0]);
      initialGames = result.games.slice(1);
    }
  } catch {
    initialGames = [];
  }

  return (
    <CatalogPage
      featuredGame={featuredGame}
      categories={CATEGORIES}
      initialGames={initialGames}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#09090b] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-10">
            <div className="editorial-skeleton aspect-[21/9] w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="editorial-skeleton aspect-[4/3] w-full rounded-lg"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <HomeCatalog />
    </Suspense>
  );
}
