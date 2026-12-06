export interface FeaturedGame {
  id?: number;
  badge: string;
  title: string;
  description: string;
  price: string;
  genre?: string;
  rating?: string;
  platforms?: string[];
  backgroundImage?: string | null;
  released?: string | null;
}

export interface Game {
  id: number;
  title: string;
  genre: string;
  tag: string;
  rating: string;
  platforms: string[];
  price: string;
  isFree: boolean;
  coverGradient: string;
  backgroundImage?: string | null;
  released?: string | null;
}

export const FEATURED_GAME: FeaturedGame = {
  id: 3498,
  badge: "Edição em Foco",
  title: "Grand Theft Auto V",
  description:
    "Explore Los Santos em uma narrativa paralela de três protagonistas com mundo aberto denso, missões de assalto e trilha sonora autoral.",
  price: "Metacritic 92",
  genre: "Ação / Mundo Aberto",
  rating: "4.5",
  platforms: ["PC", "PS", "Xbox"],
  released: "2013-09-17",
};

export const CATEGORIES: string[] = [
  "Todos",
  "RPG",
  "Ação",
  "Aventura",
  "Estratégia",
  "Indie",
  "Corrida",
];

export const GAMES_CATALOG: Game[] = [
  {
    id: 1,
    title: "Shadow Realms: Eclipse",
    genre: "RPG de Ação",
    tag: "Lançamento",
    rating: "4.9",
    platforms: ["PC", "PS5", "Xbox"],
    price: "R$ 249,90",
    isFree: false,
    coverGradient: "linear-gradient(135deg, #312e81, #701a75)",
  },
  {
    id: 2,
    title: "Apex Drift Horizon",
    genre: "Corrida",
    tag: "Popular",
    rating: "4.7",
    platforms: ["PC", "PS5"],
    price: "R$ 149,90",
    isFree: false,
    coverGradient: "linear-gradient(135deg, #0369a1, #0f766e)",
  },
  {
    id: 3,
    title: "Starfall Tactics",
    genre: "Estratégia",
    tag: "Gratuito",
    rating: "4.6",
    platforms: ["PC"],
    price: "Gratuito",
    isFree: true,
    coverGradient: "linear-gradient(135deg, #1e3a8a, #3b0764)",
  },
  {
    id: 4,
    title: "Hollow Lantern",
    genre: "Indie / Aventura",
    tag: "Premiado",
    rating: "4.9",
    platforms: ["PC", "Switch", "PS5"],
    price: "R$ 59,90",
    isFree: false,
    coverGradient: "linear-gradient(135deg, #065f46, #1e293b)",
  },
  {
    id: 5,
    title: "Vanguard Protocol",
    genre: "Tiro Tático",
    tag: "Competitivo",
    rating: "4.5",
    platforms: ["PC", "Xbox"],
    price: "Gratuito",
    isFree: true,
    coverGradient: "linear-gradient(135deg, #991b1b, #1f2937)",
  },
  {
    id: 6,
    title: "Chronicles of Aethel",
    genre: "RPG",
    tag: "Clássico",
    rating: "4.8",
    platforms: ["PC", "PS5", "Switch"],
    price: "R$ 129,90",
    isFree: false,
    coverGradient: "linear-gradient(135deg, #92400e, #451a03)",
  },
];
