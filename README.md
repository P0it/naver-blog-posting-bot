# 네이버 블로그 리뷰 에디터

네이버 블로그 맛집/장소 리뷰를 자동화하는 웹 기반 에디터입니다.

## 기능

- **장소 검색**: 네이버 Local Search API로 장소 정보 자동완성 (이름, 주소, 전화, 카테고리)
- **사진 업로드**: 드래그앤드롭으로 사진 업로드, 자동 리사이즈, 순서 변경
- **AI 리뷰 생성**: Ollama (로컬 LLM)로 자연스러운 리뷰 텍스트 생성
- **WYSIWYG 에디터**: TipTap 기반 리치 텍스트 에디터
- **실시간 미리보기**: 네이버 블로그 스타일 프리뷰
- **블로그 발행**: Playwright 자동 발행 또는 클립보드 복사 후 수동 붙여넣기

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
npx playwright install chromium
```

### 2. 환경변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local` 파일을 열어 네이버 API 키를 입력합니다.

### 3. 네이버 API 키 발급

1. [네이버 개발자센터](https://developers.naver.com/) 접속
2. 애플리케이션 등록
3. 검색 > **지역** API 선택 → Client ID, Secret 발급
4. 발급받은 키를 `.env.local`에 입력

> 참고: 블로그 글쓰기 API는 2020년에 종료되어, Playwright 브라우저 자동화로 발행합니다.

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

1. 장소명 검색 → 정보 자동완성 (이름, 주소, 전화, 카테고리)
2. 누락 정보 수동 입력 (영업시간, 주차, 화장실 등)
3. 사진 드래그앤드롭 업로드 (파일명: `01_외관.jpg`, `02_음식.jpg` ...)
4. "AI 리뷰 생성" 클릭 → 자동 리뷰 텍스트 생성
5. WYSIWYG 에디터에서 수정
6. 미리보기 확인

### 발행 방법 (2가지)

**방법 1: Playwright 자동 발행**
1. "네이버 로그인" 클릭 → 열리는 브라우저에서 네이버 로그인 (최초 1회)
2. "자동 발행" 클릭 → 브라우저가 자동으로 블로그 에디터에 내용 입력
3. 내용 확인 후 발행 버튼 클릭

**방법 2: 클립보드 복사**
1. "HTML 클립보드에 복사" 클릭
2. 네이버 블로그 에디터 열기
3. Ctrl+V로 내용 붙여넣기

## 사진 파일명 규칙

```
01_외관.jpg      # 순서_카테고리.확장자
02_메뉴판.jpg
03_음식1.jpg
04_내부.jpg
```

순서 번호로 정렬되며, 카테고리명이 자동으로 캡션 힌트로 사용됩니다.

## 기술 스택

- Next.js (App Router, TypeScript)
- React + Tailwind CSS
- TipTap (WYSIWYG 에디터)
- sharp (이미지 처리)
- Playwright (브라우저 자동화)
- Ollama (로컬 LLM)
- 네이버 Local Search API
