import { NextRequest, NextResponse } from "next/server";
import { searchPlace } from "@/lib/naver";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  if (!query || query.length < 2) {
    return NextResponse.json({ items: [] });
  }

  try {
    const results = await searchPlace(query);
    return NextResponse.json({ items: results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "검색 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
