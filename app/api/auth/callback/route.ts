import { NextRequest, NextResponse } from "next/server";
import { exchangeCode } from "@/lib/oauth";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const error = request.nextUrl.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/?authError=${encodeURIComponent(error)}`, request.url)
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      new URL("/?authError=missing_params", request.url)
    );
  }

  try {
    await exchangeCode(code, state);
    return NextResponse.redirect(new URL("/?authSuccess=true", request.url));
  } catch (err) {
    const message = err instanceof Error ? err.message : "인증 실패";
    return NextResponse.redirect(
      new URL(`/?authError=${encodeURIComponent(message)}`, request.url)
    );
  }
}
