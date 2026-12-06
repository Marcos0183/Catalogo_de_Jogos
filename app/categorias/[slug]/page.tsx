import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GameCard } from "@/components/GameCard";
import { CATEGORY_SLUGS, fetchRawgGames } from "@/lib/rawg";

interface CategoriaPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(CATEGORY_SLUGS).map((slug) => ({ slug }));
}

async function CategoriaContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categoryName = CATEGORY_SLUGS[slug];

  if (!categoryName) {
    notFound();
  }

  const { games, totalCount } = await fetchRawgGames({
    category: categoryName,
    page: 1,
    pageSize: 12,
  });

  return (
    <>
      <div className="categories" style={{ marginBottom: "24px" }}>
        {Object.entries(CATEGORY_SLUGS).map(([key, label]) => (
          <Link
            key={key}
            href={`/categorias/${key}`}
            className={`category-pill ${key === slug ? "active" : ""}`}
            style={{ textDecoration: "none" }}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="section-header">
        <h2>Categoria: {categoryName}</h2>
        <span>{totalCount.toLocaleString("pt-BR")} títulos</span>
      </div>

      <div className="games-grid">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </>
  );
}

export default function CategoriaPage({ params }: CategoriaPageProps) {
  return (
    <section className="container" style={{ padding: "32px 20px" }}>
      <Suspense fallback={<p>Carregando categoria...</p>}>
        <CategoriaContent params={params} />
      </Suspense>
    </section>
  );
}