import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Game } from "./data";

export const WISHLIST_STATUSES = [
  "Quero jogar",
  "Jogando",
  "Zerado",
  "Platinado",
] as const;
export type WishlistStatus = (typeof WISHLIST_STATUSES)[number];

export interface WishlistGame {
  gameId: number;
  title: string;
  genre: string;
  tag: string;
  rating: string;
  platforms: string[];
  price: string;
  isFree: boolean;
  coverGradient: string;
  backgroundImage: string | null;
  status: WishlistStatus;
  addedAt: string;
}

interface WishlistRow {
  game_id: number;
  title: string;
  genre: string;
  tag: string;
  rating: string;
  platforms: string[];
  price: string;
  is_free: boolean;
  cover_gradient: string;
  background_image: string | null;
  status: string;
  added_at: string;
}

export function isValidWishlistStatus(value: unknown): value is WishlistStatus {
  return (
    typeof value === "string" &&
    (WISHLIST_STATUSES as readonly string[]).includes(value)
  );
}

function isMissingWishlistTableError(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

function normalizeStatus(status: unknown): WishlistStatus {
  return isValidWishlistStatus(status) ? status : "Quero jogar";
}

function readMetadataWishlist(user: User): WishlistGame[] {
  const raw = user.user_metadata?.wishlist;
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object" && Number.isInteger(item.gameId)
    )
    .map((item) => ({
      gameId: Number(item.gameId),
      title: String(item.title ?? "Jogo").slice(0, 140),
      genre: String(item.genre ?? "Jogo").slice(0, 80),
      tag: String(item.tag ?? "Lista").slice(0, 40),
      rating: String(item.rating ?? "N/A").slice(0, 16),
      platforms: Array.isArray(item.platforms)
        ? item.platforms.map((p) => String(p)).slice(0, 5)
        : ["Multi"],
      price: String(item.price ?? "Catálogo").slice(0, 40),
      isFree: Boolean(item.isFree),
      coverGradient: String(
        item.coverGradient ?? "linear-gradient(135deg, #312e81, #701a75)"
      ),
      backgroundImage:
        typeof item.backgroundImage === "string" ? item.backgroundImage : null,
      status: normalizeStatus(item.status),
      addedAt:
        typeof item.addedAt === "string"
          ? item.addedAt
          : new Date().toISOString(),
    }));
}

function mapRowToWishlistGame(row: WishlistRow): WishlistGame {
  return {
    gameId: row.game_id,
    title: row.title,
    genre: row.genre,
    tag: row.tag,
    rating: row.rating,
    platforms: Array.isArray(row.platforms) ? row.platforms : ["Multi"],
    price: row.price,
    isFree: row.is_free,
    coverGradient: row.cover_gradient,
    backgroundImage: row.background_image,
    status: normalizeStatus(row.status),
    addedAt: row.added_at,
  };
}

export function validateWishlistGamePayload(payload: unknown): {
  valid: boolean;
  game?: Game;
  status: WishlistStatus;
  error?: string;
} {
  if (!payload || typeof payload !== "object") {
    return { valid: false, status: "Quero jogar", error: "Dados do jogo inválidos." };
  }

  const record = payload as Record<string, unknown>;
  const gameId = Number(record.id ?? record.gameId);
  const title = typeof record.title === "string" ? record.title.trim() : "";

  if (!Number.isInteger(gameId) || gameId <= 0) {
    return { valid: false, status: "Quero jogar", error: "Identificador do jogo inválido." };
  }

  if (!title || title.length > 140) {
    return { valid: false, status: "Quero jogar", error: "Título do jogo inválido." };
  }

  const status = normalizeStatus(record.status);

  const game: Game = {
    id: gameId,
    title,
    genre:
      typeof record.genre === "string" && record.genre.trim()
        ? record.genre.trim().slice(0, 80)
        : "Jogo",
    tag:
      typeof record.tag === "string" && record.tag.trim()
        ? record.tag.trim().slice(0, 40)
        : "Destaque",
    rating:
      typeof record.rating === "string" && record.rating.trim()
        ? record.rating.trim().slice(0, 16)
        : "N/A",
    platforms: Array.isArray(record.platforms)
      ? record.platforms
          .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
          .slice(0, 5)
      : ["Multi"],
    price:
      typeof record.price === "string" && record.price.trim()
        ? record.price.trim().slice(0, 40)
        : "Catálogo",
    isFree: Boolean(record.isFree),
    coverGradient:
      typeof record.coverGradient === "string" && record.coverGradient.trim()
        ? record.coverGradient.trim()
        : "linear-gradient(135deg, #312e81, #701a75)",
    backgroundImage:
      typeof record.backgroundImage === "string" && record.backgroundImage.trim()
        ? record.backgroundImage.trim()
        : null,
  };

  return { valid: true, game, status };
}

export async function getWishlistForUser(
  supabase: SupabaseClient,
  user: User
): Promise<WishlistGame[]> {
  const { data, error } = await supabase
    .from("wishlist_games")
    .select("*")
    .eq("user_id", user.id)
    .order("added_at", { ascending: false });

  if (!error && data) {
    return (data as WishlistRow[]).map(mapRowToWishlistGame);
  }

  if (isMissingWishlistTableError(error)) {
    return readMetadataWishlist(user);
  }

  throw new Error("Não foi possível carregar sua lista de jogos.");
}

export async function addGameToWishlist(
  supabase: SupabaseClient,
  user: User,
  game: Game,
  status: WishlistStatus = "Quero jogar"
): Promise<WishlistGame[]> {
  const now = new Date().toISOString();

  const { error } = await supabase.from("wishlist_games").upsert(
    {
      user_id: user.id,
      game_id: game.id,
      title: game.title,
      genre: game.genre,
      tag: game.tag,
      rating: game.rating,
      platforms: game.platforms,
      price: game.price,
      is_free: game.isFree,
      cover_gradient: game.coverGradient,
      background_image: game.backgroundImage ?? null,
      status,
      added_at: now,
    },
    { onConflict: "user_id,game_id" }
  );

  if (!error) {
    return getWishlistForUser(supabase, user);
  }

  if (!isMissingWishlistTableError(error)) {
    throw new Error("Não foi possível salvar o jogo na sua lista.");
  }

  const current = readMetadataWishlist(user).filter(
    (item) => item.gameId !== game.id
  );
  const nextItem: WishlistGame = {
    gameId: game.id,
    title: game.title,
    genre: game.genre,
    tag: game.tag,
    rating: game.rating,
    platforms: game.platforms,
    price: game.price,
    isFree: game.isFree,
    coverGradient: game.coverGradient,
    backgroundImage: game.backgroundImage ?? null,
    status,
    addedAt: now,
  };

  const updated = [nextItem, ...current].slice(0, 60);
  const { error: updateError } = await supabase.auth.updateUser({
    data: { wishlist: updated },
  });

  if (updateError) {
    throw new Error("Não foi possível salvar o jogo na sua lista.");
  }

  return updated;
}

export async function updateWishlistGameStatus(
  supabase: SupabaseClient,
  user: User,
  gameId: number,
  status: WishlistStatus
): Promise<WishlistGame[]> {
  const { error } = await supabase
    .from("wishlist_games")
    .update({ status })
    .eq("user_id", user.id)
    .eq("game_id", gameId);

  if (!error) {
    return getWishlistForUser(supabase, user);
  }

  if (!isMissingWishlistTableError(error)) {
    throw new Error("Não foi possível atualizar o status do jogo.");
  }

  const current = readMetadataWishlist(user);
  const updated = current.map((item) =>
    item.gameId === gameId ? { ...item, status } : item
  );

  const { error: updateError } = await supabase.auth.updateUser({
    data: { wishlist: updated },
  });

  if (updateError) {
    throw new Error("Não foi possível atualizar o status do jogo.");
  }

  return updated;
}

export async function removeGameFromWishlist(
  supabase: SupabaseClient,
  user: User,
  gameId: number
): Promise<WishlistGame[]> {
  const { error } = await supabase
    .from("wishlist_games")
    .delete()
    .eq("user_id", user.id)
    .eq("game_id", gameId);

  if (!error) {
    return getWishlistForUser(supabase, user);
  }

  if (!isMissingWishlistTableError(error)) {
    throw new Error("Não foi possível remover o jogo da sua lista.");
  }

  const updated = readMetadataWishlist(user).filter(
    (item) => item.gameId !== gameId
  );

  const { error: updateError } = await supabase.auth.updateUser({
    data: { wishlist: updated },
  });

  if (updateError) {
    throw new Error("Não foi possível remover o jogo da sua lista.");
  }

  return updated;
}
