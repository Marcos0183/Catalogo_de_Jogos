import { applyOwnerStack } from "next/dist/server/dynamic-rendering-utils";
import type { Game } from "./data";

const RAWG_BASE_URL = "https://api.rawg.io/api/games";

export const DEFAULT_PAGE_SIZE = 12;
const CATEGORY_GENRE_MAP: Record<string, string> = {
  RPG: "role-playing-games-rpg",
  Ação: "action",
  Aventura: "adventure",
  Estratégia: "strategy",
  Indie: "indie",
  Corrida: "racing",
};

const GENRE_LABELS_PT: Record<string, string> = {
  Action: "Ação",
  Adventure: "Aventura",
  RPG: "RPG",
  Strategy: "Estratégia",
  Indie: "Indie",
  Racing: "Corrida",
  Shooter: "Tiro",
  Simulation: "Simulação",
  Sports: "Esportes",
  Fighting: "Luta",
  Puzzle: "Puzzle",
  Platformer: "Plataforma",
  Arcade: "Arcade",
  Casual: "Casual",
  "Massively Multiplayer": "MMO",
  Family: "Família",
  "Board Games": "Tabuleiro",
  Card: "Cartas",
  Educational: "Educativo",
};

const PLATFORM_LABELS: Record<string, string> = {
  pc: "PC",
  playstation: "PS",
  xbox: "Xbox",
  nintendo: "Switch",
  mac: "Mac",
  linux: "Linux",
  ios: "iOS",
  android: "Android",
  web: "Web",
};

const COVER_GRADIENTS = [
  "linear-gradient(135deg, #18181b, #27272a)",
  "linear-gradient(135deg, #141417, #26211d)",
  "linear-gradient(135deg, #111114, #1f1c18)",
  "linear-gradient(135deg, #16161a, #27272a)",
  "linear-gradient(135deg, #1c1917, #292524)",
  "linear-gradient(135deg, #121215, #231e1a)",
];

interface RawgGenre {
  id: number;
  name: string;
  slug: string;
}

interface RawgParentPlatform {
  platform: {
    id: number;
    name: string;
    slug: string;
  };
}

interface RawgTag {
  id: number;
  name: string;
  slug: string;
}

interface RawgGame {
  id: number;
  name: string;
  released: string | null;
  background_image: string | null;
  rating: number;
  metacritic: number | null;
  genres?: RawgGenre[];
  parent_platforms?: RawgParentPlatform[];
  tags?: RawgTag[];
}

interface RawgGamesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: RawgGame[];
}

export interface FetchGamesParams {
  page?: number;
  pageSize?: number;
  category?: string;
  search?: string;
  signal?: AbortSignal;
}

export interface FetchGamesResult {
  games: Game[];
  nextPage: number | null;
  totalCount: number;
}

function mapRawgGameToGame(rawg: RawgGame): Game {
  const genres = (rawg.genres ?? [])
    .map((genre) => GENRE_LABELS_PT[genre.name] ?? genre.name)
    .slice(0, 2);

  const platforms = Array.from(
    new Set(
      (rawg.parent_platforms ?? []).map(
        (entry) => PLATFORM_LABELS[entry.platform.slug] ?? entry.platform.name
      )
    )
  ).slice(0, 4);

  const isFree = (rawg.tags ?? []).some((tag) => tag.slug === "free-to-play");
  const releaseYear = rawg.released ? rawg.released.slice(0, 4) : null;

  let tag = "Destaque";
  if (isFree) {
    tag = "Gratuito";
  } else if (rawg.metacritic && rawg.metacritic >= 85) {
    tag = "Aclamado";
  } else if (releaseYear && Number(releaseYear) >= 2024) {
    tag = "Lançamento";
  } else if (rawg.rating >= 4.2) {
    tag = "Popular";
  } else if (genres[0]) {
    tag = genres[0];
  }

  let price = "Catálogo";
  if (isFree) {
    price = "Gratuito";
  } else if (rawg.metacritic) {
    price = `Metacritic ${rawg.metacritic}`;
  } else if (releaseYear) {
    price = `Ano ${releaseYear}`;
  }

  return {
    id: rawg.id,
    title: rawg.name,
    genre: genres.length > 0 ? genres.join(" / ") : "Jogo",
    tag,
    rating: rawg.rating > 0 ? rawg.rating.toFixed(1) : "N/A",
    platforms: platforms.length > 0 ? platforms : ["Multi"],
    price,
    isFree,
    coverGradient: COVER_GRADIENTS[rawg.id % COVER_GRADIENTS.length],
    backgroundImage: rawg.background_image,
    released: rawg.released,
  };
}

/**
 * Busca jogos diretamente na API da RAWG (uso no servidor).
 */
export async function fetchRawgGames({
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  category = "Todos",
  search = "",
  signal,
}: FetchGamesParams = {}): Promise<FetchGamesResult> {
  const apiKey = process.env.RAWG_CLIENT_ID;
  if(!apiKey) {
    throw new Error("Variável RAWG_CLIENT_ID não configurada no .env.local");
  }
  const url = new URL(RAWG_BASE_URL);


  url.searchParams.set("key", apiKey);
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(pageSize));

  const genreSlug = CATEGORY_GENRE_MAP[category];
  if (genreSlug) {
    url.searchParams.set("genres", genreSlug);
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    url.searchParams.set("search", trimmedSearch);
  }

  const response = await fetch(url.toString(), {
    signal,
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`Erro na API RAWG (${response.status})`);
  }

  const data: RawgGamesResponse = await response.json();
  const games = (data.results ?? []).map(mapRawgGameToGame);

  return {
    games,
    nextPage: data.next ? page + 1 : null,
    totalCount: data.count ?? games.length,
  };
}

/**
 * Função cliente usada pela CatalogPage para buscar páginas de jogos via rota interna.
 */
export async function fetchGames({
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  category = "Todos",
  search = "",
  signal,
}: FetchGamesParams = {}): Promise<FetchGamesResult> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    category,
  });

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.set("search", trimmedSearch);
  }

  const response = await fetch(`/api/games?${params.toString()}`, { signal });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw new Error(
      errorBody?.error ?? `Falha ao carregar catálogo (${response.status})`
    );
  }

  return response.json();
}

export const CATEGORY_SLUGS: Record<string, string> = {
  rpg: "RPG",
  acao: "Ação",
  aventura: "Aventura",
  estrategia: "Estratégia",
  indie: "Indie",
  corrida: "Corrida",
};

export interface GameDetails {
  id: number;
  title: string;
  description: string;
  genre: string;
  platforms: string[];
  rating: string;
  metacritic: number | null;
  released: string | null;
  backgroundImage: string | null;
  website: string | null;
  developers: string[];
}

interface RawgGameDetailResponse extends RawgGame {
  description_raw?: string;
  website?: string | null;
  developers?: { id: number; name: string }[];
}

export async function fetchRawgGameById(
  id: string | number
): Promise<GameDetails | null> {
  const apiKey = process.env.RAWG_CLIENT_ID;
  if (!apiKey) {
    throw new Error("Variável RAWG_CLIENT_ID não configurada no .env.local");
  }

  const response = await fetch(
    `${RAWG_BASE_URL}/${encodeURIComponent(String(id))}?key=${apiKey}`,
    { next: { revalidate: 3600 } }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Erro ao carregar detalhes do jogo (${response.status})`);
  }

  const rawg: RawgGameDetailResponse = await response.json();
  const base = mapRawgGameToGame(rawg);

  return {
    id: base.id,
    title: base.title,
    description: rawg.description_raw?.trim() || "Sem descrição disponível.",
    genre: base.genre,
    platforms: base.platforms,
    rating: base.rating,
    metacritic: rawg.metacritic,
    released: rawg.released,
    backgroundImage: rawg.background_image,
    website: rawg.website ?? null,
    developers: (rawg.developers ?? []).map((dev) => dev.name),
  };
}
