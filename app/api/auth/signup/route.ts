import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/src/utils/supabase/server";
import {
  mapSupabaseUser,
  sanitizeRedirectPath,
  translateSupabaseAuthError,
  validateSignupInput,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  let body: {
    name?: unknown;
    email?: unknown;
    password?: unknown;
    confirmPassword?: unknown;
    next?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const validation = validateSignupInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        error: "Revise os campos destacados para concluir o cadastro.",
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 }
    );
  }

  const nextPath = sanitizeRedirectPath(
    typeof body.next === "string" ? body.next : null,
    "/gerenciar"
  );
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    request.nextUrl.origin;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: validation.email,
      password: validation.password,
      options: {
        data: {
          display_name: validation.name,
        },
        emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(
          nextPath
        )}`,
      },
    });

    if (error) {
      const status = error.message.toLowerCase().includes("already") ? 409 : 400;
      return NextResponse.json(
        { error: translateSupabaseAuthError(error.message) },
        { status }
      );
    }

    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return NextResponse.json(
        {
          error: "Este e-mail já está cadastrado. Tente entrar na sua conta.",
          fieldErrors: {
            email: "Este e-mail já está em uso.",
          },
        },
        { status: 409 }
      );
    }

    if (data.session && data.user) {
      return NextResponse.json(
        {
          user: mapSupabaseUser(data.user),
          requiresEmailConfirmation: false,
          redirectTo: nextPath,
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        user: null,
        requiresEmailConfirmation: true,
        message:
          "Cadastro criado. Enviamos um link de confirmação para o seu e-mail antes do primeiro acesso.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro ao conectar com o serviço de autenticação." },
      { status: 500 }
    );
  }
}
