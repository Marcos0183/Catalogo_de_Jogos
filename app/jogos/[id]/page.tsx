import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GameDetailsView } from "@/components/GameDetailsView";
import { fetchRawgGameById } from "@/lib/rawg";

interface JogoDetalhesProps {
  params: Promise<{ id: string }>;
}

async function GameDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const game = await fetchRawgGameById(id);

  if (!game) {
    notFound();
  }

  return <GameDetailsView game={game} />;
}

export default function JogoDetalhesPage({ params }: JogoDetalhesProps) {
  return (
    <section className="min-h-[100dvh] bg-[#09090b]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
            <div className="editorial-skeleton h-9 w-40 rounded-lg" />
            <div className="editorial-skeleton aspect-[16/9] max-h-[440px] w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="editorial-skeleton h-10 w-2/3 rounded" />
                <div className="editorial-skeleton h-32 w-full rounded" />
              </div>
              <div className="editorial-skeleton h-64 rounded-xl lg:col-span-4" />
            </div>
          </div>
        }
      >
        <GameDetailsContent params={params} />
      </Suspense>
    </section>
  );
}
