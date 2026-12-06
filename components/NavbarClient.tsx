"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  List,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { NavbarAuth } from "./NavbarAuth";

const NAV_LINKS = [
  { href: "/", label: "Catálogo" },
  { href: "/buscar", label: "Explorar" },
  { href: "/categorias/rpg", label: "Gêneros" },
  { href: "/gerenciar", label: "Minha Lista" },
] as const;

export function NavbarClient() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="inline-flex items-baseline gap-2.5 text-zinc-100 no-underline"
          >
            <span className="text-lg font-semibold tracking-tighter">
              ACERVO
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#cf7d3e]">
              01
            </span>
          </Link>

          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex items-center gap-6">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(
                        item.href === "/categorias/rpg"
                          ? "/categorias"
                          : item.href
                      );

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`text-sm font-medium transition-colors ${
                        isActive
                          ? "text-zinc-100"
                          : "text-zinc-400 hover:text-zinc-100"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <form action="/buscar" method="GET" className="relative">
            <MagnifyingGlass
              size={16}
              weight="regular"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="text"
              name="q"
              placeholder="Buscar título..."
              aria-label="Buscar jogos"
              className="h-9 w-52 rounded-lg border border-zinc-800 bg-zinc-900/70 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors focus:border-[#cf7d3e] lg:w-60"
            />
          </form>

          <NavbarAuth />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-zinc-200 transition-transform active:scale-[0.98] md:hidden"
        >
          {mobileOpen ? (
            <X size={18} weight="regular" aria-hidden="true" />
          ) : (
            <List size={18} weight="regular" aria-hidden="true" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
            className="border-t border-zinc-800 bg-[#09090b] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-4">
              <form
                action="/buscar"
                method="GET"
                onSubmit={() => setMobileOpen(false)}
                className="relative"
              >
                <MagnifyingGlass
                  size={16}
                  weight="regular"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  name="q"
                  placeholder="Buscar título..."
                  aria-label="Buscar jogos"
                  className="h-10 w-full rounded-lg border border-zinc-800 bg-zinc-900/70 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#cf7d3e]"
                />
              </form>

              <nav aria-label="Menu móvel">
                <ul className="flex flex-col divide-y divide-zinc-800/80 border-y border-zinc-800/80">
                  {NAV_LINKS.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block py-3 text-sm font-medium text-zinc-200"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div onClick={() => setMobileOpen(false)}>
                <NavbarAuth />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
