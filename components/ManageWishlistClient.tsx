"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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

export function ManageWishlistClient({
  user,
  initialItems,
}: ManageWishlistClientProps) {
  const {
    items: contextItems,
    isLoadingAuth,
    pendingIds,
    updateStatus,
    removeFromWishlist,
  } = useWishlist();

  const [selectedFilter, setSelectedFilter] = useState<
    "Todos" | WishlistStatus
  >("Todos");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const items = isLoadingAuth ? initialItems : contextItems;

  const filteredItems =
    selectedFilter === "Todos"
      ? items
      : items.filter((item) => item.status === selectedFilter);

  const countByStatus = (status: WishlistStatus) =>
    items.filter((item) => item.status === status).length;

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
    <section className="container manage-section">
      <div className="manage-header">
        <div>
          <span className="auth-eyebrow">Biblioteca Pessoal</span>
          <h1 className="manage-title">Minha Lista de Jogos</h1>
          <p className="manage-user-meta">
            Conectado como <strong>{user.name}</strong> ({user.email})
          </p>
        </div>

        <div className="manage-stats">
          <div className="manage-stat-chip">
            <span className="manage-stat-value">{items.length}</span>
            <span className="manage-stat-label">Salvos</span>
          </div>
          <div className="manage-stat-chip">
            <span className="manage-stat-value">
              {countByStatus("Jogando")}
            </span>
            <span className="manage-stat-label">Jogando</span>
          </div>
          <div className="manage-stat-chip">
            <span className="manage-stat-value">
              {countByStatus("Zerado")}
            </span>
            <span className="manage-stat-label">Zerados</span>
          </div>
        </div>
      </div>

      {feedbackError && (
        <div className="auth-alert auth-alert-error" role="alert">
          {feedbackError}
        </div>
      )}

      <div
        className="categories"
        role="tablist"
        aria-label="Filtrar lista por status"
      >
        {(["Todos", ...WISHLIST_STATUSES] as const).map((filter) => (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={selectedFilter === filter}
            onClick={() => setSelectedFilter(filter)}
            className={`category-pill ${
              selectedFilter === filter ? "active" : ""
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty-state">
          <p>
            {items.length === 0
              ? "Sua lista está vazia. Salve títulos pelo catálogo para organizar o que deseja jogar."
              : `Nenhum jogo marcado como "${selectedFilter}".`}
          </p>
          <Link href="/" className="btn btn-primary active:scale-[0.98]">
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="games-grid">
          {filteredItems.map((item) => {
            const isPending = pendingIds.includes(item.gameId);
            const isCatalogGame = item.gameId < 1000000;

            return (
              <article key={item.gameId} className="game-card">
                <div
                  className="game-cover"
                  style={{ background: item.coverGradient }}
                >
                  {item.backgroundImage && (
                    <Image
                      src={item.backgroundImage}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 300px"
                      className="game-cover-image"
                    />
                  )}
                  <div className="game-cover-overlay" aria-hidden="true" />
                  <div className="cover-top">
                    <span className="tag-badge">{item.status}</span>
                    <span className="rating-badge">★ {item.rating}</span>
                  </div>
                  <div className="cover-title-art">{item.title}</div>
                </div>

                <div className="game-info">
                  <div>
                    <div className="game-meta">{item.genre}</div>
                    <h2 className="game-title">{item.title}</h2>
                    <div className="platforms">
                      {item.platforms.map((platform) => (
                        <span key={platform} className="platform-chip">
                          {platform}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="manage-card-controls">
                    <div className="form-field gap-2">
                      <label
                        htmlFor={`status-${item.gameId}`}
                        className="form-label"
                      >
                        Progresso
                      </label>
                      <select
                        id={`status-${item.gameId}`}
                        className="manage-status-select"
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

                    <div className="manage-card-buttons">
                      {isCatalogGame ? (
                        <Link
                          href={`/jogos/${item.gameId}`}
                          className="btn btn-outline active:scale-[0.98]"
                        >
                          Detalhes
                        </Link>
                      ) : (
                        <Link
                          href={`/buscar?q=${encodeURIComponent(item.title)}`}
                          className="btn btn-outline active:scale-[0.98]"
                        >
                          Buscar
                        </Link>
                      )}

                      <button
                        type="button"
                        className="btn btn-danger-outline active:scale-[0.98]"
                        disabled={isPending}
                        onClick={() => void handleRemove(item.gameId)}
                      >
                        {isPending ? "Salvando..." : "Remover"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
