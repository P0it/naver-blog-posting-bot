import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/oauth";
import { publishToBlog } from "@/lib/naver";

export async function POST(request: NextRequest) {
  try {
    const { title, htmlContent } = await request.json();

    if (!title || !htmlContent) {
      return NextResponse.json(
        { error: "제목과 내용을 입력해주세요." },
        { status: 400 }
      );
    }

    const token = await getAccessToken();
    if (!token) {
      return NextResponse.json(
        { error: "네이버 로그인이 필요합니다.", needAuth: true },
        { status: 401 }
      );
    }

    const result = await publishToBlog(token, title, htmlContent);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "발행 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
