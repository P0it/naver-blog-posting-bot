"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import PlaceSearch from "@/components/PlaceSearch";
import PlaceInfoCard from "@/components/PlaceInfoCard";
import PhotoUploader from "@/components/PhotoUploader";
import PhotoGrid from "@/components/PhotoGrid";
import Preview from "@/components/Preview";
import GenerateButton from "@/components/GenerateButton";
import PublishButton from "@/components/PublishButton";
import type { PlaceInfo, Photo } from "@/lib/types";

// TipTap must be loaded client-side only
const Editor = dynamic(() => import("@/components/Editor"), { ssr: false });

const emptyPlace: PlaceInfo = {
  name: "",
  address: "",
  roadAddress: "",
  phone: "",
  category: "",
  description: "",
  link: "",
  mapLink: "",
  businessHours: "",
  parking: "",
  restroom: "",
};

export default function Home() {
  const [place, setPlace] = useState<PlaceInfo>(emptyPlace);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [title, setTitle] = useState("");
  const [editorContent, setEditorContent] = useState("");

  const handlePlaceSelect = useCallback((selected: PlaceInfo) => {
    setPlace(selected);
    setTitle(`${selected.name} 방문 후기`);
  }, []);

  const handlePhotoUpload = useCallback((newPhotos: Photo[]) => {
    setPhotos((prev) => {
      const all = [...prev, ...newPhotos];
      return all.map((p, i) => ({ ...p, order: i + 1 }));
    });
  }, []);

  const handleAIGenerated = useCallback((html: string) => {
    setEditorContent(html);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-green-600">
            네이버 블로그 리뷰 에디터
          </h1>
          <div className="flex items-center gap-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="포스트 제목"
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 w-64"
            />
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Place search - full width */}
        <div className="mb-6">
          <PlaceSearch onSelect={handlePlaceSelect} />
        </div>

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Editor side */}
          <div className="space-y-6">
            {/* Place info */}
            <PlaceInfoCard place={place} onChange={setPlace} />

            {/* Photo upload */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                사진 업로드
              </h3>
              <PhotoUploader onUpload={handlePhotoUpload} />
              <div className="mt-3">
                <PhotoGrid photos={photos} onChange={setPhotos} />
              </div>
            </div>

            {/* AI Generate */}
            <GenerateButton
              place={place}
              photos={photos}
              onGenerated={handleAIGenerated}
            />

            {/* WYSIWYG Editor */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                리뷰 작성
              </h3>
              <Editor content={editorContent} onChange={setEditorContent} />
            </div>

            {/* Publish */}
            <PublishButton
              title={title}
              htmlContent={buildFinalHtml(place, photos, editorContent)}
              disabled={!title || !editorContent}
            />
          </div>

          {/* Right: Preview */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <Preview
              title={title}
              place={place}
              photos={photos}
              htmlContent={editorContent}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function buildFinalHtml(
  place: PlaceInfo,
  _photos: Photo[],
  content: string
): string {
  let html =
    '<div style="font-family:Malgun Gothic,맑은 고딕,sans-serif;font-size:15px;line-height:1.8;color:#333">';

  // Place info card
  if (place.name) {
    html += `
    <div style="border:1px solid #e0e0e0;border-radius:8px;padding:16px;margin:20px 0;background:#fafafa">
      <strong style="font-size:18px;color:#03c75a">${place.name}</strong>
      <div style="margin-top:8px;font-size:14px">`;

    if (place.roadAddress || place.address)
      html += `<div>📍 ${place.roadAddress || place.address}</div>`;
    if (place.phone) html += `<div>📞 ${place.phone}</div>`;
    if (place.businessHours) html += `<div>🕐 ${place.businessHours}</div>`;
    if (place.parking) html += `<div>🅿️ ${place.parking}</div>`;
    if (place.restroom) html += `<div>🚻 ${place.restroom}</div>`;

    html += `</div></div>`;
  }

  // Content
  html += content;
  html += "</div>";

  return html;
}
