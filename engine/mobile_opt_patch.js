// 《우리 주인 데뷔시키기》 모바일 전용 UI/UX 최적화 패치 (engine/mobile_opt_patch.js)
// - 시안 F (하단 완전 제로 HUD) + 퀘스트 1안 (순수 빛글씨 1줄 · 버튼 0개):
//   1) 하단 고정 버튼 독(#wc-mobile-dock) 완전 제거 → 화면 하단 100% 개방
//   2) 상호작용 대상 인접 시 대상 바로 위에 배경 없는 글씨 + 얇은 밑줄(#wc-world-interact-link)만 표시, 탭하면 대화·입장
//   3) 좌측 상단 퀘스트: 박스·알약 버튼 완전 제거, 지역명 바로 아래 밝은 빛글씨 1줄만 표시
//      - 한 번 탭: 자동이동 ON/OFF 토글 (켜지면 금빛 글씨 + 얇은 금빛 밑줄 + '이동 중')
//      - 길게 누르기: 여정의 수첩 열기
//   4) 세리랑 놀기(#btn-drawer-seri-mobile)를 상단 메뉴(≡) 드로어에 통합 (캔버스 위 세리 직접 탭도 유지)
//   5) 플로팅(숨김) 조이스틱 + 톡 탭 이동 병행 유지
//   6) 데스크톱(769px 이상) 레이아웃은 일절 건드리지 않음

(function initMobileOptPatch() {
  if (window.__WC_MOBILE_OPT_INSTALLED__) return;
  window.__WC_MOBILE_OPT_INSTALLED__ = true;

  const STYLE_ID = 'wc-mobile-opt-style';

  function injectMobileStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #wc-mobile-touch-hint,
      #wc-world-interact-link,
      #wc-float-joy,
      #wc-mob-nb-close {
        display: none;
      }

      @media (max-width: 768px), (max-height: 520px) and (orientation: landscape) {
        /* ── 1. 상단 좌/우 HUD: 지역명 잘림 완전 해소 + iOS 안전 영역 ── */
        #hud-top-left {
          top: calc(8px + env(safe-area-inset-top, 0px)) !important;
          left: 10px !important;
          max-width: calc(100vw - 108px) !important;
          gap: 3px !important;
        }
        #game-container .region-title {
          font-size: clamp(15px, 4.3vw, 18.5px) !important;
          letter-spacing: 0.02em !important;
          white-space: nowrap !important;
          overflow: visible !important;
          text-overflow: clip !important;
          max-width: none !important;
          line-height: 1.2 !important;
        }
        #hud-top-right {
          top: calc(8px + env(safe-area-inset-top, 0px)) !important;
          right: 10px !important;
          gap: 5px !important;
        }

        /* ── 2. 기존 모바일 상단 퀵버튼·하단 바·미니맵·랜드마크·줌 숨김 ── */
        #mobile-touch-pad,
        #wc-interact-bar,
        #wc-mobile-dock,
        #hud-minimap-wrap,
        .rpg-minimap-block .minimap-row,
        #nav-landmark-box,
        #hud-zoom-ctrl {
          display: none !important;
        }
        #hud-top-left #minimap-wrap {
          display: block !important;
          width: auto !important;
          max-width: calc(100vw - 108px) !important;
          margin-top: 2px !important;
        }

        /* ── 3. 퀘스트 1안: 순수 빛글씨 1줄 (박스·알약 버튼 0개, 1탭 자동이동) ── */
        #hud-top-left #btn-quest-bar.quest-status-bar {
          position: relative !important;
          width: auto !important;
          max-width: calc(100vw - 108px) !important;
          min-height: 0 !important;
          max-height: none !important;
          margin-top: 2px !important;
          padding: 2px 0 4px 2px !important;
          background: transparent !important;
          background-image: none !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          filter: none !important;
          overflow: visible !important;
          cursor: pointer !important;
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-head,
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-caret,
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-entry:not(:first-child),
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-detail,
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-open-nb {
          display: none !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar #wc-quest-scroll-list {
          display: inline-flex !important;
          flex-direction: row !important;
          align-items: center !important;
          width: auto !important;
          max-width: 100% !important;
          gap: 0 !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-entry:first-child {
          display: inline-flex !important;
          max-width: 100% !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-item.main {
          display: inline-flex !important;
          align-items: center !important;
          gap: 5px !important;
          max-width: 100% !important;
          padding: 3px 2px 3px 0 !important;
          border-radius: 0 !important;
          border-bottom: 1.3px solid transparent !important;
          background: transparent !important;
          color: #fffdf6 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          font-size: 12.5px !important;
          font-weight: 700 !important;
          line-height: 1.3 !important;
          letter-spacing: 0.01em !important;
          text-shadow:
            0 1px 3px rgba(10, 6, 22, 0.98),
            0 2px 10px rgba(10, 6, 22, 0.92),
            0 0 2px rgba(10, 6, 22, 0.95) !important;
          transition: color 0.16s ease, border-color 0.16s ease, opacity 0.12s ease !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-item.main:hover {
          background: transparent !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar:active .wc-qs-item.main {
          opacity: 0.78 !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-item.main .wc-qs-mark {
          color: #f6dc9c !important;
          font-size: 12.5px !important;
          line-height: 1.2 !important;
          flex-shrink: 0 !important;
          text-shadow:
            0 1px 3px rgba(10, 6, 22, 0.98),
            0 0 8px rgba(246, 220, 156, 0.72) !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-label {
          flex: 0 1 auto !important;
          min-width: 0 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-main-text {
          color: inherit !important;
          text-decoration: none !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar .wc-qs-item.main::after {
          content: '›';
          color: rgba(255, 244, 214, 0.85);
          font-size: 13px;
          font-weight: 700;
          line-height: 1;
          margin-left: 1px;
          flex-shrink: 0;
        }

        /* 자동이동 ON 상태: 금빛 글씨 + 얇은 금빛 밑줄 + ➤ 아이콘 */
        #hud-top-left #btn-quest-bar.quest-status-bar.wc-auto-on .wc-qs-item.main {
          color: #ffe8a8 !important;
          border-bottom-color: rgba(255, 232, 168, 0.92) !important;
          text-shadow:
            0 1px 3px rgba(10, 6, 22, 0.98),
            0 2px 10px rgba(10, 6, 22, 0.92),
            0 0 12px rgba(255, 232, 168, 0.42) !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar.wc-auto-on .wc-qs-item.main .wc-qs-mark {
          font-size: 0 !important;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar.wc-auto-on .wc-qs-item.main .wc-qs-mark::before {
          content: '➤';
          font-size: 11px;
          color: #ffe8a8;
        }
        #hud-top-left #btn-quest-bar.quest-status-bar.wc-auto-on .wc-qs-item.main::after {
          content: '· 이동 중';
          color: #ffe8a8;
          font-size: 11px;
          margin-left: 4px;
        }

        /* ── 4. 인접 대상 위 무배경 글씨 + 얇은 밑줄 상호작용 링크 (#wc-world-interact-link) ── */
        @keyframes wcWilFloat {
          0%, 100% { transform: translate(-50%, -100%) translateY(0px); }
          50% { transform: translate(-50%, -100%) translateY(-3px); }
        }
        #wc-world-interact-link {
          position: fixed !important;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -100%);
          z-index: 44 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          min-height: 44px !important;
          padding: 10px 14px !important;
          border: none !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          cursor: pointer !important;
          pointer-events: none;
          opacity: 0;
          max-width: calc(100vw - 32px) !important;
          -webkit-tap-highlight-color: transparent;
          transition: opacity 0.16s ease !important;
        }
        #wc-world-interact-link.show {
          opacity: 1 !important;
          pointer-events: auto !important;
          animation: wcWilFloat 2.6s ease-in-out infinite;
        }
        #wc-world-interact-link:active .wc-wil-text {
          color: #ffe8a8 !important;
          border-bottom-color: #ffe8a8 !important;
        }
        #wc-world-interact-link .wc-wil-text {
          display: inline-block !important;
          padding: 0 3px 3px !important;
          border-bottom: 1.6px solid rgba(255, 232, 168, 0.94) !important;
          color: #fffdf6 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          font-size: 13.5px !important;
          font-weight: 700 !important;
          letter-spacing: 0.02em !important;
          line-height: 1.25 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          max-width: calc(100vw - 64px) !important;
          text-shadow:
            0 1px 3px rgba(12, 7, 26, 0.98),
            0 2px 10px rgba(12, 7, 26, 0.88),
            0 0 14px rgba(255, 232, 174, 0.36) !important;
          filter: drop-shadow(0 1px 4px rgba(12, 7, 26, 0.72));
        }

        /* ── 5. 플로팅(숨김) 조이스틱 (#wc-float-joy) ── */
        #wc-float-joy {
          position: fixed !important;
          left: 0;
          top: 0;
          width: 98px !important;
          height: 98px !important;
          margin-left: -49px !important;
          margin-top: -49px !important;
          border-radius: 50% !important;
          background: radial-gradient(circle, rgba(255, 250, 240, 0.16) 0%, rgba(44, 32, 68, 0.30) 100%) !important;
          border: 1.8px solid rgba(255, 234, 180, 0.68) !important;
          box-shadow: 0 6px 20px rgba(20, 14, 38, 0.28), inset 0 0 12px rgba(255, 244, 214, 0.24) !important;
          pointer-events: none !important;
          z-index: 43 !important;
          display: block !important;
          opacity: 0;
          transform: scale(0.86);
          transition: opacity 0.14s ease, transform 0.14s ease;
        }
        #wc-float-joy.active {
          opacity: 1 !important;
          transform: scale(1) !important;
        }
        #wc-float-joy-knob {
          position: absolute !important;
          left: 50%;
          top: 50%;
          width: 40px !important;
          height: 40px !important;
          margin-left: -20px !important;
          margin-top: -20px !important;
          border-radius: 50% !important;
          background: radial-gradient(circle at 35% 30%, #fffdf8 0%, #f5e2ba 65%, #dfc088 100%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.90) !important;
          box-shadow: 0 4px 12px rgba(26, 18, 44, 0.36) !important;
          will-change: transform;
        }

        /* ── 6. 첫 접속 터치 힌트 ── */
        #wc-mobile-touch-hint {
          position: fixed !important;
          left: 50% !important;
          bottom: calc(20px + env(safe-area-inset-bottom, 0px)) !important;
          transform: translateX(-50%) !important;
          z-index: 41 !important;
          display: inline-flex !important;
          align-items: center !important;
          padding: 6px 13px !important;
          border-radius: 999px !important;
          background: rgba(30, 22, 48, 0.80) !important;
          border: 1px solid rgba(246, 220, 156, 0.45) !important;
          color: #fffaf0 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          font-size: 11.5px !important;
          white-space: nowrap !important;
          pointer-events: none !important;
          opacity: 0;
          transition: opacity 0.35s ease !important;
        }
        #wc-mobile-touch-hint.show {
          opacity: 1 !important;
        }

        /* ── 7. 모달·드로어·세리랑 놀기 바 안전 영역 정렬 ── */
        #rpg-menu-drawer {
          top: calc(52px + env(safe-area-inset-top, 0px)) !important;
          right: 10px !important;
          width: min(260px, calc(100vw - 20px)) !important;
          max-height: calc(100vh - 88px - env(safe-area-inset-top, 0px)) !important;
        }
        #rpg-menu-drawer #btn-drawer-seri-mobile {
          display: flex !important;
        }
        #citymap-modal .modal-card,
        #worldmap-modal .modal-card {
          width: calc(100vw - 16px) !important;
          max-width: calc(100vw - 16px) !important;
          max-height: calc(100vh - 24px - env(safe-area-inset-top, 0px)) !important;
          padding: 16px 14px !important;
          border-radius: 16px !important;
          overflow-y: auto !important;
        }
        /* 여정의 수첩(#notebook-modal): 모바일 세로 배치 + 상단 아이콘 탭 1줄 정렬 + 닫기 버튼 */
        #notebook-modal .modal-card {
          width: calc(100vw - 20px) !important;
          max-width: calc(100vw - 20px) !important;
          height: calc(100dvh - 36px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)) !important;
          max-height: 88dvh !important;
          padding: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          overflow: visible !important;
          display: flex !important;
          flex-direction: column !important;
        }
        #notebook-modal .wc-book-shell {
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          width: 100% !important;
          height: 100% !important;
          min-height: 0 !important;
          gap: 8px !important;
        }
        #notebook-modal .wc-bookmark-rail {
          position: static !important;
          top: auto !important;
          right: auto !important;
          order: -1 !important;
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 6px !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          flex-shrink: 0 !important;
        }
        #notebook-modal .wc-jtab {
          flex: 1 1 0 !important;
          width: auto !important;
          min-width: 0 !important;
          height: 44px !important;
          padding: 0 4px !important;
          border-radius: 10px !important;
          border: 1px solid rgba(182, 152, 108, 0.56) !important;
          transform: none !important;
        }
        #notebook-modal .wc-jtab.active {
          transform: translateY(-2px) !important;
        }
        #notebook-modal .wc-jtab .jt-img {
          width: 26px !important;
          height: 26px !important;
        }
        #notebook-modal .wc-jtab[data-tooltip]::after {
          display: none !important;
        }
        #notebook-modal .wc-book-frame {
          flex: 1 1 auto !important;
          width: 100% !important;
          height: auto !important;
          min-width: 0 !important;
          min-height: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          grid-template-columns: none !important;
          padding: 16px 15px 14px !important;
          box-sizing: border-box !important;
          background: linear-gradient(160deg, #fcf9ff, #f5f0fb) !important;
          border: 1px solid rgba(182, 152, 108, 0.55) !important;
          border-radius: 14px !important;
          overflow: hidden !important;
        }
        #notebook-modal .wc-book-left {
          display: none !important;
        }
        #notebook-modal .wc-jpage-right {
          flex: 1 1 auto !important;
          width: 100% !important;
          min-width: 0 !important;
          min-height: 0 !important;
          padding: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          overflow: hidden !important;
        }
        #notebook-modal .wc-j-right-head {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
          padding: 0 0 10px !important;
          margin-bottom: 10px !important;
          flex-shrink: 0 !important;
        }
        #notebook-modal .wc-j-right-title {
          font-size: 16.5px !important;
          white-space: nowrap !important;
        }
        #notebook-modal .wc-j-right-note {
          font-size: 11px !important;
          flex: 1 1 auto !important;
          text-align: right !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }
        #wc-mob-nb-close {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 30px !important;
          height: 30px !important;
          margin-left: 4px !important;
          padding: 0 !important;
          border-radius: 50% !important;
          border: 1px solid rgba(176, 150, 114, 0.45) !important;
          background: rgba(255, 253, 248, 0.90) !important;
          color: #463a62 !important;
          flex-shrink: 0 !important;
          cursor: pointer !important;
        }
        #wc-mob-nb-close svg {
          width: 15px !important;
          height: 15px !important;
          stroke: currentColor !important;
          stroke-width: 2 !important;
          stroke-linecap: round !important;
          fill: none !important;
        }
        #notebook-modal #notebook-list {
          flex: 1 1 auto !important;
          width: 100% !important;
          min-height: 0 !important;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
        }
        #seri-care-bar {
          bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function isMobileViewport() {
    return !!(
      window.matchMedia &&
      (window.matchMedia('(max-width: 768px)').matches ||
        window.matchMedia('(max-height: 520px) and (orientation: landscape)').matches)
    );
  }

  function getGame() {
    return window.gameInstance || window.game || null;
  }

  function isTitleVisible() {
    const ts = document.getElementById('title-screen');
    return !!(ts && ts.style.display !== 'none' && getComputedStyle(ts).display !== 'none');
  }

  function isOverlayBlocking() {
    const g = getGame();
    return !!(
      isTitleVisible() ||
      (g && (g.dialogueState || g.synthOpen)) ||
      document.querySelector('#dialogue-box.open') ||
      document.querySelector('.modal-backdrop.open') ||
      document.querySelector('.modal.open') ||
      document.querySelector('#rpg-menu-drawer.open') ||
      document.querySelector('#seri-care-bar.open')
    );
  }

  function triggerAutoMove() {
    const g = getGame();
    const origAuto = document.getElementById('mtp-btn-auto');
    if (origAuto) {
      origAuto.click();
    } else if (g && typeof g.startAutoMove === 'function') {
      g.startAutoMove();
    }
  }

  // 모바일 퀘스트 1안:
  // - 한 번 탭: 자동이동 ON/OFF 토글
  // - 길게 누르기(480ms): 여정의 수첩 열기
  function bindMobileQuestTapAndLongPress() {
    if (window.__WC_MOB_QUEST_CAPTURE_BOUND__) return;
    window.__WC_MOB_QUEST_CAPTURE_BOUND__ = true;

    let pressTimer = null;
    let longPressed = false;

    const clearPress = () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    };

    document.addEventListener('touchstart', (e) => {
      if (!isMobileViewport()) return;
      const bar = e.target && e.target.closest && e.target.closest('#btn-quest-bar, .quest-status-bar');
      if (!bar) return;
      longPressed = false;
      clearPress();
      pressTimer = setTimeout(() => {
        longPressed = true;
        pressTimer = null;
        const g = getGame();
        if (g && typeof g.openNotebookModal === 'function') {
          g.openNotebookModal('story');
        }
      }, 480);
    }, { passive: true, capture: true });

    document.addEventListener('touchmove', clearPress, { passive: true, capture: true });
    document.addEventListener('touchcancel', clearPress, { passive: true, capture: true });
    document.addEventListener('touchend', clearPress, { passive: true, capture: true });

    document.addEventListener('click', (e) => {
      if (!isMobileViewport()) return;
      const bar = e.target && e.target.closest && e.target.closest('#btn-quest-bar, .quest-status-bar');
      if (!bar) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (longPressed) {
        longPressed = false;
        return;
      }
      triggerAutoMove();
      syncMobileQuestAutoState();
    }, true);
  }

  function syncMobileQuestAutoState() {
    const bar = document.getElementById('btn-quest-bar') || document.querySelector('.quest-status-bar');
    if (!bar) return;
    const origAuto = document.getElementById('mtp-btn-auto');
    const g = getGame();
    const isOn = !!(
      (origAuto && origAuto.classList.contains('active')) ||
      (g && g._autoMoveActive)
    );
    bar.classList.toggle('wc-auto-on', isOn);
    bar.setAttribute('aria-pressed', isOn ? 'true' : 'false');
  }

  // 상단 메뉴(≡) 드로어에 '세리랑 놀기' 항목 추가 (모바일 전용)
  function installSeriDrawerMenuItem() {
    const drawer = document.getElementById('rpg-menu-drawer');
    if (!drawer) return;

    let btn = document.getElementById('btn-drawer-seri-mobile');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'btn-drawer-seri-mobile';
      btn.className = 'drawer-item mobile-only-drawer-item';
      btn.innerHTML =
        '<span class="wc-drawer-ico" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="7" cy="9.5" r="1.8"/><circle cx="10.5" cy="6.2" r="1.8"/><circle cx="14.8" cy="6.8" r="1.8"/><circle cx="17.8" cy="10.2" r="1.7"/>' +
        '<path d="M7.5 16.2c0-2.4 2-4.2 4.5-4.2s4.5 1.8 4.5 4.2c0 1.6-1.2 2.6-2.8 2.6-.7 0-1.2-.2-1.7-.2s-1 .2-1.7.2c-1.6 0-2.8-1-2.8-2.6z"/>' +
        '</svg></span><span class="wc-drawer-lbl">세리랑 놀기</span>';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        drawer.classList.remove('open');
        const careBar = document.getElementById('seri-care-bar');
        if (careBar) {
          careBar.classList.add('open');
        } else {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', code: 'KeyF', bubbles: true }));
        }
      });
    }

    const grpJournal = document.getElementById('menu-grp-journal');
    const journalBtn = document.getElementById('btn-drawer-journal');
    if (grpJournal) {
      if (btn.parentNode !== grpJournal) {
        if (journalBtn && journalBtn.nextSibling) {
          grpJournal.insertBefore(btn, journalBtn.nextSibling);
        } else {
          grpJournal.appendChild(btn);
        }
      }
    } else if (btn.parentNode !== drawer) {
      drawer.insertBefore(btn, drawer.firstChild);
    }
  }

  // 인접 대상 위 무배경 글씨 + 얇은 밑줄 상호작용 링크
  function cleanInteractLabel(raw) {
    return String(raw || '')
      .replace(/^[→↓↑←🌀🔒📦💎💬✨🐾]+\s*/g, '')
      .replace(/\[E\]\s*/g, '')
      .replace(/^[📦💎💬✨🐾]+\s*/g, '')
      .trim();
  }

  function resolveNearbyTarget(game) {
    if (!game) return null;
    if (game._activeSparkleErrand) {
      const er = game._activeSparkleErrand;
      const wx = typeof er.targetX === 'number' ? er.targetX : (game.player ? game.player.x : 0);
      const wy = typeof er.targetY === 'number' ? er.targetY : (game.player ? game.player.y : 0);
      return {
        label: `${er.targetName}에게 전하기`,
        x: wx,
        y: wy,
        offsetY: 96
      };
    }
    if (game._activeArchiveItem && game._activeArchiveErrand) {
      const it = game._activeArchiveItem;
      return {
        label: `${game._activeArchiveErrand.itemName} 줍기`,
        x: typeof it.x === 'number' ? it.x : (game.player ? game.player.x : 0),
        y: typeof it.y === 'number' ? it.y : (game.player ? game.player.y : 0),
        offsetY: 54
      };
    }
    if (game._activeAskErrand) {
      const er = game._activeAskErrand;
      return {
        label: `${er.targetName}의 부탁 듣기`,
        x: typeof er.x === 'number' ? er.x : (game.player ? game.player.x : 0),
        y: typeof er.y === 'number' ? er.y : (game.player ? game.player.y : 0),
        offsetY: 96
      };
    }
    if (game.activeClue) {
      return {
        label: '세리가 찾은 단서 줍기',
        x: game.activeClue.x,
        y: game.activeClue.y,
        offsetY: 52
      };
    }
    if (game.activeInteractable) {
      const it = game.activeInteractable;
      const lbl = cleanInteractLabel(it.prompt || it.label || it.name || '대화 · 입장');
      if (!lbl) return null;
      return {
        label: lbl,
        x: it.x,
        y: it.y,
        offsetY: it.type === 'npc' ? 104 : 88
      };
    }
    return null;
  }

  function installWorldInteractLink() {
    if (document.getElementById('wc-world-interact-link')) return;
    const link = document.createElement('button');
    link.type = 'button';
    link.id = 'wc-world-interact-link';
    link.innerHTML = '<span class="wc-wil-text"></span>';
    const textEl = link.querySelector('.wc-wil-text');

    const fireInteract = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const g = getGame();
      if (g && typeof g.tryInteract === 'function') {
        g.tryInteract();
      } else {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', code: 'KeyE', bubbles: true }));
      }
    };

    link.addEventListener('touchstart', (e) => {
      e.stopPropagation();
    }, { passive: true });
    link.addEventListener('click', fireInteract);
    document.body.appendChild(link);

    let lastLabel = '';
    function tick() {
      if (isMobileViewport() && !isOverlayBlocking()) {
        const g = getGame();
        const tgt = resolveNearbyTarget(g);
        if (tgt && typeof tgt.x === 'number' && typeof tgt.y === 'number') {
          const canvas = document.getElementById('game-canvas') || (g && g.canvas);
          if (canvas) {
            const rect = canvas.getBoundingClientRect();
            const cam = (g && g.camera) || { x: 0, y: 0, zoom: 1 };
            const zoom = cam.zoom || 1;
            const scaleX = rect.width / ((g && g.viewWidth) || rect.width || 1);
            const scaleY = rect.height / ((g && g.viewHeight) || rect.height || 1);
            const rawX = rect.left + (tgt.x - cam.x) * zoom * scaleX;
            const rawY = rect.top + (tgt.y - cam.y) * zoom * scaleY - (tgt.offsetY || 90) * zoom * scaleY;

            const vw = window.innerWidth || 390;
            const vh = window.innerHeight || 844;
            const clampedX = Math.max(84, Math.min(vw - 84, rawX));
            const clampedY = Math.max(106, Math.min(vh - 32, rawY));

            link.style.left = `${clampedX.toFixed(1)}px`;
            link.style.top = `${clampedY.toFixed(1)}px`;
            if (tgt.label !== lastLabel) {
              lastLabel = tgt.label;
              textEl.textContent = tgt.label;
            }
            link.classList.add('show');
          }
        } else {
          link.classList.remove('show');
        }
      } else {
        link.classList.remove('show');
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function installFloatingJoystick() {
    if (document.getElementById('wc-float-joy')) return;
    const joy = document.createElement('div');
    joy.id = 'wc-float-joy';
    joy.innerHTML = '<div id="wc-float-joy-knob"></div>';
    document.body.appendChild(joy);
    const knob = document.getElementById('wc-float-joy-knob');

    const ACTIVATE_DIST = 14;
    const MAX_RADIUS = 36;
    const DEADZONE = 0.28;

    let touchId = null;
    let originX = 0;
    let originY = 0;
    let active = false;
    const held = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false };

    function setVirtualKey(key, pressed) {
      if (held[key] === pressed) return;
      held[key] = pressed;
      const g = getGame();
      if (g && g.keys) {
        g.keys[key] = pressed;
      }
      window.dispatchEvent(new KeyboardEvent(pressed ? 'keydown' : 'keyup', { key, bubbles: true }));
    }

    function releaseAll() {
      setVirtualKey('ArrowLeft', false);
      setVirtualKey('ArrowRight', false);
      setVirtualKey('ArrowUp', false);
      setVirtualKey('ArrowDown', false);
      active = false;
      window.__wcFloatJoyActive = false;
      touchId = null;
      joy.classList.remove('active');
      if (knob) knob.style.transform = 'translate3d(0px, 0px, 0)';
    }

    function isCanvasTouch(target) {
      if (!target) return false;
      if (target.tagName === 'CANVAS') return true;
      return !target.closest('#hud-top-left, #hud-top-right, #wc-world-interact-link, #dialogue-box, #seri-care-bar, #rpg-menu-drawer, .modal-card, button, a, input, select');
    }

    window.addEventListener('touchstart', (e) => {
      if (!isMobileViewport() || isOverlayBlocking()) {
        if (active) releaseAll();
        return;
      }
      if (e.touches.length !== 1) {
        if (active) releaseAll();
        return;
      }
      if (!isCanvasTouch(e.target)) return;
      const t = e.touches[0];
      touchId = t.identifier;
      originX = t.clientX;
      originY = t.clientY;
      active = false;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (touchId === null) return;
      if (e.touches.length !== 1 || isOverlayBlocking()) {
        releaseAll();
        return;
      }
      let t = null;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === touchId) {
          t = e.touches[i];
          break;
        }
      }
      if (!t) return;

      const dx = t.clientX - originX;
      const dy = t.clientY - originY;
      const dist = Math.hypot(dx, dy);

      if (!active) {
        if (dist < ACTIVATE_DIST) return;
        active = true;
        window.__wcFloatJoyActive = true;
        joy.style.left = `${originX}px`;
        joy.style.top = `${originY}px`;
        joy.classList.add('active');
        // 자동이동이 켜져 있으면 수동 조작으로 자연스럽게 전환
        const origAuto = document.getElementById('mtp-btn-auto');
        if (origAuto && origAuto.classList.contains('active')) {
          origAuto.click();
        }
      }

      const clamped = Math.min(MAX_RADIUS, dist);
      const angle = Math.atan2(dy, dx);
      const kx = Math.cos(angle) * clamped;
      const ky = Math.sin(angle) * clamped;
      if (knob) knob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;

      const nx = kx / MAX_RADIUS;
      const ny = ky / MAX_RADIUS;
      setVirtualKey('ArrowLeft', nx < -DEADZONE);
      setVirtualKey('ArrowRight', nx > DEADZONE);
      setVirtualKey('ArrowUp', ny < -DEADZONE);
      setVirtualKey('ArrowDown', ny > DEADZONE);
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          releaseAll();
          break;
        }
      }
    }, { passive: true });

    window.addEventListener('touchcancel', releaseAll, { passive: true });
    window.addEventListener('blur', releaseAll);
  }

  function showOneTimeTouchHint() {
    if (!isMobileViewport()) return;
    try {
      if (sessionStorage.getItem('wc_mob_hint_shown_v4')) return;
      sessionStorage.setItem('wc_mob_hint_shown_v4', '1');
    } catch (_) {}
    const hint = document.createElement('div');
    hint.id = 'wc-mobile-touch-hint';
    hint.textContent = '퀘스트 글씨를 탭하면 자동이동 · 가까워진 글씨로 대화';
    document.body.appendChild(hint);
    setTimeout(() => hint.classList.add('show'), 600);
    setTimeout(() => hint.classList.remove('show'), 4600);
    setTimeout(() => hint.remove(), 5200);
  }

  // 모바일 여정의 수첩 우측 상단 닫기(✕) 버튼 추가
  function installMobileNotebookCloseBtn() {
    const head = document.querySelector('#notebook-modal .wc-j-right-head');
    if (!head || document.getElementById('wc-mob-nb-close')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wc-mob-nb-close';
    btn.setAttribute('aria-label', '닫기');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const nb = document.getElementById('notebook-modal');
      if (nb) nb.classList.remove('open');
      if (window.gameTurntable) try { window.gameTurntable.stop(); } catch (_) {}
    });
    head.appendChild(btn);
  }

  function boot() {
    injectMobileStyles();
    bindMobileQuestTapAndLongPress();
    installSeriDrawerMenuItem();
    installMobileNotebookCloseBtn();
    installWorldInteractLink();
    installFloatingJoystick();
    showOneTimeTouchHint();

    setTimeout(() => {
      installSeriDrawerMenuItem();
      installMobileNotebookCloseBtn();
      syncMobileQuestAutoState();
    }, 650);
    setTimeout(() => {
      installSeriDrawerMenuItem();
      installMobileNotebookCloseBtn();
      syncMobileQuestAutoState();
    }, 1600);

    setInterval(() => {
      if (!isMobileViewport()) return;
      syncMobileQuestAutoState();
    }, 220);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
