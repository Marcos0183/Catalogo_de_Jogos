import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WishlistButton } from "@/components/WishlistButton";
import type { Game } from "@/lib/data";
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

  const wishlistGame: Game = {
    id: game.id,
    title: game.title,
    genre: game.genre,
    tag: game.metacritic && game.metacritic >= 85 ? "Aclamado" : "Catálogo",
    rating: game.rating,
    platforms: game.platforms,
    price: game.metacritic ? `Metacritic ${game.metacritic}` : "Catálogo",
    isFree: false,
    coverGradient: "linear-gradient(135deg, #312e81, #701a75)",
    backgroundImage: game.backgroundImage,
    released: game.released,
  };

  return (
    <article style={{ display: "grid", gap: "28px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <Link href="/" className="btn btn-outline" style={{ width: "fit-content" }}>
          ← Voltar ao catálogo
        </Link>
        <WishlistButton
          game={wishlistGame}
          addLabel="+ Lista de Desejos"
          savedLabel="Na Lista de Desejos"
        />
      </div>

      {game.backgroundImage && (
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "360px",
            borderRadius: "16px",
            overflow: "hidden",
            border: "1px solid var(--border-color)",
          }}
        >
          <Image
            src={game.backgroundImage}
            alt={game.title}
            fill
            sizes="(max-width: 1200px) 100vw, 1200px"
            style={{ objectFit: "cover" }}
            priority
          />
        </div>
      )}

      <div>
        <span className="game-meta">{game.genre}</span>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 16px" }}>
          {game.title}
        </h1>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px" }}>
          <span className="rating-badge">★ Nota {game.rating}</span>
          {game.metacritic && (
            <span className="tag-badge">Metacritic {game.metacritic}</span>
          )}
          {game.released && (
            <span className="platform-chip">Lançamento: {game.released}</span>
          )}
          {game.developers.length > 0 && (
            <span className="platform-chip">
              Estúdio: {game.developers.join(", ")}
            </span>
          )}
        </div>

        <div className="platforms" style={{ marginBottom: "24px" }}>
          {game.platforms.map((platform) => (
            <span key={platform} className="platform-chip">
              {platform}
            </span>
          ))}
        </div>

        <p style={{ color: "var(--text-muted)", whiteSpace: "pre-line", lineHeight: 1.7 }}>
          {game.description}
        </p>
      </div>
    </article>
  );
}

export default function JogoDetalhesPage({ params }: JogoDetalhesProps) {
  return (
    <section className="container" style={{ padding: "32px 20px" }}>
      <Suspense fallback={<p>Carregando detalhes do jogo...</p>}>
        <GameDetailsContent params={params} />
      </Suspense>
    </section>
  );
}