// 《우리 주인 데뷔시키기》 비주얼·UI·세계지도·프롤로그 컷신·확대/축소 업그레이드 패치
(function attachVisualUpgradePatch() {
  function install() {
    const game = window.gameInstance;
    if (!game || game._visualUpgradeInstalled) return;
    game._visualUpgradeInstalled = true;

    // ── 1. CSS: 타이틀/로딩 화면 전면 일러스트 · 글씨 크기 확대 · 세계지도 · 줌 UI ──
    const style = document.createElement('style');
    style.textContent = `
      /* 타이틀 화면: 0초부터 title_cover 전면 표시, 예전 누끼(.ts-cast) 완전 숨김 */
      #title-screen .ts-cast,
      #title-screen .ts-moon,
      #title-screen .ts-stars { display: none !important; }
      #title-screen .ts-sky { z-index: 0 !important; }
      #title-screen .ts-art {
        z-index: 1 !important;
        background-image: url("assets/title_cover.jpg?v=2") !important;
        background-size: cover !important; background-position: center !important;
        opacity: 1 !important;
      }
      #title-screen .ts-art .ts-art-img {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: center; display: block;
      }
      #title-screen .ts-art::after {
        content: ''; position: absolute; inset: 0; z-index: 1;
        background: linear-gradient(90deg, rgba(28, 20, 56, 0) 44%, rgba(28, 20, 56, 0.36) 100%) !important;
      }
      #title-screen .ts-petals { z-index: 2 !important; }
      #title-screen .title-card.ts-panel { z-index: 3 !important; }
      #title-screen .ts-corner { z-index: 4 !important; }
      /* 장면 전환 / 로딩 화면도 타이틀 노을빛 일러스트 톤으로 통일 */
      #fade-overlay {
        background: linear-gradient(180deg, rgba(28, 22, 54, 0.84), rgba(48, 34, 72, 0.90)),
                    url("assets/title_cover.jpg?v=2") center/cover no-repeat !important;
      }

      /* 글씨 크기 · 가독성 전반 상향 */
      .region-title { font-size: clamp(24px, 2.4vw, 32px) !important; }
      #hud-loc-sub, #p2-cg-overlay .p2-cap, #story-cg-stage .cg-cap { display: none !important; }
      .quest-bar-text { font-size: 14px !important; }
      .dialogue-text { font-size: 19.5px !important; line-height: 1.72 !important; }
      .dialogue-speaker { font-size: 15.5px !important; padding: 6px 20px !important; }
      .choice-btn { font-size: 16px !important; padding: 12px 18px !important; }
      .key-label { font-size: 14px !important; }
      .rpg-keycap { font-size: 13.5px !important; min-width: 28px !important; height: 28px !important; }

      /* 프롤로그 4종 애니 컷신 오버레이 (크고 선명한 16:9 만화/애니 프레임) */
      #p2-cg-overlay {
        position: fixed; left: 50%; top: 50%; transform: translate(-50%, -58%) scale(0.97);
        z-index: 49; pointer-events: none; opacity: 0;
        transition: opacity 0.42s ease, transform 0.5s ease;
        width: min(86vw, 880px); display: flex; flex-direction: column; align-items: center;
      }
      #p2-cg-overlay.show { opacity: 1; transform: translate(-50%, -58%) scale(1); }
      #p2-cg-overlay .p2-frame {
        width: 100%; border-radius: 18px; overflow: hidden;
        border: 3px solid rgba(255, 232, 180, 0.86);
        box-shadow: 0 26px 68px rgba(10, 12, 26, 0.72);
        background: #141826;
      }
      #p2-cg-overlay img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; }
      #p2-cg-overlay .p2-cap {
        margin-top: 10px; padding: 5px 16px; border-radius: 999px;
        background: rgba(20, 22, 40, 0.86); border: 1px solid rgba(255, 226, 164, 0.55);
        color: #ffedc4; font: 600 13.5px/1.4 sans-serif;
      }

      /* 화면 우측 하단 확대/축소 컨트롤 (은은한 반투명 유리) */
      #hud-zoom-ctrl {
        position: fixed; right: 20px; bottom: 20px; z-index: 38;
        display: flex; align-items: center; gap: 4px; padding: 4px 7px; border-radius: 999px;
        background: rgba(255, 250, 247, 0.44); border: 1px solid rgba(255, 255, 255, 0.55);
        box-shadow: 0 6px 18px rgba(48, 32, 86, 0.14); backdrop-filter: blur(8px);
        color: #3b3352; font: 700 12.5px/1 'Pretendard', sans-serif;
        opacity: 0.58; transition: opacity 0.2s ease, background 0.2s ease;
      }
      #hud-zoom-ctrl:hover {
        opacity: 0.96;
        background: rgba(255, 250, 247, 0.88);
      }
      #hud-zoom-ctrl button {
        width: 26px; height: 26px; border-radius: 50%; border: 1px solid rgba(181, 160, 222, 0.45);
        background: rgba(255, 255, 255, 0.72); color: #3b3352; font: 700 15px/1 sans-serif; cursor: pointer;
        display: grid; place-items: center; transition: background 0.15s ease, transform 0.12s ease;
      }
      #hud-zoom-ctrl button:hover { background: #f2ecff; transform: scale(1.06); }
      #hud-zoom-ctrl .z-pct { min-width: 48px; text-align: center; cursor: pointer; font-size: 12.5px; }

      /* 탐험 RPG 인터랙티브 세계 지도 모달 */
      #worldmap-modal .modal-card { width: min(1060px, 95vw) !important; max-height: 92vh !important; }
      .rpg-worldmap-wrap {
        position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden;
        border: 2px solid rgba(196, 168, 120, 0.65); box-shadow: 0 14px 36px rgba(36, 24, 58, 0.22);
        background: #2b2740 url("assets/world_map_rpg.webp") center/cover no-repeat;
      }
      .rpg-map-pin {
        position: absolute; transform: translate(-50%, -50%); z-index: 3;
        display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 999px;
        background: rgba(255, 250, 240, 0.94); color: #352a48;
        border: 2px solid #d49b54; box-shadow: 0 4px 14px rgba(24, 16, 40, 0.36);
        font: 700 12.5px/1.2 'Gowun Batang', sans-serif; cursor: pointer; white-space: nowrap;
        transition: transform 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
      }
      .rpg-map-pin:hover, .rpg-map-pin.active {
        transform: translate(-50%, -50%) scale(1.12); z-index: 6;
        background: #fff4d6; border-color: #b46920; box-shadow: 0 8px 22px rgba(24, 16, 40, 0.48);
      }
      .rpg-map-pin.here {
        background: linear-gradient(180deg, #ffe29e, #f4b768); color: #2b1d12; border-color: #fff;
        box-shadow: 0 0 0 4px rgba(255, 224, 140, 0.55), 0 8px 20px rgba(24, 16, 40, 0.45);
      }
      .rpg-map-pin .pin-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      .rpg-map-detail {
        margin-top: 12px; padding: 14px 18px; border-radius: 14px;
        background: #fffaf2; border: 1.5px solid rgba(196, 168, 120, 0.5);
        display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      }
      .rpg-map-detail .md-info { flex: 1; min-width: 240px; }
      .rpg-map-detail .md-era { font-size: 12.5px; font-weight: 700; color: #b56576; margin-bottom: 3px; }
      .rpg-map-detail .md-title { font: 700 19px/1.3 'Gowun Batang', serif; color: #352a48; margin-bottom: 4px; }
      .rpg-map-detail .md-desc { font-size: 13.5px; color: #5b5170; line-height: 1.5; }
      .rpg-map-go-btn {
        padding: 11px 22px; border-radius: 999px; border: 0; cursor: pointer;
        background: linear-gradient(180deg, #9a86d8, #735eb8); color: #fff;
        font: 700 15px/1 'Gowun Batang', sans-serif; box-shadow: 0 6px 18px rgba(84, 62, 148, 0.34);
        transition: transform 0.14s ease, filter 0.14s ease;
      }
      .rpg-map-go-btn:hover { transform: translateY(-1px); filter: brightness(1.06); }
    `;
    document.head.appendChild(style);

    const titleEl = document.getElementById('title-screen');
    if (titleEl) titleEl.classList.add('has-art');

    // ── 2. 프롤로그 4종 애니 컷신 CG 연결 + 공중 수면 스프라이트 숨김 ──
    const P2_CG_MAP = {
      p1_sleep:    { src: 'assets/cg_p2_sleep.webp',  cap: '늦은 밤 작업실 · 책상에 엎드려 잠든 주인과 세리' },
      p2_owner:    { src: 'assets/cg_p2_sleep.webp',  cap: '주인을 어떻게 깨울까?' },
      p2_nose:     { src: 'assets/cg_p2_nose.webp',   cap: '세리가 촉촉한 코로 주인을 툭툭 건드렸다' },
      p2_paw:      { src: 'assets/cg_p2_paw.webp',    cap: '세리가 앞발로 소매를 톡톡 두드렸다' },
      p2_keyboard: { src: 'assets/cg_p2_laptop.webp', cap: '세리의 앞발이 노트북 건반을 꾹 누르는 순간…' },
      p2_leash:    { src: 'assets/cg_p2_leash.webp',  cap: '빨간 리드줄을 물고 와 주인 곁에 내려놓는 세리' }
    };
    // 프롤로그 컷신 미리 로드 (대화 진입 시 지연·잔상 방지)
    Object.values(P2_CG_MAP).forEach((item) => {
      const pre = new Image();
      pre.src = item.src;
    });
    const p2El = document.createElement('div');
    p2El.id = 'p2-cg-overlay';
    p2El.innerHTML = '<div class="p2-frame"><img alt=""></div><div class="p2-cap"></div>';
    document.body.appendChild(p2El);
    const p2Img = p2El.querySelector('img');
    const p2Cap = p2El.querySelector('.p2-cap');

    function updateP2CG(ds) {
      const hit = ds && P2_CG_MAP[ds.id];
      if (!hit) { p2El.classList.remove('show'); return; }
      if (p2Img.getAttribute('src') !== hit.src) {
        p2Img.src = hit.src;
        p2Cap.textContent = hit.cap;
      }
      p2El.classList.add('show');
    }

    const origRenderDlg = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origRenderDlg();
      updateP2CG(this.dialogueState);
    };
    const origAdvDlg = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      origAdvDlg();
      if (!this.dialogueState) p2El.classList.remove('show');
    };

    if (window.GAME_SCENES) {
      if (window.GAME_SCENES.studio_d00) delete window.GAME_SCENES.studio_d00.storyPose;
      if (window.GAME_SCENES.p_studio_1967) delete window.GAME_SCENES.p_studio_1967.storyPose;
    }

    // ── 3. 확대/축소(Zoom) 컨트롤 + 기본 카메라·실내 인물 비율 보정 ──
    game.userZoom = 1.0;
    const origGetBaseZoom = game.getBaseZoom.bind(game);
    game.getBaseZoom = function (sc) {
      let z = origGetBaseZoom(sc);
      if (sc && sc.mode === 'wide-roam') z *= 1.34;
      let minCover = 0.35;
      if (sc && sc.bgImage && sc.worldWidth && sc.worldHeight) {
        minCover = Math.max(this.viewWidth / sc.worldWidth, this.viewHeight / sc.worldHeight);
        if (z < minCover) z = minCover;
      }
      const u = this.userZoom || 1.0;
      const floorZ = sc && sc.mode === 'wide-roam' ? Math.max(0.32, minCover * 0.98) : Math.max(0.42, minCover * 0.62);
      return Math.min(4.2, Math.max(floorZ, z * u));
    };

    const origDrawChar = game.drawCharacterSprite.bind(game);
    game.drawCharacterSprite = function (ctx, x, y, facing, phase, type, color, label, cameoOutfit) {
      const sc = this.currentScene;
      if (sc && sc.mode === 'indoor-cinematic') {
        let boost;
        if (sc.id === 'studio_d00') {
          const t = Math.max(0, Math.min(1, (y - 465) / 230));
          boost = type === 'seri' ? (1.12 + t * 0.42) : (1.48 + t * 0.62);
        } else {
          boost = type === 'seri' ? 1.12 : 1.32;
        }
        ctx.save();
        ctx.translate(x, y); ctx.scale(boost, boost); ctx.translate(-x, -y);
        origDrawChar(ctx, x, y, facing, phase, type, color, label, cameoOutfit);
        ctx.restore();
        return;
      }
      if (sc && sc.mode === 'wide-roam') {
        const boost = type === 'seri' ? 1.18 : 1.24;
        ctx.save();
        ctx.translate(x, y); ctx.scale(boost, boost); ctx.translate(-x, -y);
        origDrawChar(ctx, x, y, facing, phase, type, color, label, cameoOutfit);
        ctx.restore();
        return;
      }
      return origDrawChar(ctx, x, y, facing, phase, type, color, label, cameoOutfit);
    };

    game.drawSpeechPill = function (ctx, x, y, text, bg, fg) {
      ctx.save();
      const str = String(text || '');
      const isSeri = (bg === '#fff7e0');
      const isPrompt = str.includes('[E]');
      if (isSeri) {
        ctx.font = '500 11.5px "OmuDaye", "Pretendard", -apple-system, sans-serif';
        const padX = 12;
        const h = 20;
        const r = h / 2;
        const w = Math.max(30, ctx.measureText(str).width + padX);
        const bx = x - w / 2;
        const by = y - h / 2 - 2;
        ctx.shadowColor = 'rgba(42, 28, 68, 0.14)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.strokeStyle = 'rgba(218, 210, 236, 0.85)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.roundRect(bx, by, w, h, r);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.moveTo(x - 3.5, by + h - 0.8);
        ctx.lineTo(x + 3.5, by + h - 0.8);
        ctx.lineTo(x, by + h + 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3b3048';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(str, x, by + h / 2 + 0.5);
      } else if (!isPrompt) {
        // NPC 머리 위 음표·말줄임표·짧은 기호는 말풍선 박스 없이 깔끔한 글씨만 표시
        ctx.font = '600 19px "OmuDaye", "Pretendard", -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(18, 12, 28, 0.65)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 1.5;
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = 'rgba(28, 20, 42, 0.78)';
        ctx.strokeText(str, x, y - 2);
        ctx.fillStyle = '#fff9ee';
        ctx.fillText(str, x, y - 2);
      } else {
        ctx.font = '700 15px "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        const w = ctx.measureText(str).width + 24;
        ctx.fillStyle = bg || 'rgba(22, 28, 46, 0.92)';
        ctx.strokeStyle = 'rgba(255, 228, 160, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(x - w / 2, y - 16, w, 30, 15);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = fg || '#fff8e6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(str, x, y - 1);
      }
      ctx.restore();
    };

    const zoomCtrl = document.createElement('div');
    zoomCtrl.id = 'hud-zoom-ctrl';
    zoomCtrl.innerHTML = '<button type="button" id="btn-zoom-out" title="축소 (-)">−</button><span class="z-pct" id="zoom-pct" title="기본 크기로">100%</span><button type="button" id="btn-zoom-in" title="확대 (+)">+</button>';
    document.body.appendChild(zoomCtrl);
    function applyZoom(val, immediate) {
      const clamped = Math.min(3.2, Math.max(0.55, Math.round(val * 100) / 100));
      game.userZoom = clamped;
      const pctText = `${Math.round(game.userZoom * 100)}%`;
      const pctEl = document.getElementById('zoom-pct');
      if (pctEl) pctEl.textContent = pctText;
      const drawerPct = document.getElementById('drawer-zoom-pct');
      if (drawerPct) drawerPct.textContent = pctText;
      if (game.currentScene) {
        const nextZ = game.getBaseZoom(game.currentScene);
        game.camera.targetZoom = nextZ;
        if (immediate) game.camera.zoom = nextZ;
      }
    }
    game.applyUserZoom = applyZoom;
    const origLoadSceneZoom = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      game.userZoom = 1.0;
      const pctEl = document.getElementById('zoom-pct');
      if (pctEl) pctEl.textContent = '100%';
      const drawerPct = document.getElementById('drawer-zoom-pct');
      if (drawerPct) drawerPct.textContent = '100%';
      const res = origLoadSceneZoom(sceneId, customSpawn, withFade);
      if (this.currentScene) {
        this.camera.targetZoom = this.getBaseZoom(this.currentScene);
        this.camera.zoom = this.camera.targetZoom;
      }
      return res;
    };
    const bindZoomBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    };
    bindZoomBtn('btn-zoom-in', () => applyZoom((game.userZoom || 1.0) + 0.15));
    bindZoomBtn('btn-zoom-out', () => applyZoom((game.userZoom || 1.0) - 0.15));
    bindZoomBtn('zoom-pct', () => applyZoom(1.0));
    window.addEventListener('wheel', (e) => {
      if (document.querySelector('.modal-backdrop.open') || game.dialogueState || game.synthOpen) return;
      const title = document.getElementById('title-screen');
      if (title && title.style.display !== 'none') return;
      if (Math.abs(e.deltaY) < 4) return;
      applyZoom((game.userZoom || 1.0) + (e.deltaY < 0 ? 0.1 : -0.1));
    }, { passive: true });
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '=' || e.key === '+') applyZoom((game.userZoom || 1.0) + 0.15);
      else if (e.key === '-') applyZoom((game.userZoom || 1.0) - 0.15);
      else if (e.key === '0') applyZoom(1.0);
    });

    // ── 4. 판타지 탐험 RPG 세계 지도 모달 ──
    const PIN_COORDS = {
      C1:  { x: 9.5,  y: 49.0 },
      C2:  { x: 17.5, y: 76.0 },
      C3:  { x: 27.5, y: 31.0 },
      C4:  { x: 26.5, y: 55.5 },
      C5:  { x: 43.0, y: 65.5 },
      C6:  { x: 44.5, y: 41.5 },
      C7:  { x: 56.5, y: 80.5 },
      C8:  { x: 57.0, y: 24.5 },
      C9:  { x: 59.5, y: 48.0 },
      C10: { x: 71.5, y: 27.5 },
      X1:  { x: 69.0, y: 61.5 },
      X2:  { x: 84.5, y: 48.5 }
    };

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
        return `<button type="button" class="rpg-map-pin ${isHere ? 'here' : ''} ${isSel ? 'active' : ''}" data-code="${t.code}" style="left:${pt.x}%;top:${pt.y}%">
          <span class="pin-dot" style="background:${t.theme || '#d49b54'}"></span>
          <span>${isHere ? '📍 ' : ''}${t.name}</span>
        </button>`;
      }).join('');

      grid.innerHTML = `
        <div class="rpg-worldmap-wrap">${pinsHtml}</div>
        <div class="rpg-map-detail" id="rpg-map-detail"></div>
      `;

      const detailEl = document.getElementById('rpg-map-detail');
      const renderDetail = (t) => {
        if (!t) return;
        detailEl.innerHTML = `
          <div class="md-info">
            <div class="md-era">${t.era} · 아티스트 ${t.npcs}명/팀</div>
            <div class="md-title">${t.name}</div>
            <div class="md-desc">${t.summary}</div>
          </div>
          ${t.sceneId ? `<button type="button" class="rpg-map-go-btn" id="rpg-map-go">이 마을로 떠나기 →</button>` : ''}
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

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 20));
  else setTimeout(install, 20);
})();
