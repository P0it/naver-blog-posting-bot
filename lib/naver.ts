import type { PlaceInfo } from "./types";

const SEARCH_API_URL = "https://openapi.naver.com/v1/search/local.json";

export async function searchPlace(query: string): Promise<PlaceInfo[]> {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("NAVER_CLIENT_ID와 NAVER_CLIENT_SECRET을 .env.local에 설정해주세요.");
  }

  const params = new URLSearchParams({
    query,
    display: "5",
    sort: "random",
  });

  const res = await fetch(`${SEARCH_API_URL}?${params}`, {
    headers: {
      "X-Naver-Client-Id": clientId,
      "X-Naver-Client-Secret": clientSecret,
    },
  });

  if (!res.ok) {
    throw new Error(`네이버 검색 API 오류: ${res.status}`);
  }

  const data = await res.json();

  return data.items.map((item: Record<string, string>) => ({
    name: stripHtml(item.title),
    address: item.address || "",
    roadAddress: item.roadAddress || "",
    phone: item.telephone || "",
    category: item.category || "",
    description: item.description || "",
    link: item.link || "",
    mapLink: item.mapx && item.mapy
      ? `https://map.naver.com/v5/search/${encodeURIComponent(stripHtml(item.title))}`
      : "",
    businessHours: "",
    parking: "",
    restroom: "",
  }));
}

function stripHtml(str: string): string {
  return str.replace(/<[^>]*>/g, "");
}

export async function publishToBlog(
  token: string,
  title: string,
  content: string
): Promise<{ postUrl: string }> {
  const res = await fetch("https://openapi.naver.com/blog/writePost.json", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ title, contents: content }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`블로그 발행 실패: ${res.status} - ${error}`);
  }

  return res.json();
}
