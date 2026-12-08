# SGC 2027 무빙 웹포스터

60251114 김주현 · 웹프로그래밍 기말 과제

가상의 서브컬처 게임 행사 **SGC 2027**(Subculture Game Convention, 2027.06.07 MON, 대구 EXCO)을 홍보하는 무빙 웹포스터입니다.
읽는 포스터가 아니라 직접 눌러보고 만져보는 포스터를 목표로 만들었습니다.

**사이트:** https://onelenny1-debug.github.io/Finalterm-Poster/

## 사용 기술

HTML · CSS · jQuery

| 파일 | 역할 |
| --- | --- |
| `index.html` | 뼈대 — 다이얼, 입장권, 캐릭터, 룰렛 같은 요소 배치 |
| `css/style.css` | 꾸미기 + 움직임 — transition, @keyframes, 3D transform |
| `js/main.js` | 반응 — 클릭 · 마우스 올리기에 맞춰 클래스를 붙였다 떼기 (jQuery) |

## 애니메이션 시나리오

1. **다이얼 돌리기** — 시계 방향으로 돌리면 D-day 숫자가 줄어듦 (드래그 · 휠 · 방향키 · AUTO)
2. **D-DAY 도착** — 한 바퀴 돌리면 행사 날 도착 → SGC GAMES 로고 화면
3. **포스터 등장** — 로고 · 제목부터 요소가 하나씩 튀어나옴
4. **포스터 완성** — 입장권 · 캐릭터 · 룰렛 · 스폰서까지
5. **마우스 올리기** — 입장권이 뒤집히고, 캐릭터가 조명 · 음악과 함께 춤춤
6. **클릭하기** — 가챠 룰렛 뽑기, 클릭한 자리에 반짝이 + 효과음

## 주요 기능

| 기능 | 만든 방법 |
| --- | --- |
| D-DAY 다이얼 | `.on('pointermove')` 로 돌린 각도를 구하고 `.css()` 로 손잡이 회전, `.text()` 로 D-day 숫자 변경 |
| 포스터 등장 | `.each()` + `setTimeout` 으로 요소마다 `shown` 클래스를 순서대로 추가, CSS `transition` 으로 나타남 |
| 3D 입장권 | `perspective` · `preserve-3d` · `backface-visibility` · `rotateY(180deg)` 로 앞뒤 뒤집기 |
| 캐릭터 댄스 | `mouseenter` 에 `dance` 클래스 추가 → `@keyframes` 스포트라이트 · 춤 영상 · 배경음악 |
| 가챠 룰렛 | `Math.random()` 으로 칸을 고르고 `.css()` 로 회전, `transition` 으로 천천히 멈춤 |
| 키링 인형 커서 | 마우스를 따라다니는 인형, 빙글 돌리면 같이 회전 |
| 클릭 이펙트 · 효과음 | 클릭한 자리에 반짝이 요소 추가 + 브라우저 기본 기능(Web Audio)으로 만든 소리 |
| QR 고양이 · 스폰서 카드 · 행사 안내 팝업 | `.toggleClass()` / `.addClass()` 로 열고 닫기 |

## 폴더 구조

```
index.html          구조
css/reset.css       기본 스타일 초기화
css/style.css       디자인 · 애니메이션
js/jquery-3.7.1.min.js
js/main.js          인터랙션 (jQuery)
img/                이미지 · 영상
```

## 실행

`index.html` 을 브라우저(Chrome 추천)로 열면 됩니다. 폰트는 Google Fonts 를 쓰기 때문에 인터넷 연결이 필요합니다.
배경음악(유튜브)은 웹 서버로 열어야 재생됩니다 — VS Code Live Server 또는 위 GitHub Pages 주소.

## 고치고 싶을 때

| 바꿀 것 | 위치 |
| --- | --- |
| 행사 날짜 · 다이얼 한 바퀴 각도 | `js/main.js` 의 `EVENT_DAY`, `TURN` |
| 룰렛 칸 이름 · 등급 · 색 | `js/main.js` 맨 위 `ITEMS` |
| 스폰서 카드 내용 | `js/main.js` 의 `SPONSORS` (대표 이미지: `img/game_키.jpg`) |
| 배경음악 · 페이드 시간 | `js/main.js` 의 `BGM_ID`, `BGM_VOLUME`, `FADE_IN_MS`, `FADE_OUT_MS` |
| 로고 화면 머무는 시간 | `js/main.js` 의 `SPLASH_HOLD` |
| 행사 안내 팝업 내용 | `index.html` 의 `<div class="guide">` |
| 색상 | `css/style.css` 맨 위 `:root` |

## 이미지 · 영상

- 캐릭터 댄스: 원작 RataTaka 영상에서 배경을 지운 `dance_trio_alpha.mp4` (안 되는 환경에서는 `dance_trio.webp` 로 자동 대체), 정지 이미지 `dance_trio_still.webp`
- 스폰서 로고 `sponsor_*.png`, 스폰서 카드 이미지 `game_*.jpg`
- 마스코트 `mascot_*.png`, 커서 인형 `plush_cursor.png`, QR 고양이 `qr.png` · `ear_*.png` · `paw_*.png`
- 룰렛 원판은 이미지 없이 `main.js` 가 SVG 로 그림
