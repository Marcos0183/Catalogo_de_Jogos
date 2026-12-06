"use client";

import { motion } from "framer-motion";

interface CategoryBarProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryBar({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryBarProps) {
  return (
    <div className="border-b border-zinc-800/80 bg-[#09090b]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="no-scrollbar flex items-center gap-6 overflow-x-auto"
          role="tablist"
          aria-label="Filtrar catálogo por gênero"
        >
          {categories.map((category) => {
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`relative shrink-0 py-4 text-sm font-medium transition-colors active:scale-[0.98] ${
                  isActive
                    ? "text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span>{category}</span>
                {isActive && (
                  <motion.span
                    layoutId="category-active-underline"
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#cf7d3e]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
