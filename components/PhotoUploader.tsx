"use client";

import { useState, useCallback } from "react";
import type { Photo } from "@/lib/types";

interface Props {
  onUpload: (photos: Photo[]) => void;
}

export default function PhotoUploader({ onUpload }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((f) =>
        f.type.startsWith("image/")
      );
      if (imageFiles.length === 0) return;

      setUploading(true);
      try {
        const formData = new FormData();
        imageFiles.forEach((f) => formData.append("photos", f));

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (data.photos) {
          onUpload(data.photos);
        }
      } catch {
        alert("사진 업로드에 실패했습니다.");
      } finally {
        setUploading(false);
      }
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) {
        uploadFiles(e.dataTransfer.files);
      }
    },
    [uploadFiles]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
        isDragging
          ? "border-green-500 bg-green-50"
          : "border-gray-300 hover:border-gray-400"
      }`}
    >
      {uploading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="w-5 h-5 border-2 border-gray-300 border-t-green-500 rounded-full animate-spin" />
          <span className="text-gray-600">업로드 중...</span>
        </div>
      ) : (
        <>
          <p className="text-gray-500 mb-2">
            사진을 드래그하거나 클릭하여 업로드
          </p>
          <p className="text-xs text-gray-400">
            파일명 규칙: 01_외관.jpg, 02_메뉴판.jpg ...
          </p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="photo-upload"
          />
          <label
            htmlFor="photo-upload"
            className="inline-block mt-3 px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors cursor-pointer"
          >
            파일 선택
          </label>
        </>
      )}
    </div>
  );
}
