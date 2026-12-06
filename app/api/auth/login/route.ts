import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/src/utils/supabase/server";
import {
  mapSupabaseUser,
  sanitizeRedirectPath,
  translateSupabaseAuthError,
  validateLoginInput,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  let body: { email?: unknown; password?: unknown; next?: unknown };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const validation = validateLoginInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        error: "Revise os campos destacados para entrar.",
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: validation.email,
      password: validation.password,
    });

    if (error || !data.user) {
      const message = error
        ? translateSupabaseAuthError(error.message)
        : "E-mail ou senha inválidos.";
      const status =
        error?.message.toLowerCase().includes("email not confirmed") ? 403 : 401;

      return NextResponse.json({ error: message }, { status });
    }

    const nextPath = sanitizeRedirectPath(
      typeof body.next === "string" ? body.next : null,
      "/gerenciar"
    );

    return NextResponse.json({
      user: mapSupabaseUser(data.user),
      redirectTo: nextPath,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao conectar com o serviço de autenticação." },
      { status: 500 }
    );
  }
}
