import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/src/utils/supabase/server";
import { mapSupabaseUser } from "@/lib/auth";
import {
  addGameToWishlist,
  getWishlistForUser,
  isValidWishlistStatus,
  removeGameFromWishlist,
  updateWishlistGameStatus,
  validateWishlistGamePayload,
} from "@/lib/wishlist";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({
        authenticated: false,
        user: null,
        items: [],
      });
    }

    const items = await getWishlistForUser(supabase, user);
    return NextResponse.json({
      authenticated: true,
      user: mapSupabaseUser(user),
      items,
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível carregar sua lista de desejos." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { error: "Autenticação necessária para salvar jogos na sua lista." },
        { status: 401 }
      );
    }

    const validation = validateWishlistGamePayload(body);
    if (!validation.valid || !validation.game) {
      return NextResponse.json(
        { error: validation.error ?? "Dados do jogo inválidos." },
        { status: 400 }
      );
    }

    const items = await addGameToWishlist(
      supabase,
      user,
      validation.game,
      validation.status
    );

    return NextResponse.json({ items }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao salvar jogo na lista.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  let body: { gameId?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const gameId = Number(body.gameId);
  if (!Number.isInteger(gameId) || gameId <= 0) {
    return NextResponse.json(
      { error: "Identificador do jogo inválido." },
      { status: 400 }
    );
  }

  if (!isValidWishlistStatus(body.status)) {
    return NextResponse.json(
      { error: "Status inválido para a lista de jogos." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { error: "Autenticação necessária para atualizar sua lista." },
        { status: 401 }
      );
    }

    const items = await updateWishlistGameStatus(
      supabase,
      user,
      gameId,
      body.status
    );

    return NextResponse.json({ items });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao atualizar status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  let gameId = Number(request.nextUrl.searchParams.get("gameId"));

  if (!Number.isInteger(gameId) || gameId <= 0) {
    try {
      const body = (await request.json()) as { gameId?: unknown };
      gameId = Number(body?.gameId);
    } catch {
      // ignora
    }
  }

  if (!Number.isInteger(gameId) || gameId <= 0) {
    return NextResponse.json(
      { error: "Identificador do jogo inválido." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { error: "Autenticação necessária para remover jogos da sua lista." },
        { status: 401 }
      );
    }

    const items = await removeGameFromWishlist(supabase, user, gameId);
    return NextResponse.json({ items });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao remover jogo da lista.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
