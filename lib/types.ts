export interface PlaceInfo {
  name: string;
  address: string;
  roadAddress: string;
  phone: string;
  category: string;
  description: string;
  link: string;
  mapLink: string;
  businessHours: string;
  parking: string;
  restroom: string;
}

export interface Photo {
  id: string;
  file: string;        // filename
  url: string;         // served URL (public/uploads/...)
  caption: string;
  category: string;    // parsed from filename (외관, 음식, etc.)
  order: number;
}

export interface BlogPost {
  title: string;
  htmlContent: string;
  photos: Photo[];
  place: PlaceInfo;
}

export interface OllamaResponse {
  model: string;
  response: string;
  done: boolean;
}
