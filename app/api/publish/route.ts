import { NextRequest, NextResponse } from "next/server";
import { publishViaBrowser } from "@/lib/publisher";

export async function POST(request: NextRequest) {
  try {
    const { title, htmlContent, photos } = await request.json();

    if (!title || !htmlContent) {
      return NextResponse.json(
        { error: "제목과 내용을 입력해주세요." },
        { status: 400 }
      );
    }

    const result = await publishViaBrowser({
      title,
      htmlContent,
      photos: photos || [],
      headless: false, // Show browser so user can review
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "발행 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
