import { NextResponse } from "next/server";
import { createClient } from "@/src/utils/supabase/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return NextResponse.json(
        { error: "Não foi possível encerrar a sessão." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Erro ao encerrar a sessão." },
      { status: 500 }
    );
  }
}
