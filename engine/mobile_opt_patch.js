// 《우리 주인 데뷔시키기》 모바일 전용 UI/UX 최적화 패치 (engine/mobile_opt_patch.js)
// - 데스크톱(769px 이상) 레이아웃은 일절 건드리지 않고, 모바일(<= 768px) 화면만 최적화
// - 포함 기능:
//   1) 상단 지역명 잘림('뿌리의 교차') 방지 + iOS safe-area(노치/다이나믹 아일랜드) 여백 확보
//   2) 모래 위 투명 퀘스트 두루마리 → 모바일 전용 접이식 크림 미니 카드
//   3) 기존 우측 상단 밑줄 텍스트(#mobile-touch-pad) → 하단 엄지 전용 5버튼 액션 독으로 통합
//   4) 플로팅(숨김) 조이스틱 + 탭 이동 병행:
//      - 평소엔 화면을 전혀 가리지 않고 숨어 있음
//      - 짧게 톡 탭하면 기존 탭 이동 / 두 번 탭 상호작용 그대로 작동
//      - 꾹 누른 채 드래그하면 손가락 댄 자리에 반투명 조이스틱이 나타나 360도 조작, 손 떼면 사라짐
//      - 두 손가락 핀치 줌 시 자동 해제
//   5) 대화창·세리랑 놀기·수첩·도시지도·메뉴 드로어 모바일 화면 폭 맞춤

(function initMobileOptPatch() {
  if (window.__WC_MOBILE_OPT_INSTALLED__) return;
  window.__WC_MOBILE_OPT_INSTALLED__ = true;

  const STYLE_ID = 'wc-mobile-opt-style';

  function injectMobileStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #wc-mobile-dock,
      #wc-mobile-touch-hint,
      #wc-mobile-quest-toggle,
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

        /* ── 2. 기존 모바일 상단 밑줄 퀵버튼·미니맵·랜드마크·줌 숨김 (하단 독으로 통합) ── */
        #mobile-touch-pad,
        #hud-minimap-wrap,
        .rpg-minimap-block,
        #nav-landmark-box,
        #hud-zoom-ctrl {
          display: none !important;
        }

        /* ── 3. 퀘스트 두루마리 → 모바일 전용 접이식 반투명 크림 미니 카드 ── */
        #btn-quest-bar,
        .quest-status-bar {
          position: relative !important;
          width: min(258px, calc(100vw - 24px)) !important;
          min-height: 0 !important;
          max-height: none !important;
          margin-top: 4px !important;
          padding: 7px 11px 8px !important;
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
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          text-align: left !important;
          font-size: 10px !important;
          letter-spacing: 0.16em !important;
          margin-bottom: 4px !important;
          padding-bottom: 4px !important;
          border-bottom: 1px solid rgba(186, 160, 120, 0.30) !important;
          color: #82623a !important;
        }
        #wc-mobile-quest-toggle {
          display: inline-flex !important;
          align-items: center !important;
          gap: 3px !important;
          padding: 2px 7px !important;
          border-radius: 999px !important;
          border: 1px solid rgba(186, 160, 120, 0.48) !important;
          background: rgba(255, 255, 255, 0.78) !important;
          color: #6b5030 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          font-size: 10.5px !important;
          font-weight: 700 !important;
          letter-spacing: 0 !important;
          cursor: pointer !important;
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

        /* ── 4. 하단 엄지 전용 5버튼 모바일 액션 독 (#wc-mobile-dock) ── */
        #wc-mobile-dock {
          position: fixed !important;
          left: 50% !important;
          bottom: calc(12px + env(safe-area-inset-bottom, 0px)) !important;
          transform: translateX(-50%) !important;
          z-index: 44 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 5px !important;
          width: min(412px, calc(100vw - 18px)) !important;
          padding: 6px 7px !important;
          border-radius: 20px !important;
          background: linear-gradient(180deg, rgba(255, 253, 250, 0.95) 0%, rgba(245, 239, 253, 0.94) 100%) !important;
          border: 1.5px solid rgba(196, 174, 218, 0.72) !important;
          box-shadow:
            0 10px 28px rgba(28, 20, 52, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.96) !important;
          backdrop-filter: blur(12px) !important;
          -webkit-backdrop-filter: blur(12px) !important;
          box-sizing: border-box !important;
          transition: opacity 0.2s ease, transform 0.2s ease !important;
        }
        #wc-mobile-dock .wcmd-btn {
          flex: 1 1 0 !important;
          min-width: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 3px !important;
          padding: 7px 3px 6px !important;
          border-radius: 13px !important;
          border: 1px solid transparent !important;
          background: transparent !important;
          color: #362a52 !important;
          font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif !important;
          font-size: 10.5px !important;
          font-weight: 700 !important;
          line-height: 1.1 !important;
          white-space: nowrap !important;
          cursor: pointer !important;
          -webkit-tap-highlight-color: transparent;
          transition: transform 0.14s ease, background 0.14s ease, border-color 0.14s ease !important;
        }
        #wc-mobile-dock .wcmd-btn:active {
          transform: scale(0.93) !important;
          background: rgba(162, 140, 214, 0.18) !important;
        }
        #wc-mobile-dock .wcmd-btn svg {
          width: 19px !important;
          height: 19px !important;
          stroke: currentColor !important;
          fill: none !important;
          stroke-width: 1.9 !important;
          stroke-linecap: round !important;
          stroke-linejoin: round !important;
        }
        #wc-mobile-dock .wcmd-btn.auto-active {
          background: linear-gradient(180deg, #efe8ff 0%, #dfd2fb 100%) !important;
          border-color: rgba(142, 114, 206, 0.78) !important;
          color: #4b3185 !important;
        }
        #wc-mobile-dock .wcmd-btn.primary-interact {
          background: linear-gradient(180deg, #fff6df 0%, #ffe8b8 100%) !important;
          border-color: rgba(226, 178, 92, 0.78) !important;
          color: #6b4616 !important;
        }
        #wc-mobile-dock .wcmd-btn.primary-interact.ready {
          background: linear-gradient(180deg, #ffe29a 0%, #f5be5c 100%) !important;
          border-color: #d6932c !important;
          color: #4a2d08 !important;
          box-shadow: 0 0 0 2px rgba(245, 190, 92, 0.38), 0 4px 12px rgba(196, 134, 34, 0.34) !important;
        }
        #wc-mobile-dock .wcmd-btn.seri-btn {
          background: linear-gradient(180deg, #fff2f6 0%, #ffe0ea 100%) !important;
          border-color: rgba(236, 164, 184, 0.75) !important;
          color: #7d364b !important;
        }
        #wc-mobile-dock .wcmd-btn.seri-btn svg {
          fill: #ea7896 !important;
          stroke: #cf5c7a !important;
          stroke-width: 1.1 !important;
        }

        /* 대화창·세리랑 놀기·메뉴·모달 열릴 땐 하단 독 자동 숨김 */
        body:has(#dialogue-box.open) #wc-mobile-dock,
        body:has(#seri-care-bar.open) #wc-mobile-dock,
        body:has(#rpg-menu-drawer.open) #wc-mobile-dock,
        body:has(.modal-backdrop.open) #wc-mobile-dock,
        body:has(.modal.open) #wc-mobile-dock {
          opacity: 0 !important;
          pointer-events: none !important;
          transform: translateX(-50%) translateY(16px) !important;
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
          bottom: calc(122px + env(safe-area-inset-bottom, 0px)) !important;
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

  function isOverlayBlocking() {
    return !!(
      document.querySelector('#dialogue-box.open') ||
      document.querySelector('.modal-backdrop.open') ||
      document.querySelector('.modal.open') ||
      document.querySelector('#rpg-menu-drawer.open') ||
      document.querySelector('#seri-care-bar.open')
    );
  }

  function installMobileQuestToggle() {
    const bar = document.getElementById('btn-quest-bar') || document.querySelector('.quest-status-bar');
    if (!bar) return;
    if (isMobileViewport() && !bar.dataset.wcMobInit) {
      bar.dataset.wcMobInit = '1';
      bar.classList.add('wc-mob-collapsed');
    }
    const head = bar.querySelector('.wc-qs-head');
    if (!head || document.getElementById('wc-mobile-quest-toggle')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wc-mobile-quest-toggle';
    const syncText = () => {
      btn.textContent = bar.classList.contains('wc-mob-collapsed') ? '펼치기 ▾' : '접기 ▴';
    };
    syncText();
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      bar.classList.toggle('wc-mob-collapsed');
      syncText();
    });
    head.appendChild(btn);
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
      const g = window.game;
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
      return !target.closest('#hud-top-left, #hud-top-right, #wc-mobile-dock, #dialogue-box, #seri-care-bar, #rpg-menu-drawer, .modal-card, button, a, input, select');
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

  function installMobileDock() {
    if (document.getElementById('wc-mobile-dock')) return;
    const dock = document.createElement('nav');
    dock.id = 'wc-mobile-dock';
    dock.setAttribute('aria-label', '모바일 조작 바');
    dock.innerHTML = `
      <button type="button" class="wcmd-btn" data-mact="auto" id="wcmd-auto-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
        <span id="wcmd-auto-lbl">자동이동</span>
      </button>
      <button type="button" class="wcmd-btn primary-interact" data-mact="interact" id="wcmd-interact-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span>대화·입장</span>
      </button>
      <button type="button" class="wcmd-btn seri-btn" data-mact="seri">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.8" cy="9.2" r="2.0"/><circle cx="10.4" cy="5.8" r="2.0"/><circle cx="15.0" cy="6.4" r="2.0"/><circle cx="18.2" cy="10.0" r="1.9"/><path d="M7.2 16.0c0-2.6 2.2-4.5 5.0-4.5s5.0 1.9 5.0 4.5c0 1.8-1.4 2.9-3.1 2.9-.8 0-1.4-.3-1.9-.3s-1.1.3-1.9.3c-1.7 0-3.1-1.1-3.1-2.9z"/></svg>
        <span>세리랑 놀기</span>
      </button>
      <button type="button" class="wcmd-btn" data-mact="map">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
        <span>지도</span>
      </button>
      <button type="button" class="wcmd-btn" data-mact="notebook">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        <span>수첩</span>
      </button>
    `;

    dock.addEventListener('click', (e) => {
      const btn = e.target.closest('.wcmd-btn');
      if (!btn) return;
      const act = btn.dataset.mact;
      if (act === 'auto') {
        const origAuto = document.getElementById('mtp-btn-auto');
        if (origAuto) origAuto.click();
      } else if (act === 'interact') {
        const origE = document.getElementById('mtp-btn-e');
        if (origE) origE.click();
        else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', code: 'KeyE', bubbles: true }));
      } else if (act === 'seri') {
        const bar = document.getElementById('seri-care-bar');
        if (bar) bar.classList.toggle('open');
        else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', code: 'KeyF', bubbles: true }));
      } else if (act === 'map') {
        const mm = document.getElementById('minimap-canvas') || document.getElementById('hud-minimap-wrap');
        if (mm) mm.click();
        else {
          const wm = document.getElementById('btn-world-map');
          if (wm) wm.click();
        }
      } else if (act === 'notebook') {
        const nb = document.getElementById('btn-notebook') || document.querySelector('[data-open-modal="notebook-modal"]');
        if (nb) nb.click();
        else {
          const modal = document.getElementById('notebook-modal');
          if (modal) modal.classList.add('open');
        }
      }
    });

    document.body.appendChild(dock);

    setInterval(() => {
      if (!isMobileViewport()) return;
      const origAuto = document.getElementById('mtp-btn-auto');
      const autoBtn = document.getElementById('wcmd-auto-btn');
      const autoLbl = document.getElementById('wcmd-auto-lbl');
      if (origAuto && autoBtn && autoLbl) {
        const isOn = origAuto.classList.contains('active');
        autoBtn.classList.toggle('auto-active', isOn);
        autoLbl.textContent = isOn ? '이동 중' : '자동이동';
      }
      const origE = document.getElementById('mtp-btn-e');
      const iBtn = document.getElementById('wcmd-interact-btn');
      if (origE && iBtn) {
        iBtn.classList.toggle('ready', origE.classList.contains('ready'));
      }
    }, 200);
  }

  function showOneTimeTouchHint() {
    if (!isMobileViewport()) return;
    try {
      if (sessionStorage.getItem('wc_mob_hint_shown')) return;
      sessionStorage.setItem('wc_mob_hint_shown', '1');
    } catch (_) {}
    const hint = document.createElement('div');
    hint.id = 'wc-mobile-touch-hint';
    hint.textContent = '화면을 꾹 끌어 조이스틱 이동 · 톡 탭하면 그곳으로 이동';
    document.body.appendChild(hint);
    setTimeout(() => hint.classList.add('show'), 500);
    setTimeout(() => hint.classList.remove('show'), 4600);
    setTimeout(() => hint.remove(), 5200);
  }

  function boot() {
    injectMobileStyles();
    installMobileDock();
    installFloatingJoystick();
    installMobileQuestToggle();
    showOneTimeTouchHint();
    setTimeout(installMobileQuestToggle, 800);
    setTimeout(installMobileQuestToggle, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
