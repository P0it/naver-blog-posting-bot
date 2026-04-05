"use client";

import type { PlaceInfo, Photo } from "@/lib/types";

interface Props {
  title: string;
  place: PlaceInfo;
  photos: Photo[];
  htmlContent: string;
}

export default function Preview({ title, place, photos, htmlContent }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Naver blog header mockup */}
      <div className="bg-green-500 px-4 py-2 flex items-center gap-2">
        <div className="w-3 h-3 bg-white rounded-full opacity-80" />
        <span className="text-white text-sm font-medium">NAVER Blog Preview</span>
      </div>

      <div className="p-6 naver-preview max-h-[calc(100vh-200px)] overflow-auto">
        {/* Title */}
        {title && (
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-200">
            {title}
          </h2>
        )}

        {/* Place info card */}
        {place.name && (
          <div className="place-info-card">
            <strong>{place.name}</strong>
            <div className="mt-2 space-y-1 text-sm">
              {(place.roadAddress || place.address) && (
                <div>📍 {place.roadAddress || place.address}</div>
              )}
              {place.phone && <div>📞 {place.phone}</div>}
              {place.businessHours && <div>🕐 {place.businessHours}</div>}
              {place.parking && <div>🅿️ {place.parking}</div>}
              {place.restroom && <div>🚻 {place.restroom}</div>}
            </div>
          </div>
        )}

        {/* Photos */}
        {photos.length > 0 && (
          <div className="my-4 space-y-4">
            {photos.map((photo) => (
              <div key={photo.id} className="text-center">
                <img
                  src={photo.url}
                  alt={photo.caption || photo.category}
                  className="inline-block max-w-full rounded"
                />
                {photo.caption && (
                  <p className="text-sm text-gray-500 mt-1">{photo.caption}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        {htmlContent && (
          <div
            className="mt-4"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        )}

        {/* Empty state */}
        {!title && !place.name && photos.length === 0 && !htmlContent && (
          <div className="text-center text-gray-400 py-20">
            <p className="text-4xl mb-4">📝</p>
            <p>장소를 검색하고 사진을 업로드하면</p>
            <p>여기에 미리보기가 표시됩니다</p>
          </div>
        )}
      </div>
    </div>
  );
}
