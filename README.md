# 🥄 숟가락 칼로리 — 프로토타입 (v0.7)

사진 속 **숟가락·젓가락·카드**를 자로 삼아 그릇 크기와 담긴 양을 추정하고, 그 양에 맞춰 **칼로리와 탄단지**를 계산하는 모바일 웹앱입니다.
아이폰 사파리에서 **홈 화면에 추가**하면 주소창 없이 네이티브 앱처럼 열리는 **PWA**(Progressive Web App)입니다. 빌드 도구도 서버도 필요 없는 정적 파일 묶음입니다.

- 실행 파일: `apps/spoon-calorie/index.html` (예시 사진 내장)
- PWA 구성: `manifest.webmanifest` · `sw.js` · `icon-192.png` · `icon-512.png` · `apple-touch-icon.png`
- 미리보기: `preview.png` (분석 화면 · 결과 화면), `preview-today.png` (오늘의 식단), `icon-preview.png` (아이콘 크기별)

---

## 1. 실행 방법

| 상황 | 방법 |
| --- | --- |
| PC | `index.html`을 Chrome/Edge/Safari로 그냥 열기 |
| 폰에서 바로 | 파일을 폰으로 보낸 뒤 Safari/Chrome으로 열기 |
| 홈 화면 앱(PWA) | 아래 1-1 참고 — 주소가 `https://`(또는 `localhost`)여야 합니다 |
| 로컬 서버 | `cd apps/spoon-calorie && python3 -m http.server 8000` → `http://localhost:8000` |
| 배포 | 이 폴더의 파일 5개(`index.html`, `manifest.webmanifest`, `sw.js`, 아이콘 3개)를 통째로 Netlify Drop·Vercel·Cloudflare Pages·GitHub Pages에 올리면 끝 |

> **AI 분석이나 홈 화면 앱으로 쓰려면 `file://`로 열지 말고 로컬 서버나 배포된 주소로 열어 주세요.** `file://`에서는 브라우저가 요청을 `Origin: null`로 보내 Gemini·OpenAI가 CORS로 막고, 서비스 워커도 등록되지 않습니다(앱 자체는 그대로 동작).

### 1-1. 아이폰 홈 화면에 추가하기

1. 사파리로 배포된 주소(https)를 연다.
2. 하단 **공유** → **홈 화면에 추가**.
3. 이름은 `숟가락칼로리`로 들어가고, 아이콘은 오렌지 바탕의 그릇·숟가락 아이콘이 쓰인다.
4. 홈 화면에서 열면 주소창·탭바 없이 전체 화면(standalone)으로 뜨고, 한 번 연 뒤에는 **오프라인에서도 열린다**.

- `file://`, 사설 IP의 `http://` 주소에서는 서비스 워커가 등록되지 않아 홈 화면 앱·오프라인 캐시가 동작하지 않는다. `localhost`나 `https://`(Netlify·Vercel 등)를 쓴다.
- 기록은 사파리와 같은 저장소(`localStorage`)에 남으므로, 이후 주소가 바뀌지 않는 한 홈 화면 앱에서도 그대로 이어진다.

---

## 2. 화면과 기능

### 분석 (첫 화면)
- **사진 찍기** — `<input type="file" accept="image/*" capture="environment">`로 카메라가 바로 열립니다.
- **앨범에서 고르기 / 드래그&드롭** — 갤러리 선택, PC에서는 끌어다 놓기.
- **예시로 체험하기** — 내장 예시 사진(호박죽 + 숟가락·젓가락)으로 바로 결과 확인.
- **기준 물체 선택** — 한식 숟가락(머리 폭 ~4cm) · 스테인리스 젓가락(~21cm) · 신용카드(8.5×5.4cm).
- 화면 아래에 현재 모드(데모/AI)가 표시됩니다.

### 분석 결과
- 사진 위에 **기준 물체 · 그릇 크기** 태그, 신뢰도, 데모/AI 배지.
- **예상 섭취량(kcal)** 과 무게(g).
- **목표 맞춤 코멘트** — 설정에서 고른 목표(**감량 / 유지 / 증량**)에 맞춰 사진 속 음식에서 무엇을 얼마나 덜거나 더하면 좋을지 안내합니다. 데모 모드는 음식 사전 12종 각각에 목표별 코멘트가 있고, AI 모드는 분석할 때 목표와 하루 목표 칼로리를 프롬프트로 전달해 `coach_tip`을 받아 옵니다. 양 보정·그릇 크기를 바꾸면 지금 양과 한 끼 권장량(하루 목표 ÷ 3)을 비교한 코멘트도 함께 바뀝니다.
- **일반 앱과 비교** — 같은 사진을 '1인분'으로 잡았을 때와 숟가락 기준으로 보정했을 때를 나란히.
- **양 보정** — 반 그릇(0.5×) / 보통(1.0×) / 수북함(1.3×), 그릇 크기 소(10cm)·중(14cm)·대(19cm)를 누르면 **무게·칼로리·탄단지가 즉시 재계산**됩니다.
- **영양 구성** — 탄수화물·단백질·지방(g)과 칼로리 비율.
- **오늘 식단에 추가** — 썸네일과 함께 저장하고 오늘 탭으로 이동. 음식 사진은 긴 변 최대 900px·JPEG 품질 0.8로 줄여 **IndexedDB**(`spoon-calorie-db` · store `photos`, key `entry.id`)에 보관하므로, 분석 화면을 지나거나 앱을 다시 열어도 사진이 남습니다(`entry.hasPhoto = true`). 기록을 지우면 사진도 함께 지워집니다.
- **인스타 챌린지 카드 만들기** — 결과를 인스타그램 피드 비율(**1080×1350, 4:5**) 감성 카드 이미지로 만들어 모달에서 미리 봅니다.
  - **오늘 먹은 사진을 겹쳐진 폴라로이드 콜라주로** 그립니다(v0.7). 은은한 미색/린넨 바탕(`#ECE5D8`) 위에 흰 인화지·부드러운 그림자·손글씨(`Nanum Pen Script`, 폴백 `Gaegu → cursive → sans-serif`) 메모 감성은 그대로입니다.
    - **사진 1장** — 기존과 같은 클래식 단일 폴라로이드 프레임(위·좌·우 여백 46px, 아래 여백 넉넉) 안에 가로 꽉 찬 음식 사진(876×758 · 모서리 6px · 은은한 안쪽 음영 · 중앙 크롭)을 올립니다.
    - **사진 2장** — 두 장의 폴라로이드 인화지(정사각 사진 + 흰 테두리)가 `-4°`, `+3.5°`로 살짝 반대로 기울어져 약 40% 겹칩니다.
    - **사진 3~4장** — 3장은 `-5° / +2.5° / +4.5°` 부채꼴로, 4장은 `-4.5° ~ +3.5°`의 2×2 콜라주로 자연스럽게 포개집니다. 사진이 5장 이상이면 **최신 4장**만 사용하고 `+N` 표기는 넣지 않습니다.
    - 사진 위에는 글자·배지·무게·비교·코멘트를 올리지 않습니다. 사진은 오늘 기록의 `entry.id`로 IndexedDB에서 되살리고, 사진이 없는 기록은 168px 썸네일로 대체합니다.
  - 아래 메모에는 작은 상단 메모 `#내숟가락챌린지 · Day 01`(기록이 남은 날짜 수, 직접 수정 가능)과 날짜 `2026.12.23`(은은한 잉크색 `#8D8276`), 메인 손글씨 **메뉴 요약 + 오늘 총 kcal** — 1끼 `호박죽`, 2끼 `호박죽 · 샐러드`, 3끼 이상 `호박죽 · 샐러드 외 1끼` + `1,420 kcal`(진한 잉크 `#2A241F` · 포인트 `#B85627`, 메뉴 아래 옅은 펜 밑줄), 챌린지 %, 최하단 아주 작은 `숟가락 칼로리` 브랜드를 배치합니다. 요약이 길면 글자 크기를 줄여 한 줄에 맞춥니다.
  - 칼로리 지표는 **Day 1**이면 `1일차 섭취 71%` 한 칸(오늘 섭취량 ÷ 하루 적정 칼로리 × 100, 보조 표기 `(1,420 / 2,000 kcal)`), **Day 2 이상**이면 `오늘 71%`와 `N일 누적 68%`(최근 N일 섭취 합계 ÷ 하루 적정 × N × 100) 두 칸을 각각의 보조 표기 `(1,420 / 2,000 kcal)` · `(9,520 / 14,000 kcal)`와 손으로 그은 듯한 얇은 진행 바와 함께 나란히 보여 줍니다. Day 입력칸을 바꾸면(1 → 2 → 7일차) 즉시 그 일수 기준 누적으로 다시 그려집니다.
  - 오늘 섭취량은 `state.entries`의 오늘 기록 합계에, 아직 오늘 식단에 담기지 않은 현재 분석 음식(`p.kcal`)을 더해 계산합니다(`analysis.entryId`로 이미 담긴 기록은 중복 합산하지 않음). 퍼센트는 1% 미만이면 소수점 1자리(예: `0.8%`), 1% 이상이면 반올림 정수(예: `6%`)로 표기합니다.
  - **이미지 저장**은 `<canvas>`를 PNG로 내려받고(파일명 `spoon-challenge-day01.png`), **공유하기**는 `navigator.share` 파일 공유를 지원하지 않는 브라우저에서 자동으로 PNG 저장으로 넘어갑니다.
  - 손글씨 폰트는 `<head>`에서 Google Fonts(`Gaegu`, `Nanum Pen Script`)로 불러오고, `renderChallengeCard()`가 캔버스를 그리기 전에 카드에 적힐 글자의 폰트 서브셋 로드와 `document.fonts.ready`를 기다린 뒤 그립니다(오프라인·차단 시 짧은 타임아웃 후 시스템 `cursive → sans-serif`로 폴백해 그대로 저장됩니다). 글자 폭을 재는 `wrapText()`로 줄을 나눠 잘리지 않게 배치합니다.

### 오늘의 식단
- 목표 대비 **진행률 링**(초과하면 빨간색), 남은/초과 칼로리, 탄단지 합계.
- **오늘 챌린지 카드 만들기** — 분석 직후 기회를 놓치거나 앱을 다시 열어도, 오늘 먹은 기록(IndexedDB 사진 포함)으로 언제든 챌린지 카드를 만들어 저장·공유합니다. 기록이 없으면 안내 토스트가 뜹니다. 결과 화면의 `인스타 챌린지 카드 만들기`에서 열면 오늘 이미 담긴 다른 끼니 사진까지 함께 묶어 오늘 전체 기준으로 그립니다.
- **최근 7일 누적** — 하루 목표 × 7일 대비 누적 섭취 %와 `9,520 / 14,000 kcal`, 날짜별(월~일) 막대 7칸(오늘 강조, 목표 초과는 빨간색).
- 끼니별 목록 — **IndexedDB에서 불러온 음식 사진 썸네일**, 시간·무게·보정·그릇, **삭제 + 실행 취소**(삭제하면 IndexedDB 사진도 함께 지우고, 실행 취소하면 되살립니다).
- 오늘 기록을 일반 앱 기준으로 잡았을 때보다 얼마나 줄였는지 요약.

### 설정
- 하루 목표 칼로리(기본 2,000kcal) — 직접 입력 또는 1,600/1,800/2,000/2,500 빠른 선택.
- **내 몸 기준 맞춤 계산** — 성별·나이(만 나이)·키·몸무게·활동량(×1.2 / ×1.375 / ×1.55 / ×1.725)·목표(감량 −400 / 유지 0 / 증량 +300kcal)를 넣으면 **기초대사량(BMR)·하루 소모량(TDEE)·추천 목표 칼로리**를 실시간으로 계산합니다. **추천 목표 적용하기**를 누르면 하루 목표에 바로 반영되고, 입력값은 `localStorage`에 저장되어 다시 열어도 그대로예요.
- **AI 분석 연결**: 제공자 선택(**Google Gemini** 기본 / OpenAI), 제공자별 API 키 입력(이 브라우저 `localStorage`에만 저장), 모델 선택(Gemini `gemini-3.5-flash-lite`(기본)·`gemini-3.8-flash`·`gemini-3.6-flash`·`gemini-2.5-flash-lite`·직접 입력 / OpenAI `gpt-4o-mini`·`gpt-4o`), 켜기/끄기, **키 확인**(연결 테스트 + 쓸 수 있는 모델 목록), Gemini 404 시 모델 자동 탐색·최대 5개 차례 재시도.
- 데이터 관리: 오늘 기록 지우기 / 모든 기록·키 초기화.

---

## 3. 계산 방식

```
무게(g) = 기준무게 × 그릇계수 × 양계수
   그릇계수: 소 0.55 / 중 1.00 / 대 1.55
   양계수  : 반 그릇 0.50 / 보통 1.00 / 수북함 1.30
칼로리 = 무게 × (100g당 kcal) ÷ 100
탄단지 = 무게 × (100g당 g) ÷ 100
```

**내 몸 기준 맞춤 계산 (Mifflin-St Jeor)**

```
BMR  = 10 × 몸무게(kg) + 6.25 × 키(cm) − 5 × 나이 + (남성 ? 5 : −161)
TDEE = round(BMR × 활동계수)          // 1.2 / 1.375 / 1.55 / 1.725
추천 목표 = max(1200, round((TDEE + 목표보정) ÷ 10) × 10)   // 보정 −400 / 0 / +300
```

- `기준무게`는 **중형 그릇·보통 양**일 때의 무게입니다.
- AI가 알려준 실제 추정량(g)은 그때의 그릇·양 계수로 나눠 `기준무게`로 환산합니다. 그래서 AI 결과에서 사용자가 다시 보정해도 같은 100g당 영양값으로 일관되게 재계산됩니다.
- 데모 모드는 업로드한 파일의 이름·크기·수정시각으로 시드를 만들어 **같은 사진은 항상 같은 결과**가 나오도록 했습니다(무작위처럼 보이지만 결정적).

---

## 4. 실제 AI 분석 연결

기본 제공자는 **Google Gemini (무료 티어 가능)** 이고, 기존 **OpenAI**도 설정에서 골라 쓸 수 있습니다. 제공자마다 키와 모델을 따로 기억하므로 왔다갔다 해도 다시 넣지 않아도 됩니다.

### Google Gemini (기본)

1. [Google AI Studio](https://aistudio.google.com/apikey)에서 무료 API 키를 발급받습니다(`AIza...`).
2. 설정 → **Gemini API 키**에 붙여넣기 → 저장 (자동으로 AI 모드 ON)
3. 모델 선택 — `gemini-3.5-flash-lite`(기본, 무료 티어) · `gemini-3.8-flash`(최신·고성능) · `gemini-3.6-flash`(균형형) · `gemini-2.5-flash-lite`(호환용), 또는 `모델명 직접 입력`
4. **키 확인**으로 연결 테스트(`GET /v1beta/models?pageSize=100`) → 이 키에서 `supportedGenerationMethods`에 `generateContent`가 들어 있는 모델만 골라 개수와 이름을 보여 주고, 지금 고른 모델을 쓸 수 없으면 쓸 수 있는 모델로 자동으로 바꿔 줍니다 (그 목록은 모델 선택에도 추가됨).
5. 분석 화면에서 사진을 올리면 실제 분석

- 요청은 브라우저에서 `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key=...`로 직접 나갑니다. 서버가 없어서 **키는 사용자 브라우저 밖으로 나가지 않습니다**(Google 외).
- **404 자동 복구**: 모델명을 찾을 수 없다는 404가 오면 실패 카드를 띄우기 전에 `GET /v1beta/models?key=...&pageSize=100`으로 이 키에서 실제로 쓸 수 있는 모델을 조회하고, 우선순위(`gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-3.6-flash` → 기타 `gemini-3.x-flash` → `gemini-2.5-flash-lite` → `gemini-2.5-flash` → 기타 flash/pro, embedding/imagen/veo/tts 등 제외)로 정렬한 뒤, 처음 시도한 모델을 뺀 후보를 **최대 5개까지 차례로 자동 재시도**합니다. 404가 아닌 오류(400/403/429/네트워크/중단)는 즉시 멈추고 그 오류를 보여 줍니다. 성공한 첫 모델명은 저장해 다음부터 바로 그 모델로 분석하고, 토스트로 알려 줍니다.
- **예전 모델 자동 이전**: `localStorage`에 종료된 `gemini-2.0-flash` 또는 `gemini-2.5-flash`가 저장돼 있으면 앱을 열 때 자동으로 `gemini-3.5-flash-lite`로 옮깁니다.
- 사진은 긴 변 1,200px JPEG를 base64로 바꿔 `inline_data`(`mime_type` + `data`)로 보내고, `generationConfig.responseMimeType: "application/json"`으로 아래 스키마를 받습니다.
- `gemini-2.5-flash` 계열은 기본 '생각(thinking)'이 출력 토큰을 먼저 써서 JSON이 비는 일이 있어, `thinkingConfig.thinkingBudget = 0`으로 꺼 두었습니다.
- 무료 티어는 모델별 하루/분당 요청 한도가 있습니다. 한도를 넘으면 429 오류 카드가 뜨고, 잠시 뒤나 다음 날 다시 시도하면 됩니다.

### OpenAI (선택)

1. 설정 → 제공자 **OpenAI** 선택 → **OpenAI API 키**에 `sk-...` 붙여넣기 → 저장
2. 모델 선택 — `gpt-4o-mini`(빠르고 저렴) 또는 `gpt-4o`(정확)
3. 요청은 `POST https://api.openai.com/v1/chat/completions`, `response_format: json_object`로 같은 스키마를 받습니다. 결제 수단 등록이 필요합니다.

### 공통

```json
{
  "food_name": "호박죽", "emoji": "🥣",
  "reference_found": true, "bowl_size": "small", "bowl_diameter_cm": 10,
  "fill_level": "normal", "portion_g": 130, "kcal": 112,
  "carbs_g": 23, "protein_g": 2.6, "fat_g": 0.8,
  "confidence": 0.72, "app_estimate_kcal": 260,
  "note": "숟가락 머리 폭 대비 그릇이 작아 130g 내외로 추정",
  "coach_tip": "그릇의 1/3만 덜고 삶은 달걀 1개를 곁들이면 단백질까지 채워져요."
}
```

- 목표 맞춤 코멘트를 위해 요청마다 설정의 목표(감량/유지/증량)와 하루 목표 칼로리를 프롬프트에 넣고, 응답의 `coach_tip`을 결과 화면에 표시합니다. 목표를 바꾼 뒤에는 '새 목표로 다시 분석'으로 그 목표 기준 코멘트를 받을 수 있어요.
- 키가 없거나 실패하면 **데모 시뮬레이션 모드**로 동작하고, 실패 시에는 원인(401/404/429/CORS)을 카드로 보여 준 뒤 "데모로 보기 / 다시 시도"를 제공합니다.
- 비용은 Gemini 무료 티어 안에서는 0원, OpenAI는 사진 한 장에 대략 수 원~십수 원 수준(모델·해상도에 따라).

### 배포 후 CORS가 막힐 때 (프록시 예시)

키를 서버에 두는 방식으로 바꾸면 브라우저 노출도 막을 수 있습니다. Cloudflare Worker 예시:

```js
export default {
  async fetch(req, env) {
    if (req.method !== 'POST') return new Response('POST only', { status: 405 });
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.OPENAI_API_KEY}` },
      body: await req.text(),
    });
    return new Response(res.body, { status: res.status, headers: {
      'content-type': 'application/json', 'access-control-allow-origin': '*',
    }});
  }
};
```

그리고 `index.html`의 `OPENAI_URL` 상수를 Worker 주소로 바꾸고, 키 입력 없이 동작하도록 `analyzeWithAI`의 헤더 부분을 조정하면 됩니다.

---

## 5. 데이터 저장

- `localStorage` 키 하나(`spoonCalorie.v1`)에 `{ goal, entries, keys, models, useAI, ref, body }`를 저장합니다. `body`는 맞춤 계산에 넣은 성별·나이·키·몸무게·활동량·목표예요.
- 음식 사진은 **IndexedDB**(DB `spoon-calorie-db`, store `photos`, key `entry.id`)에 긴 변 최대 900px·JPEG 품질 0.8로 줄여 보관하고, 기록에는 작은 168px 썸네일(`thumb`)과 `hasPhoto: true`만 남깁니다. IndexedDB가 막힌 환경(사생활 보호 모드 등)에서는 메모리 폴백으로 그 세션 동안은 그대로 동작합니다.
- 기록을 삭제하거나 오늘 기록을 지우면 해당 사진을 IndexedDB에서도 함께 지웁니다(실행 취소 시 되살림). `localStorage` 저장 공간이 부족하면 오래된 기록의 썸네일부터 비웁니다.
- 초기화: 설정 → 모든 기록과 설정 초기화(IndexedDB 사진도 함께 비움).

---

## 6. PWA(홈 화면 앱) 구성

| 파일 | 역할 |
| --- | --- |
| `manifest.webmanifest` | 이름(`숟가락 칼로리` / `숟가락칼로리`), `display: standalone`, `theme_color`·`background_color` `#FBF3E7`, 상대경로(`./`) 아이콘 3종 |
| `sw.js` | 오프라인 캐시 서비스 워커. 설치 시 `./`, `./index.html`, `./manifest.webmanifest`를 미리 받고(`spoon-calorie-v9`), 화면 이동은 네트워크 우선·실패하면 캐시로 대신한다 |
| `icon-192.png` / `icon-512.png` | 안드로이드·데스크톱·설치 배너용 아이콘 |
| `apple-touch-icon.png` (180×180) | iOS 홈 화면 아이콘 |
| `make-icons.py` | 위 아이콘 3종을 다시 만드는 스크립트(Pillow). `icon-preview.png`도 같이 생성 |

`index.html` `<head>`에 들어 있는 PWA/iOS 설정:

```html
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="숟가락칼로리">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
```

- 서비스 워커는 `location.protocol`이 `http`/`https`일 때만 등록합니다. `file://`로 열면 등록 시도 자체를 하지 않아 로컬 파일로 쓸 때도 그대로 동작합니다.
- **업데이트**: 새 버전을 배포하면 서비스 워커가 새로 설치되고(`skipWaiting`), 다음 실행 때 화면 이동 요청은 네트워크에서 먼저 받아 최신 `index.html`을 보여 줍니다. 그래서 배포 후 앱을 다시 열면 바로 반영되고, 인터넷이 없으면 마지막으로 받아 둔 화면이 뜹니다.
- 캐시 이름을 바꾸면(예: `spoon-calorie-v3`) 예전 캐시는 활성화 단계에서 지워집니다.

---

## 7. 파일 구조

```
apps/spoon-calorie/
├── index.html              # 앱 전체 (HTML + CSS + JS, 예시 사진 base64 내장)
├── manifest.webmanifest    # PWA 매니페스트
├── sw.js                   # 오프라인 캐시 서비스 워커
├── icon-512.png            # 앱 아이콘 512×512
├── icon-192.png            # 앱 아이콘 192×192
├── apple-touch-icon.png    # iOS 홈 화면 아이콘 180×180
├── make-icons.py           # 아이콘 생성 스크립트 (icon-preview.png 포함)
├── icon-preview.png        # 아이콘 크기별 미리보기
├── README.md               # 이 문서
├── preview.png             # 분석 화면 + 결과 화면 (2단)
├── preview-today.png       # 오늘의 식단 화면
└── shots/                  # 검증 중 캡처한 화면들(분석·결과·오늘·설정·오프라인 등)
```

---

## 8. 한계와 다음 단계

**지금의 한계**
- 목표 맞춤 코멘트는 사진과 목표를 바탕으로 한 일반적인 가이드예요. 질환이 있거나 식이 제한이 있으면 전문가와 상담해 주세요.
- 사진 한 장으로는 그릇의 **깊이/음식 높이**를 알 수 없습니다. 그래서 면적(지름)으로 크기를 잡고, 양은 사용자가 한 번 보정하는 구조입니다.
- 데모 모드는 실제 사진을 보지 않고 음식 사전에서 고릅니다(체험용).
- AI 호출은 사용자의 브라우저에서 직접 나가므로, 배포 환경에 따라 CORS 프록시가 필요할 수 있습니다.
- 계산값은 참고용이며 의료·영양 처방이 아닙니다.

**제품화 순서 제안**
1. 기준 물체를 **자동 감지**(YOLO/SAM)해서 사용자가 고르지 않아도 되게
2. 그릇 윤곽 검출 + 원근 보정으로 지름을 실제 cm로 계산, 높이는 사용자 1회 입력
3. 끼니·주간 리포트, 목표 대비 영양 밸런스, 사진 기록 타임라인
4. 계정 로그인 + 동기화, 무료 횟수 제한 / 월 구독
5. 지금의 PWA(홈 화면 앱)에 계정·푸시 알림 붙이기 → 필요하면 Capacitor 등으로 앱스토어 포장
