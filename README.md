# 네이버 블로그 리뷰 에디터

네이버 블로그 맛집/장소 리뷰를 자동화하는 웹 기반 에디터입니다.

## 기능

- **장소 검색**: 네이버 Local Search API로 장소 정보 자동완성
- **사진 업로드**: 드래그앤드롭으로 사진 업로드, 자동 리사이즈, 순서 변경
- **AI 리뷰 생성**: Ollama (로컬 LLM)로 자연스러운 리뷰 텍스트 생성
- **WYSIWYG 에디터**: TipTap 기반 리치 텍스트 에디터
- **실시간 미리보기**: 네이버 블로그 스타일 프리뷰
- **블로그 발행**: OAuth 인증 후 네이버 블로그에 직접 발행

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local` 파일을 열어 API 키를 입력합니다.

### 3. 네이버 API 키 발급

1. [네이버 개발자센터](https://developers.naver.com/) 접속
2. 애플리케이션 등록
3. **검색 API용**: 검색 > 지역 API 선택 → Client ID, Secret 발급
4. **블로그 API용**: 별도 앱 등록, 네이버 로그인 > 블로그 API 선택 → Client ID, Secret 발급
5. 발급받은 키를 `.env.local`에 입력

### 4. Ollama 설치 (AI 리뷰 생성용)

```bash
# Ollama 설치 (https://ollama.ai)
curl -fsSL https://ollama.ai/install.sh | sh

# 모델 다운로드
ollama pull llama3.1:8b
```

### 5. 실행

```bash
npm run dev
```

http://localhost:3000 에서 에디터를 사용할 수 있습니다.

## 사용법

1. 장소명 검색 → 정보 자동완성
2. 누락 정보 수동 입력 (영업시간, 주차 등)
3. 사진 드래그앤드롭 업로드 (파일명: `01_외관.jpg`, `02_음식.jpg` ...)
4. "AI 리뷰 생성" 클릭 → 자동 리뷰 텍스트 생성
5. WYSIWYG 에디터에서 수정
6. 미리보기 확인 후 "발행" 클릭

## 사진 파일명 규칙

```
01_외관.jpg      # 순서_카테고리.확장자
02_메뉴판.jpg
03_음식1.jpg
04_내부.jpg
```

순서 번호로 정렬되며, 카테고리명이 자동으로 캡션 힌트로 사용됩니다.

## 기술 스택

- Next.js 14+ (App Router)
- React + Tailwind CSS
- TipTap (WYSIWYG 에디터)
- sharp (이미지 처리)
- Ollama (로컬 LLM)
- 네이버 Open API
