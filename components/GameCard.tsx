"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Game } from "@/lib/data";
import { WishlistButton } from "./WishlistButton";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showCoverImage = Boolean(game.backgroundImage) && !imageFailed;

  return (
    <article className="game-card">
      <div
        className="game-cover"
        style={{ background: game.coverGradient }}
      >
        {showCoverImage && game.backgroundImage && (
          <Image
            src={game.backgroundImage}
            alt={game.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 300px"
            className="game-cover-image"
            onError={() => setImageFailed(true)}
          />
        )}
        <div className="game-cover-overlay" aria-hidden="true" />

        <div className="cover-top">
          <span className="tag-badge">{game.tag}</span>
          <span className="rating-badge">★ {game.rating}</span>
        </div>
        <div className="cover-title-art">{game.title}</div>
      </div>

      <div className="game-info">
        <div>
          <div className="game-meta">{game.genre}</div>
          <h3 className="game-title">{game.title}</h3>
          <div className="platforms">
            {game.platforms.map((platform) => (
              <span key={platform} className="platform-chip">
                {platform}
              </span>
            ))}
          </div>
        </div>

        <div className="game-footer">
          <span className={`price ${game.isFree ? "free" : ""}`}>
            {game.price}
          </span>
          <div className="game-footer-actions">
            <WishlistButton game={game} variant="compact" />
            <Link href={`/jogos/${game.id}`} className="btn btn-outline">
              Detalhes
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
