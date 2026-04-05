"use client";

import { useState } from "react";

interface Props {
  title: string;
  htmlContent: string;
  disabled: boolean;
}

export default function PublishButton({ title, htmlContent, disabled }: Props) {
  const [publishing, setPublishing] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleLogin = async () => {
    setLoggingIn(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/naver", { method: "POST" });
      const data = await res.json();
      setStatus({
        type: data.success ? "success" : "error",
        message: data.message,
      });
    } catch {
      setStatus({ type: "error", message: "로그인 요청 실패" });
    } finally {
      setLoggingIn(false);
    }
  };

  const handlePublish = async () => {
    if (!title.trim()) {
      setStatus({ type: "error", message: "제목을 입력해주세요." });
      return;
    }
    if (!htmlContent.trim()) {
      setStatus({ type: "error", message: "내용을 작성해주세요." });
      return;
    }

    setPublishing(true);
    setStatus(null);

    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, htmlContent }),
      });

      const data = await res.json();
      setStatus({
        type: data.success ? "success" : "error",
        message: data.message,
      });
    } catch {
      setStatus({ type: "error", message: "발행 요청 실패" });
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyHtml = async () => {
    try {
      // Copy rich text (HTML) to clipboard
      const blob = new Blob([htmlContent], { type: "text/html" });
      const plainBlob = new Blob(
        [htmlContent.replace(/<[^>]*>/g, "")],
        { type: "text/plain" }
      );
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": blob,
          "text/plain": plainBlob,
        }),
      ]);
      setCopied(true);
      setStatus({
        type: "info",
        message:
          "HTML이 클립보드에 복사되었습니다. 네이버 블로그 에디터에 붙여넣기(Ctrl+V) 하세요.",
      });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback: copy plain text
      try {
        await navigator.clipboard.writeText(htmlContent);
        setCopied(true);
        setStatus({
          type: "info",
          message: "텍스트가 클립보드에 복사되었습니다.",
        });
        setTimeout(() => setCopied(false), 3000);
      } catch {
        setStatus({ type: "error", message: "클립보드 복사 실패" });
      }
    }
  };

  return (
    <div className="space-y-3 border-t border-gray-200 pt-4">
      <h3 className="text-sm font-medium text-gray-700">발행</h3>

      {/* Method 1: Playwright auto-publish */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <button
            onClick={handleLogin}
            disabled={loggingIn}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              loggingIn
                ? "bg-gray-200 text-gray-400"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {loggingIn ? "브라우저 열림..." : "네이버 로그인"}
          </button>
          <button
            onClick={handlePublish}
            disabled={disabled || publishing}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1.5 ${
              disabled || publishing
                ? "bg-gray-200 text-gray-400"
                : "bg-green-500 text-white hover:bg-green-600"
            }`}
          >
            {publishing ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                발행 중...
              </>
            ) : (
              "자동 발행"
            )}
          </button>
        </div>
        <p className="text-xs text-gray-400">
          Playwright로 네이버 블로그에 자동 입력합니다. 브라우저가 열리면 확인 후 발행하세요.
        </p>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <div className="flex-1 h-px bg-gray-200" />
        또는
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Method 2: Clipboard copy */}
      <button
        onClick={handleCopyHtml}
        disabled={disabled}
        className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors ${
          disabled
            ? "bg-gray-200 text-gray-400"
            : copied
            ? "bg-blue-100 text-blue-700"
            : "bg-blue-50 text-blue-600 hover:bg-blue-100"
        }`}
      >
        {copied ? "복사됨!" : "HTML 클립보드에 복사"}
      </button>
      <p className="text-xs text-gray-400">
        복사 후 네이버 블로그 에디터에서 Ctrl+V로 붙여넣으세요.
      </p>

      {/* Status message */}
      {status && (
        <p
          className={`text-sm text-center py-2 px-3 rounded ${
            status.type === "error"
              ? "bg-red-50 text-red-600"
              : status.type === "success"
              ? "bg-green-50 text-green-600"
              : "bg-blue-50 text-blue-600"
          }`}
        >
          {status.message}
        </p>
      )}
    </div>
  );
}
