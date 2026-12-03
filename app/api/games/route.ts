import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_PAGE_SIZE, fetchRawgGames } from "@/lib/rawg";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const parsedPage = Number(searchParams.get("page") ?? "1");
  const parsedPageSize = Number(
    searchParams.get("pageSize") ?? String(DEFAULT_PAGE_SIZE)
  );

  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const pageSize =
    Number.isFinite(parsedPageSize) && parsedPageSize > 0 && parsedPageSize <= 40
      ? parsedPageSize
      : DEFAULT_PAGE_SIZE;

  const category = searchParams.get("category") ?? "Todos";
  const search = searchParams.get("search") ?? "";

  try {
    const result = await fetchRawgGames({
      page,
      pageSize,
      category,
      search,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Não foi possível carregar os jogos da RAWG.";

    return NextResponse.json({ error: message }, { status: 502 });
  }
}
