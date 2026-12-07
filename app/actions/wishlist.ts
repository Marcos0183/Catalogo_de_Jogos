"use server";

import { revalidatePath } from "next/cache";
import type { Game } from "@/lib/data";
import {
  addGameToWishlist,
  isValidWishlistStatus,
  type WishlistStatus,
} from "@/lib/wishlist";
import { createClient } from "@/src/utils/supabase/server";

export interface AddCustomGameResult {
  success: boolean;
  message: string;
}

const CUSTOM_GRADIENTS = [
  "linear-gradient(135deg, #312e81, #701a75)",
  "linear-gradient(135deg, #0369a1, #0f766e)",
  "linear-gradient(135deg, #065f46, #1e293b)",
  "linear-gradient(135deg, #92400e, #451a03)",
];

export async function addCustomWishlistGameAction(
  formData: FormData
): Promise<AddCustomGameResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado para cadastrar um jogo.",
    };
  }

  const title = String(formData.get("title") ?? "").trim();
  const genre = String(formData.get("genre") ?? "").trim() || "Indie";
  const platform = String(formData.get("platform") ?? "").trim() || "PC";
  const rawStatus = formData.get("status");
  const status: WishlistStatus = isValidWishlistStatus(rawStatus)
    ? rawStatus
    : "Quero jogar";

  if (title.length < 2 || title.length > 140) {
    return {
      success: false,
      message: "O título deve ter entre 2 e 140 caracteres.",
    };
  }

  // ID >= 10.000.000 (tratado como jogo manual pela UI e dentro do limite integer do Postgres)
  const customId =
    10_000_000 + (Math.floor(Date.now() / 1000) % 1_900_000_000);

  const customGame: Game = {
    id: customId,
    title,
    genre: genre.slice(0, 80),
    tag: "Manual",
    rating: "N/A",
    platforms: [platform.slice(0, 24)],
    price: "Biblioteca",
    isFree: false,
    coverGradient: CUSTOM_GRADIENTS[customId % CUSTOM_GRADIENTS.length],
    backgroundImage: null,
  };

  try {
    await addGameToWishlist(supabase, user, customGame, status);
    revalidatePath("/gerenciar");
    return {
      success: true,
      message: "Jogo adicionado à sua biblioteca!",
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Não foi possível cadastrar o jogo.",
    };
  }
}