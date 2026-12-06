import { Suspense } from "react";
import Link from "next/link";
import { NavbarClient } from "./NavbarClient";

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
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
          </div>
        </header>
      }
    >
      <NavbarClient />
    </Suspense>
  );
}
