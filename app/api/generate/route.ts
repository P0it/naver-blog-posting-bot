import { NextRequest } from "next/server";
import { generateReview } from "@/lib/ollama";
import type { PlaceInfo, Photo } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { place, photos } = (await request.json()) as {
      place: PlaceInfo;
      photos: Photo[];
    };

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of generateReview(place, photos)) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (error) {
          const msg = error instanceof Error ? error.message : "생성 오류";
          controller.enqueue(encoder.encode(`\n\n[오류: ${msg}]`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "생성 오류";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
