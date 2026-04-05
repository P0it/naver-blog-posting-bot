import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

const TOKENS_FILE = join(process.cwd(), ".tokens.json");

interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export function getNaverAuthUrl(): string {
  const clientId = process.env.NAVER_BLOG_CLIENT_ID;
  if (!clientId) {
    throw new Error("NAVER_BLOG_CLIENT_ID를 .env.local에 설정해주세요.");
  }

  const redirectUri = "http://localhost:3000/api/auth/callback";
  const state = Math.random().toString(36).substring(7);

  return `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;
}

export async function exchangeCode(code: string, state: string): Promise<TokenData> {
  const clientId = process.env.NAVER_BLOG_CLIENT_ID;
  const clientSecret = process.env.NAVER_BLOG_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("네이버 블로그 API 키를 .env.local에 설정해주세요.");
  }

  const params = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: clientId,
    client_secret: clientSecret,
    code,
    state,
  });

  const res = await fetch(
    `https://nid.naver.com/oauth2.0/token?${params}`
  );

  if (!res.ok) {
    throw new Error(`토큰 교환 실패: ${res.status}`);
  }

  const data = await res.json();

  if (data.error) {
    throw new Error(`OAuth 오류: ${data.error_description}`);
  }

  const tokenData: TokenData = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  writeFileSync(TOKENS_FILE, JSON.stringify(tokenData, null, 2));
  return tokenData;
}

export async function getAccessToken(): Promise<string | null> {
  if (!existsSync(TOKENS_FILE)) return null;

  try {
    const data: TokenData = JSON.parse(readFileSync(TOKENS_FILE, "utf-8"));

    // 만료 5분 전이면 갱신
    if (data.expiresAt - Date.now() < 5 * 60 * 1000) {
      const refreshed = await refreshToken(data.refreshToken);
      return refreshed.accessToken;
    }

    return data.accessToken;
  } catch {
    return null;
  }
}

async function refreshToken(refreshTokenValue: string): Promise<TokenData> {
  const clientId = process.env.NAVER_BLOG_CLIENT_ID;
  const clientSecret = process.env.NAVER_BLOG_CLIENT_SECRET;

  const params = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: clientId!,
    client_secret: clientSecret!,
    refresh_token: refreshTokenValue,
  });

  const res = await fetch(
    `https://nid.naver.com/oauth2.0/token?${params}`
  );

  const data = await res.json();

  if (data.error) {
    throw new Error(`토큰 갱신 실패: ${data.error_description}`);
  }

  const tokenData: TokenData = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || refreshTokenValue,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  writeFileSync(TOKENS_FILE, JSON.stringify(tokenData, null, 2));
  return tokenData;
}
