"use client";

import { useState } from "react";

interface Props {
  title: string;
  htmlContent: string;
  disabled: boolean;
}

export default function PublishButton({ title, htmlContent, disabled }: Props) {
  const [publishing, setPublishing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handlePublish = async () => {
    if (!title.trim()) {
      alert("제목을 입력해주세요.");
      return;
    }
    if (!htmlContent.trim()) {
      alert("내용을 작성해주세요.");
      return;
    }

    const confirmed = confirm("네이버 블로그에 발행하시겠습니까?");
    if (!confirmed) return;

    setPublishing(true);
    setStatus(null);

    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, htmlContent }),
      });

      const data = await res.json();

      if (data.needAuth) {
        // Redirect to Naver OAuth
        window.location.href = "/api/auth/naver";
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "발행 실패");
      }

      setStatus("발행 완료!");
      if (data.postUrl) {
        window.open(data.postUrl, "_blank");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "발행 오류";
      setStatus(`오류: ${msg}`);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div>
      <button
        onClick={handlePublish}
        disabled={disabled || publishing}
        className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
          disabled || publishing
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-green-500 text-white hover:bg-green-600"
        }`}
      >
        {publishing ? (
          <>
            <div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin" />
            발행 중...
          </>
        ) : (
          <>📤 네이버 블로그에 발행</>
        )}
      </button>

      {status && (
        <p
          className={`mt-2 text-sm text-center ${
            status.startsWith("오류") ? "text-red-500" : "text-green-600"
          }`}
        >
          {status}
        </p>
      )}
    </div>
  );
}
