// 《우리 주인 데뷔시키기》 워터컬러 미니멀 (#5) HUD · World Map · 메뉴 분류 패치
(function attachWatercolorMinimalUI() {
  'use strict';

  // ── 12개 마을 세계관 스토리 소개 (게임 내부 메타 정보 제거, 여행자 시점 서사) ──
  const TOWN_LORE = {
    C1: {
      subtitle: '오래된 남부의 갈림길',
      desc: '붉은 흙길과 낡은 철도가 만나는 첫 번째 마을. 해 질 녘이면 나무 여관 창가와 골목 끝 앰프에서 가장 솔직한 첫 목소리들이 울려 퍼진다.'
    },
    C2: {
      subtitle: '강바람에 브라스가 실려 오는 항구',
      desc: '물안개 낀 강변 선착장과 불 켜진 댄스홀이 맞닿은 항구 도시. 다리 너머로 트럼펫과 피아노가 밤새 대화를 주고받으며 배들을 맞이한다.'
    },
    C3: {
      subtitle: '밤안개와 네온 사이로 자유가 흐르는 거리',
      desc: '붉은 벽돌 골목과 철제 다리 아래, 악보에 적히지 않은 선율들이 피어나는 도시. 반지하 계단을 내려가면 매 순간 새로운 즉흥 연주가 숨 쉬고 있다.'
    },
    C4: {
      subtitle: '따뜻한 바이닐과 합창이 넘치는 광장',
      desc: '골목마다 턴테이블이 돌아가고 햇살 아래 음반 상자가 끝없이 펼쳐진 시장. 가게 문이 열릴 때마다 심장을 울리는 베이스와 영혼의 코러스가 쏟아져 나온다.'
    },
    C5: {
      subtitle: '통기타와 노랫말이 머무는 초록 언덕',
      desc: '초록빛 오솔길을 따라 작은 나무 오두막과 커피하우스가 이어진 조용한 언덕. 바람에 흩날리는 나뭇잎 사이로 진심 어린 가사들이 들려온다.'
    },
    C6: {
      subtitle: '비 온 뒤 네온과 앰프가 깨어나는 골목',
      desc: '촉촉한 돌바닥 위로 붉고 푸른 불빛이 번지는 음악가들의 거리. 골목 안쪽 지하 무대와 녹음실에서는 세상을 뒤흔들 전기 기타의 불꽃이 타오른다.'
    },
    C7: {
      subtitle: '바다 건너온 박자들이 만나는 남쪽 항구',
      desc: '야자수 그늘과 파도 소리 사이로 여러 대륙의 북소리가 뒤섞이는 자유로운 무역항. 느긋한 바닷바람을 타고 깊은 메아리와 춤추는 리듬이 흘러든다.'
    },
    C8: {
      subtitle: '오로라 아래 전자음이 피어나는 밤의 공방',
      desc: '설산 너머 오로라가 드리운 신비로운 유리와 금속의 도시. 테이프가 돌아가고 신시사이저 불빛이 깜빡일 때마다 미래에서 온 듯한 맑은 선율이 태어난다.'
    },
    C9: {
      subtitle: '두 턴테이블이 밤을 깨우는 도시의 광장',
      desc: '벽돌 담장과 계단마다 거리의 시인들이 모여드는 활기찬 광장. 끊어질 듯 이어지는 드럼 브레이크 위로 새로운 이야기가 쉼 없이 흐른다.'
    },
    C10: {
      subtitle: '전 세계로 노래가 퍼져 나가는 언덕 위 성',
      desc: '밤하늘 별빛과 스포트라이트가 맞닿은 화려한 방송국과 옥상 무대의 도시. 이곳에서 울려 퍼진 후렴구는 단숨에 대륙 끝까지 전해진다.'
    },
    X1: {
      subtitle: '사막과 황금빛 돔 사이로 울림이 교차하는 역',
      desc: '따뜻한 모래바람과 기적 소리가 감도는 이국적인 기차역. 플랫폼과 작은 극장 곳곳에서 마음을 사로잡는 현악과 노랫소리가 길게 메아리친다.'
    },
    X2: {
      subtitle: '벚꽃잎과 밤거리 네온이 어우러진 음반 골목',
      desc: '연분홍 벚꽃이 흩날리는 목조 지붕과 아늑한 레코드점이 나란히 선 거리. 차분한 여백과 세련된 도시의 밤 선율이 조용히 귀를 사로잡는다.'
    }
  };

  const PIN_COORDS = {
    C1:  { x: 9.8,  y: 50.5 },
    C2:  { x: 17.8, y: 76.5 },
    C3:  { x: 27.6, y: 32.0 },
    C4:  { x: 26.8, y: 56.5 },
    C5:  { x: 43.2, y: 66.5 },
    C6:  { x: 44.6, y: 42.5 },
    C7:  { x: 56.5, y: 80.5 },
    C8:  { x: 57.2, y: 25.5 },
    C9:  { x: 59.8, y: 49.0 },
    C10: { x: 71.5, y: 28.5 },
    X1:  { x: 69.2, y: 62.5 },
    X2:  { x: 84.2, y: 49.5 }
  };

  function injectStyles() {
    if (document.getElementById('wc-minimal-ui-style')) return;
    const style = document.createElement('style');
    style.id = 'wc-minimal-ui-style';
    style.textContent = `
      /* ════════════════ 1. 좌측 상단: 신비롭게 은은히 빛나는 현위치 + 원형 수채화 미니맵 + 무블록 퀘스트 ════════════════ */
      @keyframes locMysticGlow {
        0%, 100% {
          text-shadow:
            0 0 8px rgba(255, 244, 214, 0.50),
            0 0 18px rgba(226, 212, 255, 0.30),
            0 2px 7px rgba(18, 12, 34, 0.72);
          filter: brightness(1);
        }
        50% {
          text-shadow:
            0 0 13px rgba(255, 246, 218, 0.80),
            0 0 26px rgba(235, 218, 255, 0.48),
            0 2px 8px rgba(18, 12, 34, 0.68);
          filter: brightness(1.05);
        }
      }

      #hud-top-left {
        top: 16px !important;
        left: 20px !important;
        gap: 8px !important;
      }
      #game-container .region-title {
        font-family: var(--title-font) !important;
        font-size: clamp(19px, 1.85vw, 24px) !important;
        font-weight: 700 !important;
        letter-spacing: 0.04em !important;
        color: #fffaf0 !important;
        animation: locMysticGlow 4.6s ease-in-out infinite !important;
      }
      .region-underline {
        width: 112px !important;
        margin-top: 3px !important;
        opacity: 0.72;
      }
      .ornament-line {
        height: 1px !important;
        background: linear-gradient(90deg, rgba(255, 244, 218, 0.85), rgba(255, 244, 218, 0)) !important;
      }
      .ornament-curl, .ornament-dot {
        width: 4px !important;
        height: 4px !important;
        background: rgba(255, 244, 218, 0.9) !important;
        box-shadow: 0 0 6px rgba(255, 240, 200, 0.75);
      }

      /* 원형 수채화 미니맵 (컴팩트 비율, QUEST 깃발 제거) */
      .rpg-minimap-block {
        width: auto !important;
        gap: 7px !important;
      }
      .minimap-row {
        align-items: center !important;
      }
      .minimap-frame {
        width: 108px !important;
        height: 108px !important;
        border-radius: 50% !important;
        border: 1.5px solid rgba(255, 248, 232, 0.76) !important;
        box-shadow:
          0 0 0 3px rgba(255, 245, 224, 0.14),
          0 8px 22px rgba(20, 14, 34, 0.38) !important;
        background: rgba(22, 18, 32, 0.45) !important;
      }
      #minimap-canvas {
        width: 108px !important;
        height: 108px !important;
        object-fit: cover !important;
        border-radius: 50% !important;
      }
      .quest-ribbon-btn {
        display: none !important;
      }

      /* 퀘스트 텍스트: 블록 제거, 좌→우 투명 페이드 워터컬러 워시 */
      .quest-status-bar {
        width: auto !important;
        max-width: 290px !important;
        padding: 5px 18px 5px 8px !important;
        border: none !important;
        border-radius: 2px !important;
        background: linear-gradient(90deg, rgba(20, 15, 30, 0.52) 0%, rgba(20, 15, 30, 0.28) 72%, rgba(20, 15, 30, 0) 100%) !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        text-align: left !important;
        gap: 6px !important;
        transition: background 0.2s ease;
      }
      .quest-status-bar:hover {
        background: linear-gradient(90deg, rgba(20, 15, 30, 0.68) 0%, rgba(20, 15, 30, 0.36) 78%, rgba(20, 15, 30, 0) 100%) !important;
      }
      .quest-diamond {
        color: #f4d38b !important;
        font-size: 10px !important;
        text-shadow: 0 0 8px rgba(244, 211, 139, 0.65);
      }
      #game-container .quest-bar-text {
        font-size: 12.5px !important;
        font-weight: 500 !important;
        color: rgba(255, 251, 242, 0.96) !important;
        text-shadow: 0 1px 6px rgba(14, 10, 24, 0.9) !important;
        line-height: 1.4 !important;
      }
      .quest-qmark {
        display: none !important;
      }

      /* 길안내 보조 박스도 동일하게 블록 없이 깔끔한 페이드 처리 */
      #nav-landmark-box {
        background: linear-gradient(90deg, rgba(20, 15, 30, 0.46) 0%, rgba(20, 15, 30, 0.20) 76%, rgba(20, 15, 30, 0) 100%) !important;
        border: none !important;
        border-radius: 2px !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        color: rgba(255, 248, 234, 0.92) !important;
        text-shadow: 0 1px 5px rgba(14, 10, 24, 0.88) !important;
        font-size: 12px !important;
        padding: 4px 16px 4px 8px !important;
      }

      /* 상단 중앙 부탁 배너: 둥근 알약 대신 은은한 양쪽 페이드 띠 */
      #ha-surprise-banner {
        top: calc(env(safe-area-inset-top, 0px) + 16px) !important;
        border-radius: 2px !important;
        border: none !important;
        padding: 5px 28px !important;
        background: linear-gradient(90deg, rgba(20, 15, 30, 0) 0%, rgba(20, 15, 30, 0.56) 16%, rgba(20, 15, 30, 0.56) 84%, rgba(20, 15, 30, 0) 100%) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        font-size: 12px !important;
        text-shadow: 0 1px 5px rgba(14, 10, 24, 0.9);
      }

      /* ════════════════ 2. 우측 상단: 캐릭터보다 작고 섬세한 무블록 얇은 선 아이콘 ════════════════ */
      #hud-top-right {
        top: 14px !important;
        right: 18px !important;
        gap: 6px !important;
      }
      .medal-row {
        gap: 6px !important;
        align-items: center !important;
      }
      .rpg-medal-btn {
        width: 32px !important;
        height: 32px !important;
        padding: 0 !important;
        border-radius: 6px !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: rgba(255, 251, 242, 0.94) !important;
        filter: drop-shadow(0 1px 4px rgba(16, 12, 28, 0.82)) !important;
        transition: transform 0.16s ease, color 0.16s ease, filter 0.16s ease !important;
      }
      .rpg-medal-btn svg {
        width: 19px !important;
        height: 19px !important;
        stroke-width: 1.65 !important;
      }
      .rpg-medal-btn:hover {
        background: rgba(255, 250, 240, 0.12) !important;
        color: #ffe9b8 !important;
        transform: translateY(-1px) !important;
        filter: drop-shadow(0 0 8px rgba(255, 232, 178, 0.65)) !important;
      }
      .medal-sub {
        display: none !important;
      }

      /* 우측 상단 음표 카운터: 블록 없이 깔끔한 플로팅 표기 */
      .rpg-counter-pill {
        min-width: 0 !important;
        padding: 2px 4px !important;
        gap: 5px !important;
        border: none !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: rgba(255, 250, 240, 0.94) !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        text-shadow: 0 1px 5px rgba(14, 10, 24, 0.88) !important;
      }
      .gold-coin-icon {
        width: 17px !important;
        height: 17px !important;
        font-size: 12px !important;
        background: transparent !important;
        color: #f6d58e !important;
        text-shadow: 0 0 6px rgba(246, 213, 142, 0.6);
      }

      /* ════════════════ 3. 하단 중앙 [E] 상호작용 바 (캐릭터 가림 해소) ════════════════ */
      #wc-interact-bar {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%) translateY(8px);
        z-index: 44;
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 7px 16px 7px 11px;
        border-radius: 4px;
        border: 1px solid rgba(255, 246, 226, 0.34);
        background: linear-gradient(90deg, rgba(24, 18, 34, 0.62) 0%, rgba(30, 22, 42, 0.72) 50%, rgba(24, 18, 34, 0.62) 100%);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        box-shadow: 0 8px 24px rgba(14, 10, 26, 0.34);
        color: #fffaf0;
        font-family: var(--ui-font);
        font-size: 13px;
        font-weight: 500;
        letter-spacing: 0.01em;
        cursor: pointer;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.16s ease, transform 0.18s ease, border-color 0.16s ease;
        white-space: nowrap;
        max-width: 88vw;
      }
      #wc-interact-bar.show {
        opacity: 1;
        pointer-events: auto;
        transform: translateX(-50%) translateY(0);
      }
      #wc-interact-bar:hover {
        border-color: rgba(255, 232, 178, 0.72);
        background: rgba(34, 24, 48, 0.82);
      }
      #wc-interact-bar .wc-key {
        display: inline-grid;
        place-items: center;
        min-width: 21px;
        height: 21px;
        padding: 0 5px;
        border-radius: 3px;
        background: rgba(255, 248, 232, 0.92);
        color: #2b2238;
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1;
      }
      #wc-interact-bar .wc-label {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #wc-interact-bar .wc-arrow {
        color: rgba(255, 232, 178, 0.82);
        font-size: 13px;
        margin-left: 2px;
      }

      /* ════════════════ 4. 하단 좌측 키 가이드 숨김 (메뉴 > 게임 안내로 이동) & 하단 우측 줌 컨트롤 슬림화 ════════════════ */
      #hud-bottom-left {
        display: none !important;
      }

      #hud-zoom-ctrl {
        right: 18px !important;
        bottom: 16px !important;
        padding: 3px 6px !important;
        gap: 3px !important;
        border-radius: 4px !important;
        background: rgba(20, 16, 30, 0.38) !important;
        border: 1px solid rgba(255, 248, 235, 0.28) !important;
        box-shadow: none !important;
        color: rgba(255, 250, 242, 0.92) !important;
        opacity: 0.72 !important;
      }
      #hud-zoom-ctrl:hover {
        opacity: 0.98 !important;
        background: rgba(20, 16, 30, 0.62) !important;
      }
      #hud-zoom-ctrl button {
        width: 22px !important;
        height: 22px !important;
        border-radius: 3px !important;
        border: none !important;
        background: transparent !important;
        color: rgba(255, 250, 242, 0.94) !important;
        font-size: 14px !important;
      }
      #hud-zoom-ctrl button:hover {
        background: rgba(255, 250, 242, 0.16) !important;
        transform: none !important;
      }
      #hud-zoom-ctrl .z-pct {
        min-width: 38px !important;
        font-size: 11px !important;
        font-weight: 500 !important;
      }

      /* ════════════════ 5. World Map: 블록 없는 순수 글자 + 작은 세련된 마름모 포인트 ════════════════ */
      .wm-modal-heading {
        display: inline-flex;
        align-items: baseline;
        gap: 10px;
        font-family: var(--en-font), var(--title-font), serif !important;
        font-size: 22px !important;
        letter-spacing: 0.06em !important;
      }
      .wm-modal-sub {
        font-family: var(--title-font), serif;
        font-size: 12.5px;
        font-weight: 400;
        color: var(--ink-soft);
        letter-spacing: 0.04em;
      }
      .rpg-worldmap-wrap {
        border-radius: 10px !important;
        border: 1px solid rgba(196, 168, 120, 0.55) !important;
      }
      .rpg-map-pin {
        position: absolute;
        transform: translate(-50%, -50%) !important;
        z-index: 3;
        display: inline-flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 4px !important;
        padding: 4px 6px !important;
        border-radius: 0 !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        cursor: pointer;
        white-space: nowrap;
        transition: transform 0.18s ease, filter 0.18s ease !important;
      }
      .rpg-map-pin .wm-gem {
        position: relative;
        width: 9px;
        height: 9px;
        transform: rotate(45deg);
        background: #fff9eb;
        border: 1.4px solid rgba(86, 58, 32, 0.72);
        box-shadow: 0 0 8px rgba(255, 240, 196, 0.85), 0 2px 5px rgba(20, 12, 30, 0.45);
        transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
      }
      .rpg-map-pin .wm-gem::after {
        content: '';
        position: absolute;
        inset: 2px;
        background: var(--pin-tint, #d49b54);
      }
      .rpg-map-pin .wm-name {
        font-family: var(--title-font), serif !important;
        font-size: 13px !important;
        font-weight: 700 !important;
        letter-spacing: 0.03em;
        color: #fffaf0 !important;
        text-shadow:
          0 1px 4px rgba(18, 12, 28, 0.95),
          0 0 10px rgba(18, 12, 28, 0.82),
          0 0 2px rgba(18, 12, 28, 0.95);
        transition: color 0.16s ease, text-shadow 0.16s ease;
      }
      .rpg-map-pin:hover,
      .rpg-map-pin.active {
        transform: translate(-50%, -50%) scale(1.08) !important;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        z-index: 7;
      }
      .rpg-map-pin:hover .wm-gem,
      .rpg-map-pin.active .wm-gem {
        transform: rotate(45deg) scale(1.22);
        background: #fff4cc;
        box-shadow: 0 0 14px rgba(255, 224, 138, 1), 0 0 4px #fff;
      }
      .rpg-map-pin:hover .wm-name,
      .rpg-map-pin.active .wm-name {
        color: #ffefc2 !important;
        text-shadow:
          0 0 12px rgba(255, 222, 136, 0.85),
          0 1px 5px rgba(18, 12, 28, 0.96);
      }
      .rpg-map-pin.here .wm-gem {
        width: 11px;
        height: 11px;
        background: #ffe69e;
        border-color: #fff;
        box-shadow: 0 0 0 3px rgba(255, 230, 158, 0.35), 0 0 14px rgba(255, 220, 128, 0.95);
      }
      .rpg-map-pin.here .wm-name {
        color: #ffe9a8 !important;
      }
      .rpg-map-detail {
        margin-top: 12px !important;
        padding: 14px 20px !important;
        border-radius: 10px !important;
        background: linear-gradient(135deg, rgba(255, 252, 246, 0.96), rgba(248, 242, 234, 0.92)) !important;
        border: 1px solid rgba(196, 168, 120, 0.42) !important;
      }
      .rpg-map-detail .md-era {
        font-family: var(--title-font), serif;
        font-size: 12px !important;
        font-weight: 400 !important;
        color: #8f6b58 !important;
        letter-spacing: 0.04em;
        margin-bottom: 3px !important;
      }
      .rpg-map-detail .md-title {
        font-size: 20px !important;
        color: #2f2540 !important;
        margin-bottom: 5px !important;
      }
      .rpg-map-detail .md-desc {
        font-family: var(--poetic-font), var(--title-font), serif !important;
        font-size: 13.5px !important;
        color: #4f4662 !important;
        line-height: 1.65 !important;
      }
      .rpg-map-go-btn {
        border-radius: 6px !important;
        padding: 10px 20px !important;
        font-size: 14px !important;
        background: linear-gradient(135deg, #7464b8, #5c4c9c) !important;
        box-shadow: 0 6px 16px rgba(72, 54, 132, 0.28) !important;
      }
      .rpg-map-here-tag {
        font-family: var(--title-font), serif;
        font-size: 12.5px;
        color: #8f6b58;
        padding: 8px 14px;
        border: 1px solid rgba(196, 168, 120, 0.45);
        border-radius: 6px;
        background: rgba(255, 248, 232, 0.7);
      }

      /* ════════════════ 6. MENU 드로어: 섹션별 깔끔한 구분 (수첩 / 자료실 / 안내 / 설정) ════════════════ */
      #rpg-menu-drawer {
        width: 244px !important;
        padding: 10px 10px 12px !important;
        border-radius: 12px !important;
        background: rgba(255, 251, 246, 0.94) !important;
        border: 1px solid rgba(186, 166, 148, 0.42) !important;
        box-shadow: 0 18px 46px rgba(28, 20, 52, 0.28) !important;
        max-height: 80vh;
        overflow-y: auto;
      }
      .menu-sec-group {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin-bottom: 8px;
      }
      .menu-sec-group:last-child { margin-bottom: 0; }
      .menu-sec-label {
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #8e7f9e;
        padding: 4px 8px 3px;
        border-bottom: 1px solid rgba(167, 150, 221, 0.20);
        margin-bottom: 3px;
      }
      #rpg-menu-drawer .drawer-item {
        padding: 7px 9px !important;
        font-size: 12.5px !important;
        font-weight: 500 !important;
        border-radius: 6px !important;
        color: #362d48 !important;
        text-align: left !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
      }
      #rpg-menu-drawer .drawer-item:hover {
        background: rgba(154, 134, 212, 0.13) !important;
      }
      #rpg-menu-drawer .drawer-item.mobile-only-drawer-item {
        display: none !important;
      }
      #rpg-menu-drawer .drawer-divider {
        display: none !important;
      }
      #rpg-menu-drawer .drawer-sound-box {
        padding: 4px 8px 6px !important;
        gap: 6px !important;
      }
      #rpg-menu-drawer .drawer-sound-row {
        font-size: 12px !important;
        font-weight: 500 !important;
      }
      #rpg-menu-drawer .drawer-sound-toggle {
        border-radius: 5px !important;
        padding: 3px 9px !important;
        font-size: 11px !important;
      }
      #rpg-menu-drawer .bgm-bar {
        padding: 2px 6px 4px !important;
      }
      #rpg-menu-drawer .bgm-bar select,
      #rpg-menu-drawer .bgm-small-btn {
        border-radius: 6px !important;
        font-size: 11.5px !important;
      }
      #rpg-menu-drawer #btn-save-reset {
        color: #9c5264 !important;
      }

      /* 게임 안내 모달 */
      #guide-modal .modal-card {
        width: min(520px, 92vw) !important;
      }
      .guide-sec {
        margin-bottom: 14px;
      }
      .guide-sec h3 {
        font-family: var(--title-font), serif;
        font-size: 14.5px;
        color: #5c4c9c;
        margin: 0 0 6px;
      }
      .guide-sec p {
        font-size: 13px;
        line-height: 1.65;
        color: #463c5a;
        margin: 0 0 6px;
      }
      .guide-key-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }
      .guide-key-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 8px;
        background: rgba(167, 150, 221, 0.09);
        font-size: 12.5px;
        color: #362d48;
      }
      .guide-key-row b {
        min-width: 44px;
        text-align: center;
        padding: 2px 6px;
        border-radius: 4px;
        background: #fff;
        border: 1px solid rgba(167, 150, 221, 0.35);
        font-size: 11.5px;
        color: #5c4c9c;
      }

      @media (max-width: 760px), (max-height: 520px) and (orientation: landscape) {
        #wc-interact-bar { display: none !important; }
        #rpg-menu-drawer .drawer-item.mobile-only-drawer-item { display: flex !important; }
      }
    `;
    document.head.appendChild(style);
  }

  // ── 1. 하단 중앙 [E] 상호작용 바 생성 & 캐릭터 위 [E] 말풍선 숨김 ──
  function installBottomInteractBar(game) {
    let bar = document.getElementById('wc-interact-bar');
    if (!bar) {
      bar = document.createElement('button');
      bar.type = 'button';
      bar.id = 'wc-interact-bar';
      bar.innerHTML = '<span class="wc-key">E</span><span class="wc-label"></span><span class="wc-arrow">›</span>';
      bar.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (game && typeof game.tryInteract === 'function') game.tryInteract();
      });
      (document.getElementById('game-container') || document.body).appendChild(bar);
    }
    const labelEl = bar.querySelector('.wc-label');

    // 캔버스 drawSpeechPill에서 [E] 프롬프트만 건너뛰기 (캐릭터 가림 방지)
    if (typeof game.drawSpeechPill === 'function' && !game._wcPillWrapped) {
      game._wcPillWrapped = true;
      const prevPill = game.drawSpeechPill.bind(game);
      game.drawSpeechPill = function (ctx, x, y, text, bg, fg) {
        const s = String(text || '');
        if (s.includes('[E]')) return;
        return prevPill(ctx, x, y, text, bg, fg);
      };
    }

    function cleanInteractText(raw) {
      return String(raw || '')
        .replace(/^[→↓↑←🌀🔒📦💎💬✨]+\s*/g, '')
        .replace(/\[E\]\s*/g, '')
        .replace(/^[📦💎💬✨]+\s*/g, '')
        .trim();
    }

    function computePromptText() {
      const ts = document.getElementById('title-screen');
      if (ts && ts.style.display !== 'none') return '';
      if (game.dialogueState || game.synthOpen || document.querySelector('.modal-backdrop.open')) return '';
      if (game._activeSparkleErrand) {
        return `${game._activeSparkleErrand.targetName}에게 「${game._activeSparkleErrand.itemName}」 전달`;
      }
      if (game._activeArchiveItem && game._activeArchiveErrand) {
        return `${game._activeArchiveErrand.itemName} 줍기`;
      }
      if (game._activeAskErrand) {
        return `${game._activeAskErrand.targetName}의 부탁 듣기`;
      }
      if (game.activeClue) {
        return '세리가 찾은 단서 줍기';
      }
      if (game.activeInteractable && game.activeInteractable.prompt) {
        return cleanInteractText(game.activeInteractable.prompt);
      }
      return '';
    }

    let lastText = '';
    setInterval(() => {
      const txt = computePromptText();
      if (txt !== lastText) {
        lastText = txt;
        if (txt) {
          labelEl.textContent = txt;
          bar.classList.add('show');
        } else {
          bar.classList.remove('show');
        }
      }
    }, 90);
  }

  // ── 2. World Map 개편: 블록 없는 텍스트 + 작은 마름모 포인트 + 세계관 스토리 소개 ──
  function installWorldMapOverhaul(game) {
    game.openTownMapModal = function () {
      const grid = document.getElementById('town-grid');
      if (!grid) return;
      grid.style.display = 'block';
      const towns = window.GAME_TOWNS_CATALOG || [];
      const curId = this.currentScene && this.currentScene.id;
      let selected = towns.find((t) => t.sceneId === curId) || towns[0];

      const pinsHtml = towns.map((t) => {
        const pt = PIN_COORDS[t.code] || { x: 50, y: 50 };
        const isHere = t.sceneId === curId;
        const isSel = selected && t.code === selected.code;
        return `<button type="button" class="rpg-map-pin ${isHere ? 'here' : ''} ${isSel ? 'active' : ''}" data-code="${t.code}" style="left:${pt.x}%;top:${pt.y}%;--pin-tint:${t.theme || '#d49b54'}">
          <span class="wm-gem" aria-hidden="true"></span>
          <span class="wm-name">${t.name}</span>
        </button>`;
      }).join('');

      grid.innerHTML = `
        <div class="rpg-worldmap-wrap">${pinsHtml}</div>
        <div class="rpg-map-detail" id="rpg-map-detail"></div>
      `;

      const detailEl = document.getElementById('rpg-map-detail');
      const renderDetail = (t) => {
        if (!t) return;
        const lore = TOWN_LORE[t.code] || { subtitle: '선율이 흐르는 마을', desc: '새로운 음악과 이야기가 기다리는 곳.' };
        const isHere = t.sceneId === curId;
        detailEl.innerHTML = `
          <div class="md-info">
            <div class="md-era">${lore.subtitle}</div>
            <div class="md-title">${t.name}</div>
            <div class="md-desc">${lore.desc}</div>
          </div>
          ${isHere
            ? '<span class="rpg-map-here-tag">현재 머무는 곳</span>'
            : (t.sceneId ? '<button type="button" class="rpg-map-go-btn" id="rpg-map-go">이곳으로 떠나기 →</button>' : '')
          }
        `;
        const goBtn = document.getElementById('rpg-map-go');
        if (goBtn) {
          goBtn.addEventListener('click', () => {
            document.getElementById('worldmap-modal').classList.remove('open');
            this.loadScene(t.sceneId, null, true);
          });
        }
      };

      renderDetail(selected);
      grid.querySelectorAll('.rpg-map-pin').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hit = towns.find((x) => x.code === btn.dataset.code);
          if (!hit) return;
          selected = hit;
          grid.querySelectorAll('.rpg-map-pin').forEach((b) => b.classList.toggle('active', b === btn));
          renderDetail(hit);
        });
      });

      document.getElementById('worldmap-modal').classList.add('open');
    };
  }

  // ── 3. 게임 안내 모달 생성 ──
  function ensureGuideModal() {
    let modal = document.getElementById('guide-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'guide-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h2>게임 안내</h2>
          <button type="button" class="hud-btn" id="btn-close-guide">닫기</button>
        </div>
        <div class="guide-sec">
          <h3>여정 소개</h3>
          <p>세리와 함께 시대를 건너며 12개의 음악 마을을 여행하고, 다양한 아티스트들과의 만남을 수첩에 담아 나만의 첫 무대를 완성해 나가는 이야기입니다.</p>
        </div>
        <div class="guide-sec">
          <h3>기본 조작</h3>
          <div class="guide-key-grid">
            <div class="guide-key-row"><b>WASD</b><span>거리·실내 이동</span></div>
            <div class="guide-key-row"><b>E</b><span>말 걸기 · 문 열기</span></div>
            <div class="guide-key-row"><b>F</b><span>세리와 교감하기</span></div>
            <div class="guide-key-row"><b>M</b><span>World Map 열기</span></div>
            <div class="guide-key-row"><b>C</b><span>아티스트 도감</span></div>
            <div class="guide-key-row"><b>+ / −</b><span>화면 확대 · 축소</span></div>
          </div>
        </div>
        <div class="guide-sec" style="margin-bottom:0;">
          <h3>모바일 이용 안내</h3>
          <p>화면을 한 번 터치해 걸어가고, 두 번 터치하거나 오른쪽 [대화·입장] 버튼으로 대화와 입장을 진행할 수 있어요. 두 손가락으로 화면을 확대·축소할 수 있습니다.</p>
        </div>
      </div>
    `;
    modal.querySelector('#btn-close-guide').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
    (document.getElementById('game-container') || document.body).appendChild(modal);
    return modal;
  }

  // ── 4. 사이드 메뉴 (MENU) 4개 카테고리로 깔끔하게 분류 정리 ──
  function organizeMenuDrawer() {
    const drawer = document.getElementById('rpg-menu-drawer');
    if (!drawer) return;

    const guideModal = ensureGuideModal();

    // 게임 안내 버튼 생성 (없으면 추가)
    let guideBtn = document.getElementById('btn-game-guide');
    if (!guideBtn) {
      guideBtn = document.createElement('button');
      guideBtn.type = 'button';
      guideBtn.id = 'btn-game-guide';
      guideBtn.className = 'drawer-item';
      guideBtn.textContent = '조작 및 여정 안내';
      guideBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
        guideModal.classList.add('open');
      });
    }

    // 깔끔한 라벨 정돈 (이모지 과다 제거, 기능 명확화)
    const CLEAN_LABELS = {
      'btn-drawer-notebook-mobile': '음악 수첩',
      'btn-drawer-wardrobe-mobile': '옷장 · 스타일',
      'btn-drawer-bars-mobile': '작업 노트',
      'btn-codex': '아티스트 도감 (C)',
      'btn-history-vault': '역사 보물함 · 아티스트 부탁',
      'btn-worldmap': 'World Map (M)',
      'btn-drawer-xmas': '크리스마스 번외편',
      'btn-records': '대중음악사 음반장 (LP)',
      'btn-artists': '아티스트 명부',
      'btn-synth-toggle': '피아노 건반',
      'btn-game-guide': '조작 및 여정 안내',
      'btn-save-now': '지금 저장',
      'btn-save-reset': '저장 지우고 처음부터'
    };

    Object.entries(CLEAN_LABELS).forEach(([id, label]) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = label;
        el.dataset.fullLabel = label;
      }
    });

    // 4개 섹션 컨테이너 생성
    const makeGroup = (id, title) => {
      let grp = document.getElementById(id);
      if (!grp) {
        grp = document.createElement('div');
        grp.id = id;
        grp.className = 'menu-sec-group';
        grp.innerHTML = `<div class="menu-sec-label">${title}</div>`;
      }
      return grp;
    };

    const gJournal  = makeGroup('menu-grp-journal',  '수첩 · 여정 기록');
    const gArchive  = makeGroup('menu-grp-archive',  '음악 자료실');
    const gGuide    = makeGroup('menu-grp-guide',    '게임 안내');
    const gSettings = makeGroup('menu-grp-settings', '설정 · 저장');

    const moveInto = (grp, ids) => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) grp.appendChild(el);
      });
    };

    moveInto(gJournal, [
      'btn-drawer-notebook-mobile',
      'btn-drawer-wardrobe-mobile',
      'btn-drawer-bars-mobile',
      'btn-codex',
      'btn-history-vault',
      'btn-worldmap',
      'btn-drawer-xmas'
    ]);
    moveInto(gArchive, ['btn-records', 'btn-artists', 'btn-synth-toggle']);
    gGuide.appendChild(guideBtn);

    const zoomRow = document.getElementById('drawer-zoom-row');
    const soundBox = drawer.querySelector('.drawer-sound-box');
    const bgmBar = drawer.querySelector('.bgm-bar');
    if (zoomRow) gSettings.appendChild(zoomRow);
    if (soundBox) gSettings.appendChild(soundBox);
    if (bgmBar) gSettings.appendChild(bgmBar);
    moveInto(gSettings, ['btn-save-now', 'btn-save-reset']);

    // 순서대로 드로어에 배치
    [gJournal, gArchive, gGuide, gSettings].forEach((grp) => {
      if (grp.parentNode !== drawer) drawer.appendChild(grp);
    });
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._wcMinimalInstalled) return;
    game._wcMinimalInstalled = true;

    injectStyles();
    installBottomInteractBar(game);
    installWorldMapOverhaul(game);

    // 모든 패치들이 메뉴 항목을 주입한 뒤 안전하게 섹션 정리
    setTimeout(organizeMenuDrawer, 450);
    setTimeout(organizeMenuDrawer, 1300);
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(install, 260));
  } else {
    setTimeout(install, 260);
  }
})();
