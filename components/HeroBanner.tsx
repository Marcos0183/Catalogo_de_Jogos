import Link from "next/link";
import type { FeaturedGame, Game } from "@/lib/data";
import { WishlistButton } from "./WishlistButton";

interface HeroBannerProps {
  game: FeaturedGame;
}

export function HeroBanner({ game }: HeroBannerProps) {
  const heroWishlistItem: Game = {
    id: 1000001,
    title: game.title,
    genre: "RPG de Mundo Aberto",
    tag: game.badge,
    rating: "4.9",
    platforms: ["PC", "PS5", "Xbox"],
    price: game.price,
    isFree: false,
    coverGradient: "linear-gradient(135deg, #1e1b4b, #0c4a6e)",
    backgroundImage: null,
  };

  return (
    <section id="inicio" className="container">
      <div className="hero">
        <span className="hero-badge">{game.badge}</span>
        <h1>{game.title}</h1>
        <p>{game.description}</p>
        <div className="hero-buttons">
          <Link href="#catalogo" className="btn btn-primary active:scale-[0.98]">
            Ver Detalhes • {game.price}
          </Link>
          <WishlistButton
            game={heroWishlistItem}
            addLabel="+ Lista de Desejos"
            savedLabel="Na Lista de Desejos"
          />
        </div>
      </div>
    </section>
  );
}
