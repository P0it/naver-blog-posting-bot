"use client";

import type { PlaceInfo } from "@/lib/types";

interface Props {
  place: PlaceInfo;
  onChange: (place: PlaceInfo) => void;
}

function EditableField({
  label,
  icon,
  value,
  field,
  placeholder,
  onChange,
}: {
  label: string;
  icon: string;
  value: string;
  field: keyof PlaceInfo;
  placeholder: string;
  onChange: (field: keyof PlaceInfo, value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 py-1.5">
      <span className="text-base w-5 text-center">{icon}</span>
      <span className="text-sm text-gray-500 w-16 shrink-0">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={placeholder}
        className="flex-1 text-sm px-2 py-1 border border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none rounded transition-colors bg-transparent"
      />
    </div>
  );
}

export default function PlaceInfoCard({ place, onChange }: Props) {
  const handleFieldChange = (field: keyof PlaceInfo, value: string) => {
    onChange({ ...place, [field]: value });
  };

  if (!place.name) return null;

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      <h3 className="text-lg font-bold text-green-600 mb-3">{place.name}</h3>

      <div className="space-y-0.5">
        <EditableField
          label="주소"
          icon="📍"
          value={place.roadAddress || place.address}
          field="roadAddress"
          placeholder="주소"
          onChange={handleFieldChange}
        />
        <EditableField
          label="전화"
          icon="📞"
          value={place.phone}
          field="phone"
          placeholder="전화번호"
          onChange={handleFieldChange}
        />
        <EditableField
          label="영업시간"
          icon="🕐"
          value={place.businessHours}
          field="businessHours"
          placeholder="예: 11:00~21:00 (월요일 휴무)"
          onChange={handleFieldChange}
        />
        <EditableField
          label="주차"
          icon="🅿️"
          value={place.parking}
          field="parking"
          placeholder="예: 건물 지하주차장 2시간 무료"
          onChange={handleFieldChange}
        />
        <EditableField
          label="화장실"
          icon="🚻"
          value={place.restroom}
          field="restroom"
          placeholder="예: 매장 내부 / 건물 공용"
          onChange={handleFieldChange}
        />
      </div>

      {place.category && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">카테고리: {place.category}</span>
        </div>
      )}
    </div>
  );
}
