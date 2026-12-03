import { CatalogPage } from "@/components/CatalogPage";
import { CATEGORIES, FEATURED_GAME } from "@/lib/data";

export default function Home() {
  return (
    <CatalogPage
      featuredGame={FEATURED_GAME}
      categories={CATEGORIES}
    />
  );
}
