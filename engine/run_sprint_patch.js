// 《우리 주인 데뷔시키기》 달리기(Sprint) 기능 패치
// - PC: Shift(누르는 동안 달리기) / R(달리기 토글) / 우측 하단 달리기 버튼
// - 모바일(<= 768px): 달리기 모드 비활성화 & 버튼 숨김 (쾌적한 기본 이동 속도 적용)
// - 세리(강아지)도 주인이 달릴 때 함께 신나게 뛰어옴 + 발밑 미세 먼지 입자 연출
(function attachRunSprintPatch() {
  'use strict';
  if (window.__WC_RUN_SPRINT_INSTALLED__) return;
  window.__WC_RUN_SPRINT_INSTALLED__ = true;

  const WALK_SPEED = 275; // 기본 걷기 속도 (기존 245에서 살짝 쾌적하게 상향)
  const MOBILE_WALK_SPEED = 325; // 모바일은 달리기 모드 없이 쾌적한 기본 이동 속도 사용
  const RUN_SPEED = 505;  // 달리기 속도 (~1.84배)
  const SERI_WALK_SPEED = 225;
  const SERI_MOBILE_SPEED = 275;
  const SERI_RUN_SPEED = 465;

  let shiftHeld = false;
  let runToggled = false;
  let dustParticles = [];
  let dustTimer = 0;

  try {
    runToggled = localStorage.getItem('owner_debut_run_toggle') === '1';
  } catch (_) {}

  function isMobileViewport() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 768px)').matches);
  }

  function isSprinting() {
    if (isMobileViewport()) return false;
    return !!(shiftHeld || runToggled);
  }

  function injectStyles() {
    if (document.getElementById('wc-run-sprint-style')) return;
    const st = document.createElement('style');
    st.id = 'wc-run-sprint-style';
    st.textContent = `
      #wc-run-btn {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 43;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border-radius: 999px;
        border: 1.5px solid rgba(162, 140, 204, 0.58);
        background: linear-gradient(135deg, rgba(255, 252, 246, 0.94) 0%, rgba(244, 238, 253, 0.92) 100%);
        color: #362a52;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(32, 22, 54, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        transition: transform 0.14s ease, background 0.16s ease, border-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease, opacity 0.18s ease;
      }
      #wc-run-btn:hover {
        transform: translateY(-1px);
        border-color: #8a72c4;
      }
      #wc-run-btn:active {
        transform: scale(0.94);
      }
      #wc-run-btn.active {
        background: linear-gradient(135deg, #ffe7a8 0%, #f5c368 100%);
        border-color: #c88d2c;
        color: #462a06;
        box-shadow: 0 0 0 2px rgba(245, 195, 104, 0.42), 0 6px 18px rgba(166, 112, 24, 0.28);
      }
      #wc-run-btn .wc-run-key {
        display: inline-block;
        padding: 1px 5px;
        border-radius: 5px;
        background: rgba(94, 76, 138, 0.12);
        font-size: 10.5px;
        color: #5b4886;
      }
      #wc-run-btn.active .wc-run-key {
        background: rgba(112, 68, 12, 0.14);
        color: #4e2f08;
      }

      /* 대화창·모달·신스·메뉴·타이틀 화면일 때는 숨김 */
      body:has(#dialogue-box.open) #wc-run-btn,
      body:has(#synth-drawer.open) #wc-run-btn,
      body:has(#seri-care-bar.open) #wc-run-btn,
      body:has(#rpg-menu-drawer.open) #wc-run-btn,
      body:has(.modal-backdrop.open) #wc-run-btn,
      body:has(.modal.open) #wc-run-btn {
        opacity: 0;
        pointer-events: none;
        transform: translateY(10px);
      }

      /* 모바일에서는 달리기 버튼 완전 숨김 */
      @media (max-width: 768px) {
        #wc-run-btn {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function createButton() {
    if (document.getElementById('wc-run-btn')) return document.getElementById('wc-run-btn');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wc-run-btn';
    btn.setAttribute('aria-pressed', 'false');
    btn.title = '달리기 전환 (Shift 유지 / R 토글)';
    btn.innerHTML = '<span class="wc-run-icon">🏃</span><span class="wc-run-lbl">걷기</span><span class="wc-run-key">Shift·R</span>';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isMobileViewport()) return;
      runToggled = !runToggled;
      try { localStorage.setItem('owner_debut_run_toggle', runToggled ? '1' : '0'); } catch (_) {}
      syncButton();
      const game = window.gameInstance;
      if (game && typeof game.showToast === 'function') {
        game.showToast(runToggled ? '🏃 달리기 켜짐 (R 또는 버튼으로 전환)' : '🚶 걷기 모드');
      }
    });
    document.body.appendChild(btn);
    return btn;
  }

  function syncButton() {
    const btn = document.getElementById('wc-run-btn');
    if (!btn) return;
    if (isMobileViewport()) {
      btn.style.display = 'none';
      return;
    }
    const title = document.getElementById('title-screen');
    if (title && title.style.display !== 'none') {
      btn.style.display = 'none';
      return;
    }
    btn.style.display = 'inline-flex';
    const on = isSprinting();
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const lbl = btn.querySelector('.wc-run-lbl');
    if (lbl) lbl.textContent = on ? '달리기 ON' : '달리기';
  }

  function isTypingInInput(target) {
    if (!target) return false;
    const tag = (target.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
  }

  function bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (isMobileViewport()) return;
      if (e.key === 'Shift') {
        shiftHeld = true;
        syncButton();
      }
      if (!e.repeat && !isTypingInInput(e.target) && (e.key === 'r' || e.key === 'R')) {
        const title = document.getElementById('title-screen');
        if (title && title.style.display !== 'none') return;
        const game = window.gameInstance;
        if (game && (game.dialogueState || game.synthOpen)) return;
        runToggled = !runToggled;
        try { localStorage.setItem('owner_debut_run_toggle', runToggled ? '1' : '0'); } catch (_) {}
        syncButton();
        if (game && typeof game.showToast === 'function') {
          game.showToast(runToggled ? '🏃 달리기 켜짐 (R로 끄기)' : '🚶 걷기 모드');
        }
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Shift') {
        shiftHeld = false;
        syncButton();
      }
    });
    window.addEventListener('blur', () => {
      shiftHeld = false;
      syncButton();
    });
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._wcRunSprintInstalled) return;
    game._wcRunSprintInstalled = true;

    injectStyles();
    createButton();
    bindKeys();
    syncButton();

    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      syncButton();

      const mobile = isMobileViewport();
      const sprint = !mobile && isSprinting();
      const prevPx = this.player.x;
      const prevPy = this.player.y;
      const prevPhase = this.player.walkPhase;
      const prevSx = this.seri.x;
      const prevSy = this.seri.y;

      this.player.speed = mobile ? MOBILE_WALK_SPEED : (sprint ? RUN_SPEED : WALK_SPEED);
      origUpdate(dt);

      const movedDist = Math.hypot(this.player.x - prevPx, this.player.y - prevPy);
      if (sprint && movedDist > 0.4) {
        // 달릴 때 걷기 애니메이션 보폭도 경쾌하게 가속
        this.player.walkPhase = prevPhase + (this.player.walkPhase - prevPhase) * 1.48;

        // 세리도 주인이 달릴 때 뒤처지지 않도록 같이 뛰기
        const sTargetX = this.player.x - this.player.facing * 68;
        const sTargetY = this.player.y + 18;
        const sdx = sTargetX - prevSx;
        const sdy = sTargetY - prevSy;
        const sDist = Math.hypot(sdx, sdy);
        if (sDist > 12) {
          const boostStep = Math.min(sDist, SERI_RUN_SPEED * dt);
          this.seri.x = prevSx + (sdx / sDist) * boostStep;
          this.seri.y = prevSy + (sdy / sDist) * boostStep;
          this.seri.facing = sdx >= 0 ? 1 : -1;
          this.seri.walkPhase += dt * 5;
        }

        // 발밑 작은 먼지/빛 입자 생성
        dustTimer += dt;
        if (dustTimer >= 0.085) {
          dustTimer = 0;
          dustParticles.push({
            x: this.player.x - this.player.facing * 8 + (Math.random() - 0.5) * 14,
            y: this.player.y + 3 + (Math.random() - 0.5) * 5,
            vx: -this.player.facing * (16 + Math.random() * 18),
            vy: -12 - Math.random() * 16,
            r: 3 + Math.random() * 3.5,
            life: 0,
            maxLife: 0.34 + Math.random() * 0.16
          });
          if (dustParticles.length > 26) dustParticles.shift();
        }
      } else if (movedDist > 0.4) {
        // 걷기일 때도 세리가 조금 더 자연스럽게 따라옴
        const sdx = (this.player.x - this.player.facing * 68) - prevSx;
        const sdy = (this.player.y + 18) - prevSy;
        const sDist = Math.hypot(sdx, sdy);
        if (sDist > 18) {
          const seriSpd = mobile ? SERI_MOBILE_SPEED : SERI_WALK_SPEED;
          const step = Math.min(sDist, seriSpd * dt);
          this.seri.x = prevSx + (sdx / sDist) * step;
          this.seri.y = prevSy + (sdy / sDist) * step;
        }
      }

      // 먼지 입자 업데이트
      for (let i = dustParticles.length - 1; i >= 0; i--) {
        const p = dustParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          dustParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += dt * 4.5;
      }
    };

    const origRender = game.render.bind(game);
    game.render = function () {
      origRender();
      if (!dustParticles.length || !this.currentScene) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.scale(this.camera.zoom, this.camera.zoom);
      ctx.translate(-this.camera.x, -this.camera.y);
      dustParticles.forEach((p) => {
        const t = p.life / p.maxLife;
        const alpha = (1 - t) * 0.42;
        ctx.fillStyle = `rgba(255, 246, 224, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    };
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(install, 480));
  } else {
    setTimeout(install, 480);
  }
})();
