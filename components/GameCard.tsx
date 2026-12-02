import type { Game } from "@/lib/data";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  return (
    <article className="game-card">
      <div
        className="game-cover"
        style={{ background: game.coverGradient }}
      >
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
          <button type="button" className="btn btn-outline">
            Detalhes
          </button>
        </div>
      </div>
    </article>
  );
}
