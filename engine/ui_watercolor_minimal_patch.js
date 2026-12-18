// 《우리 주인 데뷔시키기》 워터컬러 미니멀 HUD · 판타지 RPG 현위치/미니맵 · 진짜 수첩 · World Map · 게임풍 메뉴 패치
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
      /* ════════════════ 1. 좌측 상단: 판타지 RPG 별빛 네온 현위치 + 실용적인 와이드 미니맵 + 선명한 퀘스트 ════════════════ */
      @keyframes locFantasyNeon {
        0%, 100% {
          text-shadow:
            0 0 6px rgba(255, 242, 198, 0.85),
            0 0 16px rgba(255, 212, 138, 0.58),
            0 0 30px rgba(196, 168, 255, 0.42),
            0 2px 6px rgba(16, 10, 28, 0.92);
        }
        50% {
          text-shadow:
            0 0 9px rgba(255, 248, 216, 0.98),
            0 0 22px rgba(255, 218, 148, 0.78),
            0 0 40px rgba(214, 184, 255, 0.60),
            0 2px 7px rgba(16, 10, 28, 0.92);
        }
      }
      @keyframes starTwinkle {
        0%, 100% { opacity: 0.72; transform: scale(0.92) rotate(0deg); }
        50% { opacity: 1; transform: scale(1.15) rotate(12deg); }
      }

      #hud-top-left {
        top: 16px !important;
        left: 20px !important;
        gap: 9px !important;
      }
      #hud-top-left .region-header {
        position: relative;
        padding: 2px 14px 2px 2px;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      #game-container .region-title {
        display: inline-flex !important;
        align-items: center !important;
        gap: 7px !important;
        font-family: var(--title-font), serif !important;
        font-size: clamp(20px, 1.95vw, 26px) !important;
        font-weight: 700 !important;
        letter-spacing: 0.06em !important;
        color: #fffdf7 !important;
        animation: locFantasyNeon 4.2s ease-in-out infinite !important;
      }
      #game-container .region-title::before {
        content: '✦';
        font-size: 0.68em;
        color: #ffe6a8;
        text-shadow: 0 0 10px rgba(255, 224, 148, 0.95), 0 0 18px rgba(210, 184, 255, 0.78);
        animation: starTwinkle 3.4s ease-in-out infinite;
      }
      .region-underline {
        width: 168px !important;
        margin-top: 3px !important;
        opacity: 0.92;
      }
      .ornament-line {
        height: 1.5px !important;
        background: linear-gradient(90deg, rgba(255, 234, 180, 0.95) 0%, rgba(224, 198, 255, 0.78) 55%, rgba(255, 244, 218, 0) 100%) !important;
        box-shadow: 0 0 10px rgba(255, 224, 148, 0.68);
      }
      .ornament-curl, .ornament-dot {
        width: 5px !important;
        height: 5px !important;
        background: #ffefc2 !important;
        box-shadow: 0 0 8px rgba(255, 232, 168, 0.95);
      }

      /* 동그랗고 영롱한 유리구슬(크리스탈 오브) 미니맵 (클릭 시 World Map) */
      .rpg-minimap-block {
        width: auto !important;
        gap: 9px !important;
      }
      .minimap-row {
        align-items: center !important;
      }
      .minimap-frame {
        position: relative !important;
        width: 132px !important;
        height: 132px !important;
        border-radius: 50% !important;
        overflow: hidden !important;
        border: none !important;
        box-shadow: none !important;
        background: transparent !important;
        filter: drop-shadow(0 6px 18px rgba(18, 12, 34, 0.42)) drop-shadow(0 0 14px rgba(255, 232, 184, 0.24));
        cursor: pointer;
        transition: transform 0.2s ease, filter 0.2s ease;
      }
      .minimap-frame::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: 50%;
        pointer-events: none;
        background:
          radial-gradient(circle at 50% 50%, rgba(255, 252, 244, 0) 56%, rgba(255, 240, 212, 0.22) 82%, rgba(255, 244, 224, 0) 100%);
      }
      .minimap-frame:hover {
        transform: scale(1.05);
        filter: drop-shadow(0 8px 22px rgba(18, 12, 34, 0.52)) drop-shadow(0 0 20px rgba(255, 232, 174, 0.46));
      }
      #minimap-canvas {
        width: 132px !important;
        height: 132px !important;
        object-fit: cover !important;
        border-radius: 50% !important;
        -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 56%, rgba(0, 0, 0, 0.86) 72%, rgba(0, 0, 0, 0) 100%);
        mask-image: radial-gradient(circle at 50% 50%, #000 56%, rgba(0, 0, 0, 0.86) 72%, rgba(0, 0, 0, 0) 100%);
      }
      .quest-ribbon-btn {
        display: none !important;
      }

      /* 몽환적인 진주빛 유리구슬 감성 퀘스트 캡슐 */
      .quest-status-bar {
        position: relative !important;
        width: auto !important;
        max-width: 316px !important;
        padding: 9px 15px 9px 13px !important;
        border: 1px solid rgba(255, 246, 232, 0.46) !important;
        border-radius: 18px !important;
        background: linear-gradient(125deg, rgba(255, 250, 245, 0.26) 0%, rgba(196, 176, 236, 0.20) 45%, rgba(34, 26, 56, 0.48) 100%) !important;
        box-shadow:
          0 8px 24px rgba(20, 14, 38, 0.28),
          0 0 18px rgba(214, 194, 255, 0.20),
          inset 0 1px 0 rgba(255, 255, 255, 0.48),
          inset 0 -1px 10px rgba(208, 186, 255, 0.20) !important;
        backdrop-filter: blur(14px) saturate(135%) !important;
        -webkit-backdrop-filter: blur(14px) saturate(135%) !important;
        text-align: left !important;
        align-items: flex-start !important;
        gap: 8px !important;
        transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
      }
      .quest-status-bar:hover {
        transform: translateY(-1px);
        border-color: rgba(255, 244, 212, 0.72) !important;
        box-shadow:
          0 10px 28px rgba(20, 14, 38, 0.34),
          0 0 24px rgba(226, 206, 255, 0.34),
          inset 0 1px 0 rgba(255, 255, 255, 0.60) !important;
      }
      .quest-diamond {
        color: #ffeaad !important;
        font-size: 11px !important;
        margin-top: 2px;
        flex-shrink: 0;
        text-shadow: 0 0 10px rgba(255, 232, 158, 0.95), 0 0 16px rgba(212, 186, 255, 0.7);
      }
      #game-container .quest-bar-text {
        white-space: normal !important;
        overflow: visible !important;
        text-overflow: clip !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        color: #fffef9 !important;
        text-shadow: 0 1px 6px rgba(16, 10, 30, 0.88), 0 0 12px rgba(255, 244, 224, 0.24) !important;
        line-height: 1.48 !important;
      }
      .quest-qmark {
        display: none !important;
      }

      /* 길안내 유리구슬 캡슐 (#nav-landmark-box) */
      #nav-landmark-box,
      #nav-landmark-box * {
        color: #fff4d8 !important;
        text-shadow: 0 1px 5px rgba(16, 10, 30, 0.90) !important;
      }
      #nav-landmark-box {
        max-width: 316px !important;
        background: linear-gradient(125deg, rgba(255, 248, 240, 0.22) 0%, rgba(192, 174, 236, 0.18) 52%, rgba(30, 22, 52, 0.44) 100%) !important;
        border: 1px solid rgba(255, 242, 218, 0.42) !important;
        border-radius: 999px !important;
        box-shadow:
          0 6px 18px rgba(18, 12, 34, 0.24),
          inset 0 1px 0 rgba(255, 255, 255, 0.42) !important;
        backdrop-filter: blur(12px) saturate(130%) !important;
        -webkit-backdrop-filter: blur(12px) saturate(130%) !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        padding: 6px 14px !important;
        white-space: normal !important;
      }
      #nav-landmark-box .nav-hdr-title {
        white-space: normal !important;
        overflow: visible !important;
        text-overflow: clip !important;
      }

      /* 야외 대화 비주얼노벨 스탠딩 일러스트 무대 */
      #wc-vn-stage {
        position: fixed;
        inset: 0;
        z-index: 46;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.28s ease;
        overflow: hidden;
      }
      #wc-vn-stage.open { opacity: 1; }
      .wc-vn-char {
        position: absolute;
        bottom: 108px;
        height: min(64vh, 520px);
        max-width: 42vw;
        object-fit: contain;
        object-position: bottom center;
        filter: drop-shadow(0 16px 32px rgba(16, 10, 28, 0.42));
        transition: transform 0.28s cubic-bezier(.22, 1, .36, 1), opacity 0.26s ease, filter 0.26s ease;
        will-change: transform, opacity, filter;
      }
      #wc-vn-left {
        left: max(2vw, 18px);
        transform: translateY(14px) scale(0.96);
      }
      #wc-vn-right {
        right: max(2vw, 18px);
        transform: translateY(14px) scale(0.96);
      }
      .wc-vn-char.speaking {
        opacity: 1;
        transform: translateY(0) scale(1.03) !important;
        filter: brightness(1.03) drop-shadow(0 18px 34px rgba(16, 10, 28, 0.48));
      }
      .wc-vn-char.listening {
        opacity: 1 !important;
        transform: translateY(8px) scale(0.96) !important;
        filter: brightness(0.90) saturate(0.94) drop-shadow(0 14px 26px rgba(16, 10, 28, 0.36));
      }
      .wc-vn-char.hidden {
        opacity: 0 !important;
        transform: translateY(22px) scale(0.92) !important;
      }
      @media (max-width: 760px) {
        .wc-vn-char { height: min(46vh, 320px); bottom: 118px; }
      }

      /* 상단 중앙 부탁 배너: 유리구슬 감성 반투명 캡슐 (퀘스트 숨김 시 함께 토글) */
      #ha-surprise-banner {
        top: calc(env(safe-area-inset-top, 0px) + 16px) !important;
        border-radius: 999px !important;
        border: 1px solid rgba(255, 244, 224, 0.44) !important;
        padding: 6px 18px !important;
        background: linear-gradient(125deg, rgba(255, 250, 244, 0.24) 0%, rgba(198, 178, 240, 0.20) 48%, rgba(30, 22, 52, 0.50) 100%) !important;
        box-shadow: 0 8px 22px rgba(18, 12, 34, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.48) !important;
        backdrop-filter: blur(14px) saturate(135%) !important;
        -webkit-backdrop-filter: blur(14px) saturate(135%) !important;
        font-size: 12.5px !important;
        color: #fffdf8 !important;
        text-shadow: 0 1px 5px rgba(14, 10, 24, 0.92);
        cursor: pointer;
      }

      /* 퀘스트·목표 안내 ON/OFF 유리구슬 토글 버튼 */
      #wc-quest-toggle {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid rgba(255, 245, 226, 0.50);
        background: linear-gradient(135deg, rgba(255, 250, 244, 0.28) 0%, rgba(198, 178, 242, 0.22) 55%, rgba(32, 24, 56, 0.44) 100%);
        box-shadow: 0 6px 16px rgba(18, 12, 34, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.52);
        backdrop-filter: blur(12px) saturate(135%);
        -webkit-backdrop-filter: blur(12px) saturate(135%);
        color: #fffaf0;
        font-family: var(--title-font), serif;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.03em;
        text-shadow: 0 1px 4px rgba(14, 10, 26, 0.9);
        cursor: pointer;
        pointer-events: auto;
        align-self: flex-start;
        transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
      }
      #wc-quest-toggle:hover {
        transform: translateY(-1px);
        border-color: rgba(255, 242, 208, 0.85);
        box-shadow: 0 8px 20px rgba(18, 12, 34, 0.32), 0 0 14px rgba(224, 202, 255, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.65);
      }
      #wc-quest-toggle .qt-gem {
        color: #ffeaad;
        text-shadow: 0 0 8px rgba(255, 228, 152, 0.95);
      }
      body.wc-quest-hidden .quest-status-bar,
      body.wc-quest-hidden #nav-landmark-box,
      body.wc-quest-hidden #ha-surprise-banner {
        display: none !important;
      }
      body.wc-quest-hidden #wc-quest-toggle {
        opacity: 0.82;
      }

      /* ════════════════ 2. 우측 상단: 캐릭터보다 작고 섬세한 무블록 얇은 선 아이콘 + 부드러운 페이드 배경 ════════════════ */
      #hud-top-right {
        top: 14px !important;
        right: 18px !important;
        gap: 6px !important;
      }
      .medal-row {
        gap: 6px !important;
        align-items: center !important;
        padding: 4px 10px 4px 20px !important;
        border: none !important;
        background: linear-gradient(90deg, rgba(18, 13, 28, 0) 0%, rgba(18, 13, 28, 0.44) 24%, rgba(18, 13, 28, 0.48) 84%, rgba(18, 13, 28, 0) 100%) !important;
      }
      .rpg-medal-btn {
        position: relative !important;
        width: 34px !important;
        height: 34px !important;
        padding: 0 !important;
        border-radius: 8px !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: #fffcf2 !important;
        filter: drop-shadow(0 1px 4px rgba(14, 10, 26, 0.92)) !important;
        transition: transform 0.16s ease, color 0.16s ease, filter 0.16s ease !important;
      }
      .rpg-medal-btn svg {
        width: 20px !important;
        height: 20px !important;
        stroke: currentColor !important;
        stroke-width: 1.75 !important;
        stroke-linecap: round !important;
        stroke-linejoin: round !important;
      }
      .rpg-medal-btn svg path,
      .rpg-medal-btn svg line,
      .rpg-medal-btn svg rect,
      .rpg-medal-btn svg circle,
      .rpg-medal-btn svg polygon,
      .rpg-medal-btn svg polyline {
        stroke: currentColor !important;
      }
      .rpg-medal-btn:hover {
        background: radial-gradient(circle, rgba(255, 240, 198, 0.24) 0%, rgba(255, 240, 198, 0) 74%) !important;
        color: #ffe9b8 !important;
        transform: translateY(-1px) !important;
        filter: drop-shadow(0 0 8px rgba(255, 232, 178, 0.78)) !important;
      }
      .rpg-medal-btn[data-tooltip]::after,
      .rpg-counter-pill[data-tooltip]::after {
        content: attr(data-tooltip);
        position: absolute;
        top: calc(100% + 7px);
        right: 0;
        padding: 5px 10px;
        border-radius: 8px;
        background: rgba(20, 15, 32, 0.92);
        border: 1px solid rgba(255, 236, 194, 0.36);
        color: #fff9ec;
        font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.01em;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transform: translateY(-3px);
        transition: opacity 0.16s ease, transform 0.16s ease;
        box-shadow: 0 8px 20px rgba(10, 6, 20, 0.45);
        z-index: 90;
      }
      .rpg-medal-btn[data-tooltip]:hover::after,
      .rpg-counter-pill[data-tooltip]:hover::after {
        opacity: 1;
        transform: translateY(0);
      }
      .medal-sub {
        display: none !important;
      }

      .rpg-counter-pill {
        position: relative !important;
        min-width: 0 !important;
        padding: 4px 12px 4px 18px !important;
        gap: 5px !important;
        border: none !important;
        border-radius: 999px !important;
        background: linear-gradient(90deg, rgba(18, 13, 28, 0) 0%, rgba(18, 13, 28, 0.46) 28%, rgba(18, 13, 28, 0.46) 86%, rgba(18, 13, 28, 0) 100%) !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: rgba(255, 250, 240, 0.96) !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        text-shadow: 0 1px 5px rgba(14, 10, 24, 0.92) !important;
        pointer-events: auto !important;
        cursor: pointer !important;
        transition: transform 0.16s ease, color 0.16s ease, filter 0.16s ease !important;
      }
      .rpg-counter-pill:hover {
        color: #ffe9b8 !important;
        transform: translateY(-1px) !important;
        filter: drop-shadow(0 0 8px rgba(255, 224, 152, 0.55)) !important;
      }
      .gold-coin-icon {
        width: 17px !important;
        height: 17px !important;
        font-size: 12px !important;
        background: transparent !important;
        color: #f6d58e !important;
        text-shadow: 0 0 6px rgba(246, 213, 142, 0.65);
      }

      /* ════════════════ 3. 하단 중앙 [E] 상호작용 바: 무테두리 페이드 그라데이션 + 섬세한 골드 밑줄 ════════════════ */
      #wc-interact-bar {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%) translateY(8px);
        z-index: 44;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 9px 38px 10px;
        border-radius: 0;
        border: none;
        background: linear-gradient(90deg, rgba(20, 14, 30, 0) 0%, rgba(20, 14, 30, 0.70) 18%, rgba(24, 17, 36, 0.74) 50%, rgba(20, 14, 30, 0.70) 82%, rgba(20, 14, 30, 0) 100%);
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        box-shadow: none;
        color: #fffcf4;
        font-family: var(--title-font), var(--ui-font), serif;
        font-size: 14px;
        font-weight: 600;
        letter-spacing: 0.02em;
        text-shadow: 0 1px 6px rgba(10, 6, 20, 0.96), 0 0 12px rgba(255, 224, 150, 0.28);
        cursor: pointer;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.18s ease, transform 0.2s ease, background 0.18s ease;
        white-space: nowrap;
        max-width: 90vw;
      }
      #wc-interact-bar::after {
        content: '';
        position: absolute;
        left: 14%;
        right: 14%;
        bottom: 2px;
        height: 1px;
        background: linear-gradient(90deg, rgba(255, 228, 160, 0) 0%, rgba(255, 228, 160, 0.82) 30%, rgba(255, 240, 198, 0.95) 50%, rgba(255, 228, 160, 0.82) 70%, rgba(255, 228, 160, 0) 100%);
        box-shadow: 0 0 8px rgba(255, 224, 148, 0.55);
        pointer-events: none;
      }
      #wc-interact-bar.show {
        opacity: 1;
        pointer-events: auto;
        transform: translateX(-50%) translateY(0);
      }
      #wc-interact-bar:hover {
        background: linear-gradient(90deg, rgba(24, 16, 38, 0) 0%, rgba(28, 19, 44, 0.84) 18%, rgba(32, 22, 50, 0.88) 50%, rgba(28, 19, 44, 0.84) 82%, rgba(24, 16, 38, 0) 100%);
      }
      #wc-interact-bar .wc-key {
        display: inline-grid;
        place-items: center;
        min-width: 22px;
        height: 22px;
        padding: 0 5px;
        border-radius: 50%;
        border: 1px solid rgba(255, 232, 174, 0.72);
        background: radial-gradient(circle, rgba(255, 236, 184, 0.24) 0%, rgba(255, 236, 184, 0.06) 100%);
        color: #ffefc2;
        font-family: var(--en-font), sans-serif;
        font-size: 12px;
        font-weight: 700;
        line-height: 1;
        text-shadow: 0 0 8px rgba(255, 226, 148, 0.8);
      }
      #wc-interact-bar .wc-label { overflow: hidden; text-overflow: ellipsis; }
      #wc-interact-bar .wc-arrow { color: rgba(255, 232, 178, 0.88); font-size: 14px; margin-left: 2px; }

      /* ════════════════ 4. 하단 좌측 키 가이드 숨김 (메뉴 > 여행자 안내서로 이동) & 우측 줌 컨트롤 ════════════════ */
      #hud-bottom-left {
        display: none !important;
      }

      #hud-zoom-ctrl {
        right: 16px !important;
        bottom: 14px !important;
        padding: 4px 16px !important;
        gap: 4px !important;
        border-radius: 0 !important;
        background: linear-gradient(90deg, rgba(18, 13, 28, 0) 0%, rgba(18, 13, 28, 0.56) 20%, rgba(18, 13, 28, 0.56) 80%, rgba(18, 13, 28, 0) 100%) !important;
        border: none !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: rgba(255, 250, 242, 0.94) !important;
        text-shadow: 0 1px 4px rgba(10, 6, 20, 0.92) !important;
        opacity: 0.82 !important;
      }
      #hud-zoom-ctrl:hover {
        opacity: 1 !important;
        background: linear-gradient(90deg, rgba(18, 13, 28, 0) 0%, rgba(18, 13, 28, 0.74) 20%, rgba(18, 13, 28, 0.74) 80%, rgba(18, 13, 28, 0) 100%) !important;
      }
      #hud-zoom-ctrl button {
        width: 22px !important; height: 22px !important; border-radius: 50% !important;
        border: none !important; background: transparent !important; color: rgba(255, 250, 242, 0.95) !important; font-size: 14px !important;
      }
      #hud-zoom-ctrl button:hover { background: rgba(255, 240, 198, 0.18) !important; color: #ffe9b8 !important; transform: none !important; }
      #hud-zoom-ctrl .z-pct { min-width: 40px !important; font-size: 11.5px !important; font-weight: 600 !important; }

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
        text-shadow: 0 1px 4px rgba(18, 12, 28, 0.95), 0 0 10px rgba(18, 12, 28, 0.82), 0 0 2px rgba(18, 12, 28, 0.95);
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
        text-shadow: 0 0 12px rgba(255, 222, 136, 0.85), 0 1px 5px rgba(18, 12, 28, 0.96);
      }
      .rpg-map-pin.here .wm-gem {
        width: 11px;
        height: 11px;
        background: #ffe69e;
        border-color: #fff;
        box-shadow: 0 0 0 3px rgba(255, 230, 158, 0.35), 0 0 14px rgba(255, 220, 128, 0.95);
      }
      .rpg-map-pin.here .wm-name { color: #ffe9a8 !important; }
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
      .rpg-map-detail .md-title { font-size: 20px !important; color: #2f2540 !important; margin-bottom: 5px !important; }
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

      /* ════════════════ 6. MENU 드로어: 게임다운 판타지 RPG 메뉴 ════════════════ */
      #rpg-menu-drawer {
        width: 242px !important;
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
        font-family: var(--title-font), serif;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #866f98;
        padding: 4px 8px 3px;
        border-bottom: 1px solid rgba(167, 150, 221, 0.22);
        margin-bottom: 3px;
      }
      #rpg-menu-drawer .drawer-item {
        padding: 7px 9px !important;
        font-size: 12.5px !important;
        font-weight: 500 !important;
        border-radius: 6px !important;
        color: #362d48 !important;
        text-align: left !important;
        display: flex;
        align-items: center !important;
        justify-content: space-between !important;
      }
      #rpg-menu-drawer .drawer-item:hover {
        background: rgba(154, 134, 212, 0.13) !important;
      }
      #rpg-menu-drawer .drawer-item.mobile-only-drawer-item,
      #rpg-menu-drawer .drawer-item.wc-hidden-item {
        display: none !important;
      }
      #rpg-menu-drawer .drawer-divider {
        display: none !important;
      }
      #rpg-menu-drawer .drawer-sound-box { padding: 4px 8px 6px !important; gap: 6px !important; }
      #rpg-menu-drawer .drawer-sound-row { font-size: 12px !important; font-weight: 500 !important; }
      #rpg-menu-drawer .drawer-sound-toggle { border-radius: 5px !important; padding: 3px 9px !important; font-size: 11px !important; }
      #rpg-menu-drawer .bgm-bar { padding: 2px 6px 4px !important; }
      #rpg-menu-drawer .bgm-bar select,
      #rpg-menu-drawer .bgm-small-btn { border-radius: 6px !important; font-size: 11.5px !important; }
      #rpg-menu-drawer #btn-save-reset { color: #9c5264 !important; }

      /* ════════════════ 7. 디자인 5번: 빈티지 트래블러 가죽 바인더 & 바이닐 스크랩북 수첩 (#notebook-modal) ════════════════ */
      #notebook-modal .modal-card {
        width: min(1020px, 95vw) !important;
        max-height: 88vh !important;
        padding: 18px 20px !important;
        border-radius: 20px !important;
        background:
          radial-gradient(circle at 22% 18%, rgba(255, 220, 172, 0.14), transparent 52%),
          radial-gradient(circle at 82% 84%, rgba(44, 20, 8, 0.34), transparent 58%),
          linear-gradient(135deg, #865536 0%, #6b3f24 46%, #59321c 100%) !important;
        border: 2.5px solid #4a2814 !important;
        box-shadow:
          0 28px 72px rgba(14, 9, 18, 0.68),
          inset 0 1px 0 rgba(255, 224, 182, 0.32),
          inset 0 0 0 6px rgba(84, 48, 26, 0.72),
          inset 0 0 0 8px rgba(238, 206, 162, 0.26) !important;
        position: relative;
        overflow: visible !important;
        display: flex !important;
        flex-direction: column !important;
      }
      #notebook-modal .modal-card::before {
        content: '';
        position: absolute;
        inset: 8px;
        border-radius: 13px;
        border: 1.5px dashed rgba(242, 212, 168, 0.34);
        pointer-events: none;
        z-index: 2;
      }
      .wc-jb-corner {
        position: absolute;
        width: 24px;
        height: 24px;
        z-index: 6;
        pointer-events: none;
        border: 3.5px solid #d4af64;
        box-shadow: 0 2px 6px rgba(20, 10, 4, 0.45);
      }
      .wc-jb-corner.tl { top: -2px; left: -2px; border-right: none; border-bottom: none; border-radius: 18px 0 0 0; }
      .wc-jb-corner.tr { top: -2px; right: -2px; border-left: none; border-bottom: none; border-radius: 0 18px 0 0; }
      .wc-jb-corner.bl { bottom: -2px; left: -2px; border-right: none; border-top: none; border-radius: 0 0 0 18px; }
      .wc-jb-corner.br { bottom: -2px; right: -2px; border-left: none; border-top: none; border-radius: 0 0 18px 0; }

      .wc-binder-body {
        display: flex;
        align-items: stretch;
        flex: 1;
        min-height: 0;
        position: relative;
        z-index: 3;
      }
      .wc-journal-spread {
        flex: 1;
        min-width: 0;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(250px, 0.86fr) 34px minmax(0, 1.38fr);
        border-radius: 10px;
        overflow: hidden;
        box-shadow: 0 10px 26px rgba(24, 12, 6, 0.42);
      }
      .wc-jpage-left,
      .wc-jpage-right {
        position: relative;
        display: flex;
        flex-direction: column;
        min-height: 0;
        padding: 18px 20px 18px;
        background:
          radial-gradient(circle at 18% 14%, rgba(255, 250, 238, 0.72), transparent 55%),
          radial-gradient(circle at 86% 88%, rgba(214, 186, 146, 0.28), transparent 58%),
          repeating-linear-gradient(180deg, transparent 0px, transparent 27px, rgba(164, 134, 102, 0.13) 28px),
          #f7eedc;
        color: #3a291d;
      }
      .wc-jpage-left {
        border-right: 1px solid rgba(138, 102, 68, 0.28);
        box-shadow: inset -14px 0 22px -12px rgba(96, 62, 34, 0.28), inset 3px 0 0 rgba(216, 194, 162, 0.65);
        justify-content: space-between;
        gap: 12px;
        overflow-y: auto;
      }
      .wc-jpage-right {
        border-left: 1px solid rgba(138, 102, 68, 0.24);
        box-shadow: inset 14px 0 22px -12px rgba(96, 62, 34, 0.28), inset -3px 0 0 rgba(216, 194, 162, 0.65);
        overflow: hidden;
      }

      .wc-j-spine {
        position: relative;
        background: linear-gradient(90deg, #4b2b18 0%, #6b4127 50%, #4b2b18 100%);
        display: flex;
        flex-direction: column;
        justify-content: space-evenly;
        align-items: center;
        padding: 26px 0;
        box-shadow: inset 0 0 12px rgba(16, 8, 4, 0.62);
      }
      .wc-j-ring {
        width: 44px;
        height: 11px;
        border-radius: 999px;
        background: linear-gradient(180deg, #f3dc9e 0%, #c89f52 46%, #7d5b24 100%);
        border: 1px solid rgba(72, 46, 14, 0.72);
        box-shadow: 0 3px 6px rgba(18, 10, 4, 0.48), inset 0 1px 1px rgba(255, 250, 224, 0.85);
        position: relative;
        z-index: 4;
      }
      .wc-j-ring::before,
      .wc-j-ring::after {
        content: '';
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #3d2415;
        box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.7);
      }
      .wc-j-ring::before { left: -6px; }
      .wc-j-ring::after { right: -6px; }
      .wc-j-ribbon {
        position: absolute;
        top: 0;
        right: 4px;
        width: 10px;
        height: 54%;
        background: linear-gradient(180deg, #9c5338 0%, #7d3c25 100%);
        border-radius: 0 0 5px 5px;
        box-shadow: 2px 4px 8px rgba(20, 10, 4, 0.35);
        z-index: 3;
        pointer-events: none;
      }
      .wc-j-ribbon::after {
        content: '☀';
        position: absolute;
        bottom: -14px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 15px;
        color: #dfb462;
        text-shadow: 0 2px 4px rgba(32, 18, 8, 0.55);
      }

      #notebook-modal .modal-header {
        margin-bottom: 6px !important;
        padding-bottom: 10px !important;
        border-bottom: 1.5px solid rgba(154, 118, 84, 0.32) !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: flex-start !important;
        gap: 8px !important;
      }
      #notebook-modal .modal-header h2 {
        font-family: 'Gowun Batang', serif !important;
        font-size: 22px !important;
        font-weight: 700 !important;
        color: #362316 !important;
        letter-spacing: 0.03em;
        margin: 0 !important;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .wc-journal-kicker {
        font-family: 'Cormorant Garamond', var(--en-font), serif;
        font-size: 11px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #8c6848;
        font-weight: 600;
      }
      .wc-journal-sub {
        font-family: 'Cormorant Garamond', 'Gowun Batang', serif;
        font-size: 14.5px;
        font-style: italic;
        color: #8b5f3d;
        font-weight: 500;
      }
      .wc-j-header-btns {
        display: flex;
        gap: 6px;
        align-items: center;
        width: 100%;
      }
      #notebook-modal .modal-header .hud-btn {
        background: rgba(255, 250, 240, 0.88) !important;
        border: 1px solid rgba(152, 114, 78, 0.45) !important;
        color: #4d3422 !important;
        font-family: 'Gowun Batang', serif !important;
        font-size: 12px !important;
        padding: 4px 11px !important;
        border-radius: 999px !important;
      }
      #notebook-modal .modal-header .hud-btn:hover {
        background: #fff9ee !important;
        border-color: #9e6c3e !important;
      }

      .wc-j-quest-card {
        position: relative;
        background: linear-gradient(180deg, #fffaf0 0%, #f5e6cc 100%);
        border: 1px solid rgba(168, 126, 82, 0.48);
        border-radius: 10px;
        padding: 12px 14px 12px;
        box-shadow: 0 4px 12px rgba(72, 46, 22, 0.10);
      }
      .wc-j-quest-card::before {
        content: '📎';
        position: absolute;
        top: -10px;
        right: 12px;
        font-size: 16px;
        filter: sepia(0.6) brightness(0.9);
      }
      .wc-j-quest-lbl {
        font-family: 'Gowun Batang', serif;
        font-size: 12.5px;
        font-weight: 700;
        color: #8b5832;
        margin-bottom: 5px;
        letter-spacing: 0.04em;
      }
      .wc-j-quest-txt {
        font-family: 'Gowun Batang', serif;
        font-size: 13px;
        line-height: 1.65;
        color: #362418;
      }

      .wc-j-scrapbook {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 10px;
        padding-top: 8px;
        margin-top: auto;
      }
      .wc-j-vinyl-env {
        position: relative;
        width: 112px;
        height: 82px;
        flex-shrink: 0;
      }
      .wc-j-vinyl-disc {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 68px;
        height: 68px;
        border-radius: 50%;
        background:
          radial-gradient(circle at 50% 50%, #e5b869 0 11px, #231d19 12px 15px, #2f2722 16px 22px, #1e1916 23px 29px, #2b2420 30px 100%);
        box-shadow: 0 4px 10px rgba(24, 14, 8, 0.35);
      }
      .wc-j-vinyl-sleeve {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 82px;
        height: 66px;
        border-radius: 4px;
        background: linear-gradient(145deg, #d8b589 0%, #c19766 100%);
        border: 1px solid #9d7346;
        box-shadow: 0 5px 12px rgba(48, 28, 12, 0.24);
        padding: 7px 6px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        text-align: center;
      }
      .wc-j-vinyl-sleeve span {
        font-family: 'Gowun Batang', serif;
        font-size: 10px;
        font-weight: 700;
        color: #422814;
        line-height: 1.3;
      }
      .wc-j-vinyl-sleeve small {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: 11px;
        color: #6b4222;
        margin-top: 2px;
      }
      .wc-j-ticket {
        flex: 1;
        background: #fdf6e6;
        border: 1.2px dashed rgba(154, 112, 72, 0.62);
        border-radius: 6px;
        padding: 8px 10px;
        transform: rotate(-1.6deg);
        box-shadow: 0 4px 10px rgba(64, 38, 18, 0.12);
      }
      .wc-j-ticket-head {
        font-family: 'Cormorant Garamond', serif;
        font-size: 10px;
        letter-spacing: 0.11em;
        color: #966b43;
        border-bottom: 1px dotted rgba(154, 112, 72, 0.4);
        padding-bottom: 3px;
        margin-bottom: 4px;
      }
      .wc-j-ticket-body {
        font-family: 'Gowun Batang', serif;
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.45;
        color: #472e1c;
      }

      .wc-j-right-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 8px;
        margin-bottom: 10px;
        border-bottom: 1.5px solid rgba(154, 118, 84, 0.28);
      }
      .wc-j-right-title {
        font-family: 'Gowun Batang', serif;
        font-size: 17px;
        font-weight: 700;
        color: #3a2518;
        letter-spacing: 0.04em;
      }
      .wc-j-right-note {
        font-family: 'Cormorant Garamond', 'Gowun Batang', serif;
        font-style: italic;
        font-size: 13px;
        color: #8c6240;
      }
      #notebook-modal #notebook-list {
        overflow-y: auto;
        flex: 1;
        padding-right: 6px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      #notebook-modal #notebook-list .note-item,
      #notebook-modal #notebook-list .nb-card {
        background: rgba(255, 252, 245, 0.88) !important;
        border: 1px solid rgba(168, 132, 94, 0.36) !important;
        border-left: 3.5px solid #b8844c !important;
        border-radius: 9px !important;
        padding: 10px 13px !important;
        color: #352317 !important;
        font-family: 'Gowun Batang', serif !important;
        font-size: 13.5px !important;
        line-height: 1.65 !important;
        box-shadow: 0 3px 10px rgba(72, 46, 22, 0.07) !important;
      }
      #notebook-modal .nb-tabs {
        display: none !important;
      }

      .wc-journal-index {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 6px;
        margin-left: -2px;
        padding: 14px 0;
        z-index: 5;
        flex-shrink: 0;
      }
      .wc-jtab {
        position: relative;
        min-width: 92px;
        padding: 10px 12px 10px 14px;
        border-radius: 0 11px 11px 0;
        border: 1.5px solid #4a2814;
        border-left: none;
        background: linear-gradient(135deg, #98623d 0%, #754627 100%);
        color: #f8e9d2;
        font-family: 'Gowun Batang', serif;
        font-size: 12.5px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        box-shadow: 3px 3px 8px rgba(20, 10, 4, 0.36), inset 0 1px 0 rgba(255, 224, 182, 0.28);
        transition: transform 0.16s ease, background 0.16s ease, color 0.16s ease;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .wc-jtab:hover {
        transform: translateX(4px);
        background: linear-gradient(135deg, #ab7148 0%, #86512e 100%);
        color: #fffaf0;
      }
      .wc-jtab.active {
        transform: translateX(6px);
        background: linear-gradient(135deg, #d8ab5b 0%, #b37e34 100%);
        color: #2b180a;
        border-color: #6b4616;
        box-shadow: 4px 4px 12px rgba(20, 10, 4, 0.44), inset 0 1px 0 rgba(255, 248, 222, 0.65);
      }
      .wc-jtab .jt-ico { font-size: 13px; opacity: 0.92; }

      @media (max-width: 820px) {
        .wc-binder-body { flex-direction: column; }
        .wc-journal-spread { grid-template-columns: 1fr; }
        .wc-j-spine, .wc-j-scrapbook { display: none; }
        .wc-jpage-left { border-right: none; border-bottom: 1px dashed rgba(154, 118, 84, 0.35); padding: 14px 16px; }
        .wc-jpage-right { border-left: none; padding: 14px 16px; }
        .wc-journal-index {
          flex-direction: row;
          flex-wrap: wrap;
          margin-left: 0;
          padding: 8px 0 0;
          justify-content: flex-start;
        }
        .wc-jtab {
          min-width: 0;
          border-left: 1.5px solid #4a2814;
          border-radius: 8px;
          padding: 6px 10px;
          font-size: 11.5px;
        }
        .wc-jtab:hover, .wc-jtab.active { transform: none; }
      }

      /* 여행자 안내서 모달 */
      #guide-modal .modal-card { width: min(520px, 92vw) !important; }
      .guide-sec { margin-bottom: 14px; }
      .guide-sec h3 { font-family: var(--title-font), serif; font-size: 14.5px; color: #5c4c9c; margin: 0 0 6px; }
      .guide-sec p { font-size: 13px; line-height: 1.65; color: #463c5a; margin: 0 0 6px; }
      .guide-key-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
      .guide-key-row {
        display: flex; align-items: center; gap: 8px; padding: 7px 10px;
        border-radius: 8px; background: rgba(167, 150, 221, 0.09); font-size: 12.5px; color: #362d48;
      }
      .guide-key-row b {
        min-width: 44px; text-align: center; padding: 2px 6px; border-radius: 4px;
        background: #fff; border: 1px solid rgba(167, 150, 221, 0.35); font-size: 11.5px; color: #5c4c9c;
      }

      @media (max-width: 760px), (max-height: 520px) and (orientation: landscape) {
        #wc-interact-bar { display: none !important; }
        #rpg-menu-drawer .drawer-item.mobile-only-drawer-item { display: flex !important; }
        .minimap-frame, #minimap-canvas { width: 96px !important; height: 96px !important; }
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

    // 미니맵 클릭 시 World Map 바로 열기 (실용성 강화)
    const mmFrame = document.querySelector('.minimap-frame');
    if (mmFrame && !mmFrame.dataset.wcMapBound) {
      mmFrame.dataset.wcMapBound = '1';
      mmFrame.title = '클릭해서 World Map 열기 (M)';
      mmFrame.addEventListener('click', () => {
        if (game && typeof game.openTownMapModal === 'function') game.openTownMapModal();
      });
    }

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

  // ── 3. 여행자 안내서 모달 생성 ──
  function ensureGuideModal() {
    let modal = document.getElementById('guide-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'guide-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h2>여행자 안내서</h2>
          <button type="button" class="hud-btn" id="btn-close-guide">닫기</button>
        </div>
        <div class="guide-sec">
          <h3>소리의 대륙으로 떠나는 여정</h3>
          <p>세리와 함께 시대를 건너며 12개의 음악 마을을 여행하고, 거장들과의 만남을 수첩에 담아 나만의 첫 무대를 완성해 나가는 이야기입니다.</p>
        </div>
        <div class="guide-sec">
          <h3>조작 방법</h3>
          <div class="guide-key-grid">
            <div class="guide-key-row"><b>WASD</b><span>거리 · 실내 이동</span></div>
            <div class="guide-key-row"><b>E</b><span>말 걸기 · 문 열기</span></div>
            <div class="guide-key-row"><b>F</b><span>세리와 교감하기</span></div>
            <div class="guide-key-row"><b>M</b><span>World Map 열기</span></div>
            <div class="guide-key-row"><b>C</b><span>만난 인연 (도감)</span></div>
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

  // ── 4. 디자인 5번: 빈티지 트래블러 가죽 바인더 & 바이닐 스크랩북 수첩 UI ──
  function installRealJournalUI(game) {
    const nbModal = document.getElementById('notebook-modal');
    if (!nbModal || nbModal.dataset.wcJournalReady) return;
    nbModal.dataset.wcJournalReady = '1';

    const card = nbModal.querySelector('.modal-card');
    const header = nbModal.querySelector('.modal-header');
    const list = nbModal.querySelector('#notebook-list');
    if (!card || !header || !list) return;

    ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
      const c = document.createElement('span');
      c.className = `wc-jb-corner ${pos}`;
      c.setAttribute('aria-hidden', 'true');
      card.appendChild(c);
    });

    const h2 = header.querySelector('h2');
    if (h2) {
      h2.innerHTML = '<span class="wc-journal-kicker" id="wc-j-kicker">JOURNEY LOG</span><span>여정의 수첩</span><span class="wc-journal-sub">Traveler\u2019s Vinyl Scrapbook</span>';
    }

    const btnRow = document.createElement('div');
    btnRow.className = 'wc-j-header-btns';
    Array.from(header.querySelectorAll('button')).forEach((b) => btnRow.appendChild(b));
    header.appendChild(btnRow);

    const binderBody = document.createElement('div');
    binderBody.className = 'wc-binder-body';

    const spread = document.createElement('div');
    spread.className = 'wc-journal-spread';

    const leftPage = document.createElement('div');
    leftPage.className = 'wc-jpage-left';
    leftPage.appendChild(header);

    const questCard = document.createElement('div');
    questCard.className = 'wc-j-quest-card';
    questCard.innerHTML = '<div class="wc-j-quest-lbl">✦ 지금 향할 곳</div><div class="wc-j-quest-txt" id="wc-j-quest-txt">세리와 함께 음악의 시대를 여행하는 중</div>';
    leftPage.appendChild(questCard);

    const scrap = document.createElement('div');
    scrap.className = 'wc-j-scrapbook';
    scrap.innerHTML = `
      <div class="wc-j-vinyl-env" aria-hidden="true">
        <div class="wc-j-vinyl-disc"></div>
        <div class="wc-j-vinyl-sleeve">
          <span>《안녕, 파랑》</span>
          <small>Debut LP</small>
        </div>
      </div>
      <div class="wc-j-ticket">
        <div class="wc-j-ticket-head">MUSIC TRAVEL PASS</div>
        <div class="wc-j-ticket-body" id="wc-j-ticket-body">오늘의 선율 기록 중 ♪</div>
      </div>
    `;
    leftPage.appendChild(scrap);

    const spine = document.createElement('div');
    spine.className = 'wc-j-spine';
    spine.setAttribute('aria-hidden', 'true');
    spine.innerHTML = '<span class="wc-j-ribbon"></span>' + '<span class="wc-j-ring"></span>'.repeat(6);

    const rightPage = document.createElement('div');
    rightPage.className = 'wc-jpage-right';
    const rightHead = document.createElement('div');
    rightHead.className = 'wc-j-right-head';
    rightHead.innerHTML = '<div class="wc-j-right-title" id="wc-j-right-title">♫ 여정 일기</div><div class="wc-j-right-note" id="wc-j-right-note">Scrapbook Notes</div>';
    rightPage.appendChild(rightHead);
    rightPage.appendChild(list);

    spread.appendChild(leftPage);
    spread.appendChild(spine);
    spread.appendChild(rightPage);

    const idxBar = document.createElement('div');
    idxBar.className = 'wc-journal-index';
    idxBar.id = 'wc-journal-index';

    binderBody.appendChild(spread);
    binderBody.appendChild(idxBar);
    card.appendChild(binderBody);

    let curJTab = 'story';

    function syncLeftScrapbook() {
      const sc = game && game.currentScene;
      const kicker = document.getElementById('wc-j-kicker');
      if (kicker) kicker.textContent = sc && sc.title ? `JOURNEY LOG · ${sc.title}` : 'JOURNEY LOG';
      const qHud = document.getElementById('hud-quest-text');
      const qTxt = document.getElementById('wc-j-quest-txt');
      if (qTxt) qTxt.textContent = (qHud && qHud.textContent && qHud.textContent.trim()) || '세리와 함께 새로운 음악의 시대를 여행해 보자.';
      const tBody = document.getElementById('wc-j-ticket-body');
      if (tBody) {
        const notesLen = (game && Array.isArray(game.notes)) ? game.notes.length : 0;
        const name = (game && game.playerName) || '다현';
        tBody.textContent = `${name} & 세리 · 모은 기록 ♪ ${notesLen}`;
      }
      const rTitle = document.getElementById('wc-j-right-title');
      const rNote = document.getElementById('wc-j-right-note');
      const titleMap = {
        story: ['♫ 여정 일기', '지금까지의 발자취'],
        study: ['♫ 음악사 노트', '시대별 사운드 메모'],
        jokes: ['♫ 숨은 한마디', '이큐현 대표님 어록']
      };
      const pair = titleMap[curJTab] || titleMap.story;
      if (rTitle) rTitle.textContent = pair[0];
      if (rNote) rNote.textContent = pair[1];
    }

    function renderJournalTabs() {
      const jokes = Array.isArray(window.EQHYUN_JOKES) ? window.EQHYUN_JOKES : [];
      const foundSet = (game && game.foundCameos) || new Set();
      const foundJokes = jokes.filter((j) => foundSet.has(j.id)).length;

      const tabs = [
        { id: 'story', ico: '✒', label: '여정 일기' },
        { id: 'study', ico: '♪', label: '음악사 노트' },
        { id: 'bars',  ico: '𝄞', label: '작곡 수첩' },
        { id: 'codex', ico: '★', label: '만난 인연' },
        { id: 'vault', ico: '◈', label: '의뢰와 유물' }
      ];
      if (foundJokes > 0) {
        tabs.push({ id: 'jokes', ico: '✦', label: `숨은 말 (${foundJokes})` });
      }

      idxBar.innerHTML = tabs.map((t) =>
        `<button type="button" class="wc-jtab ${curJTab === t.id ? 'active' : ''}" data-jtab="${t.id}"><span class="jt-ico">${t.ico}</span><span>${t.label}</span></button>`
      ).join('');

      idxBar.querySelectorAll('[data-jtab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.jtab;
          if (id === 'story' || id === 'study' || id === 'jokes') {
            curJTab = id;
            renderJournalTabs();
            syncLeftScrapbook();
            if (typeof game._wcOrigOpenNotebook === 'function') game._wcOrigOpenNotebook(id);
          } else if (id === 'bars') {
            nbModal.classList.remove('open');
            if (typeof game.openBarsNote === 'function') game.openBarsNote();
          } else if (id === 'codex') {
            nbModal.classList.remove('open');
            const cb = document.getElementById('btn-codex');
            if (cb) cb.click();
          } else if (id === 'vault') {
            nbModal.classList.remove('open');
            const vb = document.getElementById('btn-history-vault');
            if (vb) vb.click();
          }
        });
      });
    }

    if (typeof game.openNotebookModal === 'function' && !game._wcOrigOpenNotebook) {
      game._wcOrigOpenNotebook = game.openNotebookModal.bind(game);
      game.openNotebookModal = function (tab) {
        curJTab = (tab === 'study' || tab === 'jokes') ? tab : 'story';
        renderJournalTabs();
        syncLeftScrapbook();
        return game._wcOrigOpenNotebook(curJTab);
      };
    }
  }

  // ── 5. 크리스마스 번외편 해금 전 완전 숨김 (해금 시 히든으로 오픈) ──
  function syncHiddenChristmasEntry() {
    const unlocked = typeof window.getEqhyunAffinity === 'function' && window.getEqhyunAffinity().unlocked;
    const xmasBtn = document.getElementById('btn-drawer-xmas');
    if (xmasBtn) {
      xmasBtn.classList.toggle('wc-hidden-item', !unlocked);
      xmasBtn.style.display = unlocked ? '' : 'none';
      if (unlocked) {
        xmasBtn.textContent = '✦ 겨울밤의 비밀 악보';
        xmasBtn.dataset.fullLabel = '✦ 겨울밤의 비밀 악보';
      }
    }
    const hudXmas = document.getElementById('hud-xmas-btn');
    if (hudXmas) {
      hudXmas.style.display = unlocked ? '' : 'none';
      if (unlocked) hudXmas.textContent = '✦ 겨울밤의 비밀 악보';
    }
  }

  // ── 6. 사이드 메뉴 (MENU): 게임스러운 판타지 RPG 제목 & 수첩 세부 메뉴는 수첩 내부로 통합 ──
  function organizeMenuDrawer() {
    const drawer = document.getElementById('rpg-menu-drawer');
    if (!drawer) return;

    const guideModal = ensureGuideModal();
    const game = window.gameInstance;

    let journalBtn = document.getElementById('btn-drawer-journal');
    if (!journalBtn) {
      journalBtn = document.createElement('button');
      journalBtn.type = 'button';
      journalBtn.id = 'btn-drawer-journal';
      journalBtn.className = 'drawer-item';
      journalBtn.textContent = '여정의 수첩';
      journalBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
        if (game && typeof game.openNotebookModal === 'function') game.openNotebookModal('story');
      });
    }

    let guideBtn = document.getElementById('btn-game-guide');
    if (!guideBtn) {
      guideBtn = document.createElement('button');
      guideBtn.type = 'button';
      guideBtn.id = 'btn-game-guide';
      guideBtn.className = 'drawer-item';
      guideBtn.textContent = '여행자 안내서';
      guideBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
        guideModal.classList.add('open');
      });
    }

    // 수첩 내부로 통합된 세부 항목들은 메뉴 목록에서 숨김 (클릭 위임용 DOM 유지)
    ['btn-codex', 'btn-history-vault', 'btn-drawer-notebook-mobile', 'btn-drawer-bars-mobile'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('wc-hidden-item');
    });

    const RPG_LABELS = {
      'btn-drawer-journal': '여정의 수첩',
      'btn-drawer-wardrobe-mobile': '옷장 · 스타일',
      'btn-worldmap': 'World Map (M)',
      'btn-records': 'LP 턴테이블',
      'btn-artists': '거장들의 기록',
      'btn-synth-toggle': '작은 피아노',
      'btn-game-guide': '여행자 안내서',
      'btn-save-now': '여정 기록하기',
      'btn-save-reset': '처음부터 다시 쓰기'
    };

    Object.entries(RPG_LABELS).forEach(([id, label]) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = label;
        el.dataset.fullLabel = label;
      }
    });

    drawer.querySelectorAll('.drawer-sound-row span').forEach((sp) => {
      const t = sp.textContent || '';
      if (t.includes('배경음악') || t.includes('배경 선율')) sp.textContent = '배경 선율';
      else if (t.includes('효과음')) sp.textContent = '효과음';
    });
    drawer.querySelectorAll('.drawer-sound-sub').forEach((sp) => {
      sp.textContent = '선율 음량';
    });

    const makeGroup = (id, title) => {
      let grp = document.getElementById(id);
      if (!grp) {
        grp = document.createElement('div');
        grp.id = id;
        grp.className = 'menu-sec-group';
        grp.innerHTML = `<div class="menu-sec-label">${title}</div>`;
      } else {
        const lb = grp.querySelector('.menu-sec-label');
        if (lb) lb.textContent = title;
      }
      return grp;
    };

    const gJournal  = makeGroup('menu-grp-journal',  '여정');
    const gArchive  = makeGroup('menu-grp-archive',  '선율의 서고');
    const gGuide    = makeGroup('menu-grp-guide',    '모험 안내');
    const gSettings = makeGroup('menu-grp-settings', '환경 설정');

    const moveInto = (grp, ids) => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) grp.appendChild(el);
      });
    };

    gJournal.appendChild(journalBtn);
    moveInto(gJournal, [
      'btn-drawer-wardrobe-mobile',
      'btn-worldmap',
      'btn-drawer-xmas',
      'btn-codex',
      'btn-history-vault',
      'btn-drawer-notebook-mobile',
      'btn-drawer-bars-mobile'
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

    [gJournal, gArchive, gGuide, gSettings].forEach((grp) => {
      if (grp.parentNode !== drawer) drawer.appendChild(grp);
    });

    syncHiddenChristmasEntry();
  }

  // ── 7. 야외(wide-roam) 대화 시 비주얼노벨 스탠딩 일러스트 무대 ──
  function installOutdoorVNStage(game) {
    let stage = document.getElementById('wc-vn-stage');
    if (!stage) {
      stage = document.createElement('div');
      stage.id = 'wc-vn-stage';
      stage.innerHTML = '<img id="wc-vn-left" class="wc-vn-char hidden" alt="" /><img id="wc-vn-right" class="wc-vn-char hidden" alt="" />';
      (document.getElementById('game-container') || document.body).appendChild(stage);
    }
    const leftImg = stage.querySelector('#wc-vn-left');
    const rightImg = stage.querySelector('#wc-vn-right');
    let lastPartnerSrc = '';

    function resolveHeroineSprite() {
      let outfit = game.selectedOutfit || 'flowy_white_shirt_jeans';
      if (outfit === 'owner1206_shirt' || outfit === 'owner1206_cardigan') outfit = 'flowy_white_shirt_jeans';
      const hair = game.selectedHair || 'long_wavy';
      return {
        primary: `assets/outfits/${outfit}@${hair}.png?v=4`,
        fallback1: `assets/outfits/${outfit}.png?v=4`,
        fallback2: 'assets/sprite_heroine.png?v=4'
      };
    }

    function setHeroineImg() {
      const h = resolveHeroineSprite();
      if (leftImg.dataset.targetPrimary === h.primary) return;
      leftImg.dataset.targetPrimary = h.primary;
      leftImg.onerror = () => {
        if (leftImg.dataset.stage === '1') {
          leftImg.dataset.stage = '2';
          leftImg.src = h.fallback2;
        } else if (!leftImg.dataset.stage) {
          leftImg.dataset.stage = '1';
          leftImg.src = h.fallback1;
        }
      };
      leftImg.dataset.stage = '';
      leftImg.src = h.primary;
    }

    function resolvePartnerSprite(line) {
      if (!line) return '';
      if (line.portrait === 'seri') return '';
      const spk = String(line.speaker || '').replace(/[✎♪♫]/g, '').trim();
      if (/이큐현|대표님/.test(spk)) return 'assets/npcs/CAM001.png?v=2';
      const cfg = window.MOTION_SPRITES || {};
      const talker = game._motionTalker;
      if (talker) {
        if (talker === game.cameoState) return 'assets/npcs/CAM001.png?v=2';
        if (talker.id) {
          if (cfg.npcs && cfg.npcs[talker.id] && cfg.npcs[talker.id].src) return cfg.npcs[talker.id].src;
          return `assets/npcs/${talker.id}.png`;
        }
      }
      const sc = game.currentScene;
      if (sc && Array.isArray(sc.npcs) && spk) {
        const hit = sc.npcs.find((n) => n.name && (spk === n.name || spk.includes(n.name) || n.name.includes(spk)));
        if (hit) {
          if (cfg.npcs && cfg.npcs[hit.id] && cfg.npcs[hit.id].src) return cfg.npcs[hit.id].src;
          return `assets/npcs/${hit.id}.png`;
        }
      }
      if (game._motionArtist && cfg.artists && cfg.artists[game._motionArtist]) {
        const file = cfg.artists[game._motionArtist];
        return /[/.]/.test(file) ? file : `assets/npcs/gallery/${file}.png`;
      }
      return '';
    }

    function updateVNStage() {
      const sc = game.currentScene;
      const ds = game.dialogueState;
      const isOutdoor = !!(sc && sc.mode === 'wide-roam');
      if (!isOutdoor || !ds || !ds.lines || !ds.lines[ds.index]) {
        stage.classList.remove('open');
        leftImg.classList.add('hidden');
        rightImg.classList.add('hidden');
        lastPartnerSrc = '';
        return;
      }
      const line = ds.lines[ds.index];
      const spk = String(line.speaker || '');
      const isHeroineSpeaking = line.portrait === 'heroine' || spk.includes(game.playerName || '다현') || spk.includes('다현');
      const isNarrator = !line.portrait && (!spk || spk === '안내' || spk === '내레이션');

      setHeroineImg();
      const partnerSrc = !isHeroineSpeaking ? resolvePartnerSprite(line) : lastPartnerSrc;
      if (partnerSrc) lastPartnerSrc = partnerSrc;

      stage.classList.add('open');
      leftImg.classList.remove('hidden', 'speaking', 'listening');
      leftImg.classList.add(isHeroineSpeaking ? 'speaking' : 'listening');

      if (lastPartnerSrc && !isNarrator) {
        if (rightImg.getAttribute('src') !== lastPartnerSrc) {
          rightImg.onerror = () => { rightImg.classList.add('hidden'); };
          rightImg.src = lastPartnerSrc;
        }
        rightImg.classList.remove('hidden', 'speaking', 'listening');
        rightImg.classList.add(isHeroineSpeaking ? 'listening' : 'speaking');
      } else {
        rightImg.classList.add('hidden');
      }
    }

    const origRender = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origRender();
      updateVNStage();
    };
    const origAdv = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      origAdv();
      if (!this.dialogueState) updateVNStage();
    };
    if (typeof game.closeDialogue === 'function') {
      const origClose = game.closeDialogue.bind(game);
      game.closeDialogue = function () {
        const res = origClose();
        updateVNStage();
        return res;
      };
    }
  }

  // ── 8. 상단/좌측 퀘스트·부탁 안내 ON/OFF 토글 버튼 (클릭 또는 Q키) ──
  function installQuestHudToggle() {
    const STORE_KEY = 'owner_debut_quest_hud_hidden_v1';
    const mmRow = document.querySelector('#minimap-wrap .minimap-row');
    if (!mmRow || document.getElementById('wc-quest-toggle')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wc-quest-toggle';
    mmRow.appendChild(btn);

    let hidden = false;
    try { hidden = localStorage.getItem(STORE_KEY) === '1'; } catch (_) {}

    const sync = () => {
      document.body.classList.toggle('wc-quest-hidden', hidden);
      btn.innerHTML = hidden
        ? '<span class="qt-gem">✦</span><span>목표 보기</span>'
        : '<span class="qt-gem">✦</span><span>목표 숨기기</span>';
      btn.title = hidden ? '퀘스트·부탁 안내 켜기 (Q)' : '퀘스트·부탁 안내 숨기기 (Q)';
    };
    const toggle = () => {
      hidden = !hidden;
      try { localStorage.setItem(STORE_KEY, hidden ? '1' : '0'); } catch (_) {}
      sync();
    };

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggle();
    });

    // 상단 부탁 배너를 클릭해도 간편하게 숨길 수 있게 연결
    document.addEventListener('click', (e) => {
      const banner = e.target && e.target.closest && e.target.closest('#ha-surprise-banner');
      if (banner && !hidden) toggle();
    });

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'q' || e.key === 'Q') toggle();
    });

    sync();
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._wcMinimalInstalled) return;
    game._wcMinimalInstalled = true;

    injectStyles();
    installBottomInteractBar(game);
    installWorldMapOverhaul(game);
    installRealJournalUI(game);
    installOutdoorVNStage(game);
    installQuestHudToggle();
    installTopHudPolish(game);

    // 크리스마스 해금 시 자동으로 히든 메뉴 오픈되도록 후킹
    if (typeof window.syncChristmasHud === 'function' && !window._wcXmasWrapped) {
      window._wcXmasWrapped = true;
      const origSync = window.syncChristmasHud;
      window.syncChristmasHud = function () {
        origSync();
        syncHiddenChristmasEntry();
      };
    }

    setTimeout(organizeMenuDrawer, 450);
    setTimeout(organizeMenuDrawer, 1300);
  }

  // ── 9. 우측 상단 아이콘 디자인 통일 + 직관적 툴팁 + ♪ 카운터 클릭/안내 ──
  function installTopHudPolish(game) {
    const ICONS = {
      'btn-notebook': {
        tip: '여정의 수첩',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5A2.5 2.5 0 0 1 22 22V5.5z"/><path d="M16 3v6l1.75-1.3L19.5 9V3"/></svg>'
      },
      'btn-wardrobe': {
        tip: '옷장 · 스타일',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5a2 2 0 1 0-2-2"/><path d="M12 6.5v1.8L4.2 13a1.5 1.5 0 0 0 .8 2.8h14a1.5 1.5 0 0 0 .8-2.8L12 8.3"/><path d="M7.5 15.8v4.2h9v-4.2"/></svg>'
      },
      'btn-hud-worldmap': {
        tip: '월드맵 (M)',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6.5 9 3.5 15 6.5 21 3.5 21 17.5 15 20.5 9 17.5 3 20.5 3 6.5"/><line x1="9" y1="3.5" x2="9" y2="17.5"/><line x1="15" y1="6.5" x2="15" y2="20.5"/></svg>'
      },
      'btn-bars': {
        tip: '작곡 수첩 (N)',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.5V6.5l10-2v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/></svg>'
      },
      'btn-menu-toggle': {
        tip: '메뉴 · 음반장 · 설정',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6.5" x2="20" y2="6.5"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17.5" x2="20" y2="17.5"/></svg>'
      }
    };

    const applyIcons = () => {
      Object.entries(ICONS).forEach(([id, spec]) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.setAttribute('data-tooltip', spec.tip);
        el.setAttribute('aria-label', spec.tip);
        el.title = spec.tip;
        const sub = el.querySelector('.medal-sub');
        el.innerHTML = spec.svg + (sub ? sub.outerHTML : '');
      });

      const pill = document.querySelector('#hud-top-right .rpg-counter-pill');
      if (pill && !pill.dataset.wcPillBound) {
        pill.dataset.wcPillBound = '1';
        const tip = '수첩에 기록한 여정·단서 수 · 클릭해 열기';
        pill.setAttribute('data-tooltip', tip);
        pill.setAttribute('role', 'button');
        pill.setAttribute('tabindex', '0');
        pill.title = tip;
        pill.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (game && typeof game.openNotebookModal === 'function') game.openNotebookModal('story');
        });
        pill.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (game && typeof game.openNotebookModal === 'function') game.openNotebookModal('story');
          }
        });
      }
    };

    applyIcons();
    setTimeout(applyIcons, 450);
    setTimeout(applyIcons, 1300);
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(install, 260));
  } else {
    setTimeout(install, 260);
  }
})();
