import { NextResponse } from "next/server";
import { getNaverAuthUrl } from "@/lib/oauth";

export async function GET() {
  try {
    const authUrl = getNaverAuthUrl();
    return NextResponse.redirect(authUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : "인증 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
