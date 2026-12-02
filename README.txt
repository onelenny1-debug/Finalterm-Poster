SGC 2027 무빙 웹포스터  (HTML + CSS + jQuery)

실행: index.html 을 브라우저로 열면 됩니다. (폰트는 Google Fonts 를 쓰므로 인터넷 연결 필요)

폴더
  index.html        구조
  css/reset.css     기본 스타일 초기화 (style.css 보다 먼저 연결)
  css/style.css     디자인/애니메이션
  js/main.js        인터랙션 (jQuery)
  js/jquery-3.7.1.min.js
  img/              이미지 (같은 파일명으로 덮어쓰면 교체됩니다)

이미지 파일
  logo.png                   룰렛 가운데 버튼용 로고 (포스터의 큰 로고는 index.html 안의 SVG)
  sponsor_*.png              스폰서 로고 (쿠로게임즈/에픽게임즈/시프트업/스팀/캡콤, 흰 배지 위에서 보이도록 배경 제거·에픽/스팀은 어두운 단색 버전)
                             파일이 없으면 index.html 의 글자 배지가 대신 표시됨
  dance_trio_still.webp      호버 전 세 캐릭터 정지 이미지 (= 춤의 첫 프레임)
  dance_trio.webp            호버 시 나오는 3인 댄스 (투명 애니메이션 WebP, 원작 RataTaka 영상에서 배경 제거)
                             ※ 웹 서버로 열면 호버할 때마다 첫 동작부터 시작
  mascot_bubble.png          마스코트 1 (투명 PNG)
  mascot_soldier.png         마스코트 2 (투명 PNG)
  mascot_pixel.png           마스코트 3 (픽셀 캐릭터, 투명 PNG)
  sponsor_hoyoverse.png      스폰서 로고 (투명 PNG)
  qr.png                     QR 코드 (스캔 시 https://youtube.com/shorts/Vl1Z0ijPgHs)
  ear_l.png ear_r.png        QR 클릭 시 나오는 고양이 귀
  paw_bye.png paw_hi.png     QR 클릭 시 나오는 고양이 발
  ※ 룰렛은 이미지 없이 main.js 가 SVG 로 그립니다 (화질 제한 없음).

수정 위치
  룰렛 칸 이름/등급/색:   js/main.js 맨 위 ITEMS  (r: SSR·SR·R 등급, 칸 수를 바꾸면 원판도 자동으로 바뀜)
  배경 테이프 글자:       js/main.js 의 TAPE_TEXT
  스폰서 카드 내용:       js/main.js 의 SPONSORS / 대표 이미지는 img/game_키.jpg (예: game_capcom.jpg) 로 넣으면 자동 표시
  행사 안내 팝업 내용:    index.html 의 <div class="guide"> 안 (행사 소개 / 프로그램 / 오시는 길 / 티켓)
  캐릭터 호버:            js/main.js 의 BGM_ID (소리), BGM_VOLUME / 춤은 img/dance_trio.webp (1·3·4번 캐릭터 동시 댄스)
                          ※ 유튜브는 웹 서버로 열어야 재생됨 (VS Code Live Server 등). 재생이 막히면 사진이 그대로 흔들림
  BGM 페이드 시간:        js/main.js 의 FADE_IN_MS, FADE_OUT_MS (밀리초) / 음소거 상태는 브라우저에 기억됨
  로고 화면(SGC GAMES):   index.html 의 <section id="splash"> / 머무는 시간은 js/main.js 의 SPLASH_HOLD (클릭·Enter 로 건너뛰기)
  인트로 D-DAY 다이얼:    index.html 의 <section id="intro"> / js/main.js 의 EVENT_DAY(행사 날), TURN(몇 도 돌리면 D-DAY)
  색상:                   css/style.css 맨 위 :root
  스폰서 추가:            index.html 의 <span class="sp-slot">LOGO</span> 자리를
                          <span class="sp-logo"><img src="img/파일명.png"></span> 로 교체
