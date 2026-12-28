# HJ 도구함

HJ 마켓 인텔리전스가 매주 하나씩 만드는 무료 계산기·시뮬레이터 모음입니다.
서버·데이터베이스·로그인 없이 HTML/CSS/JS만으로 동작합니다.

## 구성

- `/` — 도구함 홈
- `/tools/2027-salary/` — #01 2027년 1월 월급 실수령액 변화 계산기
- 디자인 규칙: [DESIGN.md](./DESIGN.md)

## 로컬 확인

```bash
python3 -m http.server 8765
# http://localhost:8765/ 접속
node --test tests/*.test.js
```

## Cloudflare Pages 배포

1. Cloudflare 대시보드 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 저장소 `ddongkkoo100-star/hj-tools` 선택
3. **Framework preset**: None
4. **Build command**: 비워 둠
5. **Build output directory**: `.` (또는 `/`)
6. **Save and Deploy** — 이후 `main`에 push하면 자동 배포됩니다.

배포 주소는 `https://hj-tools.pages.dev` 형태로 만들어집니다(프로젝트 이름에 따라 달라질 수 있음).

## 딥링크

- `/tools/2027-salary/?salary=300` → 기준소득월액 300만 원으로 바로 열림
- `/tools/2027-salary/?salary=320&mode=gross&meal=200000` → 세전 월급 320만 원, 비과세 20만 원 제외
- `salary` 값이 100,000 미만이면 만 원 단위, 이상이면 원 단위로 읽습니다.

## 면책

참고용 단순 시뮬레이션이며, 실제 급여·세무·투자 자문이 아닙니다.
