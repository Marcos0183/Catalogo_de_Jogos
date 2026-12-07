"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useFormStatus } from "react-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  GameController,
  Plus,
  Star,
  WarningCircle,
} from "@phosphor-icons/react";
import { addCustomWishlistGameAction } from "@/app/actions/wishlist";
import type { AuthUser } from "@/lib/auth";
import {
  WISHLIST_STATUSES,
  type WishlistGame,
  type WishlistStatus,
} from "@/lib/wishlist";
import { useWishlist } from "./WishlistProvider";

interface ManageWishlistClientProps {
  user: AuthUser;
  initialItems: WishlistGame[];
}

function SubmitCustomGameButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-9 items-center justify-center rounded-lg bg-[#cf7d3e] px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] disabled:opacity-60"
    >
      {pending ? "Salvando..." : "Salvar jogo"}
    </button>
  );
}

export function ManageWishlistClient({
  user,
  initialItems,
}: ManageWishlistClientProps) {
  const {
    items: contextItems,
    isLoadingAuth,
    pendingIds,
    refreshWishlist,
    updateStatus,
    removeFromWishlist,
  } = useWishlist();

  const [selectedFilter, setSelectedFilter] = useState<
    "Todos" | WishlistStatus
  >("Todos");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const items = isLoadingAuth ? initialItems : contextItems;

  const filteredItems =
    selectedFilter === "Todos"
      ? items
      : items.filter((item) => item.status === selectedFilter);

  const countByStatus = (status: WishlistStatus) =>
    items.filter((item) => item.status === status).length;

  async function handleCreateCustomGame(formData: FormData) {
    setFeedbackError(null);
    const result = await addCustomWishlistGameAction(formData);
    if (!result.success) {
      setFeedbackError(result.message);
      return;
    }
    await refreshWishlist();
    setIsCreateOpen(false);
  }

  async function handleStatusChange(gameId: number, status: WishlistStatus) {
    setFeedbackError(null);
    const ok = await updateStatus(gameId, status);
    if (!ok) {
      setFeedbackError("Não foi possível atualizar o status do jogo.");
    }
  }

  async function handleRemove(gameId: number) {
    setFeedbackError(null);
    const ok = await removeFromWishlist(gameId);
    if (!ok) {
      setFeedbackError("Não foi possível remover o jogo da sua lista.");
    }
  }

  return (
    <section className="min-h-[100dvh] bg-[#09090b]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-zinc-800/80 pb-8 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs uppercase tracking-widest text-[#cf7d3e]">
              Biblioteca Pessoal
            </span>
            <h1 className="text-3xl font-semibold tracking-tighter leading-none text-zinc-100 sm:text-4xl">
              Minha Lista de Jogos
            </h1>
            <p className="text-sm text-zinc-400">
              Conectado como{" "}
              <strong className="font-medium text-zinc-200">{user.name}</strong>{" "}
              <span className="font-mono text-xs text-zinc-500">
                ({user.email})
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
              <span className="block font-mono text-xl font-semibold text-zinc-100">
                {String(items.length).padStart(2, "0")}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Salvos
              </span>
            </div>
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
              <span className="block font-mono text-xl font-semibold text-zinc-100">
                {String(countByStatus("Jogando")).padStart(2, "0")}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Jogando
              </span>
            </div>
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
              <span className="block font-mono text-xl font-semibold text-zinc-100">
                {String(countByStatus("Zerado")).padStart(2, "0")}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Zerados
              </span>
            </div>
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
              <span className="block font-mono text-xl font-semibold text-zinc-100">
                {String(countByStatus("Platinado")).padStart(2, "0")}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Platinados
              </span>
            </div>
          </div>
        </div>

        {feedbackError && (
          <div
            className="mb-6 flex items-center gap-2.5 rounded-lg border border-red-500/35 bg-red-950/25 p-3.5 text-sm text-red-200"
            role="alert"
          >
            <WarningCircle
              size={18}
              weight="regular"
              className="shrink-0 text-red-400"
              aria-hidden="true"
            />
            <span>{feedbackError}</span>
          </div>
        )}

        <div className="mb-6">
          <button
            type="button"
            onClick={() => setIsCreateOpen((prev) => !prev)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-[#cf7d3e]"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>
              {isCreateOpen ? "Fechar formulário" : "Adicionar jogo manual"}
            </span>
          </button>

          {isCreateOpen && (
            <form
              action={handleCreateCustomGame}
              className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
            >
              <div className="flex flex-col gap-1.5 lg:col-span-2">
                <label
                  htmlFor="custom-title"
                  className="font-mono text-[11px] uppercase tracking-wider text-zinc-400"
                >
                  Título do jogo *
                </label>
                <input
                  id="custom-title"
                  name="title"
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  placeholder="Ex: Chrono Trigger"
                  className="h-9 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 text-sm text-zinc-100 outline-none focus:border-[#cf7d3e]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="custom-genre"
                  className="font-mono text-[11px] uppercase tracking-wider text-zinc-400"
                >
                  Gênero
                </label>
                <input
                  id="custom-genre"
                  name="genre"
                  type="text"
                  placeholder="Ex: RPG"
                  className="h-9 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 text-sm text-zinc-100 outline-none focus:border-[#cf7d3e]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="custom-status"
                  className="font-mono text-[11px] uppercase tracking-wider text-zinc-400"
                >
                  Status
                </label>
                <select
                  id="custom-status"
                  name="status"
                  defaultValue="Quero jogar"
                  className="h-9 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 text-sm text-zinc-100 outline-none focus:border-[#cf7d3e]"
                >
                  {WISHLIST_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <input type="hidden" name="platform" value="PC" />
              <SubmitCustomGameButton />
            </form>
          )}
        </div>

        <div className="mb-8 border-b border-zinc-800/80">
          <div
            className="no-scrollbar flex items-center gap-6 overflow-x-auto"
            role="tablist"
            aria-label="Filtrar lista por status"
          >
            {(["Todos", ...WISHLIST_STATUSES] as const).map((filter) => {
              const isActive = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedFilter(filter)}
                  className={`relative shrink-0 py-3.5 text-sm font-medium transition-colors active:scale-[0.98] ${
                    isActive
                      ? "text-zinc-100"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <span>{filter}</span>
                  {isActive && (
                    <motion.span
                      layoutId="manage-filter-underline"
                      transition={{
                        type: "spring",
                        stiffness: 100,
                        damping: 20,
                      }}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#cf7d3e]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-800/80 bg-zinc-900/30 px-6 py-16 text-center">
            <GameController
              size={32}
              weight="regular"
              className="text-zinc-500"
              aria-hidden="true"
            />
            <p className="max-w-md text-sm text-zinc-300">
              {items.length === 0
                ? "Sua biblioteca está vazia. Salve títulos pelo catálogo para organizar o que deseja jogar."
                : `Nenhum jogo marcado como "${selectedFilter}".`}
            </p>
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg bg-[#cf7d3e] px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#be6e31] active:scale-[0.98]"
            >
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isPending = pendingIds.includes(item.gameId);
              const isCatalogGame = item.gameId < 1000000;

              return (
                <article
                  key={item.gameId}
                  className="group flex flex-col justify-between gap-4 border-t border-zinc-800/80 pt-5"
                >
                  <div className="flex flex-col gap-3.5">
                    <div
                      className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-zinc-800/80 bg-zinc-900"
                      style={{ background: item.coverGradient }}
                    >
                      {item.backgroundImage && (
                        <Image
                          src={item.backgroundImage}
                          alt={item.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                      )}
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/80 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute left-3 top-3 right-3 flex items-center justify-between gap-2">
                        <span className="rounded bg-zinc-950/85 px-2 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
                          {item.status}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-zinc-950/85 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-100 backdrop-blur-sm">
                          <Star
                            size={12}
                            weight="fill"
                            className="text-[#cf7d3e]"
                            aria-hidden="true"
                          />
                          <span>{item.rating}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <span className="truncate font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                        {item.genre}
                      </span>
                      <h2 className="line-clamp-1 text-lg font-semibold tracking-tight text-zinc-100">
                        {item.title}
                      </h2>
                      <div className="flex flex-wrap gap-1.5">
                        {item.platforms.slice(0, 3).map((platform) => (
                          <span
                            key={platform}
                            className="rounded border border-zinc-800/90 bg-zinc-900/60 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
                          >
                            {platform}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-zinc-800/80 pt-3.5">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`status-${item.gameId}`}
                        className="font-mono text-[11px] uppercase tracking-wider text-zinc-400"
                      >
                        Progresso
                      </label>
                      <select
                        id={`status-${item.gameId}`}
                        className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 text-sm text-zinc-100 outline-none focus:border-[#cf7d3e] disabled:opacity-60"
                        value={item.status}
                        disabled={isPending}
                        onChange={(e) =>
                          void handleStatusChange(
                            item.gameId,
                            e.target.value as WishlistStatus
                          )
                        }
                      >
                        {WISHLIST_STATUSES.map((statusOption) => (
                          <option key={statusOption} value={statusOption}>
                            {statusOption}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {isCatalogGame ? (
                        <Link
                          href={`/jogos/${item.gameId}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/70 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
                        >
                          <span>Detalhes</span>
                          <ArrowRight size={13} weight="regular" aria-hidden="true" />
                        </Link>
                      ) : (
                        <Link
                          href={`/buscar?q=${encodeURIComponent(item.title)}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/70 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98]"
                        >
                          <span>Buscar</span>
                          <ArrowRight size={13} weight="regular" aria-hidden="true" />
                        </Link>
                      )}

                      <button
                        type="button"
                        className="inline-flex h-8 items-center rounded-md border border-red-500/35 bg-red-950/20 px-3 text-xs font-medium text-red-200 transition-colors hover:bg-red-950/40 active:scale-[0.98] disabled:opacity-60"
                        disabled={isPending}
                        onClick={() => void handleRemove(item.gameId)}
                      >
                        {isPending ? "Salvando..." : "Remover"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
