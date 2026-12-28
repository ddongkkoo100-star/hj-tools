# HJ 도구함 디자인 시스템

HJ 마켓 인텔리전스 블로그와 같은 톤으로, 매주 추가되는 미니 툴이 모두 똑같이 보이도록 정한 공통 규칙입니다.
모든 툴은 `assets/design-system.css`와 `assets/common.js`만 불러오면 같은 디자인이 됩니다.

## 1. 브랜드 기준

- 브랜드 표기: **HJ 도구함** by **HJ 마켓 인텔리전스**
- 블로그 링크: https://blog.naver.com/hj-intel
- 기준 색: 블로그 브랜드 설정(`brand.json`)의 네이비 `#1B2A49`
- 블로그 본문은 글마다 팔레트(보라·주황 등)가 바뀌지만, 도구함은 시리즈 전체가 한 브랜드로 보이도록 **네이비 하나로 고정**합니다.
- 실명, 직장, 개인 정보는 화면·코드·커밋 어디에도 넣지 않습니다.

## 2. 디자인 토큰

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--hj-brand` | `#1B2A49` | 로고, 제목, 주요 버튼, 강조 KPI 배경 |
| `--hj-navy-900` | `#0F172A` | 본문 글자 |
| `--hj-navy-800` | `#1E3A5F` | 보조 네이비 |
| `--hj-bg` | `#F8FAFC` | 페이지 배경 |
| `--hj-surface` | `#FFFFFF` | 카드 배경 |
| `--hj-surface-muted` | `#F1F5F9` | 표 머리, 옵션 박스 |
| `--hj-border` | `#E2E8F0` | 카드·표 테두리 |
| `--hj-border-strong` | `#CBD5E1` | 입력창 테두리 |
| `--hj-muted` | `#64748B` | 설명·캡션 |
| `--hj-up` | `#DC2626` | 부담 증가(빨강) |
| `--hj-coral` | `#E11D48` | 보조 경고 강조 |
| `--hj-teal` | `#0F766E` | 변화 없음·긍정 |
| `--hj-blue` | `#2563EB` | 링크 |
| `--hj-highlight` | `#FFF3BF` | 블로그 형광펜과 같은 강조 박스 |
| `--hj-r-sm / md / lg` | 8 / 12 / 18px | 모서리 |
| `--hj-max` | 820px | 본문 최대 폭 |

## 3. 타이포그래피

- 글꼴: Pretendard Variable (jsDelivr CDN) → `Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif`
- 본문 16px, 줄간격 1.65, 단어 단위 줄바꿈(`word-break: keep-all`)
- H1: `clamp(24px, 5.6vw, 34px)`, 800, 브랜드 네이비
- 금액·비율 숫자는 모두 `font-variant-numeric: tabular-nums` (클래스 `.num`, 표 셀, KPI 값, 입력창)

## 4. 레이아웃

- 모바일(네이버 블로그·인스타그램 인앱 브라우저) 우선. 좌우 여백 16px, 680px 이상에서 24px.
- 본문 컨테이너 `.hj-container` 최대 820px 가운데 정렬.
- 섹션 사이 간격 20px(`.hj-section`), 카드 안쪽 여백 20px(데스크톱 24px).
- 560px 이하에서 KPI는 2열, 첫 번째 강조 KPI는 한 줄 전체.

## 5. 공통 컴포넌트

| 컴포넌트 | 클래스 / 마크업 | 설명 |
| --- | --- | --- |
| 상단 내비게이션 | `<div data-hj-nav></div>` + `common.js` | HJ 도구함 로고(홈), 도구 목록 드롭다운, 블로그 링크. `HJ_TOOLS` 배열로 자동 생성 |
| 푸터 | `<div data-hj-footer></div>` + `common.js` | 고정 면책 문구 + 홈·블로그 링크 |
| 히어로 | `.hj-hero`, `.hj-badge`, `.hj-badge-soft` | 번호 배지(`#01`), H1, 한 줄 설명, 기준 칩(`2027.01.01 시행 법령 기준`) |
| 카드 | `.hj-card`, `.hj-card-title`, `.hj-step` | 단계 번호가 붙은 섹션 카드 |
| 입력 방식 전환 | `.hj-seg` | 라디오 2개짜리 세그먼트 |
| 금액 입력 | `.money-input`, `.hj-range`, `.hj-presets` + `.hj-chip` | 콤마 자동 입력, 슬라이더, 빠른 선택 버튼 |
| 안내 문구 | `.hj-note`, `.hj-note-warn` | 계산 기준 설명, 상·하한 적용 경고 |
| KPI | `.hj-kpis` > `.hj-kpi`, `.hj-kpi-primary` | 핵심 결과 3개 |
| 비교표 | `.hj-table` (`.hj-table-wrap`로 감싸기) | 가로 스크롤 허용, 차이 열은 `td.up` / `td.flat` |
| 현실 물가 환산 | `.hj-convert-grid`, `.hj-convert-item`, `.hj-convert-annual` | 예시 가격 기준 환산 |
| 버튼 | `.hj-btn-primary`, `.hj-btn-secondary` | PNG 저장, 링크 복사 |
| 아코디언 | `details.hj-acc` | 계산 기준, 공식 출처 |
| 허브 카드 | `.hj-tool-grid` > `.hj-tool-card` | 사용 가능 / 예정 상태 표시 |

### 공통 JS 도우미 (`window.HJ`)

- `formatNumber`, `formatWon`, `formatSigned`, `formatMan`, `parseNumber`
- `bindMoneyInput(input, cb)`, `setMoneyValue(input, n)` — 콤마 자동 표시
- `copyText(text)` — 클립보드 복사(보안 컨텍스트가 아니면 대체 방식)
- `saveCanvasPng(canvas, filename)` — 데스크톱은 다운로드, 모바일은 공유 창 또는 새 탭
- `roundRect`, `canvasFont`, `fontsReady` — PNG 카드 그리기

## 6. 콘텐츠 규칙

- 공개 법령·고시·정부 발표로 확인한 숫자만 사용하고, 출처 링크를 '공식 출처'에 적습니다.
- 예시 가격(아메리카노 4,500원 등)은 반드시 '예시 가격'이라고 표시합니다.
- 푸터 면책 문구는 고정: `참고용 단순 시뮬레이션이며, 실제 급여·세무·투자 자문이 아닙니다.`
- 투자 권유 표현을 쓰지 않습니다.

## 7. 폴더 구조

```
hj-tools/
├─ index.html                 도구함 홈 (카드 목록)
├─ DESIGN.md                  이 문서
├─ README.md                  배포 방법
├─ assets/
│  ├─ design-system.css       공통 디자인 (토큰 + 컴포넌트)
│  ├─ common.js               내비게이션·푸터·공통 도우미, 도구 목록(HJ_TOOLS)
│  └─ favicon.svg
├─ tools/
│  └─ 2027-salary/
│     ├─ index.html           #01 화면
│     ├─ calc.js              #01 계산 모듈 (브라우저 + Node 공용)
│     └─ app.js               #01 화면 동작·PNG 카드
└─ tests/
   └─ calc.test.js            node --test tests/*.test.js
```

## 8. 새 주간 툴 10분 추가 체크리스트

1. `tools/<슬러그>/` 폴더를 만들고 `tools/2027-salary/index.html`을 복사합니다.
2. `<head>`의 title, description, OG 태그를 바꾸고, CSS·JS 경로는 `../../assets/...` 그대로 둡니다.
3. `<body data-hj-base="tool" data-hj-tool="02">`처럼 번호만 바꿉니다.
4. 히어로의 배지 번호, H1, 한 줄 설명, 기준 칩을 바꿉니다.
5. 입력 카드·KPI·표·환산·저장 섹션은 공통 클래스 그대로 두고 내용만 바꿉니다. 새 색이나 새 버튼 스타일을 만들지 않습니다.
6. 계산 로직은 `calc.js`로 분리해 Node에서 테스트할 수 있게 하고, `tests/`에 검증 사례를 추가합니다.
7. '계산 기준 안내'와 '공식 출처'에 확인한 출처 링크를 넣습니다.
8. `assets/common.js`의 `HJ_TOOLS`에서 해당 항목을 `status: "live"`, `path: "tools/<슬러그>/"`로 바꿉니다.
9. 홈 `index.html`의 해당 카드를 링크로 바꾸고 상태 표시를 '사용 가능'으로 바꿉니다.
10. 확인: `node --test tests/*.test.js`, 390px 모바일 화면에서 가로 스크롤 없음, PNG 카드 한글 표시, `rg`로 개인 정보 없음.
