import { NextResponse } from "next/server";
import { openLoginBrowser } from "@/lib/publisher";

export async function POST() {
  try {
    const result = await openLoginBrowser();
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "로그인 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
