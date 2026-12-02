import type { FeaturedGame } from "@/lib/data";

interface HeroBannerProps {
  game: FeaturedGame;
}

export function HeroBanner({ game }: HeroBannerProps) {
  return (
    <section id="inicio" className="container">
      <div className="hero">
        <span className="hero-badge">{game.badge}</span>
        <h1>{game.title}</h1>
        <p>{game.description}</p>
        <div className="hero-buttons">
          <button type="button" className="btn btn-primary">
            Ver Detalhes • {game.price}
          </button>
          <button type="button" className="btn btn-outline">
            + Lista de Desejos
          </button>
        </div>
      </div>
    </section>
  );
}
