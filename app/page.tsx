import { CatalogPage } from "@/components/CatalogPage";
import { CATEGORIES, FEATURED_GAME, GAMES_CATALOG } from "@/lib/data";

export default function Home() {
  return (
    <CatalogPage
      featuredGame={FEATURED_GAME}
      categories={CATEGORIES}
      games={GAMES_CATALOG}
    />
  );
}
