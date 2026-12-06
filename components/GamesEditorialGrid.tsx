"use client";

import { motion } from "framer-motion";
import type { Game } from "@/lib/data";
import { GameCard } from "./GameCard";

const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
    },
  },
};

export function GamesEditorialGrid({ games }: { games: Game[] }) {
  return (
    <motion.div
      variants={gridVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3"
    >
      {games.map((game, index) => (
        <GameCard
          key={game.id}
          game={game}
          index={index}
          variant={index === 0 ? "featured" : "default"}
        />
      ))}
    </motion.div>
  );
}
