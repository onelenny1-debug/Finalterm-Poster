/* =====================================================
   SGC 2027 무빙 웹포스터  (jQuery)
   1) D-DAY 다이얼 인트로   2) 포스터 등장   3) 룰렛   4) 캐릭터 호버 춤
   5) QR 고양이     6) 마스코트 이동  7) 배경 패럴랙스
   ===================================================== */
$(function () {

  /* ---------- 설정 : 가챠 룰렛 칸 (위쪽에서 시계 방향) ----------
     원판은 이 목록으로 그려집니다. 칸을 추가/삭제하면 원판도 자동으로 바뀝니다.
     t: 칸 이름(결과 카드에도 그대로 나옴) / r: 등급 SSR·SR·R / c: 칸 색 (SSR 은 무지개 홀로그램) */
  var ITEMS = [
    { t: '콜라보 카페',   r: 'SR',  c: '#ff7fbf' },
    { t: '굿즈 샵',       r: 'R',   c: '#9db8ff' },
    { t: '성우 토크쇼',   r: 'SSR', c: '#ffc93c' },
    { t: '코스프레 무대', r: 'SR',  c: '#ad86ff' },
    { t: '스탬프 투어',   r: 'R',   c: '#c4b2ff' },
    { t: '경품 추첨',     r: 'SSR', c: '#ffc93c' },
    { t: '게임 체험존',   r: 'SR',  c: '#ff7fbf' },
    { t: '인디게임 존',   r: 'R',   c: '#9db8ff' }
  ];
  /* ---------- 스폰서 카드 내용 (로고의 data-key 와 연결)
     대표 이미지는 img/game_키.jpg 로 넣으면 자동 표시 (없으면 아래 색으로 만든 카드) ---------- */
  var SPONSORS = {
    hoyoverse: { name: 'HoYoverse', games: ['붕괴: 스타레일', '원신', '젠레스 존 제로'], bg: 'linear-gradient(135deg, #6f7bff, #b590ff 55%, #ff9ad5)',
                 desc: '애니메이션풍 오픈월드 RPG와 턴제 RPG로 전 세계 서브컬처 팬을 사로잡은 글로벌 게임 브랜드.' },
    kurogames: { name: 'Kuro Games', games: ['명조: 워더링 웨이브', '퍼니싱: 그레이 레이븐'], bg: 'linear-gradient(135deg, #1d1d2e, #3b3f6b 55%, #c9a24a)',
                 desc: '화려하고 빠른 액션 전투로 이름난 중국 광저우의 게임 개발사.' },
    epicgames: { name: 'Epic Games', games: ['포트나이트', '언리얼 엔진', '에픽게임즈 스토어'], bg: 'linear-gradient(135deg, #2a2a2a, #4a4a4a 50%, #8a5cff)',
                 desc: '포트나이트와 언리얼 엔진으로 게임을 즐기고 만드는 판을 키운 미국의 게임사.' },
    shiftup:   { name: 'SHIFT UP', games: ['승리의 여신: 니케', '스텔라 블레이드', '데스티니 차일드'], bg: 'linear-gradient(135deg, #20232f, #43a047 60%, #a5e887)',
                 desc: '개성 넘치는 캐릭터 아트로 사랑받는 한국의 게임 개발사.' },
    steam:     { name: 'Steam', games: ['하프라이프 2', 'Steam Deck', 'PC 게임 플랫폼'], bg: 'linear-gradient(135deg, #171a21, #1b3a5c 55%, #66c0f4)',
                 desc: '하프라이프를 만든 Valve가 운영하는 대표적인 PC 게임 플랫폼. 인디게임부터 대작까지 한곳에서 만날 수 있어요.' },
    capcom:    { name: 'CAPCOM', games: ['바이오하자드 RE:4', '몬스터 헌터', '스트리트 파이터'], bg: 'linear-gradient(135deg, #0d47a1, #1565c0 55%, #ffc107)',
                 desc: '바이오하자드, 몬스터 헌터 등 수많은 명작 시리즈를 만든 일본의 게임사.' }
  };
  var TAPE_TEXT = 'SGC 2027 ★ SUBCULTURE GAME CONVENTION ★ 06.07 DAEGU EXCO ★ ';
  /* 캐릭터 호버 : youtube.com/watch?v= 뒤의 값 */
  var BGM_ID   = 'DYgER2Tq50o';  // BGM (Doodle - Zachz Winner) → 소리 담당, NOW PLAYING 카드
  var BGM_VOLUME = 70;
  var FADE_IN_MS = 1200, FADE_OUT_MS = 800;   // 호버 BGM 페이드 인/아웃 시간

  var AC = null;
  /* 맥 사파리는 효과음 장치(AudioContext)가 클릭·키 입력 순간에 직접 깨워져야 소리를 냄
     → 클릭하거나 키를 누를 때마다 잠들어 있으면 다시 깨움 (프로젝터 연결로 소리 출력이 바뀐 경우도 여기서 복구) */
  function unlockAudio() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state !== 'running' && AC.resume) AC.resume();
    } catch (e) {}
  }
  $.each(['pointerdown', 'mousedown', 'touchend', 'keydown', 'click'], function (i, ev) {
    document.addEventListener(ev, unlockAudio, true);
  });
  var muted = false;
  try { muted = localStorage.getItem('sgc-muted') === '1'; } catch (e) {}

  /* =====================================================
     1) 인트로 : D-DAY 다이얼
        - 다이얼을 시계 방향으로 돌리면(드래그 · 스크롤 · 방향키) 남은 날짜가 하루씩 줄어듦
        - 한 바퀴 = 오늘부터 행사 날까지. D-DAY 가 되면 로고 화면 → 포스터
     ===================================================== */
  var EVENT_DAY = new Date(2027, 5, 7);                                   // 행사 날 (월은 0부터 → 5 = 6월)
  var now = new Date(), TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var D0 = Math.max(0, Math.round((EVENT_DAY - TODAY) / 86400000));      // 오늘 기준 남은 날
  var TURN = 360;                                                         // 한 바퀴 돌리면 D-DAY
  var rot = 0, daysLeft = D0, dialDone = false, introStarted = false;
  var $dial = $('#dial'), $knob = $('#dialKnob');

  // 바깥 눈금 60개 그리기 (5칸마다 굵게)
  (function drawTicks() {
    var html = '';
    for (var i = 0; i < 60; i++) {
      var a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = 97, r2 = big ? 88 : 92;
      html += '<line class="' + (big ? 'major' : '') + '" data-i="' + i + '" x1="' + (Math.sin(a) * r1).toFixed(2) + '" y1="' + (-Math.cos(a) * r1).toFixed(2) +
              '" x2="' + (Math.sin(a) * r2).toFixed(2) + '" y2="' + (-Math.cos(a) * r2).toFixed(2) + '"/>';
    }
    $('#dialTicks').html(html);
  })();

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(d) { return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }

  function dialClick() {                            // 다이얼 "딸깍" 소리 (아주 짧고 작게)
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = 'triangle'; o.frequency.value = 1800 + Math.random() * 300;
      g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.04);
    } catch (e) {}
  }
  function ddayChime() {                            // D-DAY 도착 소리
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime;
      $.each([659.3, 880, 1318.5], function (i, f) {
        var o = AC.createOscillator(), g = AC.createGain(), s = t + i * 0.09;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.09, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.1);
        o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + 1.2);
      });
    } catch (e) {}
  }

  var lastClick = 0;
  function setRot(r) {                              // 다이얼 각도 → 화면 전체 갱신
    if (dialDone) return;
    rot = Math.max(0, Math.min(TURN, r));
    var p = rot / TURN;
    $knob.css('transform', 'rotate(' + rot + 'deg)');
    $('#dialRing')[0].style.setProperty('--p', p.toFixed(4));
    var d = D0 - Math.round(p * D0);
    if (d !== daysLeft) {
      daysLeft = d;
      var shown = new Date(EVENT_DAY.getTime() - d * 86400000);       // 다이얼이 가리키는 날짜
      $('#dialD').text(d > 0 ? 'D-' + d : 'D-DAY').removeClass('tick');
      void $('#dialD')[0].offsetWidth; $('#dialD').addClass('tick');
      $('#dialDate').text(fmt(shown));
      $dial.attr('aria-valuenow', d);
      if (Date.now() - lastClick > 28) { dialClick(); lastClick = Date.now(); }
    }
    // 지나온 눈금은 핑크로
    var upto = Math.floor(p * 60);
    $('#dialTicks line').each(function (i) { $(this).toggleClass('passed', i < upto); });
    if (d === 0) arrive();
  }
  function arrive() {                               // D-DAY 도착 → 로고 화면 → 포스터
    if (dialDone) return;
    dialDone = true;
    $('#dialD').text('D-DAY'); $('#dialDate').text(fmt(EVENT_DAY) + ' MON');
    $('#diHint').html('<b>SGC 2027</b> 행사 날 도착!');
    $('#intro').addClass('done');
    ddayChime();
    setTimeout(function () {
      playSplash(showPoster);
      $('#intro').addClass('off');
    }, 1100);
    setTimeout(function () { $('#intro').remove(); }, 2000);
  }
  function wake() {                                 // 처음 만졌을 때 : 흔들림 힌트 끄기 + 소리 준비
    if (introStarted) return;
    introStarted = true;
    $dial.removeClass('idle');
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume(); } catch (e) {}
  }

  // 드래그 : 다이얼 중심에서 마우스까지의 각도(Math.atan2)가 바뀐 만큼 돌림
  var dragging = false, lastAng = 0;
  function angleOf(e) {
    var o = $dial.offset(), cx = o.left + $dial.outerWidth() / 2, cy = o.top + $dial.outerHeight() / 2;
    return Math.atan2(e.pageY - cy, e.pageX - cx) * 180 / Math.PI;
  }
  $dial.on('pointerdown', function (e) {
    wake(); dragging = true; lastAng = angleOf(e);
    try { this.setPointerCapture(e.pointerId); } catch (er) {}
  });
  $dial.on('pointermove', function (e) {
    if (!dragging) return;
    var a = angleOf(e), delta = a - lastAng;
    if (delta > 180) delta -= 360;                  // -180 ~ 180 사이로 맞추기 (경계 넘을 때 튀지 않게)
    if (delta < -180) delta += 360;
    lastAng = a;
    setRot(rot + delta);
  });
  $dial.on('pointerup pointercancel', function () { dragging = false; });
  // 스크롤로 돌리기
  $('#intro').on('wheel', function (e) {
    e.preventDefault(); wake();
    setRot(rot + e.originalEvent.deltaY * 0.35);
  });
  // 키보드 : → ↑ 하루씩 / Space·Enter 자동
  $(document).on('keydown.dial', function (e) {
    if (dialDone) { $(document).off('keydown.dial'); return; }
    var step = TURN / Math.max(D0, 1);
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { wake(); setRot(rot + step * (e.shiftKey ? 10 : 1)); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { wake(); setRot(rot - step * (e.shiftKey ? 10 : 1)); e.preventDefault(); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); autoTurn(); }
  });
  // AUTO : 남은 만큼 부드럽게 끝까지 돌림
  function autoTurn() {
    wake();
    if (dialDone) return;
    var from = rot, dur = 1600, t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), ease = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setRot(from + (TURN - from) * ease);
      if (k < 1 && !dialDone) requestAnimationFrame(step);
    })(t0);
  }
  $('#dialAuto').on('click', function (e) { e.stopPropagation(); autoTurn(); });

  // 처음 화면 : 오늘 날짜와 남은 날 표시
  $dial.addClass('idle').attr('aria-valuemax', D0).attr('aria-valuenow', D0);
  $('#dialD').text(D0 > 0 ? 'D-' + D0 : 'D-DAY');
  $('#dialDate').text(fmt(TODAY));
  if (D0 === 0) { $('#diHint').html('오늘이 <b>D-DAY</b>! 다이얼을 눌러 입장'); $dial.on('click', arrive); }

  /* =====================================================
     1.5) 게임사 로고 화면 : SGC GAMES → 메인 포스터
     ===================================================== */
  var SPLASH_HOLD = 3400;                          // 로고가 머무는 시간(ms)
  function splashChime() {                         // 은은한 단음 하나
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var s = AC.currentTime + 0.25;
      $.each([523.3, 1046.5], function (i, f) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(i ? 0.025 : 0.07, s + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, s + 2.2);
        o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + 2.3);
      });
    } catch (e) {}
  }
  function playSplash(done) {
    var $s = $('#splash'), finished = false, holdT;
    $s.addClass('on'); void $s[0].offsetWidth; $s.addClass('play');
    splashChime();
    function finish() {
      if (finished) return; finished = true;
      clearTimeout(holdT);
      $s.off('click').addClass('out');
      $(document).off('keydown.splash');
      setTimeout(done, 350);                        // 로고가 어두워지며 사라지는 동안 포스터 등장
      setTimeout(function () { $s.remove(); }, 900);
    }
    holdT = setTimeout(finish, SPLASH_HOLD);
    $s.on('click', finish);
    $(document).on('keydown.splash', function (e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') finish(); });
  }


  /* =====================================================
     2) 포스터 등장
     ===================================================== */
  function showPoster() {
    $('#poster').css('visibility', 'visible');
    $('body').addClass('cc-on');                                        // 귀여운 커서 켜기
    $('.pop').each(function () {
      var $e = $(this), d = parseInt($e.data('d'), 10) || 0;
      setTimeout(function () { $e.addClass('shown'); }, 250 + d * 160);
    });
    setTimeout(startMascots, 2600);          // 글씨들이 다 자리 잡은 뒤 빈 곳에서 등장
  }

  /* ---------- 배경 반짝이 별 ---------- */
  var starHtml = '', SHAPES = ['✦', '✦', '✦', '★', '♥', '♪', '✚', '◆'], SCOL = ['#fff', '#fff', '#ff86c0', '#ffb3d6', '#b590ff', '#9db8ff'];
  for (var i = 0; i < 16; i++) {
    var col = SCOL[Math.floor(Math.random() * SCOL.length)];
    starHtml += '<span class="st' + (col === '#fff' ? '' : ' c') + '" style="color:' + col + ';left:' + (Math.random() * 98).toFixed(1) + '%;top:' + (Math.random() * 96).toFixed(1) +
      '%;animation-delay:-' + (Math.random() * 3).toFixed(2) + 's;animation-duration:' + (2.2 + Math.random() * 3).toFixed(2) +
      's;font-size:' + (0.8 + Math.random() * 1.2).toFixed(2) + 'rem">' + SHAPES[Math.floor(Math.random() * SHAPES.length)] + '</span>';
  }
  $('#stars').html(starHtml);


  /* ---------- 흩날리는 벚꽃잎 · 하트 ---------- */
  var petalHtml = '';
  for (var q = 0; q < 7; q++) {
    var heart = q % 5 === 0, dur = (11 + Math.random() * 9).toFixed(1);
    petalHtml += '<span class="petal' + (heart ? ' h' : '') + '" style="left:' + (Math.random() * 100).toFixed(1) + '%;--dx:' + ((Math.random() - 0.3) * 24).toFixed(1) + 'rem;' +
      'animation-duration:' + dur + 's;animation-delay:-' + (Math.random() * dur).toFixed(1) + 's;opacity:' + (0.55 + Math.random() * 0.4).toFixed(2) + '">' +
      '<i style="animation-duration:' + (1.6 + Math.random() * 2).toFixed(1) + 's">' + (heart ? '♥' : '') + '</i></span>';
  }
  $('#petals').html(petalHtml);

  /* =====================================================
     3) 룰렛 (SVG 를 jQuery 로 생성 → 어떤 화면에서도 선명)
     ===================================================== */
  var N = ITEMS.length, SEG = 360 / N, rot = 0, spinning = false;
  function centerOf(i) { return (i + 0.5) * SEG; }        // 칸 i 의 중심각 (위쪽 0°, 시계 방향)

  (function buildWheel() {
    var R = 100, paths = '', texts = '', lines = '', ssr = '';
    function pt(deg, r) { var t = (deg - 90) * Math.PI / 180; return (r * Math.cos(t)).toFixed(2) + ' ' + (r * Math.sin(t)).toFixed(2); }
    $.each(ITEMS, function (i, it) {
      var a0 = i * SEG, a1 = (i + 1) * SEG, c = centerOf(i), flip = c > 180;
      var fill = it.r === 'SSR' ? 'url(#gSSR)' : it.c;
      paths += '<path d="M0 0 L' + pt(a0, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + pt(a1, R) + ' Z" fill="' + fill + '"/>';
      lines += '<line x1="0" y1="0" x2="' + pt(a0, R).replace(' ', '" y2="') + '"/>';
      var rotA = c - 90 + (flip ? 180 : 0);                  // 왼쪽 반원은 글자가 뒤집히지 않게
      texts += '<text transform="rotate(' + rotA + ')" x="' + (flip ? -87 : 87) + '" y="0" text-anchor="' + (flip ? 'start' : 'end') + '">' + it.t + '</text>';
      if (it.r === 'SSR') {                                  // SSR 칸 가장자리에 작은 별
        $.each([-9, 9], function (k, d) { var p = pt(c + d, 93).split(' '); ssr += '<text x="' + p[0] + '" y="' + p[1] + '">✦</text>'; });
      }
    });
    var svg =
      '<svg viewBox="-100 -100 200 200" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="gSSR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe37a"/><stop offset=".5" stop-color="#ffb2dc"/><stop offset="1" stop-color="#a9ecff"/></linearGradient>' +
      '<pattern id="wDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="#fff" opacity=".38"/></pattern>' +
      '<radialGradient id="wShade" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0.25" stop-color="#fff" stop-opacity=".25"/><stop offset="0.7" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient>' +
      '<radialGradient id="wDotMask" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset=".35" stop-color="#000"/><stop offset=".55" stop-color="#fff"/></radialGradient>' +
      '<mask id="wMask"><circle r="100" fill="url(#wDotMask)"/></mask>' +
      '</defs>' +
      '<g class="w-seg">' + paths + '</g>' +
      '<circle r="100" fill="url(#wDots)" mask="url(#wMask)"/>' +        // 만화 망점
      '<circle r="100" fill="url(#wShade)"/>' +
      '<g class="w-line">' + lines + '</g>' +
      '<g class="w-dot">' + $.map(ITEMS, function (it, i) { var p = pt(i * SEG, 96).split(' '); return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4"/>'; }).join('') + '</g>' +
      '<g class="w-ssr">' + ssr + '</g>' +
      '<g class="w-text">' + texts + '</g>' +
      '</svg>';
    $('#wheel').html(svg);
  })();

  (function buildBulbs() {   // 테두리 별 전구
    var html = '', n = 20;
    for (var i = 0; i < n; i++) html += '<i class="bulb" style="transform:rotate(' + (i * 360 / n) + 'deg) translateY(-12.15rem)"></i>';
    $('#rim').html(html);
  })();


  function fanfare(rank) {   // 결과 효과음 (등급이 높을수록 화려하게)
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, notes = rank === 'SSR' ? [523.3, 659.3, 784, 1046.5, 1318.5] : rank === 'SR' ? [523.3, 659.3, 784, 1046.5] : [523.3, 784];
      $.each(notes, function (i, f) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.05, t + i * 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.22);
        o.connect(g); g.connect(AC.destination); o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.24);
      });
    } catch (e) {}
  }

  function tickSound() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = 'square'; o.frequency.value = 1500;
      g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.035);
    } catch (e) {}
  }
  function currentAngle() {   // 지금 원판이 돌아간 각도
    var m = $('#wheel').css('transform').match(/matrix\(([^)]+)\)/);
    if (!m) return 0;
    var v = m[1].split(',').map(parseFloat);
    return (Math.atan2(v[1], v[0]) * 180 / Math.PI + 360) % 360;
  }

  function confetti() {
    var $r = $('#roulette'), colors = $.map(ITEMS, function (it) { return it.c; });
    for (var i = 0; i < 30; i++) {
      var ang = Math.random() * Math.PI * 2, dist = 10 + Math.random() * 9;
      var $c = $('<i class="confetti"></i>').css({
        left: '50%', top: '50%', background: colors[i % colors.length], rotate: (Math.random() * 360) + 'deg'
      }).appendTo($r);
      (function ($c, ang, dist) {
        $({ p: 0 }).animate({ p: 1 }, {
          duration: 900 + Math.random() * 500, easing: 'swing',
          step: function (p) {
            var rem = parseFloat($('html').css('font-size'));
            $c.css({ translate: (Math.cos(ang) * dist * rem * p) + 'px ' + (Math.sin(ang) * dist * rem * p + 5 * rem * p * p) + 'px', opacity: 1 - p });
          },
          complete: function () { $c.remove(); }
        });
      })($c, ang, dist);
    }
  }

  function spin() {
    if (spinning) return;
    spinning = true;
    var $r = $('#roulette'), $p = $('#pointer');
    $r.removeClass('done').addClass('spinning');
    $('#result').removeClass('show');

    var idx = Math.floor(Math.random() * N);
    var jitter = (Math.random() - 0.5) * SEG * 0.7;       // 칸 정중앙에서 살짝 벗어난 위치에 멈춤
    var target = 360 - (centerOf(idx) + jitter);           // 포인터(위) 아래에 idx 칸이 오는 각도
    var cur = ((rot % 360) + 360) % 360;
    var delta = ((target - cur) % 360 + 360) % 360;
    rot += 360 * 6 + delta;

    $('#wheel').css({ transition: 'transform 5.2s cubic-bezier(.12,.7,.08,1)', transform: 'rotate(' + rot + 'deg)' });

    // 칸 경계를 지날 때마다 포인터가 '틱' 하고 튕김
    var last = -1;
    (function watch() {
      if (!spinning) return;
      var under = Math.floor(((360 - currentAngle()) % 360) / SEG);
      if (under !== last) {
        if (last !== -1) { $p.removeClass('kick'); void $p[0].offsetWidth; $p.addClass('kick'); tickSound(); }
        last = under;
      }
      requestAnimationFrame(watch);
    })();

    setTimeout(function () {
      spinning = false;
      $r.removeClass('spinning').addClass('done');
      var it = ITEMS[idx];
      $('#resultRank').text(it.r);
      $('#resultStars').text(it.r === 'SSR' ? '★★★★★' : it.r === 'SR' ? '★★★★' : '★★★');
      $('#resultText').text(it.t);
      $('#result').removeClass('r-SSR r-SR r-R').addClass('r-' + it.r + ' show');
      $r.removeClass('rk-SSR rk-SR rk-R').addClass('rk-' + it.r);
      fanfare(it.r);
      confetti();
    }, 5300);
  }
  $('#wheel, #hub').on('click', spin);
  $('#result').on('click', function () { $(this).removeClass('show'); $('#roulette').removeClass('done'); });

  /* =====================================================
     4) 캐릭터 호버 → 춤 + 음표
     ===================================================== */
  /* ---- 유튜브 BGM 제어 (공식 iframe 에 postMessage 로 명령만 보냄)
          춤은 img/dance_trio.webp (로컬 파일) 이라 유튜브 없이도 항상 나옵니다 ---- */
  var wantPlay = false;
  var YT = {
    bgm: { frame: '#bgmFrame', id: BGM_ID, ready: false, failed: false, extra: '' }
  };
  function ytCmd(key, func, args) {
    var f = $(YT[key].frame)[0];
    if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), '*');
  }
  (function initYT() {
    var origin = /^https?:$/.test(location.protocol) ? '&origin=' + encodeURIComponent(location.origin) : '';
    $.each(YT, function (key, p) {
      $(p.frame).on('load', function () {         // 플레이어에게 상태(준비/오류)를 알려 달라고 요청
        this.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: key, channel: 'widget' }), '*');
      }).attr('src', 'https://www.youtube.com/embed/' + p.id + '?enablejsapi=1&controls=0&rel=0&playsinline=1&loop=1&playlist=' + p.id + p.extra + origin);
    });
    $(window).on('message', function (e) {
      var ev = e.originalEvent, d, key = null;
      if (!/youtube\.com$/.test(ev.origin)) return;
      $.each(YT, function (k, p) { var f = $(p.frame)[0]; if (f && f.contentWindow === ev.source) key = k; });
      if (!key) return;
      try { d = JSON.parse(ev.data); } catch (x) { return; }
      var p = YT[key];
      if ((d.event === 'onReady' || d.event === 'initialDelivery') && !p.ready) {
        p.ready = true; p.failed = false;
        $('#np').removeClass('fail'); ytCmd('bgm', 'setVolume', [0]);
        if (wantPlay && !muted) { playing = false; bgmIn(); }
      }
      if (d.event === 'onError') {                 // 임베드 금지 영상, 주소 오류 등
        p.failed = true;
        $('#np').addClass('fail');
      }
    });
    setTimeout(function () {                       // 8초 안에 준비가 안 되면 BGM 카드에 안내 표시
      if (!YT.bgm.ready) { YT.bgm.failed = true; $('#np').addClass('fail'); }
    }, 8000);
    var eq = '';
    for (var k = 0; k < 14; k++) eq += '<i style="animation-delay:-' + (Math.random() * .45).toFixed(2) + 's;animation-duration:' + (.3 + Math.random() * .3).toFixed(2) + 's"></i>';
    $('#npEq').html(eq);
  })();
  /* ---- 볼륨 페이드 : setVolume 을 짧은 간격으로 조금씩 바꿔 부드럽게 ---- */
  var vol = 0, fadeT = null, playing = false;
  function fadeTo(target, ms, done) {
    clearInterval(fadeT);
    var from = vol, t0 = Date.now();
    fadeT = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms), e = k * k * (3 - 2 * k);   // 부드러운 곡선
      vol = from + (target - from) * e;
      ytCmd('bgm', 'setVolume', [Math.round(vol)]);
      if (k >= 1) { clearInterval(fadeT); if (done) done(); }
    }, 40);
  }
  function bgmIn() {
    if (!playing) { vol = 0; ytCmd('bgm', 'setVolume', [0]); ytCmd('bgm', 'playVideo'); playing = true; }
    fadeTo(BGM_VOLUME, FADE_IN_MS * (1 - vol / BGM_VOLUME));    // 페이드 아웃 도중이면 그 볼륨에서 이어서 올림
  }
  function bgmOut() {
    if (!playing) return;
    fadeTo(0, FADE_OUT_MS * (vol / BGM_VOLUME), function () { ytCmd('bgm', 'pauseVideo'); playing = false; });
  }
  function musicOn() {
    wantPlay = true; $('#np').addClass('show');
    if (!muted) bgmIn();
  }
  function musicOff() {
    wantPlay = false; $('#np').removeClass('show');
    bgmOut();
  }
  /* ---- 음소거 버튼 ---- */
  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('sgc-muted', m ? '1' : '0'); } catch (e) {}
    $('#muteBtn').toggleClass('off', m).attr({ 'aria-pressed': m, 'aria-label': m ? '소리 켜기' : '소리 끄기' }).find('.mb-ico').text(m ? '🔇' : '🔊');
    $('#np').toggleClass('muted', m);
    if (wantPlay) { if (m) bgmOut(); else bgmIn(); }
  }
  $('#muteBtn').on('click', function () { setMuted(!muted); });
  setMuted(muted);

  var noteTimer = null, SHAPE = ['star', 'star', 'heart', 'dia', 'dot'], SCOL2 = ['#ff4f9a', '#7a5cff', '#ffffff', '#ff9fcb', '#b9a4ff'];   // 춤출 때 떠오르는 반짝이 모양·색
  function spawnNote() {
    var size = (0.7 + Math.random() * 0.8).toFixed(2) + 'rem';
    var $n = $('<i class="note ' + SHAPE[Math.floor(Math.random() * SHAPE.length)] + '"></i>')
      .css({ left: (8 + Math.random() * 84) + '%', top: (20 + Math.random() * 45) + '%', width: size, height: size,
             background: SCOL2[Math.floor(Math.random() * SCOL2.length)], animationDelay: (-Math.random()).toFixed(2) + 's', opacity: 0 })
      .appendTo('#notes');
    var drift = (Math.random() - 0.5) * 60;
    $n.animate({ opacity: 1 }, 200).animate({ top: '-30%', marginLeft: drift, opacity: 0 }, 1400, 'swing', function () { $n.remove(); });
  }
  /* ---- 3인 댄스 ----
     - 페이지가 열릴 때 춤 파일을 미리 불러와 첫 프레임까지 준비(decode)해 둠
     - 마우스를 올리면 기다림 없이 준비된 춤을 바로 보여 줌 → 정지 이미지와 같은 포즈에서 시작
     - 마우스를 떼면 다음 호버용으로 새 사본을 다시 준비 (그래서 매번 첫 동작부터) */
  var trioSrc = $('#trioAnim').data('src'), trioBlob = null, trioSeq = 0;
  var trioNext = null, trioCurURL = null, trioWaiting = false;
  function trioFreshURL() {
    if (trioBlob) return URL.createObjectURL(trioBlob);                 // 웹 서버/단일 파일: 메모리 사본
    if (location.protocol === 'file:') return trioSrc + '?r=' + (++trioSeq);   // 파일 더블클릭: 새 주소로 다시 읽기
    return trioSrc;
  }
  function trioPrepare() {
    if (trioNext && /^blob:/.test(trioNext.url)) URL.revokeObjectURL(trioNext.url);
    var item = { url: trioFreshURL(), ready: false }, im = new Image();
    im.onload = function () {
      var done = function () { item.ready = true; item.img = im; if (trioWaiting && trioNext === item && trioMode === 'webp') trioShow(); };
      if (im.decode) im.decode().then(done, done); else done();
    };
    im.src = item.url;
    trioNext = item;
  }
  function trioShow() {
    trioWaiting = false;
    var item = trioNext; trioNext = null;
    if (trioCurURL && /^blob:/.test(trioCurURL) && trioCurURL !== item.url) URL.revokeObjectURL(trioCurURL);
    trioCurURL = item.url;
    $('#trioAnim').attr('src', item.url);
    $('#chars').addClass('trio-on');
  }
  function playTrio() {
    if (trioMode === 'video') { if (V.ready) vidStart(); else trioWaiting = true; return; }
    if (trioMode === 'webp' && trioNext && trioNext.ready) trioShow();
    else trioWaiting = true;                                            // 아직 준비 중이면 정지 이미지 유지 → 준비되는 즉시 시작
  }
  function stopTrio() {
    trioWaiting = false;
    $('#chars').removeClass('trio-on');
    if (trioMode === 'video') { vidStop(); return; }
    setTimeout(function () {                                            // 사라지는 중엔 그대로 두었다가 정리 + 다음 사본 준비
      if ($('#chars').hasClass('dance')) return;
      $('#trioAnim').removeAttr('src');
      if (trioCurURL && /^blob:/.test(trioCurURL)) URL.revokeObjectURL(trioCurURL);
      trioCurURL = null;
      if (!trioNext) trioPrepare();
    }, 150);
  }

  /* ---- 동영상 방식 (기본) ----
     큰 움직이는 WebP 는 사파리에서 버벅여서, 춤을 동영상 한 장(위 = 색, 아래 = 투명도)으로 만들어 두고
     WebGL 캔버스에 위아래를 합쳐 투명 배경으로 그림. 동영상은 그래픽 칩이 풀어 줘서 모든 브라우저에서 가벼움.
     WebGL·동영상이 안 되는 환경(예: index.html 을 더블클릭해 연 경우)에서는 자동으로 WebP 방식으로 돌아감 */
  var trioMode = 'pending', V = { ready: false, on: false, shown: false };
  var VID_W = 1358, VID_H = 1350, PART_H = 670, GAP = 10, PIC_W = 1357;   // dance_trio_alpha.mp4 배치
  function vidFail() {
    if (trioMode === 'webp') return;
    trioMode = 'webp'; $('#chars').removeClass('vid');
    if (V.el) { try { V.el.pause(); V.el.removeAttribute('src'); V.el.load(); } catch (e) {} $(V.el).remove(); }
    webpInit();
    if (trioWaiting) { trioWaiting = false; if ($('#chars').hasClass('dance')) playTrio(); }
  }
  function vidDraw() {
    var g = V.gl;
    g.bindTexture(g.TEXTURE_2D, V.tex);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, V.el);   // 다른 출처 영상이면 여기서 오류 → WebP 로
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
  function vidNext(id) {                                               // 다음 새 프레임 때 다시 그리기 예약
    if (!V.raf && V.el.requestVideoFrameCallback) V.el.requestVideoFrameCallback(function () { vidFrame(id); });
    else requestAnimationFrame(function () { vidFrame(id); });
  }
  function vidFrame(id) {
    if (!V.on || id !== V.loop) return;
    try { vidDraw(); } catch (e) { vidFail(); return; }
    if (!V.shown) { V.shown = true; $('#chars').addClass('trio-on'); }   // 첫 프레임을 그린 뒤에 정지 이미지와 교체
    vidNext(id);
  }
  function vidStart() {
    trioWaiting = false;
    clearTimeout(V.stopT);
    if (V.on) return;
    V.on = true; V.shown = false; V.raf = false;
    try { V.el.currentTime = 0; } catch (e) {}
    var p = V.el.play();
    if (p && p.catch) p.catch(function () { V.on = false; vidFail(); });
    var id = V.loop = (V.loop || 0) + 1;
    vidNext(id);
    setTimeout(function () {                                            // 프레임 알림이 안 오는 브라우저면 화면 주기마다 그리기로 전환
      if (V.on && !V.shown && id === V.loop) { V.raf = true; id = V.loop = V.loop + 1; vidNext(id); }
    }, 600);
  }
  function vidStop() {
    V.on = false;
    clearTimeout(V.stopT);
    V.stopT = setTimeout(function () {                                  // 다음 호버를 위해 첫 동작으로 되감아 둠
      if (V.on) return;
      try { V.el.pause(); V.el.currentTime = 0; } catch (e) {}
    }, 150);
  }
  function vidInit() {
    var cvs = document.getElementById('trioCanvas'), src = cvs && $(cvs).data('video');
    if (!src || !window.WebGLRenderingContext) return false;
    var g = cvs.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }) ||
            cvs.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!g) return false;
    function sh(type, code) { var o = g.createShader(type); g.shaderSource(o, code); g.compileShader(o); return o; }
    var pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5); gl_Position = vec4(p, 0.0, 1.0); }'));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, 'precision mediump float; uniform sampler2D t; uniform vec4 m; varying vec2 uv;' +
      'void main(){ vec2 c = vec2(uv.x * m.x, uv.y * m.y); vec3 col = texture2D(t, c).rgb; float a = texture2D(t, vec2(c.x, c.y + m.z)).r; gl_FragColor = vec4(min(col, vec3(a)), a); }'));
    g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return false;
    g.useProgram(pr);
    var buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    var loc = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    g.uniform4f(g.getUniformLocation(pr, 'm'), PIC_W / VID_W, PART_H / VID_H, (PART_H + GAP) / VID_H, 0);
    var tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.viewport(0, 0, cvs.width, cvs.height);
    g.clearColor(0, 0, 0, 0);
    V.gl = g; V.tex = tex;
    var v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.className = 'trio-video';
    $(v).appendTo('#chars .troupe');                                    // 사파리는 화면에 붙어 있는 영상만 제대로 재생
    V.el = v;
    var giveUp = setTimeout(vidFail, 10000);
    $(v).one('loadeddata', function () {
      clearTimeout(giveUp);
      if (trioMode === 'webp') return;
      try { vidDraw(); } catch (e) { vidFail(); return; }               // 첫 프레임을 미리 한 번 그려 봄 (준비 + 사용 가능 확인)
      trioMode = 'video'; V.ready = true; $('#chars').addClass('vid');
      if (trioWaiting && $('#chars').hasClass('dance')) vidStart();
    }).one('error', function () { clearTimeout(giveUp); vidFail(); });
    function setSrc(u) { v.src = u; v.load(); }
    if (/^data:/.test(src)) {                                           // 단일 파일 버전: 내장 데이터를 메모리 사본(Blob)으로
      var bin = atob(src.split(',')[1]), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      setSrc(URL.createObjectURL(new Blob([arr], { type: 'video/mp4' })));
    } else if (window.fetch && /^https?:$/.test(location.protocol)) {   // 웹 서버: 한 번 받아 메모리에 두고 재생 (되감기가 즉시)
      fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
        .then(function (b) { setSrc(URL.createObjectURL(b)); }, function () { setSrc(src); });
    } else return false;                                                // 파일 더블클릭(file://)은 캔버스에 그릴 수 없음 → WebP
    trioMode = 'pending';
    return true;
  }
  function webpInit() {
    try {
      if (/^data:/.test(trioSrc)) {                                     // 단일 파일 버전: 내장 데이터를 Blob 으로
        var bin = atob(trioSrc.split(',')[1]), buf = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        trioBlob = new Blob([buf], { type: 'image/webp' });
      } else if (window.fetch && /^https?:$/.test(location.protocol)) { // 웹 서버: 한 번만 내려받아 메모리에 둠
        fetch(trioSrc).then(function (r) { return r.blob(); }).then(function (b) {
          trioBlob = b; if (!$('#chars').hasClass('dance')) trioPrepare();
        }).catch(function () {});
      }
    } catch (e) {}
    trioPrepare();
  }
  try { if (!vidInit()) vidFail(); } catch (e) { vidFail(); }

  /* 호버를 떼도 BGM 이 완전히 페이드아웃될 때까지 춤(과 NOW PLAYING 카드)은 계속 → 소리와 함께 마무리 */
  var lingerT = null;
  function startNotes() { if (!noteTimer) { spawnNote(); noteTimer = setInterval(spawnNote, 220); } }
  function stopNotes()  { clearInterval(noteTimer); noteTimer = null; }
  function danceOn() {
    if (lingerT) {                                    // 마무리 중에 다시 올리면: 춤은 끊김 없이 그대로, 소리만 다시 키움
      clearTimeout(lingerT); lingerT = null;
      startNotes(); musicOn(); return;
    }
    if ($('#chars').hasClass('dance')) return;
    $('#chars').addClass('dance'); $('#poster').addClass('summon'); playTrio(); startNotes(); musicOn();
  }
  function danceOff() {
    if (!$('#chars').hasClass('dance') || lingerT) return;
    var ms = (playing && !muted) ? FADE_OUT_MS * (vol / BGM_VOLUME) + 80 : 0;   // 남은 페이드아웃 시간
    stopNotes();
    wantPlay = false; bgmOut();
    lingerT = setTimeout(function () {
      lingerT = null;
      $('#chars').removeClass('dance'); $('#poster').removeClass('summon'); $('#np').removeClass('show');
      stopTrio();
    }, ms);
  }
  $('#chars').on('mouseenter', danceOn).on('mouseleave', danceOff)
             .on('touchstart', function () { $(this).hasClass('dance') ? danceOff() : danceOn(); });
  /* 음악 카드(NOW PLAYING)로 마우스를 옮겨도 음악이 계속 나오게 → 광고가 나오면 카드 안에서 '광고 건너뛰기'를 누를 수 있음 */
  $('#np').on('mouseenter', function () { if ($(this).hasClass('show')) danceOn(); }).on('mouseleave', danceOff);

  /* =====================================================
     로고 클릭 → 글자가 차례로 통통 + 픽셀 조각 + 8비트 효과음
     ===================================================== */
  var logoBusy = false;
  function logoSound() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime;
      $.each([523.3, 784, 659.3, 1046.5], function (i, f) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.05, t + i * 0.07); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.12);
        o.connect(g); g.connect(AC.destination); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.13);
      });
    } catch (e) {}
  }
  function pixelBurst() {
    var $b = $('.brand'), colors = ['#6f7bff', '#4dffa6', '#ff7ae3', '#ffc928', '#fff'];
    var w = $('#logo').width(), hgt = $('#logo').height(), rem = parseFloat($('html').css('font-size'));
    for (var i = 0; i < 22; i++) {
      var x0 = w * (0.15 + Math.random() * 0.7), y0 = hgt * (0.2 + Math.random() * 0.5);
      var vx = (Math.random() - 0.5) * 18 * rem, vy = -(5 + Math.random() * 9) * rem;
      var $p = $('<i class="pix"></i>').css({ left: x0, top: y0, background: colors[i % colors.length] }).appendTo($b);
      (function ($p, vx, vy) {
        $({ t: 0 }).animate({ t: 1 }, {
          duration: 800 + Math.random() * 400, easing: 'linear',
          step: function (t) { $p.css({ translate: (vx * t) + 'px ' + (vy * t + 16 * rem * t * t) + 'px', opacity: 1 - t * t }); },
          complete: function () { $p.remove(); }
        });
      })($p, vx, vy);
    }
  }
  function logoHop() {
    if (logoBusy) return;
    logoBusy = true;
    logoSound(); pixelBurst();
    $.each(['.lt-s', '.lt-g', '.lt-c'], function (i, sel) {
      setTimeout(function () { $('#logo ' + sel).removeClass('hop'); void document.querySelector('#logo ' + sel).getBBox(); $('#logo ' + sel).addClass('hop'); }, i * 110);
    });
    setTimeout(function () { $('#logo .lt').removeClass('hop'); logoBusy = false; }, 1000);
  }
  $('#logo').on('click', logoHop).on('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); logoHop(); } });

  /* ---------- 스폰서 : img/ 에 로고 파일이 있으면 글자 배지를 이미지로 교체 ---------- */
  $('.sp-logo[data-logo]').each(function () {
    var $s = $(this), name = $.trim($s.text()), img = new Image();
    img.onload = function () {
      $s.addClass('has-img').toggleClass('tall', img.naturalHeight / img.naturalWidth > 0.7)
        .empty().append($('<img>', { src: img.src, alt: name }));
    };
    img.src = $s.data('logo');
  });

  /* =====================================================
     스폰서 로고 호버 → 대표 게임 카드
     ===================================================== */
  var artCache = {};
  $('.sp-logo[data-art]').each(function () {          // 대표 이미지가 있는지 미리 확인
    var key = $(this).data('key'), src = $(this).data('art'), im = new Image();
    im.onload = function () { artCache[key] = src; };
    im.src = src;
  });
  var spHideT = null;
  function showSponsor(el) {
    var key = $(el).data('key'), d = SPONSORS[key]; if (!d) return;
    clearTimeout(spHideT);
    $('.sp-logo').removeClass('on'); $(el).addClass('on');
    $('#spcName').text(d.name); $('#spcDesc').text(d.desc);
    $('#spcGames').html($.map(d.games, function (g) { return '<li>' + g + '</li>'; }).join(''));
    if (artCache[key]) $('#spcArt').css('background', '#2b2250').html($('<img>', { src: artCache[key], alt: d.games[0] })).append($('<span class="spc-tag">').text('FEATURED · ' + d.games[0]));
    else $('#spcArt').css('background', d.bg).html('<div class="spc-ph"><small>FEATURED TITLE</small><b>' + d.games[0] + '</b></div>');
    var $c = $('#spCard'), r = el.getBoundingClientRect(), w = $c.outerWidth(), h = $c.outerHeight(), gap = remPx() * 0.9;
    var x = Math.max(remPx(), Math.min(innerWidth - w - remPx(), r.left + r.width / 2 - w / 2));
    $c.css({ left: x, top: r.top - h - gap }).addClass('show');
  }
  function hideSponsor() {
    spHideT = setTimeout(function () { $('#spCard').removeClass('show'); $('.sp-logo').removeClass('on'); }, 120);
  }
  $('.sp-logo[data-key]').on('mouseenter focus', function () { showSponsor(this); }).on('mouseleave blur', hideSponsor);

  /* =====================================================
     행사 안내 팝업
     ===================================================== */
  var $guide = $('#guide'), lastFocus = null;
  function openGuide() { lastFocus = document.activeElement; $guide.addClass('open'); setTimeout(function () { $guide.find('.guide-win').trigger('focus'); }, 50); logoSound(); }
  function closeGuide() { $guide.removeClass('open'); if (lastFocus) $(lastFocus).trigger('focus'); }
  $('.info-more').on('click', openGuide);   // 버튼을 감싼 칸 전체에 연결 (3D 로 뒤집힌 카드 위에서도 확실히 눌리게)
  $guide.on('click', '[data-close]', closeGuide);
  $guide.on('click', '.guide-tabs button', function () {
    var t = $(this).data('tab');
    $guide.find('.guide-tabs button').removeClass('on').filter(this).addClass('on');
    $guide.find('.gp').removeClass('on').filter('[data-tab="' + t + '"]').addClass('on');
  });
  $(document).on('keydown', function (e) { if (e.key === 'Escape' && $guide.hasClass('open')) closeGuide(); });

  /* =====================================================
     5) QR 클릭 → 고양이 귀 · 발
     ===================================================== */
  function toggleQr() {
    var on = !$('#qr').hasClass('on');
    $('#qr').toggleClass('on', on);
    $('#qrLabel').text(on ? 'SCAN ME!' : 'CLICK ME!!');
  }
  $('#qr').on('click', toggleQr).on('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleQr(); } });

  /* =====================================================
     6) 배경을 돌아다니는 마스코트
     ===================================================== */
  /* 글씨·캐릭터·룰렛 등 화면 요소의 실제 위치를 매번 재서,
     그 위를 지나가지 않는 빈 공간 사이로만 직선 이동합니다.
     (호버 때 뜨는 NOW PLAYING 카드 자리도 미리 비워 둠, 창 크기가 바뀌면 바로 다시 길을 찾음) */
  var BLOCKERS = '.brand, .copy, .lead, .ticket-wrap, .chars, .chars-tip, #muteBtn, #roulette, #rHint, #qr, #qrLabel, #np, .sponsors, .venue, .desc';
  function remPx() { return parseFloat($('html').css('font-size')); }
  function rectOf(el) {
    if (el.id === 'np') {                              // 숨어 있을 땐 작게 줄어 있으므로, 펼쳐졌을 때 크기로 계산
      var f = el.offsetParent.getBoundingClientRect();
      return { left: f.left + el.offsetLeft, top: f.top + el.offsetTop, right: f.left + el.offsetLeft + el.offsetWidth, bottom: f.top + el.offsetTop + el.offsetHeight };
    }
    return el.getBoundingClientRect();
  }
  function blockRects(except, padScale) {
    var pad = remPx() * 1.2 * (padScale === undefined ? 1 : padScale), list = $(BLOCKERS).map(function () {
      var r = rectOf(this);
      return { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad };
    }).get();
    var mp = remPx() * 0.6;
    $('.mascot').not(except).each(function () {       // 다른 마스코트의 현재 위치와 목적지도 피함
      var d = $(this).data('dest'); if (d) list.push(d);
      var r = this.getBoundingClientRect(); if (r.width) list.push({ l: r.left - mp, t: r.top - mp, r: r.right + mp, b: r.bottom + mp });
    });
    return list;
  }
  function hits(x, y, w, h, list) {
    for (var i = 0; i < list.length; i++) { var o = list[i]; if (x < o.r && x + w > o.l && y < o.b && y + h > o.t) return true; }
    return false;
  }
  function pathClear(x0, y0, x1, y1, w, h, list) {
    var n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 10));
    for (var i = 1; i <= n; i++) {
      var t = i / n;
      if (hits(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w, h, list)) return false;
    }
    return true;
  }
  function mascotBox($m) {                             // 둥실거리는 높이·기울기까지 포함한 크기
    return { w: $m.outerWidth() * 1.06, h: $m.outerHeight() + remPx() * 1.4 };
  }
  function freeSpot($m) {
    var s = mascotBox($m);
    for (var pass = 0; pass < 2; pass++) {             // 자리가 좁으면 여유 간격을 조금 줄여 한 번 더
      var list = blockRects($m, pass ? 0.5 : 1);
      for (var k = 0; k < 500; k++) {
        var x = Math.random() * (innerWidth - s.w), y = Math.random() * (innerHeight - s.h);
        if (!hits(x, y, s.w, s.h, list)) return { x: x, y: y };
      }
    }
    return null;
  }
  function overlapping($m) {
    var s = mascotBox($m), p = $m.position();
    return hits(p.left, p.top, s.w, s.h, blockRects($m, 0.3));
  }
  function teleport($m) {                              // 겹쳐 있거나 갈 곳이 없으면: 사라졌다가 빈자리에서 다시 나타남
    clearTimeout($m.data('timer'));
    $m.removeClass('m-show');
    $m.data('timer', setTimeout(function () {
      var p = freeSpot($m);
      if (!p) { $m.data('dest', null).css({ transition: 'none', left: '-20rem', top: 0 }); $m.data('timer', setTimeout(function () { teleport($m); }, 2000)); return; }
      var s = mascotBox($m);
      $m.css({ transition: 'none', left: p.x, top: p.y }).data('dest', { l: p.x, t: p.y, r: p.x + s.w, b: p.y + s.h });
      void this.offsetWidth;
      $m.css('transition', 'opacity .6s').addClass('m-show');
      $m.data('timer', setTimeout(function () { wander($m); }, 1500));
    }, 650));
  }
  function wander($m) {
    clearTimeout($m.data('timer'));
    var s = mascotBox($m), pos = $m.position(), x0 = pos.left, y0 = pos.top, pick = null, list = null;
    $.each([1, 0.5, 0.25], function (i, k) {            // 지금 자리가 안 겹치는 여유 간격 기준으로 길을 찾음
      var l = blockRects($m, k); if (!hits(x0, y0, s.w, s.h, l)) { list = l; return false; }
    });
    if (!list) { teleport($m); return; }                // 이미 글씨/캐릭터와 겹쳐 있으면 순간이동
    for (var k = 0; k < 250 && !pick; k++) {
      var x1 = Math.random() * (innerWidth - s.w), y1 = Math.random() * (innerHeight - s.h);
      if (Math.hypot(x1 - x0, y1 - y0) < innerWidth * 0.1) continue;
      if (!hits(x1, y1, s.w, s.h, list) && pathClear(x0, y0, x1, y1, s.w, s.h, list)) pick = { x: x1, y: y1 };
    }
    if (!pick) {
      if (overlapping($m)) { teleport($m); return; }   // 겹친 채 갇혀 있으면 순간이동
      $m.data('timer', setTimeout(function () { wander($m); }, 1200)); return;      // 갈 곳이 없으면 잠깐 쉬었다가 다시
    }
    var dist = Math.hypot(pick.x - x0, pick.y - y0);
    var dur = Math.min(13000, Math.max(4500, dist / (remPx() * 3) * 1000));  // 초당 약 3rem (천천히)
    $m.data('dest', { l: pick.x, t: pick.y, r: pick.x + s.w, b: pick.y + s.h });
    $m.find('img').css('transform', pick.x < x0 ? 'scaleX(-1)' : 'scaleX(1)');   // 가는 방향을 바라봄
    $m.css({ transition: 'left ' + dur + 'ms ease-in-out, top ' + dur + 'ms ease-in-out, opacity .6s', left: pick.x, top: pick.y });
    $m.data('timer', setTimeout(function () { wander($m); }, dur + 1800 + Math.random() * 3500));   // 도착하면 잠깐 쉬었다가 다음 이동
  }
  function startMascots() {
    $('.mascot').addClass('m-in').each(function (i) {
      var $m = $(this);
      setTimeout(function () { teleport($m); }, i * 500);     // 하나씩 빈자리를 찾아 나타남 (못 찾으면 숨은 채 다시 시도)
    });
  }
  var resizeT = null;
  $(window).on('resize', function () {               // 창 크기가 바뀌면 그 자리에서 멈추고 새 길을 찾음
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      $('.mascot.m-in').each(function () {
        var $m = $(this), cs = getComputedStyle(this);
        $m.css({ transition: 'opacity .6s', left: cs.left, top: cs.top });
        if (overlapping($m)) teleport($m); else wander($m);
      });
    }, 200);
  });

  /* =====================================================
     7) 마우스 패럴랙스 (배경 도형)
     ===================================================== */
  $(document).on('mousemove', function (e) {
    var dx = e.clientX / window.innerWidth - 0.5, dy = e.clientY / window.innerHeight - 0.5;
    $('.bg [data-depth]').each(function () {
      var d = parseFloat($(this).data('depth')) * 40;
      $(this).css('translate', (dx * d) + 'px ' + (dy * d) + 'px');
    });
  });


  /* =====================================================
     8) 클릭 효과 + 효과음
        - 포스터 어디든 누르면 그 자리에서 링이 퍼지고 별 조각이 튀며 "띠링" 소리
        - 스폰서 로고에 올리면 "톡", 입장권이 뒤집힐 때 "휙"
     ===================================================== */
  var FX_BITS = ['✦', '★', '♥', '✧', '◆'], FX_COL = ['#ff4f9a', '#7a5cff', '#ff8cc0', '#9db8ff', '#ffc928'];
  var CHIME_HZ = [1046.5, 1174.7, 1318.5, 1568, 1760];                   // 도 레 미 솔 라 (높은 음)
  function sparkleSound() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, f = CHIME_HZ[Math.floor(Math.random() * CHIME_HZ.length)];
      $.each([f, f * 1.5], function (i, fr) {
        var o = AC.createOscillator(), g = AC.createGain(), s0 = t + i * 0.05;
        o.type = 'sine'; o.frequency.setValueAtTime(fr, s0);
        g.gain.setValueAtTime(0.0001, s0); g.gain.exponentialRampToValueAtTime(0.06, s0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 0.35);
        o.connect(g); g.connect(AC.destination); o.start(s0); o.stop(s0 + 0.4);
      });
    } catch (e) {}
  }
  function softTick() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = 'triangle'; o.frequency.value = 2200;
      g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.06);
    } catch (e) {}
  }
  function whoosh() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, n = Math.floor(AC.sampleRate * 0.4), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.4;
      bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(3200, t + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      src.connect(bp); bp.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + 0.4);
    } catch (e) {}
  }
  function burst(x, y) {
    var $fx = $('#fx'), html = '<i class="fx-ring" style="left:' + x + 'px;top:' + y + 'px"></i><i class="fx-ring r2" style="left:' + x + 'px;top:' + y + 'px"></i>';
    for (var i = 0; i < 9; i++) {
      var ang = (i / 9) * Math.PI * 2 + Math.random() * 0.5, dist = 40 + Math.random() * 50;
      html += '<i class="fx-bit" style="left:' + x + 'px;top:' + y + 'px;color:' + FX_COL[i % FX_COL.length] +
              ';--x:' + (Math.cos(ang) * dist).toFixed(0) + 'px;--y:' + (Math.sin(ang) * dist).toFixed(0) + 'px;--r:' + (Math.random() * 240 - 120).toFixed(0) + 'deg">' +
              FX_BITS[Math.floor(Math.random() * FX_BITS.length)] + '</i>';
    }
    var $b = $(html).appendTo($fx);
    setTimeout(function () { $b.remove(); }, 900);
  }
  $('#poster').on('pointerdown', function (e) {
    if ($(e.target).closest('.guide').length) return;   // 안내 팝업 안에서는 효과 없음
    burst(e.clientX, e.clientY);
    sparkleSound();
  });
  $('.sp-logo').on('mouseenter', softTick);

  /* =====================================================
     9) 귀여운 커서 : 인형 키링이 마우스에 매달려 흔들림 (진자 운동)
        마우스가 옆으로 빨리 움직이면 반대쪽으로 휘청 → 천천히 제자리로
     ===================================================== */
  var $cur = $('#cursor'), $swing = $cur.find('.cur-swing'), $yaw = $cur.find('.cur-yaw');
  var cx = -100, cy = -100, lastX = -100, ang = 0, vel = 0, yaw = 0;
  // 빙글 감지 : 최근 마우스 위치들의 가운데를 원의 중심으로 보고, 마우스가 그 둘레를 돌고 있으면
  //            인형이 원 바깥쪽으로 쏠려서 고리를 중심으로 함께 빙글빙글 돈다 (원심력)
  var trail = [], whirling = false, whirlStop = 0;
  function whirlInfo() {
    if (trail.length < 8) return null;
    var mx = 0, my = 0, i;
    for (i = 0; i < trail.length; i++) { mx += trail[i].x; my += trail[i].y; }
    mx /= trail.length; my /= trail.length;
    var turn = 0, r = 0, prev = null;
    for (i = 0; i < trail.length; i++) {                                // 중심을 기준으로 몇 도를 돌았는지
      var a = Math.atan2(trail[i].y - my, trail[i].x - mx);
      r += Math.hypot(trail[i].x - mx, trail[i].y - my);
      if (prev !== null) { var d = a - prev; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn += d; }
      prev = a;
    }
    return { mx: mx, my: my, turn: turn, r: r / trail.length };
  }
  function checkWhirl(x, y) {
    var now = Date.now();
    trail.push({ x: x, y: y, t: now });
    while (trail.length && now - trail[0].t > 900) trail.shift();        // 최근 0.9초만
    var w = whirlInfo();
    if (w && Math.abs(w.turn) > Math.PI * (whirling ? 0.35 : 0.75) && w.r > 16) {   // 원을 그리는 중 (한 번 시작하면 조금만 돌아도 계속 유지)
      if (!whirling) { whirling = true; sparkleSound(); }
      whirlStop = now + 350;
      // 인형이 가리킬 방향 = 원의 중심에서 커서 쪽 (바깥)
      var target = Math.atan2(-(x - w.mx), (y - w.my));                // 0 = 아래, + = 시계 방향
      while (target - ang > Math.PI) target -= 2 * Math.PI;             // 지금 각도에서 가까운 쪽으로 이어 붙여서 한 바퀴씩 계속 돌게
      while (target - ang < -Math.PI) target += 2 * Math.PI;
      whirlTarget = target;
    }
  }
  var whirlTarget = 0;
  $(document).on('mousemove.cc', function (e) {
    cx = e.clientX; cy = e.clientY;
    checkWhirl(cx, cy);
    $cur.removeClass('out');
    var hot = $(e.target).closest('button, [role="button"], .sp-logo, .chars, .ticket-wrap, .logo, .hub, .qr, .mute-btn, [data-close], .guide-tabs button').length > 0;
    $cur.toggleClass('hot', hot);
  });
  $(document).on('mouseleave.cc', function () { $cur.addClass('out'); });
  $(document).on('mousedown.cc', function () {
    $cur.removeClass('press'); void $cur[0].offsetWidth; $cur.addClass('press');
  });
  (function swingLoop() {
    var vx = cx - lastX; lastX = cx;
    if (Math.abs(vx) > 200) vx = 0;                         // 처음 들어올 때 큰 점프는 무시
    if (whirling && Date.now() < whirlStop) {
      // 빙글 중 : 원 바깥쪽 방향을 따라 한 바퀴(아래 → 왼쪽 → 위 → 오른쪽)씩 계속 돌아감
      var step = (whirlTarget - ang) * 0.35;
      vel = step; ang += step;
    } else {
      if (whirling) {                                       // 빙글 끝 : 각도를 -180~180 도로 정리하고 중력으로 떨어지게
        whirling = false;
        ang = Math.atan2(Math.sin(ang), Math.cos(ang));
      }
      vel += -vx * 0.0035;                                   // 마우스가 움직인 반대 방향으로 휘청
      vel += -Math.sin(ang) * 0.045;                         // 중력 : 아래로 돌아오려는 힘
      vel *= 0.9;                                            // 공기 저항
      ang += vel;
      if (Math.abs(ang) < Math.PI * .5) ang = Math.max(-1.1, Math.min(1.1, ang));   // 평소엔 너무 많이 휘지 않게
    }
    $cur.css('transform', 'translate(' + cx + 'px,' + cy + 'px)');
    $swing.css('transform', 'rotate(' + ang.toFixed(3) + 'rad)');
    yaw += (Math.max(-40, Math.min(40, vx * 3)) - yaw) * 0.12;          // 3D : 움직이는 쪽으로 고개 돌리기
    $yaw.css('transform', 'rotateY(' + yaw.toFixed(1) + 'deg)');
    requestAnimationFrame(swingLoop);
  })();
  // 캐릭터가 춤추는 동안 인형도 같이 들썩
  $('#chars').on('mouseenter', function () { $cur.addClass('party'); }).on('mouseleave', function () { $cur.removeClass('party'); });
  var flipT = null;
  function setFlip(on) {
    var $t = $('#ticket');
    if ($t.hasClass('flip') === on) return;
    $t.toggleClass('flip', on); whoosh();
  }
  $('.ticket-wrap').on('mouseenter', function () { clearTimeout(flipT); flipT = setTimeout(function () { setFlip(true); }, 120); })
                   .on('mouseleave', function () { clearTimeout(flipT); flipT = setTimeout(function () { setFlip(false); }, 300); });

});
