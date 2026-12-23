// 《우리 주인 데뷔시키기》 모바일 전용 UI/UX 최적화 패치 (engine/mobile_opt_patch.js)
// - 시안 F (하단 완전 제로 HUD):
//   1) 하단 고정 버튼 독(#wc-mobile-dock) 완전 제거 → 화면 하단 100% 개방
//   2) 상호작용 대상 인접 시 대상 바로 위에 배경 없는 글씨 + 얇은 밑줄(#wc-world-interact-link)만 표시, 탭하면 대화·입장
//   3) 자동이동 버튼(#wc-mobile-quest-auto)을 좌측 상단 퀘스트 카드 헤더에 통합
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
      #wc-mobile-quest-bar-head,
      #wc-world-interact-link,
      #wc-float-joy {
        display: none;
      }

      @media (max-width: 768px) {
        /* ── 1. 상단 좌/우 HUD: 지역명 잘림 완전 해소 + iOS 안전 영역 ── */
        #hud-top-left {
          top: calc(8px + env(safe-area-inset-top, 0px)) !important;
          left: 10px !important;
          max-width: calc(100vw - 118px) !important;
          gap: 6px !important;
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
        .rpg-minimap-block,
        #nav-landmark-box,
        #hud-zoom-ctrl {
          display: none !important;
        }

        /* ── 3. 퀘스트 카드: 접이식 크림 미니 카드 + 자동이동 버튼 내장 ── */
        #btn-quest-bar,
        .quest-status-bar {
          position: relative !important;
          width: min(268px, calc(100vw - 24px)) !important;
          min-height: 0 !important;
          max-height: none !important;
          margin-top: 4px !important;
          padding: 7px 10px 8px !important;
          background: linear-gradient(180deg, rgba(255, 252, 246, 0.92) 0%, rgba(248, 242, 252, 0.90) 100%) !important;
          background-image: none !important;
          border: 1.5px solid rgba(196, 170, 130, 0.72) !important;
          border-radius: 13px !important;
          box-shadow: 0 6px 18px rgba(34, 24, 54, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.92) !important;
          backdrop-filter: blur(8px) !important;
          -webkit-backdrop-filter: blur(8px) !important;
          overflow: hidden !important;
        }
        #btn-quest-bar .wc-qs-head {
          display: none !important;
        }
        #wc-mobile-quest-bar-head {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 6px !important;
          width: 100% !important;
          padding-bottom: 5px !important;
          margin-bottom: 4px !important;
          border-bottom: 1px solid rgba(186, 160, 120, 0.30) !important;
        }
        #wc-mobile-quest-bar-head .wcmq-title {
          font-family: 'Cormorant Garamond', 'HeirofLight', serif !important;
          font-size: 10.5px !important;
          font-weight: 700 !important;
          letter-spacing: 0.18em !important;
          color: #82623a !important;
          text-transform: uppercase !important;
        }
        #wc-mobile-quest-bar-head .wcmq-actions {
          display: inline-flex !important;
          align-items: center !important;
          gap: 4px !important;
        }
        #wc-mobile-quest-auto {
          display: inline-flex !important;
          align-items: center !important;
          gap: 4px !important;
          padding: 3px 8px !important;
          border-radius: 999px !important;
          border: 1px solid rgba(146, 118, 206, 0.55) !important;
          background: linear-gradient(180deg, #f6f1ff 0%, #ebe1ff 100%) !important;
          color: #4b3185 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          font-size: 10.5px !important;
          font-weight: 700 !important;
          line-height: 1.1 !important;
          cursor: pointer !important;
          -webkit-tap-highlight-color: transparent;
          transition: transform 0.12s ease, background 0.16s ease, border-color 0.16s ease, color 0.16s ease !important;
        }
        #wc-mobile-quest-auto:active {
          transform: scale(0.94) !important;
        }
        #wc-mobile-quest-auto svg {
          width: 11px !important;
          height: 11px !important;
          stroke: currentColor !important;
          fill: none !important;
          stroke-width: 2.1 !important;
          stroke-linecap: round !important;
          stroke-linejoin: round !important;
        }
        #wc-mobile-quest-auto.active {
          background: linear-gradient(180deg, #7f64c4 0%, #6548ad 100%) !important;
          border-color: #543898 !important;
          color: #fffdf8 !important;
          box-shadow: 0 2px 8px rgba(101, 72, 173, 0.34) !important;
        }
        #wc-mobile-quest-toggle {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 3px 7px !important;
          border-radius: 999px !important;
          border: 1px solid rgba(186, 160, 120, 0.48) !important;
          background: rgba(255, 255, 255, 0.80) !important;
          color: #6b5030 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          font-size: 10.5px !important;
          font-weight: 700 !important;
          line-height: 1.1 !important;
          cursor: pointer !important;
          -webkit-tap-highlight-color: transparent;
        }
        #btn-quest-bar.wc-mob-collapsed .wc-qs-entry:not(:first-child),
        #btn-quest-bar.wc-mob-collapsed .wc-qs-detail,
        #btn-quest-bar.wc-mob-collapsed .wc-qs-open-nb {
          display: none !important;
        }
        #btn-quest-bar .wc-qs-item {
          font-size: 12px !important;
          line-height: 1.38 !important;
          padding: 2px 2px !important;
          color: #2b2140 !important;
        }
        #btn-quest-bar .wc-qs-detail {
          font-size: 11.5px !important;
          line-height: 1.45 !important;
          color: #463a60 !important;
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
        #worldmap-modal .modal-card,
        #notebook-modal .modal-card {
          width: calc(100vw - 16px) !important;
          max-width: calc(100vw - 16px) !important;
          max-height: calc(100vh - 24px - env(safe-area-inset-top, 0px)) !important;
          padding: 16px 14px !important;
          border-radius: 16px !important;
          overflow-y: auto !important;
        }
        #seri-care-bar {
          bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function isMobileViewport() {
    return window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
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

  function installMobileQuestHeader() {
    const bar = document.getElementById('btn-quest-bar') || document.querySelector('.quest-status-bar');
    if (!bar) return;
    if (isMobileViewport() && !bar.dataset.wcMobInit) {
      bar.dataset.wcMobInit = '1';
      bar.classList.add('wc-mob-collapsed');
    }

    let head = document.getElementById('wc-mobile-quest-bar-head');
    if (!head) {
      head = document.createElement('div');
      head.id = 'wc-mobile-quest-bar-head';
      head.innerHTML = `
        <span class="wcmq-title">QUEST</span>
        <span class="wcmq-actions">
          <button type="button" id="wc-mobile-quest-auto" aria-pressed="false">
            <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
            <span id="wc-mobile-quest-auto-lbl">자동이동</span>
          </button>
          <button type="button" id="wc-mobile-quest-toggle">펼치기 ▾</button>
        </span>
      `;
      bar.insertBefore(head, bar.firstChild);
    }

    const toggleBtn = document.getElementById('wc-mobile-quest-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = bar.classList.contains('wc-mob-collapsed') ? '펼치기 ▾' : '접기 ▴';
    }
  }

  // 캡처 단계에서 퀘스트 헤더의 자동이동 / 펼치기 버튼 클릭을 가로채
  // ui_watercolor_minimal_patch.js의 bar 캡처 리스너에 막히지 않도록 보장
  function bindMobileQuestHeaderCapture() {
    if (window.__WC_MOB_QUEST_CAPTURE_BOUND__) return;
    window.__WC_MOB_QUEST_CAPTURE_BOUND__ = true;

    document.addEventListener('click', (e) => {
      if (!isMobileViewport()) return;
      const autoBtn = e.target && e.target.closest && e.target.closest('#wc-mobile-quest-auto');
      if (autoBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        triggerAutoMove();
        syncMobileQuestAutoState();
        return;
      }
      const togBtn = e.target && e.target.closest && e.target.closest('#wc-mobile-quest-toggle');
      if (togBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const bar = document.getElementById('btn-quest-bar') || document.querySelector('.quest-status-bar');
        if (bar) {
          bar.classList.toggle('wc-mob-collapsed');
          togBtn.textContent = bar.classList.contains('wc-mob-collapsed') ? '펼치기 ▾' : '접기 ▴';
        }
      }
    }, true);
  }

  function syncMobileQuestAutoState() {
    const autoBtn = document.getElementById('wc-mobile-quest-auto');
    const autoLbl = document.getElementById('wc-mobile-quest-auto-lbl');
    if (!autoBtn || !autoLbl) return;
    const origAuto = document.getElementById('mtp-btn-auto');
    const g = getGame();
    const isOn = !!(
      (origAuto && origAuto.classList.contains('active')) ||
      (g && g._autoMoveActive)
    );
    autoBtn.classList.toggle('active', isOn);
    autoBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    autoLbl.textContent = isOn ? '이동 중' : '자동이동';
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
      if (sessionStorage.getItem('wc_mob_hint_shown_v3')) return;
      sessionStorage.setItem('wc_mob_hint_shown_v3', '1');
    } catch (_) {}
    const hint = document.createElement('div');
    hint.id = 'wc-mobile-touch-hint';
    hint.textContent = '화면을 탭해 이동 · 가까워진 글씨를 눌러 대화';
    document.body.appendChild(hint);
    setTimeout(() => hint.classList.add('show'), 600);
    setTimeout(() => hint.classList.remove('show'), 4600);
    setTimeout(() => hint.remove(), 5200);
  }

  function boot() {
    injectMobileStyles();
    bindMobileQuestHeaderCapture();
    installMobileQuestHeader();
    installSeriDrawerMenuItem();
    installWorldInteractLink();
    installFloatingJoystick();
    showOneTimeTouchHint();

    setTimeout(() => {
      installMobileQuestHeader();
      installSeriDrawerMenuItem();
    }, 650);
    setTimeout(() => {
      installMobileQuestHeader();
      installSeriDrawerMenuItem();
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
