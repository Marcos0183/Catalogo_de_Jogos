"use client";

import { useMemo, useState } from "react";
import type { FeaturedGame, Game } from "@/lib/data";
import { Navbar } from "./Navbar";
import { HeroBanner } from "./HeroBanner";
import { CategoryBar } from "./CategoryBar";
import { GameCard } from "./GameCard";
import { Footer } from "./Footer";

interface CatalogPageProps {
  featuredGame: FeaturedGame;
  categories: string[];
  games: Game[];
}

export function CatalogPage({
  featuredGame,
  categories,
  games,
}: CatalogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGames = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return games.filter((game) => {
      const matchesCategory =
        selectedCategory === "Todos" ||
        game.genre.toLowerCase().includes(selectedCategory.toLowerCase());

      const matchesSearch =
        normalizedQuery === "" ||
        game.title.toLowerCase().includes(normalizedQuery) ||
        game.genre.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesSearch;
    });
  }, [games, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="flex-1">
        <HeroBanner game={featuredGame} />
        <CategoryBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <section id="catalogo" className="container">
          <div className="section-header">
            <h2>Catálogo em Destaque</h2>
            <span>
              Exibindo {filteredGames.length}{" "}
              {filteredGames.length === 1 ? "título" : "títulos"}
            </span>
          </div>

          <div className="games-grid">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
