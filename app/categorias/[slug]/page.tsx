import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GamesEditorialGrid } from "@/components/GamesEditorialGrid";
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
      <div className="mb-8 border-b border-zinc-800/80">
        <div className="no-scrollbar flex items-center gap-6 overflow-x-auto">
          {Object.entries(CATEGORY_SLUGS).map(([key, label]) => {
            const isActive = key === slug;
            return (
              <Link
                key={key}
                href={`/categorias/${key}`}
                className={`relative shrink-0 py-3.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span>{label}</span>
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#cf7d3e]" />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            Gênero / Curadoria
          </span>
          <h1 className="mt-1 text-3xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-4xl">
            {categoryName}
          </h1>
        </div>
        <span className="font-mono text-xs text-zinc-400">
          {totalCount.toLocaleString("pt-BR")} TÍTULOS
        </span>
      </div>

      <GamesEditorialGrid games={games} />
    </>
  );
}

export default function CategoriaPage({ params }: CategoriaPageProps) {
  return (
    <section className="min-h-[100dvh] bg-[#09090b]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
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
          <CategoriaContent params={params} />
        </Suspense>
      </div>
    </section>
  );
}
