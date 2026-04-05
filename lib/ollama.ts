import type { PlaceInfo, Photo } from "./types";
import { readFileSync } from "fs";
import { join } from "path";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3.1:8b";

function loadStyleSample(): string {
  try {
    return readFileSync(
      join(process.cwd(), "style_samples", "sample1.txt"),
      "utf-8"
    );
  } catch {
    return "";
  }
}

export function buildReviewPrompt(place: PlaceInfo, photos: Photo[]): string {
  const styleSample = loadStyleSample();
  const photoList = photos
    .map((p, i) => `${i + 1}. ${p.caption || p.category || p.file}`)
    .join("\n");

  return `당신은 네이버 블로그에 맛집/장소 리뷰를 쓰는 한국인 블로거입니다.
아래 정보를 바탕으로 자연스럽고 사람 냄새 나는 블로그 리뷰를 작성해주세요.

## 규칙
- 반말+존댓말 혼합 (친근한 블로거 말투)
- "소개해 드리겠습니다", "추천드립니다" 같은 딱딱한 표현 금지
- 이모티콘이나 ㅎㅎ, ㅋㅋ 같은 표현 자연스럽게 사용
- 사진 순서에 맞춰서 글을 작성
- 각 사진에 대해 2~4문장 정도로 설명
- 총 500~800자 정도

## 말투 참고
${styleSample}

## 장소 정보
- 이름: ${place.name}
- 주소: ${place.roadAddress || place.address}
- 카테고리: ${place.category}
- 전화: ${place.phone}
- 영업시간: ${place.businessHours || "정보 없음"}
- 주차: ${place.parking || "정보 없음"}
- 화장실: ${place.restroom || "정보 없음"}

## 사진 목록 (순서대로)
${photoList}

위 정보를 바탕으로 블로그 리뷰 본문만 작성해주세요. HTML 태그 없이 순수 텍스트로 작성해주세요.
각 사진 구간을 [사진1], [사진2] 등으로 표시해주세요.`;
}

export async function* generateReview(
  place: PlaceInfo,
  photos: Photo[]
): AsyncGenerator<string> {
  const prompt = buildReviewPrompt(place, photos);

  const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: true,
    }),
  });

  if (!res.ok) {
    throw new Error(`Ollama 연결 실패: ${res.status}. Ollama가 실행 중인지 확인해주세요.`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("스트림을 읽을 수 없습니다.");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const json = JSON.parse(line);
        if (json.response) {
          yield json.response;
        }
      } catch {
        // skip malformed lines
      }
    }
  }
}
