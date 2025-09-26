# 자산 현황 대시보드 (비개발자용 초간단 안내)

이 폴더는 **웹 대시보드**를 바로 실행·배포할 수 있게 준비된 프로젝트입니다.
아래 3가지 방법 중 편한 걸로 진행하세요.

---

## A) 설치 없이, 웹에서 바로 실행 (가장 쉬움)

1) 웹 IDE(예: StackBlitz) 접속 → "Import Project" 또는 "Upload"로 이 ZIP 업로드  
2) 자동으로 화면이 뜨고, 코드 수정 시 즉시 반영됩니다.  
3) 공유(Share) 버튼으로 링크를 복사해 다른 사람과 바로 공유할 수 있습니다.

---

## B) 내 컴퓨터에서 실행

1) [Node.js LTS](https://nodejs.org) 설치 (이미 설치되어 있다면 생략)  
2) 터미널(명령 프롬프트)에서 이 폴더로 이동 후 아래 명령 실행:
   ```bash
   npm install
   npm run dev
   ```
   브라우저가 열리면 `http://localhost:5173` 주소에서 볼 수 있습니다.

---

## C) 웹에 올리기(배포)

### 방법 1: Netlify Drop (마우스로 폴더만 올리면 끝)
1) 터미널에서
   ```bash
   npm install
   npm run build
   ```
2) 프로젝트 안에 `dist` 폴더가 생깁니다.
3) Netlify Drop(검색해서 접속) 페이지에 `dist` 폴더를 **드래그 앤 드롭**하면 바로 URL이 발급됩니다.

### 방법 2: Vercel (GitHub 연동)
1) 이 프로젝트를 GitHub에 올립니다.
2) Vercel에서 "New Project" → GitHub에서 이 저장소 선택 → Framework는 Vite 자동 인식
3) Build Command: `npm run build`, Output Directory: `dist` 로 설정 → Deploy

---

## 데이터 바꾸는 법

- `src/App.jsx` 파일 상단의 `sampleHoldings`, `sampleLiabilities`, `sampleHistory` 배열을
  실제 값으로 수정하면 화면이 바로 반영됩니다.
- 통화 전환(KRW↔USD)은 고정 환율 예시(1 USD = 1350 KRW)로 되어 있습니다.
  실제 환율을 쓰려면 추후 API를 연결하세요.

---

## 자주 묻는 질문

- 화면에 한글 폰트가 이상해요 → 운영체제 기본 폰트를 사용합니다. Tailwind로 간단히 변경 가능합니다.
- 색/레이아웃을 바꾸고 싶어요 → Tailwind 클래스를 수정하세요. (예: `bg-white`, `rounded-2xl` 등)
