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
      /* ════════════════ 1. 좌측 상단: 배경 없는 달빛 글로우 HUD + 크기 조절 미니맵 ════════════════ */
      #hud-top-left {
        top: 16px !important;
        left: 16px !important;
        gap: 10px !important;
      }
      #hud-top-left .region-header {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: flex-start;
        padding: 2px 6px 4px 2px !important;
        border-radius: 0 !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      #game-container .region-title {
        display: inline-flex !important;
        align-items: center !important;
        gap: 8px !important;
        font-family: 'HeirofLight', 'Gowun Batang', var(--title-font), serif !important;
        font-size: clamp(19px, 1.7vw, 24px) !important;
        font-weight: 700 !important;
        letter-spacing: 0.05em !important;
        color: #fffdf8 !important;
        text-shadow:
          0 1px 3px rgba(10, 6, 22, 0.98),
          0 3px 12px rgba(10, 6, 22, 0.88),
          0 0 20px rgba(255, 232, 178, 0.48) !important;
        animation: none !important;
      }
      #game-container .region-title::before {
        content: '✦';
        font-size: 0.65em;
        color: #f6dc9c;
        text-shadow: 0 1px 4px rgba(10, 6, 22, 0.94), 0 0 12px rgba(246, 220, 156, 0.95);
        animation: none;
      }
      .region-underline {
        width: 100% !important;
        min-width: 128px !important;
        margin-top: 4px !important;
        opacity: 0.92;
      }
      .ornament-line {
        height: 1px !important;
        background: linear-gradient(90deg, rgba(246, 220, 156, 0.88) 0%, rgba(214, 200, 255, 0.42) 58%, rgba(214, 200, 255, 0) 100%) !important;
        box-shadow: 0 1px 4px rgba(10, 6, 22, 0.72), 0 0 8px rgba(246, 220, 156, 0.42) !important;
      }
      .ornament-curl, .ornament-dot {
        width: 3.5px !important;
        height: 3.5px !important;
        background: #f6dc9c !important;
        box-shadow: 0 1px 3px rgba(10, 6, 22, 0.85), 0 0 7px rgba(246, 220, 156, 0.92) !important;
      }

      /* 달빛 구슬 미니맵 → 바로 아래 길안내 → 여백 → 수채화 두루마리 퀘스트 리스트 */
      .rpg-minimap-block {
        display: flex !important;
        flex-direction: column !important;
        align-items: flex-start !important;
        width: auto !important;
        gap: 0 !important;
      }
      .minimap-row {
        order: 1 !important;
        align-items: flex-end !important;
        gap: 8px !important;
      }
      .minimap-frame {
        position: relative !important;
        width: var(--wc-mm-size, 144px) !important;
        height: var(--wc-mm-size, 144px) !important;
        padding: 0 !important;
        flex-shrink: 0 !important;
        border-radius: 50% !important;
        overflow: visible !important;
        border: none !important;
        box-shadow:
          0 0 26px rgba(188, 172, 255, 0.34),
          0 10px 26px rgba(12, 8, 28, 0.52) !important;
        background: radial-gradient(circle at 30% 25%, rgba(44, 38, 72, 0.92), rgba(16, 14, 30, 0.96)) !important;
        filter: none !important;
        cursor: pointer;
        transition: width 0.2s ease, height 0.2s ease, transform 0.22s cubic-bezier(.22,1,.36,1), box-shadow 0.22s ease;
      }
      .minimap-frame::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: 50%;
        pointer-events: none;
        background: radial-gradient(circle at 28% 20%, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.04) 34%, rgba(16, 12, 34, 0.28) 100%);
        box-shadow: inset 0 1px 6px rgba(255, 252, 240, 0.42), inset 0 -6px 14px rgba(14, 10, 32, 0.48);
      }
      .minimap-frame:hover {
        transform: scale(1.035);
        box-shadow:
          0 0 32px rgba(214, 198, 255, 0.56),
          0 12px 28px rgba(12, 8, 28, 0.58) !important;
      }
      #minimap-canvas {
        width: 100% !important;
        height: 100% !important;
        display: block !important;
        object-fit: cover !important;
        border-radius: 50% !important;
        -webkit-mask-image: none !important;
        mask-image: none !important;
      }
      .quest-ribbon-btn {
        display: none !important;
      }

      /* 목적지 길안내 선택 바 (#nav-landmark-box): 미니맵 바로 아래에 배치 */
      #nav-landmark-box,
      #nav-landmark-box * {
        color: #f6f2ff !important;
        text-shadow: 0 1px 5px rgba(10, 7, 24, 0.92) !important;
      }
      #nav-landmark-box {
        order: 2 !important;
        margin-top: 8px !important;
        width: 268px !important;
        max-width: 268px !important;
        background: linear-gradient(90deg, rgba(16, 13, 30, 0.60) 0%, rgba(28, 23, 52, 0.36) 76%, rgba(28, 23, 52, 0) 100%) !important;
        border: none !important;
        border-left: 2px solid rgba(246, 220, 156, 0.80) !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        padding: 5px 18px 5px 11px !important;
        white-space: normal !important;
      }

      /* 심플 양피지 두루마리 퀘스트 보드: 길안내 아래 여백을 두고 배치 */
      .quest-status-bar {
        order: 3 !important;
        position: relative !important;
        margin-top: 14px !important;
        width: 276px !important;
        max-width: 276px !important;
        min-height: 112px !important;
        padding: 30px 26px 30px 26px !important;
        border: none !important;
        border-radius: 0 !important;
        background: url('assets/ui_quest_scroll.png?v=2') center / 100% 100% no-repeat !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        filter: drop-shadow(0 8px 18px rgba(16, 10, 32, 0.30)) !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        justify-content: flex-start !important;
        text-align: left !important;
        gap: 0 !important;
        cursor: default;
        transition: filter 0.16s ease;
      }
      .quest-status-bar::before,
      .quest-diamond,
      .quest-qmark,
      #game-container .quest-bar-text {
        display: none !important;
      }
      .quest-status-bar:hover {
        transform: none;
        filter: drop-shadow(0 10px 22px rgba(24, 16, 46, 0.36)) !important;
      }
      #wc-quest-scroll-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 100%;
      }
      .wc-qs-head {
        font-family: 'Cormorant Garamond', 'HeirofLight', serif;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.22em;
        color: #7c5d36;
        text-transform: uppercase;
        text-align: center;
        padding-bottom: 5px;
        margin-bottom: 4px;
        border-bottom: 1px solid rgba(158, 126, 84, 0.32);
      }
      .wc-qs-entry {
        display: flex;
        flex-direction: column;
      }
      .wc-qs-item {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        padding: 3px 5px;
        border-radius: 5px;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12.6px;
        line-height: 1.48;
        word-break: keep-all;
        color: #2f2544;
        text-shadow: none !important;
        cursor: pointer;
        transition: background 0.14s ease;
      }
      .wc-qs-item:hover {
        background: rgba(158, 112, 50, 0.09);
      }
      .wc-qs-item.main {
        font-weight: 700;
        color: #261d3a;
      }
      .wc-qs-item.main .wc-qs-mark {
        color: #9e7032;
        font-size: 13.5px;
        line-height: 1.38;
        flex-shrink: 0;
      }
      .wc-qs-label {
        flex: 1;
        min-width: 0;
      }
      .wc-qs-main-text {
        text-decoration: underline;
        text-decoration-color: rgba(158, 112, 50, 0.68);
        text-underline-offset: 3.5px;
        text-decoration-thickness: 1.3px;
      }
      .wc-qs-item.sub {
        font-size: 12px;
        font-weight: 400;
        color: #4c3f68;
        padding-left: 7px;
      }
      .wc-qs-item.sub .wc-qs-mark {
        color: #8c78a8;
        font-weight: 700;
        flex-shrink: 0;
      }
      .wc-qs-caret {
        font-size: 10px;
        color: #8c7048;
        margin-left: 2px;
        margin-top: 2px;
        flex-shrink: 0;
        transition: transform 0.16s ease, color 0.14s ease;
      }
      .wc-qs-entry.open .wc-qs-caret {
        transform: rotate(180deg);
        color: #6b4b22;
      }
      .wc-qs-detail {
        display: none;
        margin: 3px 4px 4px 16px;
        padding: 6px 9px;
        border-left: 2px solid rgba(158, 112, 50, 0.48);
        background: rgba(255, 250, 238, 0.56);
        border-radius: 0 5px 5px 0;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11.4px;
        line-height: 1.56;
        color: #403457;
        word-break: keep-all;
        text-shadow: none !important;
      }
      .wc-qs-entry.open .wc-qs-detail {
        display: block;
      }
      .wc-qs-open-nb {
        display: inline-block;
        margin-top: 5px;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11px;
        font-weight: 700;
        color: #8a6434;
        cursor: pointer;
        text-decoration: underline;
        text-underline-offset: 2.5px;
      }
      .wc-qs-open-nb:hover {
        color: #5f421d;
      }
      #nav-landmark-box .nav-hdr {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 12px !important;
        color: #f6dc9c !important;
      }
      #nav-landmark-box .nav-hdr-title {
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      #nav-landmark-box .nav-item {
        background: linear-gradient(90deg, rgba(18, 15, 34, 0.56), rgba(18, 15, 34, 0.08)) !important;
        border: none !important;
        border-left: 1.5px solid rgba(232, 224, 255, 0.24) !important;
        border-radius: 0 !important;
        color: #f5f2ff !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
      }
      #nav-landmark-box .nav-item:hover {
        background: linear-gradient(90deg, rgba(164, 146, 240, 0.32), rgba(164, 146, 240, 0)) !important;
        border-left-color: #f6dc9c !important;
      }
      #nav-landmark-box .nav-item.active {
        background: linear-gradient(90deg, rgba(246, 220, 156, 0.22), rgba(246, 220, 156, 0)) !important;
        border-left-color: #f6dc9c !important;
        color: #ffffff !important;
      }
      #nav-landmark-box .nav-item .nav-dist {
        color: #f6dc9c !important;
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

      /* 상단 중앙 부탁 배너: 무테두리 양쪽 페이드 그라데이션 리본 */
      #ha-surprise-banner {
        top: calc(env(safe-area-inset-top, 0px) + 14px) !important;
        border-radius: 0 !important;
        border: none !important;
        padding: 7px 34px !important;
        background: linear-gradient(90deg, rgba(16, 13, 30, 0) 0%, rgba(18, 15, 34, 0.66) 20%, rgba(26, 21, 48, 0.68) 50%, rgba(18, 15, 34, 0.66) 80%, rgba(16, 13, 30, 0) 100%) !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        color: #fffdf8 !important;
        text-shadow: 0 1px 6px rgba(10, 7, 24, 0.92) !important;
        cursor: pointer;
      }

      /* 미니맵 크기 조절(+/−) · 목표 안내 ON/OFF 아이콘 열 */
      .wc-mm-controls {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        margin-bottom: 2px;
        pointer-events: auto;
      }
      .wc-mm-ctrl-btn,
      #wc-quest-toggle {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 26px;
        padding: 0;
        margin: 0;
        border-radius: 50%;
        border: none;
        background: transparent;
        box-shadow: none;
        color: #fffcf2;
        filter: drop-shadow(0 1px 2px rgba(8, 5, 18, 0.98)) drop-shadow(0 2px 6px rgba(8, 5, 18, 0.84));
        cursor: pointer;
        pointer-events: auto;
        transition: transform 0.16s ease, color 0.16s ease, filter 0.16s ease, opacity 0.16s ease;
      }
      .wc-mm-ctrl-btn svg,
      #wc-quest-toggle svg {
        width: 16px;
        height: 16px;
        stroke: currentColor;
        stroke-width: 1.85;
        stroke-linecap: round;
        stroke-linejoin: round;
        fill: none;
      }
      .wc-mm-ctrl-btn:hover,
      #wc-quest-toggle:hover {
        transform: scale(1.12);
        color: #f6dc9c;
        filter: drop-shadow(0 1px 2px rgba(8, 5, 18, 0.98)) drop-shadow(0 0 9px rgba(246, 220, 156, 0.82));
      }
      .wc-mm-ctrl-btn:disabled {
        opacity: 0.35;
        cursor: default;
        transform: none;
      }
      .wc-mm-ctrl-btn[data-tooltip]::after,
      #wc-quest-toggle[data-tooltip]::after,
      .minimap-frame[data-tooltip]::before {
        content: attr(data-tooltip);
        position: absolute;
        left: calc(100% + 8px);
        top: 50%;
        transform: translateY(-50%) translateX(-3px);
        padding: 4px 9px;
        border-radius: 6px;
        background: rgba(16, 13, 30, 0.92);
        border: 1px solid rgba(246, 220, 156, 0.34);
        color: #fff9ec !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 11.5px;
        font-weight: 700;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.15s ease, transform 0.15s ease;
        box-shadow: 0 8px 20px rgba(8, 6, 20, 0.5);
        z-index: 95;
      }
      .minimap-frame[data-tooltip]::before {
        left: 50%;
        top: auto;
        bottom: calc(100% + 8px);
        transform: translateX(-50%) translateY(3px);
      }
      .wc-mm-ctrl-btn[data-tooltip]:hover::after,
      #wc-quest-toggle[data-tooltip]:hover::after {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }
      .minimap-frame[data-tooltip]:hover::before {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      body.wc-quest-hidden .quest-status-bar,
      body.wc-quest-hidden #nav-landmark-box,
      body.wc-quest-hidden #ha-surprise-banner {
        display: none !important;
      }
      body.wc-quest-hidden #wc-quest-toggle {
        color: rgba(246, 220, 156, 0.78);
      }

      /* ════════════════ 2. 우측 상단: 겉 테두리·배경 완전 제거, 아이콘 자체 그림자 음영 ════════════════ */
      #hud-top-right {
        top: 14px !important;
        right: 18px !important;
        gap: 4px !important;
      }
      .medal-row {
        gap: 8px !important;
        align-items: center !important;
        padding: 0 !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
      }
      .rpg-medal-btn {
        position: relative !important;
        width: 34px !important;
        height: 34px !important;
        padding: 0 !important;
        border-radius: 50% !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: #fffdf6 !important;
        filter:
          drop-shadow(0 1px 2px rgba(8, 5, 18, 0.98))
          drop-shadow(0 3px 8px rgba(8, 5, 18, 0.85)) !important;
        transition: transform 0.16s ease, color 0.16s ease, filter 0.16s ease !important;
      }
      .rpg-medal-btn svg {
        width: 21px !important;
        height: 21px !important;
        stroke: currentColor !important;
        stroke-width: 1.85 !important;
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
        background: transparent !important;
        color: #ffe9b8 !important;
        transform: translateY(-1px) scale(1.08) !important;
        filter:
          drop-shadow(0 1px 2px rgba(8, 5, 18, 0.98))
          drop-shadow(0 0 10px rgba(255, 232, 178, 0.85)) !important;
      }
      .rpg-medal-btn[data-tooltip]::after,
      .rpg-counter-pill[data-tooltip]::after {
        content: attr(data-tooltip);
        position: absolute;
        top: calc(100% + 7px);
        right: 0;
        padding: 5px 10px;
        border-radius: 6px;
        background: rgba(20, 15, 32, 0.92);
        border: 1px solid rgba(255, 236, 194, 0.36);
        color: #fff9ec !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 11.5px;
        font-weight: 700;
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
        padding: 2px 2px 2px 6px !important;
        gap: 5px !important;
        border: none !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: #fffdf6 !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 13px !important;
        font-weight: 700 !important;
        text-shadow:
          0 1px 3px rgba(8, 5, 18, 0.98),
          0 2px 8px rgba(8, 5, 18, 0.90) !important;
        pointer-events: auto !important;
        cursor: pointer !important;
        transition: transform 0.16s ease, color 0.16s ease, filter 0.16s ease !important;
      }
      .rpg-counter-pill:hover {
        color: #ffe9b8 !important;
        transform: translateY(-1px) !important;
        filter: drop-shadow(0 0 8px rgba(255, 224, 152, 0.65)) !important;
      }
      .gold-coin-icon {
        width: 17px !important;
        height: 17px !important;
        font-size: 13px !important;
        background: transparent !important;
        color: #f6dc9c !important;
        text-shadow: 0 1px 3px rgba(8, 5, 18, 0.98), 0 0 8px rgba(246, 213, 142, 0.82);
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

      /* ════════════════ 3-B. 세리랑 놀기 바 (#seri-care-bar): 뽀짝 파스텔 젤리 필 ════════════════ */
      #seri-care-bar {
        position: fixed !important;
        left: 50% !important;
        bottom: 24px !important;
        z-index: 45 !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 8px !important;
        padding: 8px 12px 9px 14px !important;
        border-radius: 999px !important;
        border: 2px solid rgba(240, 190, 196, 0.88) !important;
        background: linear-gradient(180deg, rgba(255, 253, 249, 0.96) 0%, rgba(255, 242, 245, 0.95) 100%) !important;
        box-shadow:
          0 12px 28px rgba(78, 48, 62, 0.22),
          0 3px 0 rgba(235, 182, 188, 0.55),
          inset 0 2px 0 rgba(255, 255, 255, 0.95) !important;
        backdrop-filter: blur(8px) !important;
        -webkit-backdrop-filter: blur(8px) !important;
      }
      #seri-care-bar::after {
        display: none !important;
      }
      #seri-care-bar .seri-care-title {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        padding: 5px 11px 5px 8px !important;
        margin-right: 2px !important;
        border-right: none !important;
        border-radius: 999px !important;
        background: linear-gradient(180deg, #ffeef2 0%, #ffdde6 100%) !important;
        border: 1.5px dashed rgba(232, 148, 166, 0.72) !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 12.5px !important;
        font-weight: 700 !important;
        color: #7c4252 !important;
        letter-spacing: 0.01em !important;
        text-shadow: none !important;
        white-space: nowrap !important;
      }
      #seri-care-bar .seri-care-title svg {
        width: 16px;
        height: 16px;
        fill: #ee8ea4;
        stroke: #d46c85;
        stroke-width: 1.1;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      #seri-care-bar .seri-care-btn {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        padding: 7px 14px !important;
        border-radius: 999px !important;
        border: 1.8px solid #f0c97e !important;
        background: linear-gradient(180deg, #fff9e8 0%, #ffedc2 100%) !important;
        box-shadow:
          0 3px 0 rgba(224, 178, 96, 0.45),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.92) !important;
        color: #6b4b1e !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 13px !important;
        font-weight: 700 !important;
        letter-spacing: 0.01em !important;
        text-shadow: none !important;
        cursor: pointer !important;
        white-space: nowrap !important;
        transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.14s ease, filter 0.14s ease !important;
      }
      #seri-care-bar .seri-care-btn[data-care="hug"] {
        border-color: #f0aec0 !important;
        background: linear-gradient(180deg, #fff2f6 0%, #ffdce7 100%) !important;
        box-shadow:
          0 3px 0 rgba(224, 146, 168, 0.45),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.92) !important;
        color: #7d364b !important;
      }
      #seri-care-bar .seri-care-btn[data-care="treat"] {
        border-color: #ebb082 !important;
        background: linear-gradient(180deg, #fff5eb 0%, #ffe2c8 100%) !important;
        box-shadow:
          0 3px 0 rgba(218, 154, 102, 0.45),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.92) !important;
        color: #784420 !important;
      }
      #seri-care-bar .seri-care-btn:hover {
        transform: translateY(-3px) scale(1.04) !important;
        filter: brightness(1.02) !important;
        box-shadow:
          0 5px 0 rgba(224, 178, 96, 0.40),
          0 8px 16px rgba(120, 74, 86, 0.16),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.96) !important;
      }
      #seri-care-bar .seri-care-btn[data-care="hug"]:hover {
        box-shadow:
          0 5px 0 rgba(224, 146, 168, 0.40),
          0 8px 16px rgba(120, 74, 86, 0.16),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.96) !important;
      }
      #seri-care-bar .seri-care-btn[data-care="treat"]:hover {
        box-shadow:
          0 5px 0 rgba(218, 154, 102, 0.40),
          0 8px 16px rgba(120, 74, 86, 0.16),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.96) !important;
      }
      #seri-care-bar .seri-care-btn:active {
        transform: translateY(1px) scale(0.96) !important;
        box-shadow: 0 1px 0 rgba(180, 130, 140, 0.35) !important;
      }
      #seri-care-bar .seri-care-btn .sc-ico {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 17px;
        height: 17px;
        color: #e29d2c;
      }
      #seri-care-bar .seri-care-btn[data-care="hug"] .sc-ico {
        color: #ea6c8e;
      }
      #seri-care-bar .seri-care-btn[data-care="treat"] .sc-ico {
        color: #df8242;
      }
      #seri-care-bar .seri-care-btn .sc-ico svg {
        width: 16px;
        height: 16px;
        fill: currentColor;
        stroke: none;
      }
      #seri-care-bar .seri-care-close {
        width: 26px !important;
        height: 26px !important;
        margin-left: 2px !important;
        padding: 0 !important;
        border-radius: 50% !important;
        border: 1.5px solid rgba(232, 174, 186, 0.55) !important;
        background: rgba(255, 232, 238, 0.72) !important;
        color: #9e6272 !important;
        font-size: 14px !important;
        font-weight: 700 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.15s ease !important;
      }
      #seri-care-bar .seri-care-close:hover {
        color: #7c384b !important;
        background: #ffd7e2 !important;
        transform: scale(1.12) rotate(90deg) !important;
      }
      @media (max-width: 640px) {
        #seri-care-bar {
          flex-wrap: wrap !important;
          justify-content: center !important;
          border-radius: 22px !important;
          max-width: calc(100vw - 24px) !important;
          padding: 8px 10px !important;
          gap: 6px !important;
        }
        #seri-care-bar .seri-care-btn {
          padding: 6px 11px !important;
          font-size: 12px !important;
        }
      }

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

      /* ════════════════ 6. MENU 드로어: 밝은 달빛 진주·라벤더 수채화 RPG 메뉴 ════════════════ */
      #rpg-menu-drawer {
        width: 248px !important;
        padding: 14px 14px 16px !important;
        border-radius: 10px !important;
        background: linear-gradient(160deg, rgba(252, 249, 255, 0.95) 0%, rgba(244, 239, 252, 0.94) 55%, rgba(250, 245, 240, 0.95) 100%) !important;
        backdrop-filter: blur(16px) !important;
        -webkit-backdrop-filter: blur(16px) !important;
        border: 1px solid rgba(186, 160, 120, 0.50) !important;
        box-shadow:
          0 18px 44px rgba(34, 26, 58, 0.28),
          inset 0 0 0 1px rgba(255, 255, 255, 0.85) !important;
        color: #2e2544 !important;
        max-height: 82vh;
        overflow-y: auto;
      }
      .menu-sec-group {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin-bottom: 10px;
      }
      .menu-sec-group:last-child { margin-bottom: 0; }
      .menu-sec-label {
        font-family: 'Netmarble', 'NEXON Lv2 Gothic', sans-serif !important;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.1em;
        color: #8c6a3e;
        padding: 4px 8px 5px;
        border-bottom: 1px solid rgba(182, 156, 118, 0.28);
        margin-bottom: 4px;
      }
      #rpg-menu-drawer .drawer-item {
        padding: 8px 10px !important;
        font-family: 'Netmarble', 'NEXON Lv2 Gothic', sans-serif !important;
        font-size: 13.5px !important;
        font-weight: 700 !important;
        border-radius: 6px !important;
        color: #2f2646 !important;
        text-align: left !important;
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 10px !important;
        background: transparent !important;
        border: none !important;
        transition: background 0.16s ease, color 0.16s ease, transform 0.14s ease !important;
      }
      #rpg-menu-drawer .drawer-item .wc-drawer-ico {
        color: #7c68a8;
        opacity: 0.95;
        transition: color 0.16s ease;
      }
      #rpg-menu-drawer .drawer-item:hover {
        background: linear-gradient(90deg, rgba(196, 174, 232, 0.26) 0%, rgba(232, 206, 158, 0.14) 100%) !important;
        color: #1f1733 !important;
        transform: translateX(2px);
      }
      #rpg-menu-drawer .drawer-item:hover .wc-drawer-ico {
        color: #9e7538;
      }
      #rpg-menu-drawer .drawer-item.mobile-only-drawer-item,
      #rpg-menu-drawer .drawer-item.wc-hidden-item {
        display: none !important;
      }
      #rpg-menu-drawer .drawer-divider {
        display: none !important;
      }
      #rpg-menu-drawer .drawer-sound-box {
        padding: 8px 10px !important;
        gap: 7px !important;
        background: rgba(255, 254, 252, 0.72) !important;
        border: 1px solid rgba(182, 162, 206, 0.30) !important;
        border-radius: 6px !important;
        margin-bottom: 6px !important;
      }
      #rpg-menu-drawer .drawer-sound-row {
        font-family: 'Netmarble', 'NEXON Lv2 Gothic', sans-serif !important;
        font-size: 12.5px !important;
        font-weight: 700 !important;
        color: #362c4e !important;
      }
      #rpg-menu-drawer .drawer-sound-sub {
        color: #716390 !important;
      }
      #rpg-menu-drawer .drawer-sound-toggle {
        border-radius: 4px !important;
        padding: 3px 10px !important;
        font-family: 'Netmarble', 'NEXON Lv2 Gothic', sans-serif !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        background: rgba(238, 232, 248, 0.85) !important;
        border: 1px solid rgba(168, 150, 204, 0.42) !important;
        color: #4c3e6e !important;
      }
      #rpg-menu-drawer .drawer-sound-toggle.on,
      #rpg-menu-drawer .drawer-sound-toggle[aria-pressed="true"] {
        background: linear-gradient(135deg, #8b74c9, #725bb4) !important;
        border-color: rgba(182, 146, 94, 0.55) !important;
        color: #fffdf8 !important;
      }
      #rpg-menu-drawer .bgm-bar {
        display: flex !important;
        align-items: center !important;
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 2px 2px 6px !important;
        gap: 6px !important;
      }
      #rpg-menu-drawer .bgm-bar select {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        padding: 5px 8px !important;
        text-overflow: ellipsis !important;
      }
      #rpg-menu-drawer .bgm-small-btn {
        flex: 0 0 auto !important;
        min-width: 30px !important;
        height: 30px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 0 8px !important;
        box-sizing: border-box !important;
      }
      #rpg-menu-drawer .bgm-bar select,
      #rpg-menu-drawer .bgm-small-btn {
        border-radius: 6px !important;
        font-family: 'Netmarble', 'NEXON Lv2 Gothic', sans-serif !important;
        font-size: 11.5px !important;
        background: rgba(255, 254, 252, 0.90) !important;
        border: 1px solid rgba(176, 158, 208, 0.42) !important;
        color: #2f2646 !important;
      }
      #rpg-menu-drawer .drawer-sound-sub {
        font-family: 'Netmarble', 'NEXON Lv2 Gothic', sans-serif !important;
      }
      body:has(#rpg-menu-drawer.open) .rpg-medal-btn[data-tooltip]::after,
      body:has(#rpg-menu-drawer.open) .rpg-counter-pill[data-tooltip]::after {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      #rpg-menu-drawer #btn-save-reset { color: #a6465c !important; }
      #rpg-menu-drawer #btn-save-reset .wc-drawer-ico { color: #a6465c !important; }

      /* ════════════════ 7. 달빛 별자리 펼친 책 여정의 수첩 (#notebook-modal) ════════════════ */
      #notebook-modal .modal-card {
        width: min(1040px, 95vw) !important;
        height: min(675px, 88vh) !important;
        max-height: 90vh !important;
        padding: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border: none !important;
        box-shadow: none !important;
        position: relative;
        overflow: visible !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        color: #2b2340 !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
      }
      #notebook-modal .modal-card::before {
        display: none !important;
      }
      .wc-book-shell {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: stretch;
      }
      .wc-book-frame {
        position: relative;
        flex: 1;
        min-width: 0;
        height: 100%;
        background: url('assets/ui_journal_book.png?v=1') center / 100% 100% no-repeat;
        filter: drop-shadow(0 24px 48px rgba(18, 12, 38, 0.48));
        display: grid;
        grid-template-columns: 44.5% 47%;
        justify-content: center;
        column-gap: 4%;
        padding: 7.4% 6.4% 11.2% 6.4%;
        box-sizing: border-box;
      }
      .wc-book-left {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-width: 0;
        min-height: 0;
        padding: 6px 14px 6px 10px;
        color: #2b2340;
      }
      .wc-book-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 12px;
        border-bottom: 1px solid rgba(176, 150, 114, 0.36);
      }
      .wc-book-kicker {
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: #8b74a8;
        margin-bottom: 2px;
      }
      .wc-book-head h2 {
        margin: 0 !important;
        font-family: 'HeirofLight', 'Gowun Batang', serif !important;
        font-size: 22px !important;
        font-weight: 700 !important;
        color: #271f3b !important;
        letter-spacing: 0.04em;
        text-shadow: none !important;
      }
      .wc-book-loc {
        font-size: 12.5px;
        color: #7c623d;
        margin-top: 3px;
        font-weight: 700;
      }
      .wc-j-header-btns {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      #notebook-modal .wc-j-icon-btn {
        position: relative !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 30px !important;
        height: 30px !important;
        padding: 0 !important;
        margin: 0 !important;
        border-radius: 50% !important;
        border: 1px solid rgba(176, 150, 114, 0.34) !important;
        background: rgba(255, 253, 248, 0.72) !important;
        color: #463a62 !important;
        box-shadow: none !important;
        cursor: pointer;
        transition: color 0.16s ease, background 0.16s ease, border-color 0.16s ease, transform 0.14s ease !important;
      }
      #notebook-modal .wc-j-icon-btn svg {
        width: 15px;
        height: 15px;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
        fill: none;
      }
      #notebook-modal .wc-j-icon-btn:hover {
        color: #1f1733 !important;
        background: rgba(244, 234, 214, 0.95) !important;
        border-color: rgba(182, 146, 94, 0.65) !important;
        transform: scale(1.06);
      }
      #notebook-modal .wc-j-icon-btn[data-tooltip]::after {
        content: attr(data-tooltip);
        position: absolute;
        top: calc(100% + 7px);
        right: 0;
        padding: 4px 9px;
        border-radius: 6px;
        background: rgba(42, 33, 64, 0.94);
        border: 1px solid rgba(226, 204, 158, 0.55);
        color: #fffbf2;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11px;
        font-weight: 700;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.15s ease;
        z-index: 40;
      }
      #notebook-modal .wc-j-icon-btn[data-tooltip]:hover::after {
        opacity: 1;
      }
      .wc-book-goal {
        margin: 18px 0 auto;
        padding: 12px 14px;
        border-left: 2px solid rgba(182, 144, 88, 0.78);
        background: linear-gradient(90deg, rgba(238, 228, 250, 0.48) 0%, rgba(255, 252, 245, 0.10) 100%);
      }
      .wc-book-goal-kicker {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #8a6434;
        margin-bottom: 5px;
      }
      .wc-book-goal-text {
        font-size: 13.5px;
        line-height: 1.65;
        color: #2b2340;
        font-weight: 700;
        word-break: keep-all;
      }
      .wc-book-foot {
        margin-top: 16px;
        padding-top: 10px;
        border-top: 1px solid rgba(176, 150, 114, 0.30);
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
      }
      .wc-book-foot-lbl {
        font-family: 'Cormorant Garamond', serif;
        font-size: 10.5px;
        letter-spacing: 0.16em;
        color: #8474a2;
      }
      .wc-book-foot-val {
        font-size: 12.5px;
        font-weight: 700;
        color: #5c487c;
      }

      /* 오른쪽 페이지: 선명한 짙은 보라 잉크 기록 본문 */
      .wc-jpage-right {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        padding: 6px 10px 6px 14px;
        background: transparent;
        overflow: hidden;
      }
      .wc-j-right-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        padding: 0 0 10px;
        margin-bottom: 10px;
        border-bottom: 1px solid rgba(176, 150, 114, 0.36);
      }
      .wc-j-right-title {
        font-size: 18px;
        font-weight: 700;
        color: #271f3b;
        letter-spacing: 0.03em;
      }
      .wc-j-right-note {
        font-size: 12px;
        color: #7c6c9a;
      }
      #notebook-modal .nb-tabs {
        display: none !important;
      }
      #notebook-modal #notebook-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding-right: 6px;
        display: flex;
        flex-direction: column;
        gap: 0;
        background: transparent !important;
      }

      /* 오른쪽 책갈피 레일: 글자 없이 수채화 아이콘만 + 호버 툴팁 */
      .wc-bookmark-rail {
        position: absolute;
        top: 13%;
        right: -12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        z-index: 12;
      }
      .wc-jtab {
        position: relative;
        width: 54px;
        height: 46px;
        padding: 0 6px 0 8px;
        border: 1px solid rgba(182, 152, 108, 0.56);
        border-left: none;
        border-radius: 0 10px 10px 0;
        background: linear-gradient(135deg, rgba(250, 246, 255, 0.96) 0%, rgba(232, 224, 248, 0.95) 100%);
        box-shadow: 3px 5px 14px rgba(24, 16, 46, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.9);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
      }
      .wc-jtab:hover {
        transform: translateX(4px);
        background: linear-gradient(135deg, #fffdf8 0%, #ede4fb 100%);
        border-color: rgba(184, 142, 82, 0.85);
      }
      .wc-jtab.active {
        transform: translateX(6px);
        background: linear-gradient(135deg, #fffaf0 0%, #f1e4cb 100%);
        border-color: #b88e50;
        box-shadow: 4px 6px 16px rgba(32, 22, 54, 0.30);
      }
      .wc-jtab .jt-img {
        width: 32px;
        height: 32px;
        object-fit: contain;
        filter: drop-shadow(0 2px 3px rgba(38, 28, 64, 0.18));
      }
      .wc-jtab .jt-badge {
        position: absolute;
        top: 3px;
        right: 4px;
        min-width: 15px;
        height: 15px;
        padding: 0 3px;
        border-radius: 99px;
        background: #8a6434;
        color: #fffdf8 !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 9.5px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .wc-jtab[data-tooltip]::after {
        content: attr(data-tooltip);
        position: absolute;
        right: calc(100% + 10px);
        top: 50%;
        transform: translateY(-50%) translateX(4px);
        padding: 5px 10px;
        border-radius: 6px;
        background: rgba(42, 33, 64, 0.94);
        border: 1px solid rgba(226, 204, 158, 0.55);
        color: #fffbf2;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12px;
        font-weight: 700;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.15s ease, transform 0.15s ease;
        box-shadow: 0 6px 16px rgba(18, 12, 36, 0.34);
        z-index: 40;
      }
      .wc-jtab[data-tooltip]:hover::after {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }

      /* ── 내부 수첩 요소: 종이 위 직접 쓰인 선명한 짙은 보라 잉크 (카드·알약 없음) ── */
      #notebook-modal #notebook-list .nb-goal-card {
        display: none !important;
      }
      #notebook-modal #notebook-list .nb-section-ttl,
      #notebook-modal #notebook-list .nb-study-group-ttl {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        letter-spacing: 0.08em !important;
        color: #8a6434 !important;
        margin: 12px 0 6px !important;
        padding: 0 0 5px !important;
        border-bottom: 1px solid rgba(176, 150, 114, 0.30) !important;
        background: transparent !important;
      }
      #notebook-modal #notebook-list .nb-section-ttl:first-child,
      #notebook-modal #notebook-list .nb-study-group-ttl:first-child {
        margin-top: 0 !important;
      }
      #notebook-modal #notebook-list .nb-timeline {
        position: relative !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 0 !important;
        padding-left: 16px !important;
        border-left: 1px solid rgba(176, 146, 104, 0.42) !important;
        margin-left: 5px !important;
      }
      #notebook-modal #notebook-list .nb-clean-item {
        position: relative !important;
        background: transparent !important;
        border: none !important;
        border-bottom: 1px solid rgba(168, 150, 200, 0.20) !important;
        border-radius: 0 !important;
        padding: 10px 4px 11px !important;
        margin: 0 !important;
        box-shadow: none !important;
        color: #2b2340 !important;
      }
      #notebook-modal #notebook-list .nb-clean-item:last-child {
        border-bottom: none !important;
      }
      #notebook-modal #notebook-list .nb-timeline-dot {
        position: absolute !important;
        left: -20px !important;
        top: 16px !important;
        width: 7px !important;
        height: 7px !important;
        border-radius: 50% !important;
        background: #b88e50 !important;
        box-shadow: 0 0 0 2px rgba(252, 248, 240, 0.9) !important;
      }
      #notebook-modal #notebook-list .nb-entry-meta {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        margin-bottom: 3px !important;
      }
      #notebook-modal #notebook-list .nb-tag {
        background: transparent !important;
        border: none !important;
        border-radius: 0 !important;
        padding: 0 !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        letter-spacing: 0.06em !important;
        color: #8a6434 !important;
      }
      #notebook-modal #notebook-list .nb-tag.bar { color: #67509e !important; }
      #notebook-modal #notebook-list .nb-tag.cameo { color: #8a6434 !important; }
      #notebook-modal #notebook-list .nb-entry-text {
        font-size: 13.5px !important;
        line-height: 1.65 !important;
        color: #2b2340 !important;
        font-weight: 400 !important;
        word-break: keep-all;
      }

      /* 음악사 노트: 종이 위 아코디언 */
      #notebook-modal #notebook-list .nb-study-card {
        background: transparent !important;
        border: none !important;
        border-bottom: 1px solid rgba(168, 150, 200, 0.24) !important;
        border-radius: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        box-shadow: none !important;
      }
      #notebook-modal #notebook-list .nb-study-card.locked {
        opacity: 0.56 !important;
      }
      #notebook-modal #notebook-list .nb-study-head {
        width: 100% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        padding: 11px 4px !important;
        background: transparent !important;
        border: none !important;
        cursor: pointer;
        text-align: left !important;
        color: #271f3b !important;
      }
      #notebook-modal #notebook-list .nb-study-head:hover {
        background: rgba(182, 160, 218, 0.14) !important;
      }
      #notebook-modal #notebook-list .nb-study-lead {
        display: flex;
        align-items: baseline;
        gap: 9px;
        min-width: 0;
      }
      #notebook-modal #notebook-list .nb-node {
        color: #9e7538 !important;
        font-size: 10px !important;
      }
      #notebook-modal #notebook-list .nb-study-title {
        font-size: 14px !important;
        font-weight: 700 !important;
        color: #271f3b !important;
      }
      #notebook-modal #notebook-list .nb-study-sub {
        font-size: 12px !important;
        color: #6b5d8a !important;
        margin-top: 2px !important;
      }
      #notebook-modal #notebook-list .nb-study-body {
        padding: 4px 8px 14px 18px !important;
        border-left: 1.5px solid rgba(182, 144, 88, 0.45) !important;
        margin: 0 0 10px 6px !important;
        background: transparent !important;
      }
      #notebook-modal #notebook-list .nb-study-sec {
        margin-bottom: 9px !important;
        background: transparent !important;
        border: none !important;
        padding: 0 !important;
      }
      #notebook-modal #notebook-list .nb-study-sec-q {
        font-size: 12px !important;
        font-weight: 700 !important;
        color: #8a6434 !important;
        margin-bottom: 3px !important;
      }
      #notebook-modal #notebook-list .nb-study-sec-a {
        font-size: 13px !important;
        line-height: 1.65 !important;
        color: #2f2646 !important;
      }
      #notebook-modal #notebook-list .nb-study-terms {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 12px;
        margin: 8px 0 !important;
      }
      #notebook-modal #notebook-list .nb-study-term {
        background: transparent !important;
        border: none !important;
        border-bottom: 1px dotted rgba(154, 122, 82, 0.55) !important;
        border-radius: 0 !important;
        padding: 1px 0 !important;
        font-size: 12px !important;
        color: #5b4884 !important;
      }
      #notebook-modal #notebook-list .nb-study-next {
        font-size: 12.5px !important;
        color: #7c582b !important;
        margin-top: 8px !important;
        padding-top: 8px !important;
        border-top: 1px dashed rgba(176, 150, 114, 0.36) !important;
      }
      #notebook-modal #notebook-list .nb-study-play {
        margin-top: 10px !important;
        padding: 5px 13px !important;
        border-radius: 4px !important;
        background: rgba(244, 234, 214, 0.85) !important;
        border: 1px solid rgba(182, 144, 88, 0.60) !important;
        color: #463218 !important;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        cursor: pointer;
      }
      #notebook-modal #notebook-list .nb-study-play:hover {
        background: rgba(236, 220, 190, 0.95) !important;
      }

      /* 숨은 한마디 */
      #notebook-modal #notebook-list .nb-joke-summary {
        font-size: 12.5px !important;
        color: #665886 !important;
        padding: 0 0 9px !important;
        margin-bottom: 8px !important;
        border-bottom: 1px solid rgba(176, 150, 114, 0.30) !important;
        background: transparent !important;
        border-radius: 0 !important;
      }
      #notebook-modal #notebook-list .nb-joke-card {
        background: transparent !important;
        border: none !important;
        border-bottom: 1px solid rgba(168, 150, 200, 0.22) !important;
        border-radius: 0 !important;
        padding: 11px 4px !important;
        margin: 0 !important;
        box-shadow: none !important;
      }
      #notebook-modal #notebook-list .nb-joke-card.locked {
        opacity: 0.5 !important;
      }
      #notebook-modal #notebook-list .nb-joke-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        cursor: pointer;
      }
      #notebook-modal #notebook-list .nb-joke-quote {
        font-size: 13.8px !important;
        line-height: 1.62 !important;
        color: #271f3b !important;
        font-style: italic;
      }
      #notebook-modal #notebook-list .nb-qmark {
        color: #9e7538 !important;
        margin-right: 4px;
      }
      #notebook-modal #notebook-list .nb-joke-toggle {
        font-size: 11.5px !important;
        color: #8a6434 !important;
        flex-shrink: 0;
      }
      #notebook-modal #notebook-list .nb-joke-detail {
        margin-top: 8px !important;
        padding: 6px 0 4px 13px !important;
        border-left: 1.5px solid rgba(182, 144, 88, 0.55) !important;
        background: transparent !important;
      }
      #notebook-modal #notebook-list .nb-joke-meta {
        font-size: 12px !important;
        color: #8a6434 !important;
        margin-bottom: 4px !important;
        font-weight: 700;
      }
      #notebook-modal #notebook-list .nb-joke-overlap {
        font-size: 12.8px !important;
        line-height: 1.6 !important;
        color: #3a3054 !important;
        background: transparent !important;
        border: none !important;
        padding: 0 !important;
      }
      #notebook-modal #notebook-list .note-item,
      #notebook-modal #notebook-list .nb-card,
      #notebook-modal #notebook-list .nb-quest-box {
        background: transparent !important;
        border: none !important;
        border-bottom: 1px solid rgba(168, 150, 200, 0.22) !important;
        border-radius: 0 !important;
        padding: 10px 4px !important;
        color: #2b2340 !important;
        box-shadow: none !important;
      }

      /* ── 수첩 내부 통합 탭: 작곡 수첩 · 아티스트 명부/도감 · 의뢰와 유물 ── */
      .wc-jb-summary {
        font-size: 12.5px;
        color: #655784;
        padding-bottom: 9px;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(176, 150, 114, 0.30);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .wc-jb-summary b { color: #271f3b; }
      .wc-jb-bar-row {
        display: flex;
        align-items: baseline;
        gap: 9px;
        padding: 7px 4px;
        border-bottom: 1px solid rgba(168, 150, 200, 0.18);
        font-size: 13px;
        color: #2b2340;
      }
      .wc-jb-bar-row.locked { opacity: 0.48; }
      .wc-jb-bar-no {
        font-size: 11px;
        font-weight: 700;
        color: #8a6434;
        min-width: 44px;
        flex-shrink: 0;
      }
      .wc-jb-bar-name { flex: 1; font-weight: 700; word-break: keep-all; }
      .wc-jb-cg-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-top: 8px;
      }
      .wc-jb-cg-card {
        padding: 6px;
        border-radius: 6px;
        border: 1px solid rgba(176, 150, 114, 0.42);
        background: rgba(255, 253, 248, 0.72);
        text-align: left;
        cursor: pointer;
        transition: transform 0.15s ease, border-color 0.15s ease;
      }
      .wc-jb-cg-card:hover { transform: translateY(-1px); border-color: #b88e50; }
      .wc-jb-cg-card.locked { opacity: 0.52; cursor: default; transform: none; }
      .wc-jb-cg-thumb {
        width: 100%;
        aspect-ratio: 16 / 10;
        object-fit: cover;
        border-radius: 4px;
        display: block;
        background: rgba(226, 218, 240, 0.55);
      }
      .wc-jb-cg-cap {
        font-size: 11.5px;
        font-weight: 700;
        color: #352a50;
        margin-top: 5px;
        line-height: 1.35;
      }
      .wc-jb-filter-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(176, 150, 114, 0.28);
      }
      .wc-jb-select,
      .wc-jb-input {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12px;
        color: #2b2340;
        background: rgba(255, 253, 248, 0.88);
        border: 1px solid rgba(176, 150, 114, 0.48);
        border-radius: 5px;
        padding: 5px 8px;
        outline: none;
      }
      .wc-jb-input { flex: 1; min-width: 110px; }
      .wc-jb-select:focus, .wc-jb-input:focus { border-color: #9e7538; }
      .wc-jb-pill-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .wc-jb-pill {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 5px;
        border: 1px solid rgba(176, 150, 114, 0.44);
        background: rgba(255, 253, 248, 0.72);
        color: #554674;
        cursor: pointer;
      }
      .wc-jb-pill.active {
        background: linear-gradient(135deg, #f3e6cf, #eae0f8);
        border-color: #b88e50;
        color: #261d3a;
      }
      .wc-jb-artist-item {
        border-bottom: 1px solid rgba(168, 150, 200, 0.22);
      }
      .wc-jb-artist-head {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 4px;
        background: transparent;
        border: none;
        text-align: left;
        cursor: pointer;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        color: #271f3b;
      }
      .wc-jb-artist-head:hover { background: rgba(182, 160, 218, 0.12); }
      .wc-jb-artist-name { font-size: 13.5px; font-weight: 700; color: #271f3b; }
      .wc-jb-artist-work { font-size: 11.5px; color: #7a5c8a; margin-top: 1px; }
      .wc-jb-artist-tag {
        font-size: 11px;
        font-weight: 700;
        color: #8a6434;
        flex-shrink: 0;
      }
      .wc-jb-artist-tag.unmet { color: #9c90b6; font-weight: 400; }
      .wc-jb-artist-detail {
        padding: 8px 8px 12px 12px;
        margin: 0 0 8px 4px;
        border-left: 2px solid rgba(182, 144, 88, 0.58);
        background: rgba(255, 253, 248, 0.56);
        display: flex;
        gap: 10px;
        align-items: flex-start;
      }
      .wc-jb-artist-port {
        width: 56px;
        height: 74px;
        object-fit: contain;
        object-position: bottom center;
        flex-shrink: 0;
        filter: drop-shadow(0 3px 6px rgba(34, 24, 56, 0.18));
      }
      .wc-jb-artist-body { flex: 1; min-width: 0; font-size: 12.5px; line-height: 1.6; color: #352a50; word-break: keep-all; }
      .wc-jb-btn-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      .wc-jb-action-btn {
        padding: 4px 11px;
        border-radius: 5px;
        border: 1px solid rgba(182, 144, 88, 0.62);
        background: rgba(244, 234, 214, 0.88);
        color: #3d2a14;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .wc-jb-action-btn:hover { background: #ebd9b4; }
      .wc-jb-vault-item {
        padding: 10px 4px;
        border-bottom: 1px solid rgba(168, 150, 200, 0.22);
      }
      .wc-jb-vault-top {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
      }
      .wc-jb-vault-title { font-size: 13.5px; font-weight: 700; color: #271f3b; }
      .wc-jb-vault-st { font-size: 11px; font-weight: 700; color: #8a6434; flex-shrink: 0; }
      .wc-jb-vault-st.done { color: #5c7a52; }
      .wc-jb-vault-st.locked { color: #9c90b6; font-weight: 400; }
      .wc-jb-vault-desc { font-size: 12.2px; color: #544672; line-height: 1.55; margin-top: 4px; word-break: keep-all; }
      @media (max-width: 820px) {
        #notebook-modal .modal-card { height: 88vh !important; }
        .wc-book-frame {
          grid-template-columns: 1fr;
          padding: 24px 20px;
          background: linear-gradient(160deg, #fcf9ff, #f5f0fb) !important;
          border: 1px solid rgba(182, 152, 108, 0.55);
          border-radius: 10px;
        }
        .wc-book-left { display: none; }
        .wc-bookmark-rail {
          position: static;
          flex-direction: row;
          justify-content: center;
          margin-top: 8px;
        }
        .wc-jtab { border-radius: 8px; border-left: 1px solid rgba(182, 152, 108, 0.56); }
      }

      /* ════════════════ 8. 실제 드레스룸 옷장 (#wardrobe-modal) ════════════════ */
      #wardrobe-modal .modal-card {
        width: min(1060px, 95vw) !important;
        height: min(670px, 88vh) !important;
        max-height: 90vh !important;
        padding: 0 !important;
        border-radius: 16px !important;
        border: 3px solid #5a381e !important;
        background:
          linear-gradient(90deg, rgba(24, 15, 8, 0.04) 0%, rgba(24, 15, 8, 0.08) 44%, rgba(34, 20, 10, 0.36) 100%),
          url('assets/wardrobe_bg.png?v=1') center / cover no-repeat !important;
        box-shadow:
          0 28px 72px rgba(14, 8, 4, 0.68),
          inset 0 0 0 1px rgba(240, 212, 158, 0.42) !important;
        overflow: hidden !important;
        display: flex !important;
        flex-direction: column !important;
      }
      .wc-dr-wrap {
        display: grid;
        grid-template-columns: minmax(280px, 0.88fr) minmax(380px, 1.22fr);
        flex: 1;
        min-height: 0;
        height: 100%;
      }
      /* 왼쪽: 햇살 드는 원목 전신거울 앞 무대 */
      .wc-dr-stage {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        padding: 18px 18px 20px;
        overflow: hidden;
      }
      .wc-dr-figure-wrap {
        position: relative;
        flex: 1;
        width: 100%;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 10px;
        min-height: 0;
      }
      .wc-dr-shadow {
        position: absolute;
        bottom: 6px;
        width: 156px;
        height: 24px;
        border-radius: 50%;
        background: radial-gradient(ellipse at center, rgba(36, 20, 10, 0.40) 0%, rgba(36, 20, 10, 0) 72%);
        pointer-events: none;
      }
      .wc-dr-hero {
        position: relative;
        z-index: 2;
        max-height: min(490px, 62vh);
        max-width: 90%;
        object-fit: contain;
        object-position: bottom center;
        filter: drop-shadow(0 12px 22px rgba(26, 15, 7, 0.34));
        transition: opacity 0.2s ease, transform 0.24s cubic-bezier(.22, 1, .36, 1);
      }
      .wc-dr-hero.swap {
        opacity: 0.25;
        transform: scale(0.97) translateY(6px);
      }
      .wc-dr-plaque {
        position: relative;
        z-index: 3;
        width: min(290px, 90%);
        padding: 8px 16px;
        border-radius: 999px;
        background: rgba(44, 28, 16, 0.80);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(232, 198, 140, 0.48);
        box-shadow: 0 8px 20px rgba(22, 12, 6, 0.34);
        text-align: center;
      }
      .wc-dr-plaque-title {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 13.5px;
        font-weight: 700;
        color: #fff8eb;
        margin-bottom: 1px;
      }
      .wc-dr-plaque-sub {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11px;
        color: #e4c89a;
        word-break: keep-all;
      }

      /* 오른쪽: 반투명 원목 옷장 캐비닛 & 행거 랙 */
      .wc-dr-panel {
        display: flex;
        flex-direction: column;
        min-height: 0;
        margin: 14px 14px 14px 4px;
        padding: 16px 18px 14px;
        border-radius: 12px;
        background: linear-gradient(180deg, rgba(50, 32, 19, 0.78) 0%, rgba(36, 22, 13, 0.86) 100%);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1.5px solid rgba(214, 176, 120, 0.44);
        box-shadow:
          0 14px 36px rgba(16, 9, 4, 0.44),
          inset 0 1px 0 rgba(255, 232, 192, 0.18),
          inset 0 0 28px rgba(18, 10, 4, 0.32);
        color: #fdf6e8;
      }
      .wc-dr-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        margin-bottom: 12px;
        border-bottom: 1px solid rgba(226, 192, 138, 0.26);
      }
      .wc-dr-head h2 {
        margin: 0 !important;
        font-family: 'HeirofLight', 'Gowun Batang', serif !important;
        font-size: 20px !important;
        font-weight: 700 !important;
        letter-spacing: 0.04em;
        color: #fff6e5 !important;
        text-shadow: 0 2px 6px rgba(18, 10, 4, 0.45);
      }
      .wc-dr-close {
        padding: 5px 14px;
        border-radius: 999px;
        border: 1px solid rgba(226, 192, 138, 0.46);
        background: rgba(255, 246, 228, 0.12);
        color: #fff4df;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .wc-dr-close:hover {
        background: rgba(232, 196, 136, 0.26);
        border-color: rgba(242, 210, 158, 0.8);
      }
      .wc-dr-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding-right: 4px;
      }
      .wc-dr-scroll::-webkit-scrollbar { width: 5px; }
      .wc-dr-scroll::-webkit-scrollbar-thumb { background: rgba(226, 192, 138, 0.34); border-radius: 99px; }
      .wc-dr-sec-head {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0 0 9px;
      }
      .wc-dr-sec-title {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12px;
        font-weight: 700;
        color: #e6c998;
        letter-spacing: 0.08em;
        flex-shrink: 0;
      }
      /* 옷장 황동 행거 봉 디테일 */
      .wc-dr-rod {
        flex: 1;
        height: 4px;
        border-radius: 99px;
        background: linear-gradient(180deg, #f0d8a8 0%, #b88b4c 55%, #7c5829 100%);
        box-shadow: 0 2px 4px rgba(12, 6, 2, 0.45);
      }
      .wc-dr-shelf-line {
        flex: 1;
        height: 1px;
        background: linear-gradient(90deg, rgba(226, 192, 138, 0.36) 0%, rgba(226, 192, 138, 0.06) 100%);
      }
      .wc-dr-hair-row {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
        margin-bottom: 16px;
      }
      .wc-dr-hair-btn {
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid rgba(226, 192, 138, 0.28);
        background: rgba(255, 248, 234, 0.09);
        color: #f6ead4;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12px;
        font-weight: 700;
        text-align: center;
        cursor: pointer;
        word-break: keep-all;
        transition: all 0.15s ease;
      }
      .wc-dr-hair-btn:hover {
        background: rgba(255, 244, 222, 0.18);
        border-color: rgba(240, 208, 152, 0.62);
      }
      .wc-dr-hair-btn.is-disabled {
        opacity: 0.38;
        cursor: not-allowed !important;
        text-decoration: line-through;
      }
      .wc-dr-hair-btn.active {
        background: linear-gradient(180deg, #f5e6c8 0%, #e5cca0 100%);
        border-color: #f6dfb2;
        color: #321e0f;
        box-shadow: 0 4px 12px rgba(14, 8, 3, 0.32);
      }
      /* 행거에 걸린 의상 그리드 */
      .wc-dr-outfit-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 9px;
        padding-top: 2px;
      }
      .wc-dr-outfit-card {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        padding: 18px 8px 10px;
        border-radius: 10px;
        border: 1px solid rgba(226, 192, 138, 0.24);
        background: linear-gradient(180deg, rgba(255, 248, 236, 0.11) 0%, rgba(28, 17, 9, 0.26) 100%);
        text-align: center;
        cursor: pointer;
        transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
      }
      .wc-dr-outfit-card:hover {
        background: linear-gradient(180deg, rgba(255, 248, 236, 0.20) 0%, rgba(42, 26, 14, 0.32) 100%);
        border-color: rgba(240, 208, 152, 0.62);
        transform: translateY(-2px);
      }
      .wc-dr-outfit-card.active {
        background: linear-gradient(180deg, rgba(252, 242, 222, 0.94) 0%, rgba(238, 220, 186, 0.92) 100%);
        border: 1.5px solid #f4d69c;
        box-shadow: 0 6px 18px rgba(16, 8, 2, 0.38);
      }
      .wc-dr-hanger {
        position: absolute;
        top: 5px;
        left: 50%;
        transform: translateX(-50%);
        width: 26px;
        height: 12px;
        color: rgba(232, 198, 140, 0.68);
        pointer-events: none;
      }
      .wc-dr-outfit-card.active .wc-dr-hanger {
        color: #9e6e32;
      }
      .wc-dr-worn-dot {
        position: absolute;
        top: 7px;
        right: 8px;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #b87c2c;
        box-shadow: 0 0 0 2px rgba(255, 248, 232, 0.85);
      }
      .wc-dr-outfit-thumb {
        width: 76px;
        height: 108px;
        object-fit: contain;
        object-position: bottom center;
        flex-shrink: 0;
        filter: drop-shadow(0 5px 10px rgba(14, 8, 3, 0.34));
      }
      .wc-dr-outfit-name {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11.8px;
        font-weight: 700;
        color: #fdf5e6;
        line-height: 1.32;
        word-break: keep-all;
      }
      .wc-dr-outfit-card.active .wc-dr-outfit-name {
        color: #321e0f;
      }
      @media (max-width: 780px) {
        .wc-dr-wrap { grid-template-columns: 1fr; }
        .wc-dr-stage { padding: 12px; min-height: 210px; }
        .wc-dr-hero { max-height: 185px; }
        .wc-dr-panel { margin: 0 10px 10px; }
        .wc-dr-outfit-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }

      @media (max-width: 760px), (max-height: 520px) and (orientation: landscape) {
        #wc-interact-bar { display: none !important; }
        #rpg-menu-drawer .drawer-item.mobile-only-drawer-item { display: flex !important; }
        .minimap-frame { width: 108px !important; height: 108px !important; }
        #minimap-canvas { width: 100% !important; height: 100% !important; }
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

    // 미니맵 클릭 시 현재 도시 전체 지도 열기 (건물·명소 위치 확인)
    const mmFrame = document.querySelector('.minimap-frame');
    if (mmFrame && !mmFrame.dataset.wcMapBound) {
      mmFrame.dataset.wcMapBound = '1';
      mmFrame.removeAttribute('title');
      mmFrame.setAttribute('data-tooltip', '현재 도시 전체 지도');
      mmFrame.setAttribute('aria-label', '현재 도시 전체 지도');
      mmFrame.addEventListener('click', () => {
        if (game && typeof game.openCityMapModal === 'function') game.openCityMapModal();
        else if (game && typeof game.openTownMapModal === 'function') game.openTownMapModal();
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
          <h3>셀레나리아으로 떠나는 여정</h3>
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

  // ── 4. 달빛 별자리 펼친 책 여정의 수첩 (#notebook-modal) ──
  function installRealJournalUI(game) {
    const nbModal = document.getElementById('notebook-modal');
    if (!nbModal || nbModal.dataset.wcJournalReady) return;
    nbModal.dataset.wcJournalReady = '1';

    const card = nbModal.querySelector('.modal-card');
    const header = nbModal.querySelector('.modal-header');
    const list = nbModal.querySelector('#notebook-list');
    if (!card || !header || !list) return;

    const CLOSE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
    const RESET_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>';
    const EXPORT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
    const UTIL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/></svg>';

    const existingBtns = Array.from(header.querySelectorAll('button'));
    const btnRow = document.createElement('div');
    btnRow.className = 'wc-j-header-btns';

    const closeNotebookSafely = () => {
      nbModal.classList.remove('open');
      if (window.gameTurntable) try { window.gameTurntable.stop(); } catch (_) {}
    };

    existingBtns.forEach((b) => {
      const txt = (b.textContent || '').trim();
      b.type = 'button';
      b.classList.add('wc-j-icon-btn');
      b.removeAttribute('title');
      if (b.classList.contains('close-modal-btn') || txt.includes('닫기')) {
        b.classList.add('close-modal-btn');
        b.innerHTML = CLOSE_SVG;
        b.setAttribute('data-tooltip', '닫기 (ESC)');
        b.setAttribute('aria-label', '닫기');
        if (!b.dataset.wcCloseBound) {
          b.dataset.wcCloseBound = '1';
          b.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeNotebookSafely();
          });
        }
      } else if (txt.includes('초기화') || txt.includes('다시')) {
        b.innerHTML = RESET_SVG;
        b.setAttribute('data-tooltip', txt || '초기화');
        b.setAttribute('aria-label', txt || '초기화');
      } else if (txt.includes('저장') || txt.includes('내보내기') || txt.includes('복사')) {
        b.innerHTML = EXPORT_SVG;
        b.setAttribute('data-tooltip', txt);
        b.setAttribute('aria-label', txt);
      } else {
        b.innerHTML = UTIL_SVG;
        b.setAttribute('data-tooltip', txt || '기능');
        b.setAttribute('aria-label', txt || '기능');
      }
      btnRow.appendChild(b);
    });

    if (!nbModal.dataset.wcBackdropClose) {
      nbModal.dataset.wcBackdropClose = '1';
      nbModal.addEventListener('click', (e) => {
        if (e.target === nbModal) closeNotebookSafely();
      });
    }

    header.remove();

    const shell = document.createElement('div');
    shell.className = 'wc-book-shell';

    const bookFrame = document.createElement('div');
    bookFrame.className = 'wc-book-frame';

    // 왼쪽 페이지: 표지 정보 · 지금 향할 곳 · 여행자 기록
    const leftPage = document.createElement('aside');
    leftPage.className = 'wc-book-left';

    const bookHead = document.createElement('div');
    bookHead.className = 'wc-book-head';
    bookHead.innerHTML = `
      <div>
        <div class="wc-book-kicker">STARLIGHT JOURNAL</div>
        <h2>여정의 수첩</h2>
        <div class="wc-book-loc" id="wc-j-kicker">셀레나리아</div>
      </div>
    `;
    bookHead.appendChild(btnRow);

    const goalBox = document.createElement('div');
    goalBox.className = 'wc-book-goal';
    goalBox.innerHTML = `
      <div class="wc-book-goal-kicker">✦ 지금 향할 곳</div>
      <div class="wc-book-goal-text" id="wc-j-goal-text">거리의 음악가들과 이야기를 나누며 다음 선율을 찾아보세요.</div>
    `;

    const bookFoot = document.createElement('div');
    bookFoot.className = 'wc-book-foot';
    bookFoot.innerHTML = '<div class="wc-book-foot-lbl">MUSIC TRAVEL PASS</div><div class="wc-book-foot-val" id="wc-j-ticket-body">다현 & 세리 · ♪ 0</div>';

    leftPage.appendChild(bookHead);
    leftPage.appendChild(goalBox);
    leftPage.appendChild(bookFoot);

    // 오른쪽 페이지: 본문 리스트
    const rightPage = document.createElement('section');
    rightPage.className = 'wc-jpage-right';
    const rightHead = document.createElement('div');
    rightHead.className = 'wc-j-right-head';
    rightHead.innerHTML = '<div class="wc-j-right-title" id="wc-j-right-title">여정 일기</div><div class="wc-j-right-note" id="wc-j-right-note">지금까지의 발자취</div>';
    rightPage.appendChild(rightHead);
    rightPage.appendChild(list);

    bookFrame.appendChild(leftPage);
    bookFrame.appendChild(rightPage);

    // 오른쪽 책갈피 레일 (글자 없이 수채화 아이콘만 + 호버 툴팁)
    const idxBar = document.createElement('div');
    idxBar.className = 'wc-bookmark-rail';
    idxBar.id = 'wc-journal-index';

    shell.appendChild(bookFrame);
    shell.appendChild(idxBar);
    card.appendChild(shell);

    let curJTab = 'story';
    let artistChapterFilter = 'ALL';
    let artistStatusFilter = 'ALL';
    let artistSearchQuery = '';
    let expandedArtistId = null;
    let vaultFilter = 'all';

    nbModal.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') e.stopPropagation();
    });

    function escHtml(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function syncChronicleMeta() {
      const sc = game && game.currentScene;
      const kicker = document.getElementById('wc-j-kicker');
      if (kicker) kicker.textContent = (sc && sc.title) ? sc.title : '셀레나리아';
      const tBody = document.getElementById('wc-j-ticket-body');
      if (tBody) {
        const notesLen = (game && Array.isArray(game.notes)) ? game.notes.length : 0;
        const name = (game && game.playerName) || '다현';
        tBody.textContent = `${name} & 세리 · ♪ ${notesLen}`;
      }
      const goalEl = document.getElementById('wc-j-goal-text');
      if (goalEl) {
        const hudQ = document.getElementById('hud-quest-text');
        const qTxt = hudQ ? (hudQ.textContent || '').trim() : '';
        if (qTxt) goalEl.textContent = qTxt;
      }
      const rTitle = document.getElementById('wc-j-right-title');
      const rNote = document.getElementById('wc-j-right-note');
      const titleMap = {
        story: ['여정 일기', '지금까지의 발자취'],
        study: ['음악사 노트', '시대별 사운드 메모'],
        bars:  ['작곡 수첩', '모은 악보 마디 · 추억의 일러스트'],
        codex: ['아티스트 명부', '만난 거장 · 시대별 인연 도감'],
        vault: ['의뢰와 유물', '부탁 목록 · 수집한 실물 자료'],
        jokes: ['숨은 한마디', '이큐현 대표님 어록']
      };
      const pair = titleMap[curJTab] || titleMap.story;
      if (rTitle) rTitle.textContent = pair[0];
      if (rNote) rNote.textContent = pair[1];
    }

    function renderBarsInBook() {
      const bars = (window.STORY && Array.isArray(window.STORY.bars)) ? window.STORY.bars : [];
      const flags = (game && game.flags) || {};
      const collected = bars.filter((b) => flags['bar_' + b.id]).length;
      const CG_LIST = [
        { id: 'piano_sunlight', title: '햇살 아래 피아노', src: 'assets/cg_piano_sunlight.webp' },
        { id: 'studio_night',   title: '밤의 녹음실',      src: 'assets/cg_studio_night.webp' },
        { id: 'studio_warm',    title: '따뜻한 합주',      src: 'assets/cg_studio_warm.webp' },
        { id: 'debut_album',    title: '첫 데뷔 앨범',     src: 'assets/cg_debut_album.webp' }
      ];

      let html = `<div class="wc-jb-summary"><span>수집한 악보 마디</span><b>♪ ${collected} / ${bars.length}</b></div>`;
      if (bars.length) {
        html += bars.map((b, idx) => {
          const ok = !!flags['bar_' + b.id];
          return `<div class="wc-jb-bar-row ${ok ? '' : 'locked'}">
            <span class="wc-jb-bar-no">${ok ? '♪' : '·'} ${idx + 1}마디</span>
            <span class="wc-jb-bar-name">${ok ? escHtml(b.name) : '아직 만나지 못한 선율'}</span>
          </div>`;
        }).join('');
      } else {
        html += `<div class="note-item">아직 기록된 악보 마디가 없습니다.</div>`;
      }

      html += `<div class="nb-section-ttl">추억의 일러스트</div><div class="wc-jb-cg-grid">`;
      html += CG_LIST.map((c) => {
        const ok = !!flags['cg_' + c.id];
        return `<button type="button" class="wc-jb-cg-card ${ok ? '' : 'locked'}" data-cg-src="${ok ? c.src : ''}" data-cg-title="${escHtml(c.title)}">
          ${ok ? `<img class="wc-jb-cg-thumb" src="${c.src}" alt="${escHtml(c.title)}" />` : `<div class="wc-jb-cg-thumb"></div>`}
          <div class="wc-jb-cg-cap">${ok ? escHtml(c.title) : '잠겨 있는 장면'}</div>
        </button>`;
      }).join('') + `</div>`;

      list.innerHTML = html;
      list.querySelectorAll('.wc-jb-cg-card[data-cg-src]').forEach((btn) => {
        const src = btn.dataset.cgSrc;
        if (!src) return;
        btn.addEventListener('click', () => {
          const lb = document.getElementById('story-cg-lightbox');
          if (!lb) return;
          const img = lb.querySelector('img');
          const cap = lb.querySelector('.lb-cap');
          if (img) img.src = src;
          if (cap) cap.textContent = btn.dataset.cgTitle || '';
          lb.classList.add('open');
        });
      });
    }

    function renderArtistsInBook() {
      const rawList = Array.isArray(window.GAME_ARTISTS_408) ? window.GAME_ARTISTS_408 : [];
      const metMap = (game && game.artistMet) || {};
      const pName = (game && game.playerName) || '다현';
      const artists = rawList.map((a) => (window.PlayerText && typeof window.PlayerText.view === 'function' ? window.PlayerText.view(a, pName) : a));

      const chapters = [];
      const chapSeen = new Set();
      artists.forEach((a) => {
        const ch = a.chapterLabel || a.chapter || '';
        if (ch && !chapSeen.has(ch)) { chapSeen.add(ch); chapters.push(ch); }
      });

      const q = artistSearchQuery.trim().toLowerCase();
      const filtered = artists.filter((a) => {
        const ch = a.chapterLabel || a.chapter || '';
        if (artistChapterFilter !== 'ALL' && ch !== artistChapterFilter && String(a.chapter) !== String(artistChapterFilter)) return false;
        const isMet = !!metMap[a.id];
        if (artistStatusFilter === 'MET' && !isMet) return false;
        if (artistStatusFilter === 'UNMET' && isMet) return false;
        if (q) {
          const hay = `${a.name || ''} ${a.work || ''} ${a.summary || ''} ${ch}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const metCount = artists.filter((a) => !!metMap[a.id]).length;
      const cfgArtists = (window.MOTION_SPRITES && window.MOTION_SPRITES.artists) || {};
      const bridge = window.__HA_BRIDGE;

      let html = `
        <div class="wc-jb-summary"><span>만난 아티스트</span><b>${metCount} / ${artists.length}명 · 표시 ${filtered.length}</b></div>
        <div class="wc-jb-filter-row">
          <select class="wc-jb-select" id="wc-jb-art-ch" aria-label="장 필터">
            <option value="ALL" ${artistChapterFilter === 'ALL' ? 'selected' : ''}>전체 장 (${artists.length})</option>
            ${chapters.map((ch) => `<option value="${escHtml(ch)}" ${artistChapterFilter === ch ? 'selected' : ''}>${escHtml(ch)}</option>`).join('')}
          </select>
          <select class="wc-jb-select" id="wc-jb-art-st" aria-label="만남 상태">
            <option value="ALL" ${artistStatusFilter === 'ALL' ? 'selected' : ''}>전체</option>
            <option value="MET" ${artistStatusFilter === 'MET' ? 'selected' : ''}>만남 (${metCount})</option>
            <option value="UNMET" ${artistStatusFilter === 'UNMET' ? 'selected' : ''}>아직 못 만남</option>
          </select>
          <input type="search" class="wc-jb-input" id="wc-jb-art-q" value="${escHtml(artistSearchQuery)}" placeholder="이름 · 작품 검색" />
        </div>
      `;

      const slice = filtered.slice(0, 60);
      if (!slice.length) {
        html += `<div class="note-item">조건에 맞는 아티스트가 없습니다.</div>`;
      } else {
        html += slice.map((a) => {
          const isMet = !!metMap[a.id];
          const isOpen = expandedArtistId === a.id;
          const file = cfgArtists[a.id];
          const portSrc = file ? (/[/.]/.test(file) ? file : `assets/npcs/gallery/${file}.png`) : '';
          const archList = (bridge && typeof bridge.getArtistArchiveItems === 'function') ? bridge.getArtistArchiveItems(a.id) : [];
          return `<div class="wc-jb-artist-item">
            <button type="button" class="wc-jb-artist-head" data-art-id="${escHtml(a.id)}">
              <div>
                <div class="wc-jb-artist-name">${escHtml(a.name)}</div>
                <div class="wc-jb-artist-work">${escHtml(a.chapterLabel || '')}${a.work ? ' · ' + escHtml(a.work) : ''}</div>
              </div>
              <span class="wc-jb-artist-tag ${isMet ? '' : 'unmet'}">${isMet ? '✓ 만남' : '♪ 만나기'}</span>
            </button>
            ${isOpen ? `<div class="wc-jb-artist-detail">
              ${portSrc ? `<img class="wc-jb-artist-port" src="${escHtml(portSrc)}" alt="" onerror="this.style.display='none'" />` : ''}
              <div class="wc-jb-artist-body">
                <div>${escHtml(a.summary || a.note || '이 시대 음악의 흐름을 만든 거장입니다.')}</div>
                <div class="wc-jb-btn-row">
                  <button type="button" class="wc-jb-action-btn" data-talk-art="${escHtml(a.id)}">이야기 나누기</button>
                  ${archList.length ? `<button type="button" class="wc-jb-action-btn" data-open-arch="${escHtml(archList[0].id)}">실물 자료 보기</button>` : ''}
                </div>
              </div>
            </div>` : ''}
          </div>`;
        }).join('');
        if (filtered.length > slice.length) {
          html += `<div class="note-item" style="font-size:11.5px;color:#7c6c9a;">장 필터나 검색어로 더 많은 아티스트(${filtered.length - slice.length}명)를 바로 찾을 수 있어요.</div>`;
        }
      }

      list.innerHTML = html;

      const chSel = list.querySelector('#wc-jb-art-ch');
      const stSel = list.querySelector('#wc-jb-art-st');
      const qInp = list.querySelector('#wc-jb-art-q');
      if (chSel) chSel.addEventListener('change', () => { artistChapterFilter = chSel.value; renderArtistsInBook(); });
      if (stSel) stSel.addEventListener('change', () => { artistStatusFilter = stSel.value; renderArtistsInBook(); });
      if (qInp) {
        qInp.addEventListener('input', () => {
          artistSearchQuery = qInp.value;
          const pos = qInp.selectionStart || qInp.value.length;
          renderArtistsInBook();
          const next = list.querySelector('#wc-jb-art-q');
          if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
        });
      }
      list.querySelectorAll('[data-art-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.artId;
          expandedArtistId = (expandedArtistId === id) ? null : id;
          renderArtistsInBook();
        });
      });
      list.querySelectorAll('[data-talk-art]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.talkArt;
          nbModal.classList.remove('open');
          if (game && typeof game.startArtistMeeting === 'function') game.startArtistMeeting(id);
        });
      });
      list.querySelectorAll('[data-open-arch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const aid = btn.dataset.openArch;
          if (!bridge) return;
          const item = (bridge.getItems() || []).find((x) => x.id === aid);
          if (item && typeof bridge.openItem === 'function') bridge.openItem(item);
        });
      });
    }

    function renderVaultInBook() {
      const bridge = window.__HA_BRIDGE;
      if (!bridge) {
        list.innerHTML = `<div class="note-item">의뢰와 유물 데이터를 불러오는 중입니다.</div>`;
        return;
      }
      if (typeof bridge.syncStoryAutoUnlocks === 'function') bridge.syncStoryAutoUnlocks(game);
      const errands = bridge.getErrands() || [];
      const items = bridge.getItems() || [];
      const foundCount = typeof bridge.countFound === 'function' ? bridge.countFound(game) : 0;

      const activeErrands = errands.filter((er) => {
        const st = bridge.getErrandStage(game, er);
        return st === 'searching' || st === 'deliver';
      });

      let html = `
        <div class="wc-jb-summary"><span>수집한 실물 유물</span><b>${foundCount} / ${items.length} · 진행 중 ${activeErrands.length}</b></div>
        <div class="wc-jb-pill-row">
          <button type="button" class="wc-jb-pill ${vaultFilter === 'all' ? 'active' : ''}" data-vf="all">전체</button>
          <button type="button" class="wc-jb-pill ${vaultFilter === 'errands' ? 'active' : ''}" data-vf="errands">부탁 목록 (${activeErrands.length})</button>
          <button type="button" class="wc-jb-pill ${vaultFilter === 'found' ? 'active' : ''}" data-vf="found">수집한 유물 (${foundCount})</button>
        </div>
      `;

      if (vaultFilter === 'errands' || vaultFilter === 'all') {
        if (errands.length) {
          html += `<div class="nb-section-ttl">거장들의 부탁</div>`;
          const showErrands = vaultFilter === 'errands' ? activeErrands : errands.slice(0, 24);
          if (!showErrands.length) {
            html += `<div class="note-item">현재 진행 중인 부탁이 없습니다. 마을의 음악가들에게 말을 걸어 보세요.</div>`;
          } else {
            html += showErrands.map((er) => {
              const st = bridge.getErrandStage(game, er);
              const label = st === 'done' ? '✓ 완료' : st === 'deliver' ? '✦ 전달 대기' : st === 'searching' ? '♪ 찾는 중' : '미수락';
              const cls = st === 'done' ? 'done' : (st === 'idle' ? 'locked' : '');
              const hint = (st === 'searching' && typeof bridge.buildItemHintText === 'function') ? bridge.buildItemHintText(er) : (er.desc || '');
              return `<div class="wc-jb-vault-item">
                <div class="wc-jb-vault-top">
                  <span class="wc-jb-vault-title">${escHtml(er.targetName || '')} · ${escHtml(er.itemName || er.title || '')}</span>
                  <span class="wc-jb-vault-st ${cls}">${label}</span>
                </div>
                ${hint ? `<div class="wc-jb-vault-desc">${escHtml(hint)}</div>` : ''}
              </div>`;
            }).join('');
          }
        }
      }

      if (vaultFilter === 'found' || vaultFilter === 'all') {
        const foundItems = items.filter((it) => bridge.isFound(game, it.id));
        html += `<div class="nb-section-ttl">수집한 실물 자료 (${foundItems.length})</div>`;
        if (!foundItems.length) {
          html += `<div class="note-item">아직 수집한 실물 자료가 없습니다. 여정을 진행하며 역사 속 사진과 음반을 모아 보세요.</div>`;
        } else {
          html += foundItems.map((it) => `<div class="wc-jb-vault-item">
            <div class="wc-jb-vault-top">
              <span class="wc-jb-vault-title">${escHtml(it.title || it.name || it.id)}</span>
              <button type="button" class="wc-jb-action-btn" data-vault-open="${escHtml(it.id)}">사진 보기</button>
            </div>
            ${it.subtitle || it.caption ? `<div class="wc-jb-vault-desc">${escHtml(it.subtitle || it.caption)}</div>` : ''}
          </div>`).join('');
        }
      }

      list.innerHTML = html;
      list.querySelectorAll('[data-vf]').forEach((btn) => {
        btn.addEventListener('click', () => { vaultFilter = btn.dataset.vf; renderVaultInBook(); });
      });
      list.querySelectorAll('[data-vault-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = items.find((x) => x.id === btn.dataset.vaultOpen);
          if (item && typeof bridge.openItem === 'function') bridge.openItem(item);
        });
      });
    }

    function openUnifiedTab(tab) {
      const valid = ['story', 'study', 'bars', 'codex', 'vault', 'jokes'];
      curJTab = valid.includes(tab) ? tab : 'story';
      renderJournalTabs();
      syncChronicleMeta();
      if (curJTab === 'story' || curJTab === 'study' || curJTab === 'jokes') {
        if (typeof game._wcOrigOpenNotebook === 'function') game._wcOrigOpenNotebook(curJTab);
      } else {
        nbModal.classList.add('open');
        if (curJTab === 'bars') renderBarsInBook();
        else if (curJTab === 'codex') renderArtistsInBook();
        else if (curJTab === 'vault') renderVaultInBook();
      }
    }

    function renderJournalTabs() {
      const jokes = Array.isArray(window.EQHYUN_JOKES) ? window.EQHYUN_JOKES : [];
      const foundSet = (game && game.foundCameos) || new Set();
      const foundJokes = jokes.filter((j) => foundSet.has(j.id)).length;

      const tabs = [
        { id: 'story', img: 'assets/ui_icons/tab_story.png?v=1', label: '여정 일기' },
        { id: 'study', img: 'assets/ui_icons/tab_study.png?v=1', label: '음악사 노트' },
        { id: 'bars',  img: 'assets/ui_icons/tab_bars.png?v=1',  label: '작곡 수첩' },
        { id: 'codex', img: 'assets/ui_icons/tab_codex.png?v=1', label: '아티스트 명부 · 도감' },
        { id: 'vault', img: 'assets/ui_icons/tab_vault.png?v=1', label: '의뢰와 유물' }
      ];
      if (foundJokes > 0) {
        tabs.push({ id: 'jokes', img: 'assets/ui_icons/tab_jokes.png?v=1', label: `숨은 한마디 (${foundJokes})`, badge: foundJokes });
      }

      idxBar.innerHTML = tabs.map((t) =>
        `<button type="button" class="wc-jtab ${curJTab === t.id ? 'active' : ''}" data-jtab="${t.id}" data-tooltip="${t.label}" aria-label="${t.label}"><img class="jt-img" src="${t.img}" alt="" />${t.badge ? `<span class="jt-badge">${t.badge}</span>` : ''}</button>`
      ).join('');

      idxBar.querySelectorAll('[data-jtab]').forEach((btn) => {
        btn.addEventListener('click', () => openUnifiedTab(btn.dataset.jtab));
      });
    }

    if (typeof game.openNotebookModal === 'function' && !game._wcOrigOpenNotebook) {
      game._wcOrigOpenNotebook = game.openNotebookModal.bind(game);
      game.openNotebookModal = function (tab) {
        return openUnifiedTab(tab || 'story');
      };
    }

    const bindRedirects = () => {
      game.openBarsNote = () => openUnifiedTab('bars');
      game.openArtistDirectory = (chapter) => {
        if (chapter && chapter !== 'ALL') artistChapterFilter = String(chapter);
        openUnifiedTab('codex');
      };
      game.openCodex = () => openUnifiedTab('codex');
      window.openHistoryArchiveVault = (filter) => {
        if (filter === 'errands' || filter === 'found' || filter === 'all') vaultFilter = filter;
        openUnifiedTab('vault');
      };
      const interceptBtn = (id, tab) => {
        const el = document.getElementById(id);
        if (!el || el.dataset.wcBookRedirect) return;
        el.dataset.wcBookRedirect = '1';
        el.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
          const drawer = document.getElementById('rpg-menu-drawer');
          if (drawer) drawer.classList.remove('open');
          openUnifiedTab(tab);
        }, true);
      };
      interceptBtn('btn-bars', 'bars');
      interceptBtn('btn-codex', 'codex');
      interceptBtn('btn-artists', 'codex');
      interceptBtn('btn-history-vault', 'vault');
    };
    bindRedirects();
    setTimeout(bindRedirects, 700);
    setTimeout(bindRedirects, 1600);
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
    ['btn-codex', 'btn-artists', 'btn-history-vault', 'btn-drawer-notebook-mobile', 'btn-drawer-bars-mobile'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('wc-hidden-item');
    });

    const RPG_LABELS = {
      'btn-drawer-journal': '여정의 수첩',
      'btn-drawer-wardrobe-mobile': '옷장',
      'btn-worldmap': 'World Map (M)',
      'btn-records': 'LP 턴테이블',
      'btn-artists': '거장들의 기록',
      'btn-synth-toggle': '작은 피아노',
      'btn-game-guide': '여행자 안내서',
      'btn-save-now': '여정 기록하기',
      'btn-save-reset': '처음부터 다시 쓰기'
    };

    const DRAWER_ICONS = {
      'btn-drawer-journal': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H7.5A2.5 2.5 0 0 0 5 22V4.5z"/><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19"/><path d="M9 9h6"/></svg>',
      'btn-drawer-wardrobe-mobile': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6a2 2 0 1 0-2-2"/><path d="M12 6v2.2"/><path d="M12 8.2 3.5 14a1.5 1.5 0 0 0 .85 2.75h15.3a1.5 1.5 0 0 0 .85-2.75L12 8.2z"/></svg>',
      'btn-worldmap': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 4 15 6 21 4 21 18 15 20 9 18 3 20 3 6"/><line x1="9" y1="4" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="20"/></svg>',
      'btn-drawer-xmas': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 5.4L20 10.6l-5.8 2.2L12 18.2l-2.2-5.4L4 10.6l5.8-2.2z"/></svg>',
      'btn-records': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5"/></svg>',
      'btn-artists': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><circle cx="12" cy="10" r="2.2"/></svg>',
      'btn-synth-toggle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 5v8.5M12 5v8.5M16.5 5v8.5M9.5 13.5V19M14.5 13.5V19"/></svg>',
      'btn-game-guide': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
      'btn-save-now': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
      'btn-save-reset': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>'
    };

    Object.entries(RPG_LABELS).forEach(([id, label]) => {
      const el = document.getElementById(id);
      if (el) {
        const ico = DRAWER_ICONS[id] || '';
        el.innerHTML = (ico ? `<span class="wc-drawer-ico" aria-hidden="true">${ico}</span>` : '') + `<span class="wc-drawer-lbl">${label}</span>`;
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
      if (line.portrait === 'seri' || line.portrait === 'heroine') return '';
      if (typeof game._resolveMotionPortrait === 'function') {
        return game._resolveMotionPortrait(line) || '';
      }
      const spk = String(line.speaker || '').replace(/[✎♪♫]/g, '').trim();
      if (/^(〈|\[|🌙|🍕|🎄|😂|🎁|안내$|내레이션$|한국 대중음악의 기록)/.test(spk)) return '';
      if (/이큐현|이규현|대표님/.test(spk)) return 'assets/npcs/CAM001.png?v=2';
      const cfg = window.MOTION_SPRITES || {};
      const sc = game.currentScene;
      if (sc && Array.isArray(sc.npcs) && spk) {
        const hit = sc.npcs.find((n) => n.name && (spk === n.name.trim() || (!n.name.includes('&') && spk.includes(n.name.trim()))));
        if (hit) {
          if (cfg.npcs && cfg.npcs[hit.id] && cfg.npcs[hit.id].src) return cfg.npcs[hit.id].src;
          return `assets/npcs/${hit.id}.png`;
        }
      }
      const talker = game._motionTalker;
      if (talker) {
        if (talker === game.cameoState) return 'assets/npcs/CAM001.png?v=2';
        if (talker.id) {
          if (cfg.npcs && cfg.npcs[talker.id] && cfg.npcs[talker.id].src) return cfg.npcs[talker.id].src;
          return `assets/npcs/${talker.id}.png`;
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

  // ── 8. 미니맵 크기 조절(+/−) 및 퀘스트·목표 안내 ON/OFF 토글 버튼 (클릭 또는 Q키) ──
  function installQuestHudToggle() {
    const STORE_KEY = 'owner_debut_quest_hud_hidden_v1';
    const SIZE_KEY = 'owner_debut_minimap_size_v1';
    const mmRow = document.querySelector('#minimap-wrap .minimap-row');
    if (!mmRow || document.getElementById('wc-quest-toggle')) return;

    // 확대 시에도 미니맵이 선명하도록 캔버스 내부 해상도 보강
    const mmCanvas = document.getElementById('minimap-canvas');
    if (mmCanvas && mmCanvas.width < 320) {
      mmCanvas.width = 320;
      mmCanvas.height = 180;
    }

    const controls = document.createElement('div');
    controls.className = 'wc-mm-controls';

    const MIN_MM = 108;
    const MAX_MM = 216;
    const STEP_MM = 18;
    let mmSize = 144;
    try {
      const saved = parseInt(localStorage.getItem(SIZE_KEY) || '', 10);
      if (!isNaN(saved) && saved >= MIN_MM && saved <= MAX_MM) mmSize = saved;
    } catch (_) {}

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.id = 'wc-mm-plus';
    plusBtn.className = 'wc-mm-ctrl-btn';
    plusBtn.setAttribute('data-tooltip', '미니맵 크게');
    plusBtn.setAttribute('aria-label', '미니맵 크게');
    plusBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.id = 'wc-mm-minus';
    minusBtn.className = 'wc-mm-ctrl-btn';
    minusBtn.setAttribute('data-tooltip', '미니맵 작게');
    minusBtn.setAttribute('aria-label', '미니맵 작게');
    minusBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>';

    const syncSize = () => {
      document.documentElement.style.setProperty('--wc-mm-size', mmSize + 'px');
      plusBtn.disabled = mmSize >= MAX_MM;
      minusBtn.disabled = mmSize <= MIN_MM;
    };
    plusBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      mmSize = Math.min(MAX_MM, mmSize + STEP_MM);
      try { localStorage.setItem(SIZE_KEY, String(mmSize)); } catch (_) {}
      syncSize();
    });
    minusBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      mmSize = Math.max(MIN_MM, mmSize - STEP_MM);
      try { localStorage.setItem(SIZE_KEY, String(mmSize)); } catch (_) {}
      syncSize();
    });
    syncSize();

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wc-quest-toggle';

    controls.appendChild(plusBtn);
    controls.appendChild(minusBtn);
    controls.appendChild(btn);
    mmRow.appendChild(controls);

    let hidden = false;
    try { hidden = localStorage.getItem(STORE_KEY) === '1'; } catch (_) {}

    const EYE_OPEN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>';
    const EYE_OFF_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.6a2.8 2.8 0 0 0 3.8 3.8"/><path d="M9.9 5.3A10.7 10.7 0 0 1 12 5.1c6.2 0 10 6.9 10 6.9a17.5 17.5 0 0 1-3.2 4.1"/><path d="M6.6 6.6C4 8.3 2 12 2 12s3.8 6.9 10 6.9a10.4 10.4 0 0 0 3.7-.7"/></svg>';

    const sync = () => {
      document.body.classList.toggle('wc-quest-hidden', hidden);
      const tip = hidden ? '목표 안내 펼치기 (Q)' : '목표 안내 숨기기 (Q)';
      btn.innerHTML = hidden ? EYE_OFF_SVG : EYE_OPEN_SVG;
      btn.removeAttribute('title');
      btn.setAttribute('data-tooltip', tip);
      btn.setAttribute('aria-label', tip);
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

  // ── 8-B. 세리랑 놀기 바 뽀짝 아이콘 & 귀여운 문구 교체 ──
  function installSeriCarePolish() {
    const apply = () => {
      const bar = document.getElementById('seri-care-bar');
      if (!bar || bar.dataset.wcSeriStyled === '2') return;
      bar.dataset.wcSeriStyled = '2';
      const titleEl = bar.querySelector('.seri-care-title');
      if (titleEl) {
        titleEl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.8" cy="9.2" r="2.1"/><circle cx="10.4" cy="5.8" r="2.1"/><circle cx="15.0" cy="6.4" r="2.1"/><circle cx="18.2" cy="10.0" r="2.0"/><path d="M7.2 16.0c0-2.7 2.2-4.6 5.0-4.6s5.0 1.9 5.0 4.6c0 1.9-1.4 3.0-3.1 3.0-.8 0-1.4-.3-1.9-.3s-1.1.3-1.9.3c-1.7 0-3.1-1.1-3.1-3.0z"/></svg><span>세리랑 놀기</span>';
      }
      const iconMap = {
        pet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.1 5.3L19.4 10l-5.3 2.1L12 17.4l-2.1-5.3L4.6 10l5.3-2.1L12 2.8z"/><circle cx="18.4" cy="17.8" r="1.7"/><circle cx="6.2" cy="18.2" r="1.2"/></svg>',
        hug: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4s-7.4-4.5-7.4-9.6A4.2 4.2 0 0 1 12 7.8a4.2 4.2 0 0 1 7.4 3.0c0 5.1-7.4 9.6-7.4 9.6z"/></svg>',
        treat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.6 5.4a2.7 2.7 0 0 1 1.9 4.6 2.7 2.7 0 0 1-2.7 2.6l-4.2 4.2a2.7 2.7 0 0 1-2.6 2.7 2.7 2.7 0 0 1-4.6-1.9 2.7 2.7 0 0 1-1.9-4.6 2.7 2.7 0 0 1 2.7-2.6l4.2-4.2a2.7 2.7 0 0 1 2.6-2.7 2.7 2.7 0 0 1 4.6 1.9z"/></svg>'
      };
      const labelMap = {
        pet: '쓰담쓰담',
        hug: '안아주기',
        treat: '간식 주기'
      };
      bar.querySelectorAll('.seri-care-btn[data-care]').forEach((b) => {
        const key = b.dataset.care;
        const svg = iconMap[key];
        const lbl = labelMap[key];
        if (svg && lbl) {
          b.innerHTML = `<span class="sc-ico" aria-hidden="true">${svg}</span><span>${lbl}</span>`;
        }
      });
    };
    apply();
    setTimeout(apply, 250);
    setTimeout(apply, 950);
  }

  // ── 8-C. 두루마리 퀘스트 리스트 실시간 동기화 (소제목 먼저 → 누르면 상세 내용 펼침) ──
  function installQuestScrollList(game) {
    const bar = document.getElementById('btn-quest-bar') || document.querySelector('.quest-status-bar');
    if (!bar) return;
    let listEl = document.getElementById('wc-quest-scroll-list');
    if (!listEl) {
      listEl = document.createElement('div');
      listEl.id = 'wc-quest-scroll-list';
      bar.appendChild(listEl);
    }
    const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    function getMainShortTitle(sc, f, fullText) {
      const id = (sc && sc.id) || '';
      if (id === 'studio_d00') {
        if (!f.p_asleep) return '작업실 노트북 확인하기';
        if (!f.p_played) return '세리와 잠든 주인 깨우기';
        return '열린 문 너머로 나가기';
      }
      if (id === 'p_studio_1967') return '1967년 런던 거리로 나가기';
      if (id === 'p_london_1967') {
        if (!f.p_chase) return '안경 쓴 청년에게 말 걸기';
        if (!f.p_gotEnvelope) return '세리에게서 봉투 되찾기';
        if (!f.p_toHall) return '청년에게 봉투 돌려주기';
        if (!f.p_jammed) return '불 켜진 작은 홀 들어가기';
        if (!f.p_doorOpen) return '세리에게 레코드 보여주기';
        return '1장 「뿌리의 교차로」로 떠나기';
      }
      if (id === 'p6_london_hall') {
        return !f.p_jammed ? '피아노 곁에서 멜로디 붙이기' : '거리로 나가 레코드 보여주기';
      }
      if (id === 'roots_d01' || id.startsWith('c1_')) {
        if (!f.c1_bessie_step1) return '베시 스미스의 블루스 이야기';
        if (!f.c1_bessie1) return '블루스 주고받기 배우기';
        if (!f.bar_c1) return '첫 번째 소절 합주 완성';
        if (!f.c1_ros_done) return '시스터 로제타 사프 만나기';
        if (!f.c1_bigmama1) return '빅 마마 손턴 만나기';
        return '2장 「푸른 항구」로 떠나기';
      }
      if (id === 'harbor_d02' || id.startsWith('c2_')) {
        if (!f.c2_lil_step1) return '릴 하딘의 재즈 탄생 이야기';
        if (!f.c2_memo) return '릴 하딘에게 메모 받기';
        if (!f.c2_ell_step1) return '엘링턴 악단에 메모 전하기';
        if (!f.c2_named) return '엘링턴·스트레이혼과 합주하기';
        if (!f.c2_listened) return '리스닝 바 보컬 이야기 듣기';
        return '3장 「즉흥의 정원」으로 떠나기';
      }
      if (id === 'ny_street_1959' || id === 'ny_rehearsal_d03' || id === 'c3_club_jim_hall') {
        if (!f.c3_metSonny) return '다리 위 소니 롤린스 만나기';
        if (!f.c3_metJim) return '짐 홀에게 메모 전하기';
        if (!f.bar_c3) return '마일스·빌 에반스 합주 세션';
        return '4장 「레코드 시장」으로 떠나기';
      }
      if (id === 'market_c4') {
        if (!f.c4_gotErrand) return '마빈 게이에게 테이프 전하기';
        if (!f.c4_metOtis) return '오티스 레딩 만나기';
        if (!f.c4_stevie_step1) return '스티비 원더 이야기 듣기';
        if (!f.c4_metStevie) return '〈Superstition〉 편곡 체험';
        if (!f.bar_c4) return '마빈 게이와 후렴 녹음하기';
        return '5장 「바람언덕」으로 떠나기';
      }
      if (id === 'wind_c5') {
        if (!f.c5_metCarole) return '캐럴 킹의 고민 듣기';
        if (!f.c5_metWoody || !f.c5_metJoni) return '우디 거스리·조니 미첼 만나기';
        if (!f.bar_c5) return '캐럴 킹과 첫 가사 쓰기';
        return '6장 「전깃불거리」로 떠나기';
      }
      if (id === 'electric_c6') {
        if (!f.c6_failed) return '지하 공연장 무대 올라가기';
        if (!f.c6_metBeatles || !f.c6_metLennon) return '비틀스 스튜디오·존 레논 만나기';
        if (!f.bar_c6) return '지미 헨드릭스와 끝까지 합주';
        return '7장 「리듬 교역항」으로 떠나기';
      }
      if (id === 'global_c7') {
        if (!f.c7_metTubby) return '킹 터비의 덥 믹싱 체험';
        if (!f.c7_metFela || !f.c7_metMarley) return '펠라 쿠티·밥 말리 만나기';
        if (!f.bar_c7) return '쉼표와 드롭 소절 완성하기';
        return '8장 「빛의 공방」으로 떠나기';
      }
      if (id === 'light_c8') {
        if (!f.c8_metDelia || !f.c8_metWendy) return '델리아·웬디 공방 둘러보기';
        if (!f.bar_c8) return '도나 서머와 소절 완성하기';
        return '9장 「비트 야드」로 떠나기';
      }
      if (id === 'hiphop_c9') {
        if (!f.c9_metHerc) return 'DJ 쿨 허크에게 LP 전하기';
        if (!f.c9_metDilla || !f.c9_metSylvia) return '제이 딜라·실비아 로빈슨 만나기';
        if (!f.bar_c9) return '브레이크 루프 완성하기';
        return '10장 「별빛 방송도시」로 떠나기';
      }
      if (id === 'pop_c10') {
        if (!f.c10_metPrince) return '옥상 무대 프린스 만나기';
        if (!f.bar_c10) return '마이클 잭슨·퀸시 존스 합주';
        return '현실 귀환 · 첫 데뷔 무대로';
      }
      if (id === 'echo_x1') return !f.x1_studied ? '인도 음악 거장들 만나기' : '인도 음악 노트 복습하기';
      if (id === 'eastasia_x2') return !f.x2_studied ? '사카모토·레코드 가게 탐방' : '동아시아 음악 노트 복습';

      const clean = String(fullText || '').trim();
      if (clean.length <= 20) return clean || '다음 선율 찾아 떠나기';
      return clean.slice(0, 19).replace(/[,\s·]+$/, '') + '…';
    }

    let expandedKey = null;
    let lastSig = '';

    const syncScroll = () => {
      const hudQ = document.getElementById('hud-quest-text');
      const mainDetail = (hudQ && hudQ.textContent ? hudQ.textContent : '').trim() || '거리의 음악가들과 이야기를 나누며 다음 선율을 찾아보세요.';
      const mainTitle = getMainShortTitle(game && game.currentScene, (game && game.flags) || {}, mainDetail);

      const subs = [];
      const bridge = window.__HA_BRIDGE;
      if (bridge && typeof bridge.getErrands === 'function' && typeof bridge.getErrandStage === 'function') {
        const curSceneId = game && game.currentScene && game.currentScene.id;
        const errands = bridge.getErrands() || [];
        errands.forEach((er, idx) => {
          const st = bridge.getErrandStage(game, er);
          if (st === 'searching') {
            const title = er.itemName ? `${er.itemName} 찾기` : `${er.targetName || ''}의 부탁`;
            const hint = (typeof bridge.buildItemHintText === 'function' && bridge.buildItemHintText(er))
              || er.desc
              || `${er.targetName || '거장'}의 부탁을 받아 ${er.itemName || '물건'}을(를) 찾고 있어요.`;
            subs.push({
              key: 'sub_' + (er.id || idx),
              priority: er.sceneId === curSceneId ? 0 : 1,
              title,
              detail: hint
            });
          } else if (st === 'deliver') {
            const title = er.targetName ? `${er.targetName}에게 전하기` : '수집한 물건 전하기';
            const detail = `${er.itemName || '수집한 물건'}을(를) 찾았어요. ${er.targetName || '거장'}에게 돌아가 전해 주세요.`;
            subs.push({
              key: 'sub_' + (er.id || idx),
              priority: er.sceneId === curSceneId ? 0 : 1,
              title,
              detail
            });
          }
        });
      }
      subs.sort((a, b) => a.priority - b.priority);
      const topSubs = subs.slice(0, 3);
      const validKeys = new Set(['main', ...topSubs.map((x) => x.key)]);
      if (expandedKey && !validKeys.has(expandedKey)) expandedKey = null;

      const sig = `${expandedKey || ''}|${mainTitle}|${mainDetail}||` + topSubs.map((x) => `${x.key}:${x.title}:${x.detail}`).join('|');
      if (sig === lastSig) return;
      lastSig = sig;

      const mainOpen = expandedKey === 'main';
      let html = `
        <div class="wc-qs-head">QUEST</div>
        <div class="wc-qs-entry ${mainOpen ? 'open' : ''}">
          <div class="wc-qs-item main" role="button" tabindex="0" data-qs-key="main" aria-expanded="${mainOpen ? 'true' : 'false'}">
            <span class="wc-qs-mark">♪</span>
            <span class="wc-qs-label"><span class="wc-qs-main-text">${esc(mainTitle)}</span></span>
            <span class="wc-qs-caret" aria-hidden="true">▾</span>
          </div>
          <div class="wc-qs-detail">
            <div>${esc(mainDetail)}</div>
            <span class="wc-qs-open-nb" role="button" tabindex="0" data-qs-nb="story">수첩에서 보기 ›</span>
          </div>
        </div>
      `;

      topSubs.forEach((s) => {
        const isOpen = expandedKey === s.key;
        html += `
          <div class="wc-qs-entry ${isOpen ? 'open' : ''}">
            <div class="wc-qs-item sub" role="button" tabindex="0" data-qs-key="${esc(s.key)}" aria-expanded="${isOpen ? 'true' : 'false'}">
              <span class="wc-qs-mark">-</span>
              <span class="wc-qs-label">${esc(s.title)}</span>
              <span class="wc-qs-caret" aria-hidden="true">▾</span>
            </div>
            <div class="wc-qs-detail">
              <div>${esc(s.detail)}</div>
              <span class="wc-qs-open-nb" role="button" tabindex="0" data-qs-nb="vault">의뢰와 유물 보기 ›</span>
            </div>
          </div>
        `;
      });

      listEl.innerHTML = html;
    };

    if (!bar.dataset.wcQuestAccordionBound) {
      bar.dataset.wcQuestAccordionBound = '1';
      bar.addEventListener('click', (e) => {
        const nbBtn = e.target && e.target.closest && e.target.closest('[data-qs-nb]');
        if (nbBtn) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const tab = nbBtn.dataset.qsNb || 'story';
          if (game && typeof game.openNotebookModal === 'function') game.openNotebookModal(tab);
          return;
        }
        const row = e.target && e.target.closest && e.target.closest('[data-qs-key]');
        if (row) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const k = row.dataset.qsKey;
          expandedKey = (expandedKey === k) ? null : k;
          syncScroll();
          return;
        }
        // 두루마리 빈 여백 클릭 시에도 수첩이 의도치 않게 열리지 않도록 차단
        e.preventDefault();
        e.stopImmediatePropagation();
      }, true);
    }

    syncScroll();
    setInterval(syncScroll, 350);
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._wcMinimalInstalled) return;
    game._wcMinimalInstalled = true;

    injectStyles();
    installBottomInteractBar(game);
    installWorldMapOverhaul(game);
    installCityMapModal(game);
    installRealJournalUI(game);
    installOutdoorVNStage(game);
    installQuestHudToggle();
    installQuestScrollList(game);
    installSeriCarePolish();
    installTopHudPolish(game);
    installDressingRoomUI(game);

    // 전역 ESC 키로 열려 있는 모달 닫기 (수첩 포함)
    if (!window._wcEscModalBound) {
      window._wcEscModalBound = true;
      window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        ['citymap-modal', 'notebook-modal', 'wardrobe-modal', 'worldmap-modal', 'records-modal', 'wc-guide-modal'].forEach((mid) => {
          const m = document.getElementById(mid);
          if (m && m.classList.contains('open')) m.classList.remove('open');
        });
      });
    }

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
        tip: '옷장',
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


  // ── 10. 실제 드레스룸 옷장 UI (왼쪽 전신 거울 실시간 프리뷰 + 오른쪽 옷장 선택) ──
  function installDressingRoomUI(game) {
    const modal = document.getElementById('wardrobe-modal');
    if (!modal || modal.dataset.wcDressingRoomReady) return;
    modal.dataset.wcDressingRoomReady = '1';

    // 실제 assets/outfits/ 에 존재하는 의상별 헤어 목록 (없는 헤어 선택 시 오표기 방지)
    const ALL_HAIRS = ['loose_long_wave', 'long_straight', 'updo'];
    const OUTFIT_HAIRS = {
      flowy_white_shirt_jeans: ALL_HAIRS,
      cozy_cardigan: ALL_HAIRS,
      brown_onepiece: ALL_HAIRS,
      hoodie_jeans: ALL_HAIRS,
      black_stage_dress: ALL_HAIRS,
      artist_style: ALL_HAIRS,
      pajamas: ALL_HAIRS,
      onepiece: ALL_HAIRS,
      tiered_dress: ALL_HAIRS
    };
    window.OUTFIT_SUPPORTED_HAIRS = OUTFIT_HAIRS;

    function normalizeOutfitId(outfitId) {
      let id = outfitId || 'flowy_white_shirt_jeans';
      if (id === 'owner1206_shirt' || id === 'owner1206_cardigan') id = 'flowy_white_shirt_jeans';
      return id;
    }

    function getSupportedHairs(outfitId) {
      const id = normalizeOutfitId(outfitId);
      return OUTFIT_HAIRS[id] || ['loose_long_wave', 'long_straight', 'updo'];
    }

    function resolveEffectiveHair(outfitId, hairId) {
      const supported = getSupportedHairs(outfitId);
      if (hairId && supported.includes(hairId)) return hairId;
      return supported[0] || 'loose_long_wave';
    }

    function resolvePreviewUrls(outfitId, hairId) {
      const id = normalizeOutfitId(outfitId);
      const supported = getSupportedHairs(id);
      const effHair = resolveEffectiveHair(id, hairId);
      const urls = [];
      urls.push(`assets/outfits/${id}@${effHair}.png?v=6`);
      supported.forEach((h) => {
        if (h !== effHair) urls.push(`assets/outfits/${id}@${h}.png?v=6`);
      });
      urls.push(`assets/outfits/${id}.png?v=6`);
      urls.push('assets/sprite_heroine.png?v=5');
      return urls;
    }

    function setImgWithFallback(imgEl, urls) {
      let idx = 0;
      imgEl.onerror = () => {
        idx += 1;
        if (idx < urls.length) imgEl.src = urls[idx];
      };
      imgEl.src = urls[0];
    }

    const HANGER_SVG = '<svg class="wc-dr-hanger" viewBox="0 0 36 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 5.2a2.2 2.2 0 1 0-1.9-3.2"/><path d="M18 5.2v1.6L4.5 14h27L18 6.8"/></svg>';

    game.openWardrobeModal = function () {
      const spec = window.GAME_CHARACTER_SPEC && window.GAME_CHARACTER_SPEC.heroine;
      if (!spec) return;
      const card = modal.querySelector('.modal-card');
      if (!card) return;

      if (!card.querySelector('.wc-dr-wrap')) {
        card.innerHTML = `
          <div class="wc-dr-wrap">
            <div class="wc-dr-stage">
              <div class="wc-dr-figure-wrap">
                <div class="wc-dr-shadow"></div>
                <img id="wc-dr-hero" class="wc-dr-hero" alt="착용 모습" />
              </div>
              <div class="wc-dr-plaque">
                <div class="wc-dr-plaque-title" id="wc-dr-plaque-title"></div>
                <div class="wc-dr-plaque-sub" id="wc-dr-plaque-sub"></div>
              </div>
            </div>
            <div class="wc-dr-panel">
              <div class="wc-dr-head">
                <h2>드레스룸</h2>
                <button type="button" class="wc-dr-close" id="wc-dr-close">닫기</button>
              </div>
              <div class="wc-dr-scroll">
                <div class="wc-dr-sec-head"><span class="wc-dr-sec-title">헤어</span><span class="wc-dr-shelf-line"></span></div>
                <div class="wc-dr-hair-row" id="wc-dr-hair-row"></div>
                <div class="wc-dr-sec-head"><span class="wc-dr-sec-title">의상</span><span class="wc-dr-rod"></span></div>
                <div class="wc-dr-outfit-grid" id="wc-dr-outfit-grid"></div>
              </div>
            </div>
          </div>
        `;
        card.querySelector('#wc-dr-close').addEventListener('click', () => modal.classList.remove('open'));
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
      }

      const heroImg = card.querySelector('#wc-dr-hero');
      const plaqueTitle = card.querySelector('#wc-dr-plaque-title');
      const plaqueSub = card.querySelector('#wc-dr-plaque-sub');
      const hairRow = card.querySelector('#wc-dr-hair-row');
      const outfitGrid = card.querySelector('#wc-dr-outfit-grid');

      const updateMirror = (animate) => {
        const effHairId = resolveEffectiveHair(this.selectedOutfit, this.selectedHair);
        if (this.selectedHair !== effHairId) this.selectedHair = effHairId;
        const curHair = spec.hairOptions.find((h) => h.id === effHairId) || spec.hairOptions[0];
        const curOutfit = spec.outfitOptions.find((o) => o.id === this.selectedOutfit) || spec.outfitOptions[0];
        if (plaqueTitle) plaqueTitle.textContent = curOutfit ? curOutfit.label : '';
        if (plaqueSub) plaqueSub.textContent = curHair ? curHair.label : '';
        if (heroImg) {
          if (animate) {
            heroImg.classList.add('swap');
            setTimeout(() => {
              setImgWithFallback(heroImg, resolvePreviewUrls(this.selectedOutfit, this.selectedHair));
              heroImg.classList.remove('swap');
            }, 90);
          } else {
            setImgWithFallback(heroImg, resolvePreviewUrls(this.selectedOutfit, this.selectedHair));
          }
        }
      };

      const renderSelectors = () => {
        const supportedHairs = getSupportedHairs(this.selectedOutfit);
        const effHairId = resolveEffectiveHair(this.selectedOutfit, this.selectedHair);
        if (this.selectedHair !== effHairId) this.selectedHair = effHairId;
        hairRow.innerHTML = spec.hairOptions.map((h) => {
          const ok = supportedHairs.includes(h.id);
          return `<button type="button" class="wc-dr-hair-btn ${effHairId === h.id ? 'active' : ''} ${ok ? '' : 'is-disabled'}" data-hair="${h.id}" ${ok ? '' : 'disabled'}>${h.label}</button>`;
        }).join('');

        outfitGrid.innerHTML = spec.outfitOptions.map((o) => {
          const isAct = this.selectedOutfit === o.id;
          return `
          <button type="button" class="wc-dr-outfit-card ${isAct ? 'active' : ''}" data-outfit="${o.id}">
            ${HANGER_SVG}
            ${isAct ? '<span class="wc-dr-worn-dot" aria-hidden="true"></span>' : ''}
            <img class="wc-dr-outfit-thumb" data-thumb-outfit="${o.id}" alt="" />
            <div class="wc-dr-outfit-name">${o.label}</div>
          </button>
        `;
        }).join('');

        outfitGrid.querySelectorAll('[data-thumb-outfit]').forEach((im) => {
          setImgWithFallback(im, resolvePreviewUrls(im.dataset.thumbOutfit, this.selectedHair));
        });

        hairRow.querySelectorAll('[data-hair]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.disabled) return;
            this.selectedHair = btn.dataset.hair;
            if (typeof this.requestAutosave === 'function') this.requestAutosave();
            renderSelectors();
            updateMirror(true);
          });
        });

        outfitGrid.querySelectorAll('[data-outfit]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.selectedOutfit = btn.dataset.outfit;
            this.selectedHair = resolveEffectiveHair(this.selectedOutfit, this.selectedHair);
            if (typeof this.requestAutosave === 'function') this.requestAutosave();
            renderSelectors();
            updateMirror(true);
          });
        });
      };

      renderSelectors();
      updateMirror(false);
      modal.classList.add('open');
    };
  }

  // ── 11. 미니맵 클릭 → 현재 도시 전체 지도 모달 (밝은 달빛 양피지 + 건물별 수채화 RPG 아이콘 핀) ──
  function installCityMapModal(game) {
    if (!document.getElementById('wc-citymap-style')) {
      const st = document.createElement('style');
      st.id = 'wc-citymap-style';
      st.textContent = `
        #rpg-menu-drawer .drawer-item {
          display: flex !important;
          align-items: center !important;
          gap: 9px !important;
        }
        .wc-drawer-ico {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 17px;
          height: 17px;
          flex-shrink: 0;
          opacity: 0.84;
        }
        .wc-drawer-ico svg { width: 16px; height: 16px; }
        .wc-drawer-lbl { line-height: 1.25; }

        #citymap-modal .modal-card {
          position: relative !important;
          width: min(1080px, 95vw) !important;
          max-height: 90vh !important;
          background:
            linear-gradient(180deg, rgba(252, 249, 255, 0.72) 0%, rgba(246, 242, 253, 0.76) 100%),
            url('assets/ui_citymap_frame.png?v=1') center / 100% 100% no-repeat !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          border: 1px solid rgba(188, 166, 214, 0.55) !important;
          border-radius: 10px !important;
          box-shadow: 0 24px 64px rgba(24, 18, 44, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.85) !important;
          padding: 34px 44px 32px !important;
          display: flex;
          flex-direction: column;
          gap: 14px;
          color: #2e2544 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          overflow: hidden;
        }
        #citymap-modal .modal-card::before {
          content: '';
          position: absolute;
          inset: 12px;
          border-radius: 6px;
          border: 1px solid rgba(186, 160, 120, 0.34);
          pointer-events: none;
        }
        .wc-cm-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(176, 150, 114, 0.36);
        }
        .wc-cm-title-wrap { display: flex; flex-direction: column; gap: 2px; }
        .wc-cm-kicker {
          font-family: 'Cormorant Garamond', serif;
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #8474a2;
          font-weight: 600;
        }
        .wc-cm-title {
          margin: 0;
          font-size: 22px;
          font-weight: 700;
          color: #271f3b;
        }
        .wc-cm-actions { display: flex; align-items: center; gap: 8px; }
        .wc-cm-btn {
          background: rgba(255, 253, 248, 0.84);
          border: 1px solid rgba(182, 152, 108, 0.52);
          color: #3a2f56;
          border-radius: 6px;
          padding: 6px 14px;
          font-size: 12.5px;
          font-weight: 700;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
          cursor: pointer;
          transition: background .16s, border-color .16s, transform .14s;
        }
        .wc-cm-btn:hover {
          background: #f5ebd8;
          border-color: #b88e50;
          transform: translateY(-1px);
        }
        .wc-cm-btn.primary {
          background: linear-gradient(135deg, #efe4fa 0%, #f5ebd8 100%);
          color: #2c2242;
          border-color: rgba(182, 146, 94, 0.65);
        }
        .wc-cm-close-ico {
          position: relative;
          width: 34px;
          height: 34px;
          padding: 0;
          border-radius: 50%;
          border: 1px solid rgba(176, 150, 114, 0.38);
          background: rgba(255, 253, 248, 0.78);
          color: #463a62;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background .15s, color .15s, border-color .15s;
        }
        .wc-cm-close-ico svg { width: 17px; height: 17px; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; fill: none; }
        .wc-cm-close-ico:hover { background: #f5ebd8; border-color: #b88e50; color: #1f1733; }
        .wc-cm-close-ico[data-tooltip]::after {
          content: attr(data-tooltip);
          position: absolute;
          top: calc(100% + 7px);
          right: 0;
          padding: 4px 9px;
          border-radius: 6px;
          background: rgba(42, 33, 64, 0.94);
          border: 1px solid rgba(226, 204, 158, 0.55);
          color: #fffbf2;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.15s ease;
          z-index: 30;
        }
        .wc-cm-close-ico[data-tooltip]:hover::after { opacity: 1; }
        .wc-cm-body {
          display: grid;
          grid-template-columns: minmax(0, 1.62fr) minmax(256px, 0.88fr);
          gap: 18px;
          min-height: 0;
          flex: 1;
        }
        .wc-cm-map-wrap {
          position: relative;
          border-radius: 6px;
          overflow: hidden;
          border: 1.5px solid rgba(182, 152, 108, 0.56);
          background: rgba(246, 240, 232, 0.72);
          box-shadow: 0 8px 24px rgba(38, 28, 62, 0.14);
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 300px;
        }
        .wc-cm-map-stage {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .wc-cm-img {
          display: block;
          width: 100%;
          height: 100%;
          max-height: 66vh;
          object-fit: contain;
        }
        .wc-cm-overlay {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        /* 건물·명소별 수채화 RPG 아이콘 핀 (숫자 제거) */
        .wc-cm-orb {
          position: absolute;
          transform: translate(-50%, -50%);
          pointer-events: auto;
          cursor: pointer;
          width: 36px;
          height: 36px;
          padding: 0;
          border-radius: 50%;
          border: 1.5px solid rgba(255, 252, 245, 0.94);
          background: radial-gradient(circle at 32% 28%, rgba(255, 253, 248, 0.96) 0%, rgba(238, 230, 250, 0.92) 72%, rgba(212, 196, 236, 0.92) 100%);
          box-shadow:
            0 0 0 2px rgba(182, 146, 94, 0.55),
            0 5px 14px rgba(24, 16, 46, 0.42);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform .18s cubic-bezier(.22,1,.36,1), box-shadow .18s ease;
          z-index: 4;
        }
        .wc-cm-orb img {
          width: 24px;
          height: 24px;
          object-fit: contain;
          pointer-events: none;
        }
        .wc-cm-orb:hover,
        .wc-cm-orb.active {
          transform: translate(-50%, -50%) scale(1.22);
          box-shadow:
            0 0 0 4px rgba(214, 174, 108, 0.58),
            0 8px 18px rgba(24, 16, 46, 0.52);
          z-index: 12;
        }
        .wc-cm-orb-tip {
          position: absolute;
          left: 50%;
          bottom: calc(100% + 8px);
          transform: translateX(-50%) translateY(4px);
          opacity: 0;
          pointer-events: none;
          white-space: nowrap;
          padding: 4px 10px;
          border-radius: 6px;
          background: rgba(42, 33, 64, 0.94);
          border: 1px solid rgba(226, 204, 158, 0.58);
          color: #fffbf2 !important;
          font-size: 11.5px;
          font-weight: 700;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          box-shadow: 0 6px 16px rgba(18, 12, 36, 0.36);
          transition: opacity .15s ease, transform .15s ease;
        }
        .wc-cm-orb:hover .wc-cm-orb-tip,
        .wc-cm-orb.active .wc-cm-orb-tip {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
        .wc-cm-player {
          position: absolute;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle at 35% 30%, #fff7d6, #e5a938 68%);
          border: 2px solid #ffffff;
          box-shadow: 0 0 0 5px rgba(229, 169, 56, 0.36), 0 0 14px rgba(229, 169, 56, 0.8);
          z-index: 10;
        }
        .wc-cm-legend {
          display: flex;
          flex-direction: column;
          gap: 6px;
          overflow-y: auto;
          max-height: 66vh;
          padding-right: 4px;
        }
        .wc-cm-legend-title {
          font-size: 12.5px;
          font-weight: 700;
          color: #7c5c32;
          margin: 0 0 4px;
          padding-bottom: 6px;
          border-bottom: 1px solid rgba(176, 150, 114, 0.30);
          letter-spacing: 0.02em;
        }
        .wc-cm-item {
          text-align: left;
          width: 100%;
          background: rgba(255, 254, 252, 0.72);
          border: 1px solid rgba(176, 158, 206, 0.32);
          border-radius: 6px;
          padding: 9px 11px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 11px;
          color: #2b2340;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
          transition: background .16s, border-color .16s, transform .14s;
        }
        .wc-cm-item:hover,
        .wc-cm-item.active {
          background: linear-gradient(135deg, rgba(252, 246, 234, 0.96) 0%, rgba(240, 234, 252, 0.94) 100%);
          border-color: rgba(182, 146, 94, 0.72);
          transform: translateX(2px);
        }
        .wc-cm-badge {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: radial-gradient(circle at 32% 28%, #fffdf8, #ece4f8);
          border: 1px solid rgba(182, 146, 94, 0.45);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .wc-cm-badge img {
          width: 22px;
          height: 22px;
          object-fit: contain;
        }
        .wc-cm-item-name { font-size: 13.5px; font-weight: 700; line-height: 1.32; color: #271f3b; }
        .wc-cm-item-sub { font-size: 11.5px; color: #756796; margin-top: 2px; }
        .wc-cm-empty {
          padding: 20px 14px;
          font-size: 13px;
          color: #6b5e8a;
          text-align: center;
          background: rgba(255, 254, 252, 0.72);
          border-radius: 6px;
        }
        @media (max-width: 780px) {
          .wc-cm-body { grid-template-columns: 1fr; }
          .wc-cm-legend { max-height: 28vh; }
        }
      `;
      document.head.appendChild(st);
    }

    let modal = document.getElementById('citymap-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'citymap-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `<div class="modal-card"></div>`;
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
      document.body.appendChild(modal);
    }

    function cleanLabel(raw) {
      return String(raw || '')
        .replace(/^[→↓↑←🌀🔒📦💎💬✨🐾]+\s*/g, '')
        .replace(/\[E\]\s*/g, '')
        .replace(/들어가기\s*·?/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function resolvePinIcon(it, name) {
      const txt = `${it.id || ''} ${name || ''} ${it.transitKind || ''}`;
      if (it.transitKind || /_to_|출구|기차|역|항구로|부두|여객선|떠나기|다음|배|선착장\s*출구/.test(txt)) {
        return { icon: 'assets/ui_icons/pin_transit.png?v=1', kind: 'exit', kindText: '이동 · 승강장' };
      }
      if (/아티스트|만나기|레코드문|거장/.test(txt) || it.type === 'npc') {
        return { icon: 'assets/ui_icons/pin_artist.png?v=1', kind: 'npc', kindText: '아티스트 · 무대' };
      }
      if (/연습실|스튜디오|녹음|피아노|악단|작업실/.test(txt)) {
        return { icon: 'assets/ui_icons/pin_studio.png?v=1', kind: 'building', kindText: '연습실 · 스튜디오' };
      }
      if (/리스닝|축음기|바\b|카페|커피|식당|음반|레코드|가게/.test(txt)) {
        return { icon: 'assets/ui_icons/pin_bar.png?v=1', kind: 'building', kindText: '리스닝 바 · 카페' };
      }
      if (/클럽|홀|극장|살롱|공연|무대|재즈|댄스/.test(txt)) {
        return { icon: 'assets/ui_icons/pin_club.png?v=1', kind: 'building', kindText: '클럽 · 공연장' };
      }
      return { icon: 'assets/ui_icons/pin_house.png?v=1', kind: 'building', kindText: '마을 공간 · 명소' };
    }

    function resolveOutdoorCityScene(g) {
      const sc = g && g.currentScene;
      if (!sc) return null;
      if (sc.bgImage && sc.type !== 'room') return sc;
      const scenes = (g.scenes && typeof g.scenes === 'object') ? g.scenes : {};
      const exitIt = (sc.interactables || []).find((it) => it.action === 'transition' && it.targetScene && scenes[it.targetScene]);
      if (exitIt && scenes[exitIt.targetScene]) return scenes[exitIt.targetScene];
      return sc;
    }

    game.openCityMapModal = function () {
      const city = resolveOutdoorCityScene(this);
      if (!city) {
        if (typeof this.openTownMapModal === 'function') this.openTownMapModal();
        return;
      }
      const isIndoors = this.currentScene && this.currentScene.id !== city.id;
      const W = city.worldWidth || 3840;
      const H = city.worldHeight || 2160;
      const flags = this.flags || {};

      const items = (city.interactables || []).filter((it) => {
        if (it.hidden) return false;
        if (it.showIf && !flags[it.showIf]) return false;
        if (it.hideIf && flags[it.hideIf]) return false;
        return typeof it.x === 'number' && typeof it.y === 'number';
      });

      const entries = items.map((it) => {
        const rawPrompt = (it.unlockFlag && !flags[it.unlockFlag] && it.lockedPrompt)
          ? it.lockedPrompt
          : (it.openPrompt && it.unlockFlag && flags[it.unlockFlag] ? it.openPrompt : it.prompt);
        const name = cleanLabel(rawPrompt || it.label || it.id);
        const meta = resolvePinIcon(it, name);
        const px = Math.max(4, Math.min(96, (it.x / W) * 100));
        const py = Math.max(6, Math.min(94, (it.y / H) * 100));
        return { id: it.id, name, icon: meta.icon, kind: meta.kind, kindText: meta.kindText, px, py };
      });

      const card = modal.querySelector('.modal-card');
      card.innerHTML = `
        <div class="wc-cm-head">
          <div class="wc-cm-title-wrap">
            <span class="wc-cm-kicker">CITY CHART${isIndoors ? ' · 현재 실내에 있음' : ''}</span>
            <h2 class="wc-cm-title">${city.title || '현재 도시 지도'}</h2>
          </div>
          <div class="wc-cm-actions">
            <button type="button" class="wc-cm-btn primary" id="wc-cm-to-world">셀레나리아 전체 지도</button>
            <button type="button" class="wc-cm-close-ico" id="wc-cm-close" data-tooltip="닫기 (ESC)" aria-label="닫기">
              <svg viewBox="0 0 24 24"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
            </button>
          </div>
        </div>
        <div class="wc-cm-body">
          <div class="wc-cm-map-wrap">
            <div class="wc-cm-map-stage">
              ${city.bgImage
                ? `<img class="wc-cm-img" id="wc-cm-img" src="${city.bgImage}" alt="${city.title || ''}" />`
                : `<div class="wc-cm-empty">이 도시는 현재 배경 지도 이미지를 준비 중입니다.</div>`}
              <div class="wc-cm-overlay" id="wc-cm-overlay"></div>
            </div>
          </div>
          <div class="wc-cm-legend">
            <div class="wc-cm-legend-title">이 도시의 건물과 명소 (${entries.length}) · 누르면 길안내</div>
            ${entries.length ? entries.map((e) => `
              <button type="button" class="wc-cm-item" data-cm-id="${e.id}">
                <span class="wc-cm-badge"><img src="${e.icon}" alt="" /></span>
                <div>
                  <div class="wc-cm-item-name">${e.name}</div>
                  <div class="wc-cm-item-sub">${e.kindText}</div>
                </div>
              </button>
            `).join('') : '<div class="wc-cm-empty">표시할 명소가 없습니다.</div>'}
          </div>
        </div>
      `;

      const overlay = card.querySelector('#wc-cm-overlay');
      const imgEl = card.querySelector('#wc-cm-img');

      const setHighlight = (id) => {
        card.querySelectorAll('.wc-cm-orb, .wc-cm-item').forEach((el) => {
          el.classList.toggle('active', Boolean(id) && el.dataset.cmId === id);
        });
      };

      const focusLandmark = (id) => {
        this._navManualTargetId = id;
        if (typeof this.setNavTarget === 'function') this.setNavTarget(id);
        modal.classList.remove('open');
      };

      const renderPins = () => {
        if (!overlay) return;
        if (imgEl && imgEl.naturalWidth && imgEl.naturalHeight) {
          const box = imgEl.getBoundingClientRect();
          const stage = overlay.parentElement.getBoundingClientRect();
          const imgRatio = imgEl.naturalWidth / imgEl.naturalHeight;
          const boxRatio = box.width / (box.height || 1);
          let rw = box.width, rh = box.height, ox = box.left - stage.left, oy = box.top - stage.top;
          if (imgRatio > boxRatio) {
            rh = box.width / imgRatio;
            oy += (box.height - rh) / 2;
          } else {
            rw = box.height * imgRatio;
            ox += (box.width - rw) / 2;
          }
          overlay.style.left = ox + 'px';
          overlay.style.top = oy + 'px';
          overlay.style.width = rw + 'px';
          overlay.style.height = rh + 'px';
          overlay.style.right = 'auto';
          overlay.style.bottom = 'auto';
        }
        let html = '';
        if (!isIndoors && this.player && typeof this.player.x === 'number') {
          const ux = Math.max(3, Math.min(97, (this.player.x / W) * 100));
          const uy = Math.max(3, Math.min(97, (this.player.y / H) * 100));
          html += `<div class="wc-cm-player" style="left:${ux}%;top:${uy}%;" title="현재 내 위치"></div>`;
        }
        html += entries.map((e) =>
          `<button type="button" class="wc-cm-orb kind-${e.kind}" data-cm-id="${e.id}" style="left:${e.px}%;top:${e.py}%;" aria-label="${e.name}"><img src="${e.icon}" alt="" /><span class="wc-cm-orb-tip">${e.name}</span></button>`
        ).join('');
        overlay.innerHTML = html;
        overlay.querySelectorAll('.wc-cm-orb').forEach((btn) => {
          btn.addEventListener('mouseenter', () => setHighlight(btn.dataset.cmId));
          btn.addEventListener('mouseleave', () => setHighlight(null));
          btn.addEventListener('click', () => focusLandmark(btn.dataset.cmId));
        });
      };

      card.querySelectorAll('.wc-cm-item[data-cm-id]').forEach((btn) => {
        btn.addEventListener('mouseenter', () => setHighlight(btn.dataset.cmId));
        btn.addEventListener('mouseleave', () => setHighlight(null));
        btn.addEventListener('click', () => focusLandmark(btn.dataset.cmId));
      });
      card.querySelector('#wc-cm-close').addEventListener('click', () => modal.classList.remove('open'));
      card.querySelector('#wc-cm-to-world').addEventListener('click', () => {
        modal.classList.remove('open');
        if (typeof this.openTownMapModal === 'function') this.openTownMapModal();
      });

      modal.classList.add('open');
      if (imgEl) {
        if (imgEl.complete) setTimeout(renderPins, 30);
        else imgEl.addEventListener('load', renderPins, { once: true });
      } else {
        renderPins();
      }
    };
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(install, 260));
  } else {
    setTimeout(install, 260);
  }
})();
