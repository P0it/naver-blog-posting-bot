"use client";

import { useState } from "react";
import type { PlaceInfo, Photo } from "@/lib/types";

interface Props {
  place: PlaceInfo;
  photos: Photo[];
  onGenerated: (text: string) => void;
}

export default function GenerateButton({ place, photos, onGenerated }: Props) {
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!place.name) {
      alert("먼저 장소를 검색해주세요.");
      return;
    }

    setGenerating(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ place, photos }),
      });

      if (!res.ok) {
        throw new Error("리뷰 생성에 실패했습니다.");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("스트림을 읽을 수 없습니다.");

      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        // Update progressively — convert newlines to <br> and [사진N] to img tags
        onGenerated(convertToHtml(fullText, photos));
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "생성 오류";
      alert(msg + "\n\nOllama가 실행 중인지 확인해주세요.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <button
      onClick={handleGenerate}
      disabled={generating || !place.name}
      className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
        generating
          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
          : place.name
          ? "bg-purple-500 text-white hover:bg-purple-600"
          : "bg-gray-200 text-gray-400 cursor-not-allowed"
      }`}
    >
      {generating ? (
        <>
          <div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin" />
          AI 리뷰 생성 중...
        </>
      ) : (
        <>🤖 AI 리뷰 생성 (Ollama)</>
      )}
    </button>
  );
}

function convertToHtml(text: string, photos: Photo[]): string {
  let html = text;

  // Replace [사진N] markers with actual photo HTML
  photos.forEach((photo, i) => {
    const marker = `[사진${i + 1}]`;
    const imgHtml = `<div style="text-align:center;margin:16px 0"><img src="${photo.url}" alt="${photo.caption || photo.category}" style="max-width:100%;border-radius:4px"></div>`;
    html = html.replace(marker, imgHtml);
  });

  // Convert double newlines to paragraphs
  html = html
    .split("\n\n")
    .map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`)
    .join("");

  return html;
}
