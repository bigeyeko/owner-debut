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
        background: none !important;
        border: none !important;
        box-shadow: none !important;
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
        width: 126px !important;
        height: 126px !important;
        border-radius: 50% !important;
        overflow: hidden !important;
        border: 1.8px solid rgba(255, 246, 228, 0.82) !important;
        box-shadow:
          0 0 0 2px rgba(208, 186, 255, 0.28),
          0 0 22px rgba(214, 192, 255, 0.44),
          0 0 36px rgba(255, 228, 176, 0.22),
          0 12px 26px rgba(18, 12, 34, 0.48),
          inset 0 0 18px rgba(255, 250, 244, 0.26) !important;
        background: radial-gradient(circle at 32% 24%, rgba(255, 252, 248, 0.28), rgba(24, 18, 42, 0.62)) !important;
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      }
      .minimap-frame::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: 50%;
        pointer-events: none;
        background:
          radial-gradient(ellipse 68% 42% at 34% 18%, rgba(255, 255, 255, 0.46) 0%, rgba(255, 255, 255, 0.10) 52%, rgba(255, 255, 255, 0) 75%),
          radial-gradient(circle at 74% 84%, rgba(216, 194, 255, 0.30) 0%, rgba(255, 232, 188, 0.14) 36%, rgba(255, 255, 255, 0) 68%),
          radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0) 68%, rgba(244, 232, 255, 0.24) 94%, rgba(255, 255, 255, 0.50) 100%);
      }
      .minimap-frame:hover {
        transform: scale(1.04);
        border-color: #fff6d8 !important;
        box-shadow:
          0 0 0 2.5px rgba(224, 204, 255, 0.45),
          0 0 28px rgba(224, 202, 255, 0.62),
          0 0 42px rgba(255, 230, 174, 0.34),
          0 14px 30px rgba(18, 12, 34, 0.55) !important;
      }
      #minimap-canvas {
        width: 126px !important;
        height: 126px !important;
        object-fit: cover !important;
        border-radius: 50% !important;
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
        opacity: 0.72;
        transform: translateY(10px) scale(0.95) !important;
        filter: brightness(0.76) saturate(0.86) drop-shadow(0 12px 24px rgba(16, 10, 28, 0.36));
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
        width: 32px !important;
        height: 32px !important;
        padding: 0 !important;
        border-radius: 6px !important;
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
        width: 19px !important;
        height: 19px !important;
        stroke: currentColor !important;
        stroke-width: 1.7 !important;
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
        background: radial-gradient(circle, rgba(255, 240, 198, 0.22) 0%, rgba(255, 240, 198, 0) 72%) !important;
        color: #ffe9b8 !important;
        transform: translateY(-1px) !important;
        filter: drop-shadow(0 0 8px rgba(255, 232, 178, 0.78)) !important;
      }
      .medal-sub {
        display: none !important;
      }

      .rpg-counter-pill {
        min-width: 0 !important;
        padding: 2px 10px 2px 18px !important;
        gap: 5px !important;
        border: none !important;
        border-radius: 0 !important;
        background: linear-gradient(90deg, rgba(18, 13, 28, 0) 0%, rgba(18, 13, 28, 0.42) 32%, rgba(18, 13, 28, 0.42) 86%, rgba(18, 13, 28, 0) 100%) !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: rgba(255, 250, 240, 0.96) !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        text-shadow: 0 1px 5px rgba(14, 10, 24, 0.92) !important;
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

      /* ════════════════ 7. 진짜 펼쳐진 가죽 수첩 UI (#notebook-modal) ════════════════ */
      #notebook-modal .modal-card {
        width: min(820px, 94vw) !important;
        max-height: 86vh !important;
        padding: 14px !important;
        border-radius: 16px !important;
        background: linear-gradient(135deg, #684b3c 0%, #523a2e 50%, #634637 100%) !important;
        border: 2px solid #8a6852 !important;
        box-shadow:
          0 26px 68px rgba(18, 12, 24, 0.58),
          inset 0 0 0 2px rgba(242, 218, 178, 0.22) !important;
        position: relative;
        overflow: hidden !important;
        display: flex !important;
        flex-direction: column !important;
      }
      #notebook-modal .modal-card::before {
        content: '';
        position: absolute;
        top: 0;
        right: 54px;
        width: 18px;
        height: 46px;
        background: linear-gradient(180deg, #b84b58 0%, #983642 100%);
        clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
        z-index: 5;
        pointer-events: none;
      }
      .wc-journal-paper {
        background:
          linear-gradient(90deg, rgba(112, 82, 58, 0.14) 0%, rgba(255, 250, 240, 0) 3.5%, rgba(255, 250, 240, 0) 96.5%, rgba(112, 82, 58, 0.10) 100%),
          repeating-linear-gradient(180deg, transparent 0px, transparent 29px, rgba(168, 146, 122, 0.13) 30px),
          #fbf6ec;
        border-radius: 10px;
        border: 1px solid rgba(176, 146, 114, 0.45);
        box-shadow: inset 0 2px 14px rgba(96, 68, 44, 0.10);
        padding: 18px 22px 20px;
        display: flex;
        flex-direction: column;
        min-height: 0;
        flex: 1;
        overflow: hidden;
      }
      #notebook-modal .modal-header {
        margin-bottom: 12px !important;
        padding-bottom: 10px !important;
        border-bottom: 1.5px solid rgba(164, 134, 104, 0.30) !important;
      }
      #notebook-modal .modal-header h2 {
        font-family: var(--title-font), serif !important;
        font-size: 20px !important;
        color: #3d2c24 !important;
        letter-spacing: 0.04em;
        display: flex;
        align-items: baseline;
        gap: 9px;
      }
      .wc-journal-sub {
        font-family: var(--en-font), serif;
        font-size: 13px;
        font-style: italic;
        color: #937864;
        font-weight: 400;
      }
      .wc-journal-index {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 14px;
        padding-bottom: 10px;
        border-bottom: 1px dashed rgba(164, 134, 104, 0.34);
      }
      .wc-jtab {
        padding: 7px 13px;
        border-radius: 6px 6px 2px 2px;
        border: 1px solid rgba(164, 134, 104, 0.34);
        background: rgba(244, 234, 218, 0.72);
        color: #5c4638;
        font-family: var(--title-font), serif;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .wc-jtab:hover {
        background: #fff9ee;
        color: #3a281e;
        border-color: rgba(146, 104, 72, 0.58);
      }
      .wc-jtab.active {
        background: #4e3b68;
        color: #fffaf0;
        border-color: #4e3b68;
        box-shadow: 0 3px 10px rgba(62, 44, 92, 0.22);
      }
      #notebook-modal #notebook-list {
        overflow-y: auto;
        flex: 1;
        padding-right: 4px;
      }
      #notebook-modal .nb-tabs {
        display: none !important;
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

  // ── 4. 진짜 펼쳐진 가죽 수첩 UI + 수첩 내부 세부 메뉴 탭 구현 ──
  function installRealJournalUI(game) {
    const nbModal = document.getElementById('notebook-modal');
    if (!nbModal || nbModal.dataset.wcJournalReady) return;
    nbModal.dataset.wcJournalReady = '1';

    const card = nbModal.querySelector('.modal-card');
    const header = nbModal.querySelector('.modal-header');
    const list = nbModal.querySelector('#notebook-list');
    if (!card || !header || !list) return;

    const h2 = header.querySelector('h2');
    if (h2) h2.innerHTML = '여정의 수첩 <span class="wc-journal-sub">Traveler\u2019s Journal</span>';

    const paper = document.createElement('div');
    paper.className = 'wc-journal-paper';
    const idxBar = document.createElement('div');
    idxBar.className = 'wc-journal-index';
    idxBar.id = 'wc-journal-index';
    paper.appendChild(header);
    paper.appendChild(idxBar);
    paper.appendChild(list);
    card.appendChild(paper);

    let curJTab = 'story';

    function renderJournalTabs() {
      const jokes = Array.isArray(window.EQHYUN_JOKES) ? window.EQHYUN_JOKES : [];
      const foundSet = (game && game.foundCameos) || new Set();
      const foundJokes = jokes.filter((j) => foundSet.has(j.id)).length;

      const tabs = [
        { id: 'story', label: '여정 일기' },
        { id: 'study', label: '음악사 노트' },
        { id: 'bars',  label: '작곡 수첩' },
        { id: 'codex', label: '만난 인연' },
        { id: 'vault', label: '의뢰와 유물' }
      ];
      if (foundJokes > 0) {
        tabs.push({ id: 'jokes', label: `숨은 한마디 (${foundJokes})` });
      }

      idxBar.innerHTML = tabs.map((t) =>
        `<button type="button" class="wc-jtab ${curJTab === t.id ? 'active' : ''}" data-jtab="${t.id}">${t.label}</button>`
      ).join('');

      idxBar.querySelectorAll('[data-jtab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.jtab;
          if (id === 'story' || id === 'study' || id === 'jokes') {
            curJTab = id;
            renderJournalTabs();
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
        primary: `assets/outfits/${outfit}@${hair}.png?v=3`,
        fallback1: `assets/outfits/${outfit}.png?v=3`,
        fallback2: 'assets/sprite_heroine.png?v=3'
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
      if (line.portrait === 'seri') return 'assets/sprite_seri.png';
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

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(install, 260));
  } else {
    setTimeout(install, 260);
  }
})();
