import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-[#09090b] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-baseline gap-3">
          <span className="text-base font-semibold tracking-tighter text-zinc-100">
            ACERVO
          </span>
          <span className="font-mono text-xs text-zinc-500">
            CATÁLOGO DE JOGOS • RAWG + SUPABASE
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-400">
          <Link href="/" className="transition-colors hover:text-zinc-100">
            Catálogo
          </Link>
          <Link href="/buscar" className="transition-colors hover:text-zinc-100">
            Explorar
          </Link>
          <Link
            href="/categorias/rpg"
            className="transition-colors hover:text-zinc-100"
          >
            Gêneros
          </Link>
          <Link
            href="/gerenciar"
            className="transition-colors hover:text-zinc-100"
          >
            Minha Lista
          </Link>
        </div>

        <span className="font-mono text-xs text-zinc-500">© 2026 ACERVO</span>
      </div>
    </footer>
  );
}
