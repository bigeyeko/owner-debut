// 《우리 주인 데뷔시키기》 한 장 그림 + 실시간 코드 모션 드롭인 패치
// 사용법: index.html에서 data/motion_sprites.js 와 engine/game.js 아래에
//   <script src="data/motion_sprites.js"></script>
//   <script src="engine/motion_patch.js"></script>
//
// NPC·이큐현  : ① 숨쉬기 ② 박자 좌우 흔들림 ③ 말 걸면 "통!" 튀어오름 + 음표 ④ 대화창에 그림 크게 표시
// 주인 옷     : 걷기 시트가 있으면 프레임 교체, 없으면 한 장 그림에 발걸음 바운스·기울기·좌우 반전(종이 넘기듯)·그림자 변화
// 세리        : sprite_seri.png 한 장에 같은 걷기 모션, 꼬리 흔들 때 살짝 들썩
// 그림이 없는 인물은 예전 그림 그대로 그리고 숨쉬기·흔들림·통! 만 얹어요.

(function attachMotionPatch() {
  const CFG = window.MOTION_SPRITES || {};
  const TAU = Math.PI * 2;
  const now = () => performance.now() / 1000;

  // ── 그림 불러오기 (없으면 조용히 넘어감) ─────────────────────────
  const imgs = {};

  // ── 누끼 다듬기 (원본 파일은 그대로, 불러올 때만) ─────────────────
  // ① 바깥 흰 테두리(투명 옆 흰색 6px·연회색 2px) ② 다리 사이처럼 갇힌 길고 가는 흰 띠
  // ③ floor:true 인 그림만 발밑 바닥색 띠 제거 (흰 운동화가 지워지지 않게 그림별로만 켬)
  const FLOOR_KEYS = { 'npc:CAM001': true };
  function cleanSprite(im, opts) {
    const w = im.width; const h = im.height;
    if (!w || !h || w * h > 3000000) return im;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    let d;
    try { d = x.getImageData(0, 0, w, h); } catch (e) { return im; } // file:// 등에서 읽기 막히면 원본 사용
    const p = d.data; const N = w * h;
    const tone = (i, mnT, spT) => {
      if (p[i * 4 + 3] < 16) return false;
      const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2];
      const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
      return mn >= mnT && mx - mn <= spT;
    };
    const floorY = h * 0.93;
    const ok = (j, dd) => {
      if (tone(j, 222, 30)) return dd < 6;
      if (tone(j, 185, 40)) return dd < 2;
      if (opts && opts.floor && ((j / w) | 0) >= floorY && tone(j, 150, 55)) return true;
      return false;
    };
    const kill = new Uint8Array(N);
    const dist = new Int16Array(N).fill(-1);
    const q = new Int32Array(N); let qh = 0; let qt = 0;
    for (let i = 0; i < N; i++) if (p[i * 4 + 3] < 16) { dist[i] = 0; q[qt++] = i; }
    while (qh < qt) {
      const i = q[qh++]; const dd = dist[i]; const X = i % w; const Y = (i / w) | 0;
      const nb = [X + 1 < w ? i + 1 : -1, X > 0 ? i - 1 : -1, Y + 1 < h ? i + w : -1, Y > 0 ? i - w : -1];
      for (const j of nb) {
        if (j < 0 || dist[j] !== -1 || !ok(j, dd)) continue;
        dist[j] = Math.min(dd + 1, 32000); kill[j] = 1; q[qt++] = j;
      }
    }
    const light = (i) => tone(i, 222, 30);
    const seen = new Uint8Array(N); const st = new Int32Array(N);
    for (let s = 0; s < N; s++) {
      if (seen[s] || kill[s] || !light(s)) continue;
      let sp = 0; st[sp++] = s; seen[s] = 1;
      const comp = []; let x0 = w, x1 = 0, y0 = h, y1 = 0;
      while (sp) {
        const i = st[--sp]; comp.push(i);
        const X = i % w; const Y = (i / w) | 0;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
        const nb = [X + 1 < w ? i + 1 : -1, X > 0 ? i - 1 : -1, Y + 1 < h ? i + w : -1, Y > 0 ? i - w : -1];
        for (const j of nb) { if (j < 0 || seen[j] || !light(j)) continue; seen[j] = 1; st[sp++] = j; }
      }
      const bw = x1 - x0 + 1; const bh = y1 - y0 + 1;
      if (y0 > h * 0.5 && bh >= h * 0.08 && bh >= bw * 3) comp.forEach((i) => { kill[i] = 1; });
    }
    for (let i = 0; i < N; i++) if (kill[i]) p[i * 4 + 3] = 0;
    x.putImageData(d, 0, 0);
    // 대화창 초상·옷장 미리보기는 <img src> 로 쓰므로, 처음 쓸 때 한 번만 그림 주소를 만듦
    let url = null;
    Object.defineProperty(c, 'src', { get() { if (!url) { try { url = c.toDataURL('image/png'); } catch (e) { url = im.src; } } return url; } });
    return c;
  }
  // 한꺼번에 다듬으면 멈칫하니 한 장씩 차례로
  const cleanQueue = [];
  let cleaning = false;
  function pumpClean() {
    if (cleaning) return;
    const job = cleanQueue.shift();
    if (!job) return;
    cleaning = true;
    setTimeout(() => {
      try { imgs[job.key] = cleanSprite(job.im, { floor: !!FLOOR_KEYS[job.key] }); } catch (e) { /* 원본 유지 */ }
      cleaning = false;
      pumpClean();
    }, 0);
  }

  function tryLoad(key, src) {
    if (imgs[key] !== undefined) return;
    imgs[key] = null;
    const im = new Image();
    im.onload = () => {
      imgs[key] = im;
      // 주인공 의상(outfit/walk)은 이미 정밀 누끼·디프린지 완료됨: 런타임 흰색 파먹기 방지
      if (!key.startsWith('outfit:') && !key.startsWith('walk:')) {
        cleanQueue.push({ key, im });
        pumpClean();
      }
    };
    im.onerror = () => { imgs[key] = null; };
    im.src = src;
  }
  const outfitCfg = {};
  (CFG.outfits || []).forEach((o) => { outfitCfg[o.id] = o; });

  function install() {
    const game = window.gameInstance;
    if (!game || game._motionPatchInstalled) return;
    game._motionPatchInstalled = true;

    // 새 옷을 옷장 목록에 추가
    const spec = window.GAME_CHARACTER_SPEC && window.GAME_CHARACTER_SPEC.heroine;
    if (spec) {
      (CFG.outfits || []).forEach((o) => {
        if (o.label && !spec.outfitOptions.some((x) => x.id === o.id)) {
          spec.outfitOptions.push({ id: o.id, label: o.label, desc: o.desc || '' });
        }
      });
      spec.outfitOptions.forEach((o) => {
        tryLoad('outfit:' + o.id, `assets/outfits/${o.id}.png?v=3`);
        tryLoad('walk:' + o.id, `assets/outfits/${o.id}_walk.png?v=3`);
        // 머리 모양별 그림 (예: cozy_cardigan@updo.png)
        spec.hairOptions.forEach((h) => {
          tryLoad(`outfit:${o.id}@${h.id}`, `assets/outfits/${o.id}@${h.id}.png?v=3`);
          tryLoad(`walk:${o.id}@${h.id}`, `assets/outfits/${o.id}@${h.id}_walk.png?v=3`);
        });
      });
    }
    tryLoad('seriwalk', 'assets/seri_walk.png');
    tryLoad('seriidle', 'assets/seri_idle.png');
    ['pet', 'hug', 'treat'].forEach((k) => {
      const im = new Image();
      im.onload = () => { imgs['seri_' + k] = im; };
      im.src = `assets/seri_${k}.png?v=2`;
    });
    Object.entries(CFG.artists || {}).forEach(([id, file]) => tryLoad('artist:' + id, /[/.]/.test(file) ? file : `assets/npcs/gallery/${file}.png`));
    tryLoad('npc:CAM001', 'assets/npcs/CAM001.png?v=2');
    Object.values(window.GAME_SCENES || {}).forEach((sc) => {
      (sc.npcs || []).forEach((n) => {
        const c = CFG.npcs && CFG.npcs[n.id];
        tryLoad('npc:' + n.id, c && c.src ? c.src : `assets/npcs/${n.id}.png`);
      });
      if (sc.cameo) tryLoad('npc:' + sc.cameo.id, `assets/npcs/${sc.cameo.id}.png`);
    });

    // ── 인물별 움직임 상태 ────────────────────────────────────────
    const states = new WeakMap();
    const st = (ent) => {
      let m = states.get(ent);
      if (!m) {
        m = { turn: ent.facing || ent._facing || 1, lastX: ent.x, lastY: ent.y, moving: false, moveAmt: 0, hopT: -9, notes: [], seed: Math.random() * TAU, lastT: now() };
        states.set(ent, m);
      }
      return m;
    };
    function step(m, ent, facing) {
      const t = now();
      const dt = Math.min(0.05, Math.max(0.001, t - m.lastT));
      m.lastT = t;
      const d = Math.hypot(ent.x - m.lastX, ent.y - m.lastY);
      m.lastX = ent.x; m.lastY = ent.y;
      const target = d / dt > 12 ? 1 : 0;
      m.moveAmt += (target - m.moveAmt) * Math.min(1, dt * 10); // 걷기↔서기 부드럽게
      m.moving = m.moveAmt > 0.5;
      m.turn += (facing - m.turn) * Math.min(1, dt * 14);           // 방향 바꿀 때 종이 넘기듯
      m.dt = dt;
      return t;
    }
    const turnScale = (m) => (Math.abs(m.turn) < 0.12 ? 0.12 * (m.turn >= 0 ? 1 : -1) : m.turn);

    function shadow(ctx, w, lift) {
      const k = Math.max(0.55, 1 - lift / 40);
      ctx.fillStyle = `rgba(24, 18, 14, ${0.32 * k})`;
      ctx.beginPath();
      ctx.ellipse(0, 4, w * k, w * 0.34 * k, 0, 0, TAU);
      ctx.fill();
    }

    // 말 걸면 "통!" 할 때의 높이 (0.42초)
    function hopOffset(m, t) {
      const k = (t - m.hopT) / 0.42;
      if (k < 0 || k > 1) return { y: 0, sx: 1, sy: 1 };
      const y = Math.sin(Math.PI * k) * 20;
      const land = k > 0.85 ? (k - 0.85) / 0.15 : 0;
      const squash = k < 0.12 ? (0.12 - k) / 0.12 : land * (1 - land) * 4;
      return { y, sx: 1 + squash * 0.08, sy: 1 - squash * 0.08 };
    }

    function drawNotes(ctx, m, headY) {
      const t = now();
      m.notes = m.notes.filter((n) => t - n.t0 < 1.3);
      m.notes.forEach((n) => {
        const k = (t - n.t0) / 1.3;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - k) * 0.95;
        ctx.fillStyle = n.color;
        ctx.font = `700 ${Math.round(n.size * charScale())}px serif`;
        ctx.textAlign = 'center';
        const nx = n.dx + Math.sin(k * 6 + n.dx) * 6; const ny = headY - 10 - k * 58;
        ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(40, 28, 20, 0.8)';
        ctx.strokeText(n.ch, nx, ny);
        ctx.fillText(n.ch, nx, ny);
        ctx.restore();
      });
    }

    function charScale() {
      const sc = game.currentScene;
      return sc && sc.mode === 'wide-roam' && sc.bgImage ? 1.45 : 1.0;
    }

    // 걷기 시트 칸 수: 설정값 → 그림 비율로 추정 → 4
    function frameCount(id, im) {
      if (outfitCfg[id] && outfitCfg[id].walkFrames) return outfitCfg[id].walkFrames;
      const guess = Math.round(im.width / (im.height * 0.5));
      return guess >= 2 && guess <= 12 ? guess : 4;
    }

    // 지금 옷·머리에 맞는 그림 찾기: 옷@머리 → 옷 → 옷@다른 머리
    function outfitImgs(g) {
      let id = g.selectedOutfit;
      if (id === 'owner1206_shirt' || id === 'owner1206_cardigan') {
        id = 'flowy_white_shirt_jeans';
        g.selectedOutfit = id;
      }
      const hair = g.selectedHair;
      const hairs = [hair].concat(((spec && spec.hairOptions) || []).map((h) => h.id).filter((h) => h !== hair));
      const keys = [`${id}@${hair}`, id].concat(hairs.slice(1).map((h) => `${id}@${h}`));
      for (const k of keys) {
        if (imgs['outfit:' + k] || imgs['walk:' + k]) return { id, single: imgs['outfit:' + k], sheet: imgs['walk:' + k] };
      }
      return { id, single: null, sheet: null };
    }

    // ── 그리기 바꾸기 ─────────────────────────────────────────────
    const origDraw = game.drawCharacterSprite.bind(game);
    game.drawCharacterSprite = function (ctx, x, y, facing, phase, type, color, label, cameoOutfit) {
      const sc = this.currentScene;
      let ent = null; let key = null; let cfg = {};
      if (type === 'heroine') ent = this.player;
      else if (type === 'seri') ent = this.seri;
      else if (type === 'cameo') {
        ent = this.cameoState;
        key = ent && imgs['npc:' + ent.spec.id] ? 'npc:' + ent.spec.id : 'npc:CAM001';
      } else if (type === 'npc' && sc) {
        ent = sc.npcs.find((n) => n.x === x && n.y === y) || null;
        if (ent) { key = 'npc:' + ent.id; cfg = (CFG.npcs && CFG.npcs[ent.id]) || {}; }
      }
      if (!ent) return origDraw(ctx, x, y, facing, phase, type, color, label, cameoOutfit);

      const m = st(ent);
      // 대화 중인 NPC는 주인 쪽을 봄
      if (this.dialogueState && this._motionTalker === ent) facing = this.player.x >= ent.x ? 1 : -1;
      const t = step(m, ent, facing);
      const cs = charScale();

      if (type === 'heroine') return drawHeroine.call(this, ctx, x, y, phase, m, t, cs, color, label, cameoOutfit);
      if (type === 'seri') return drawSeri.call(this, ctx, x, y, phase, m, t, cs, color, label, cameoOutfit);
      return drawNpc.call(this, ctx, x, y, phase, type, m, t, cs, imgs[key], cfg, color, label, cameoOutfit, sc);
    };

    function drawHeroine(ctx, x, y, phase, m, t, cs, color, label, cameoOutfit) {
      const { id, single, sheet } = outfitImgs(this);
      if (!single && !sheet) return origDraw(ctx, x, y, m.turn >= 0 ? 1 : -1, phase, 'heroine', color, label, cameoOutfit);

      const H = ((outfitCfg[id] && outfitCfg[id].height) || 160) * cs;
      const walking = m.moving;
      let src = single || sheet; let sx = 0; let sw = src.width;
      if (walking && sheet) {
        const n = frameCount(id, sheet);
        sw = sheet.width / n;
        sx = (Math.floor((phase / TAU) * n) % n) * sw;
        src = sheet;
      } else if (!single) {
        sw = sheet.width / frameCount(id, sheet); // 서 있을 땐 첫 칸
      }
      const W = H * (sw / src.height);
      const usingFrames = walking && src === sheet;
      const s = Math.abs(Math.sin(phase));
      const walkAmt = m.moveAmt;
      const stride = Math.sin(phase) * walkAmt;
      const bounce = (usingFrames ? s * 2.2 : s * 4.8) * cs * walkAmt;
      const tilt = !usingFrames ? Math.sin(phase) * 0.032 * walkAmt : 0;
      const contact = !usingFrames ? (1 - s) * walkAmt : 0;
      const breath = (1 - walkAmt) * Math.sin(t * 2.4) * 0.011;

      ctx.save();
      ctx.translate(x, y);
      shadow(ctx, 21 * cs, bounce);
      ctx.strokeStyle = 'rgba(255, 232, 175, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 5, 27 * cs, 9 * cs, 0, 0, TAU);
      ctx.stroke();

      if (usingFrames || walkAmt < 0.04) {
        ctx.translate(0, -bounce);
        ctx.rotate(tilt);
        ctx.scale(turnScale(m) * (1 + contact * 0.028 - breath * 0.5), 1 - contact * 0.03 + breath);
        ctx.drawImage(src, sx, 0, sw, src.height, -W / 2, -H + 4, W, H);
      } else {
        // 모든 의상·헤어에 자동 적용되는 실시간 2족 보행 모션 (상체 바운스·스웨이 + 양다리 교차 스트라이드)
        const dirScale = turnScale(m);
        const hipRatio = 0.59;
        const srcHipY = src.height * hipRatio;
        const srcLegH = src.height - srcHipY;
        const dstHipY = -H + 4 + H * hipRatio;
        const dstLegH = H * (1 - hipRatio);
        const halfSrcW = sw * 0.5;
        const halfDstW = W * 0.5;

        const legAngL = stride * 0.21;
        const legAngR = -stride * 0.21;
        const liftL = Math.max(0, Math.cos(phase)) * 3.8 * cs * walkAmt;
        const liftR = Math.max(0, -Math.cos(phase)) * 3.8 * cs * walkAmt;
        const shiftL = stride * 3.2 * cs;
        const shiftR = -stride * 3.2 * cs;

        ctx.scale(dirScale, 1);

        const drawLeg = (isLeft) => {
          const ang = isLeft ? legAngL : legAngR;
          const lift = isLeft ? liftL : liftR;
          const shX = isLeft ? shiftL : shiftR;
          const pivotX = isLeft ? -W * 0.08 : W * 0.08;
          const srcX = sx + (isLeft ? 0 : halfSrcW);
          const dstX = isLeft ? -halfDstW : 0;
          ctx.save();
          ctx.translate(pivotX + shX, dstHipY - bounce * 0.65 - lift);
          ctx.rotate(ang);
          const seam = src.height * 0.025;
          const seamDst = H * 0.025;
          ctx.drawImage(
            src,
            srcX, srcHipY - seam, halfSrcW, srcLegH + seam,
            dstX - pivotX, -seamDst, halfDstW, dstLegH + seamDst
          );
          ctx.restore();
        };

        if (stride >= 0) {
          drawLeg(false);
          drawLeg(true);
        } else {
          drawLeg(true);
          drawLeg(false);
        }

        ctx.save();
        ctx.translate(0, dstHipY - bounce);
        ctx.rotate(tilt);
        ctx.scale(1 + contact * 0.022, 1 - contact * 0.025);
        const upperOverlap = src.height * 0.025;
        const upperOverlapDst = H * 0.025;
        ctx.drawImage(
          src,
          sx, 0, sw, srcHipY + upperOverlap,
          -W / 2, -H * hipRatio, W, H * hipRatio + upperOverlapDst
        );
        ctx.restore();
      }
      ctx.restore();
    }

    game._triggerSeriEmoteFx = function (kind) {
      const m = st(this.seri);
      m.hopT = now();
      const sets = {
        pet:   { chars: ['♥', '♡', '✨', '♥'], colors: ['#ff9ab8', '#ffc4d6', '#ffe39e'] },
        hug:   { chars: ['♥', '✦', '♪', '♥'],  colors: ['#ffb0c8', '#ffe39e', '#d6bfff'] },
        treat: { chars: ['★', '♪', '✨', '★'], colors: ['#ffd875', '#ffbe98', '#fff0a8'] }
      };
      const cfg = sets[kind] || sets.pet;
      for (let i = 0; i < 4; i++) {
        m.notes.push({
          t0: now() + i * 0.14,
          ch: cfg.chars[i % cfg.chars.length],
          dx: (i - 1.5) * 18,
          size: 16 + (i % 2) * 4,
          color: cfg.colors[i % cfg.colors.length]
        });
      }
    };

    function drawSeri(ctx, x, y, phase, m, t, cs, color, label, cameoOutfit) {
      const sheet = imgs.seriwalk;
      const single = imgs.seriidle || this.spriteSeri;
      const emoteKey = (this.seri.emote && this.seri.emoteUntil > t) ? this.seri.emote : null;
      const emoteImg = emoteKey ? imgs['seri_' + emoteKey] : null;
      if (!emoteImg && !single && !sheet) return origDraw(ctx, x, y, m.turn >= 0 ? 1 : -1, phase, 'seri', color, label, cameoOutfit);
      const walking = m.moving && !emoteImg;
      let src = emoteImg || single || sheet; let sx = 0; let sw = src.width;
      if (!emoteImg && walking && sheet) {
        const n = (CFG.seriWalkFrames) || 4;
        sw = sheet.width / n;
        sx = (Math.floor((phase / TAU) * n) % n) * sw;
        src = sheet;
      }
      const heightMult = emoteKey === 'hug' ? 1.2 : (emoteImg ? 1.06 : 1.0);
      const H = (CFG.seriHeight || 72) * heightMult * cs; const W = H * (sw / src.height);
      const hop = hopOffset(m, t);
      const s = Math.abs(Math.sin(phase * 1.15));
      const wag = (emoteImg || this.seri.wagBoost > 0) ? Math.abs(Math.sin(t * 14)) * 3.5 * cs : 0;
      const bounce = (walking ? s * 5 * cs * m.moveAmt : 0) + wag + hop.y * 0.45 * cs;
      const tilt = emoteImg ? Math.sin(t * 10) * 0.045 : (walking && src !== sheet ? Math.sin(phase * 1.15) * 0.05 * m.moveAmt : 0);
      const breath = walking ? 0 : Math.sin(t * 3.1) * 0.018;

      ctx.save();
      ctx.translate(x, y);
      shadow(ctx, 22 * cs, bounce);
      ctx.save();
      ctx.translate(0, -bounce);
      ctx.rotate(tilt);
      ctx.scale(turnScale(m) * hop.sx, (1 + breath) * hop.sy);
      ctx.drawImage(src, sx, 0, sw, src.height, -W / 2, -H + 6, W, H);
      const scId = this.currentScene && this.currentScene.id;
      const holdingLeash = !emoteImg && scId === 'studio_d00' && this.flags && this.flags.p2_hasLeash;
      if (holdingLeash) {
        // 정지(seri_idle)와 걷기(seri_walk) 프레임 각각 입(주둥이) 위치에 밀착
        const mx = walking ? W * 0.34 : W * 0.36;
        const my = walking ? -H * 0.56 : -H * 0.64;
        const trail = walking ? -4.5 * cs : 0;
        const sway = Math.sin(t * 5.0) * 1.2 * cs + (walking ? Math.sin(phase) * 1.4 * cs : 0);
        const lw = Math.max(1.5, 2.0 * cs);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // 1) 입에 살짝 물려 턱 아래로 자연스럽게 늘어진 고리 외곽선
        ctx.strokeStyle = '#5c1f1c';
        ctx.lineWidth = lw + 1.2 * cs;
        ctx.beginPath();
        ctx.moveTo(mx - 1.0 * cs, my);
        ctx.bezierCurveTo(
          mx + 3.5 * cs + trail * 0.4 + sway * 0.4, my + 6 * cs,
          mx + 5.5 * cs + trail + sway, my + 14 * cs,
          mx + 1.0 * cs + trail + sway, my + 16.5 * cs
        );
        ctx.bezierCurveTo(
          mx - 3.5 * cs + trail + sway * 0.7, my + 17.5 * cs,
          mx - 4.0 * cs + trail * 0.5 + sway * 0.4, my + 10 * cs,
          mx + 0.5 * cs, my + 1.0 * cs
        );
        ctx.stroke();
        // 2) 빨간 가죽 줄 본체
        ctx.strokeStyle = '#c83a32';
        ctx.lineWidth = lw;
        ctx.stroke();
        // 3) 짧은 끝줄 + 작은 황동 고리
        ctx.strokeStyle = '#5c1f1c';
        ctx.lineWidth = lw + 0.9 * cs;
        ctx.beginPath();
        ctx.moveTo(mx + 0.5 * cs, my + 0.5 * cs);
        ctx.quadraticCurveTo(mx + 4.5 * cs + trail * 0.4 + sway * 0.4, my + 3.5 * cs, mx + 6.0 * cs + trail * 0.7 + sway * 0.7, my + 8.5 * cs);
        ctx.stroke();
        ctx.strokeStyle = '#c83a32';
        ctx.lineWidth = lw * 0.82;
        ctx.stroke();
        ctx.fillStyle = '#e6b85c';
        ctx.strokeStyle = '#6e4c1a';
        ctx.lineWidth = Math.max(0.7, 0.8 * cs);
        ctx.beginPath();
        ctx.arc(mx + 6.2 * cs + trail * 0.7 + sway * 0.7, my + 9.5 * cs, 1.7 * cs, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      drawNotes(ctx, m, -H - 4 - bounce);
      if (this.seri.bubbleTimer > 0 && this.seri.bubble) {
        this.drawSpeechPill(ctx, 0, -H - 8 - bounce, this.seri.bubble, '#fff7e0', '#38291d');
      }
      ctx.restore();
    }

    function drawNpc(ctx, x, y, phase, type, m, t, cs, im, cfg, color, label, cameoOutfit, sc) {
      const walking = m.moving;
      const hop = hopOffset(m, t);
      // 서 있을 때는 차분히 제자리에 서 있도록 좌우 흔들림·박자 끄덕임 제거, 아주 미세한 숨쉬기만 유지
      const breath = walking ? 0 : Math.sin(t * 1.4 + m.seed) * 0.0045;
      const s = Math.abs(Math.sin(phase));
      const bounce = (walking ? s * 5 * cs * m.moveAmt : 0) + hop.y * cs;
      const tilt = walking ? Math.sin(phase) * 0.04 * m.moveAmt : 0;

      if (!im) {
        ctx.save();
        ctx.translate(x, y - bounce);
        ctx.scale(hop.sx, hop.sy + breath);
        ctx.translate(-x, -y);
        origDraw(ctx, x, y, m.turn >= 0 ? 1 : -1, phase, type, color, label, cameoOutfit);
        ctx.restore();
        ctx.save();
        ctx.translate(x, y);
        drawNotes(ctx, m, -130 * cs - bounce);
        ctx.restore();
        return;
      }

      const H = (cfg.height || (type === 'cameo' ? 172 : 152)) * cs;
      const W = H * (im.width / im.height);
      ctx.save();
      ctx.translate(x, y);
      shadow(ctx, Math.min(W * 0.42, 34 * cs), bounce);
      ctx.save();
      ctx.translate(0, -bounce);
      ctx.rotate(tilt);
      ctx.scale(turnScale(m) * hop.sx * (1 - breath * 0.4), hop.sy + breath);
      ctx.drawImage(im, -W / 2, -H + 4, W, H);
      ctx.restore();
      if (type === 'npc' && label && !this.dialogueState) {
        this.drawSpeechPill(ctx, 0, -H - 10 - bounce, label, 'rgba(255,250,236,0.92)', '#3b2c22');
      }
      drawNotes(ctx, m, -H - bounce);
      ctx.restore();
    }

    // ── 말 걸 때: 통! + 음표, 대화창에 그림 크게 ─────────────────────
    function talkerFromActive(g, dialogueId) {
      const it = g.activeInteractable;
      const sc = g.currentScene;
      if (!sc) return null;
      if (it && g.cameoState && it.id === g.cameoState.spec.id) return g.cameoState;
      const direct = it && sc.npcs.find((n) => n.id === it.id);
      if (direct) return direct;
      // 문·무대 같은 곳에서 대화가 열려도, 근처에 그 대화의 주인공 NPC가 있으면 그 사람이 통!
      let best = null; let bestD = 420;
      sc.npcs.forEach((n) => {
        if (n.dialogueId !== dialogueId) return;
        const d = Math.hypot(n.x - g.player.x, n.y - g.player.y);
        if (d < bestD) { bestD = d; best = n; }
      });
      return best;
    }
    function talkerImage(g, ent) {
      if (!ent) return null;
      if (ent === g.cameoState) return imgs['npc:' + ent.spec.id] || imgs['npc:CAM001'];
      return imgs['npc:' + ent.id];
    }

    const origOpen = game.openDialogue.bind(game);
    game.openDialogue = function (dialogueId) {
      const wasOpen = !!this.dialogueState;
      if (!wasOpen) {
        const ent = talkerFromActive(this, dialogueId);
        this._motionTalker = ent;
        if (ent) {
          const m = st(ent);
          m.hopT = now();
          const notes = ['♪', '♫', '♩', '♬'];
          const colors = ['#ffe39e', '#ffd0e0', '#bfe6ff'];
          for (let i = 0; i < 3; i++) {
            m.notes.push({ t0: now() + i * 0.12, ch: notes[(Math.random() * 4) | 0], dx: (i - 1) * 16, size: 18 + i * 3, color: colors[i % 3] });
          }
          if (window.gameSynth && window.gameSynth.playSeriPawNote) {
            try { window.gameSynth.playSeriPawNote(); } catch (e) { /* 소리 실패해도 계속 */ }
          }
        }
      }
      return origOpen(dialogueId);
    };

    const origLine = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origLine();
      const line = this.dialogueState && this.dialogueState.lines[this.dialogueState.index];
      if (!line) return;
      const pWrap = document.getElementById('portrait-frame');
      let src = null; let alt = '';
      if (line.portrait === 'heroine') {
        // 주인공 대화창 초상화는 항상 햇살 프로필 사진(portrait_heroine.png) 유지
      } else if (line.portrait !== 'seri') {
        let im = (this._motionArtist && imgs['artist:' + this._motionArtist]) || talkerImage(this, this._motionTalker);
        if (!im && line.speaker) {
          const cleanSpk = String(line.speaker).replace(/[✎♪♫]/g, '').trim();
          if (this.currentScene && this.currentScene.npcs) {
            const byName = this.currentScene.npcs.find((n) => n.name && (cleanSpk === n.name || cleanSpk.includes(n.name) || n.name.includes(cleanSpk)));
            if (byName && imgs['npc:' + byName.id]) im = imgs['npc:' + byName.id];
          }
          if (!im && Array.isArray(window.GAME_ARTISTS_408)) {
            const art = window.GAME_ARTISTS_408.find((a) => a.name && (cleanSpk === a.name || cleanSpk.includes(a.name)));
            if (art && imgs['artist:' + art.id]) im = imgs['artist:' + art.id];
          }
          if (!im && /엘링턴/.test(cleanSpk)) im = imgs['artist:NPC006'] || imgs['npc:npc_c2_ellington'];
          if (!im && /스트레이혼/.test(cleanSpk)) im = imgs['artist:S001'];
          if (!im && /소니 롤린스/.test(cleanSpk)) im = imgs['artist:NPC363'] || imgs['npc:npc_sonny_static'];
          if (!im && /짐 홀/.test(cleanSpk)) im = imgs['artist:NPC367'] || imgs['npc:npc_jim_hall_static'];
        }
        if (im) { src = im.src; alt = line.speaker || ''; }
      }
      if (src && pWrap) {
        const same = pWrap.dataset.motionSrc === src;
        pWrap.innerHTML = `<img class="motion-portrait${same ? '' : ' pop'}" src="${src}" alt="">`;
        pWrap.firstChild.alt = alt;
        pWrap.dataset.motionSrc = src;
      } else if (pWrap) {
        pWrap.dataset.motionSrc = '';
      }
    };

    const origAdvance = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      origAdvance();
      if (!this.dialogueState) { this._motionTalker = null; this._motionArtist = null; }
    };

    // 408명 아티스트 만남: 그림이 정해진 사람은 대화창에 크게
    if (typeof game.startArtistMeeting === 'function') {
      const origMeet = game.startArtistMeeting.bind(game);
      game.startArtistMeeting = function (id) {
        this._motionArtist = id;
        return origMeet(id);
      };
    }

    // 옷장 카드에 옷 그림 작게 보여 주기
    const origWardrobe = game.openWardrobeModal.bind(game);
    game.openWardrobeModal = function () {
      origWardrobe();
      document.querySelectorAll('#wardrobe-outfit-list [data-outfit]').forEach((el) => {
        const id = el.dataset.outfit;
        const im = imgs[`outfit:${id}@${game.selectedHair}`] || imgs['outfit:' + id] || ((spec && spec.hairOptions) || []).map((h) => imgs[`outfit:${id}@${h.id}`]).find(Boolean);
        if (im && !el.querySelector('.motion-thumb')) {
          const th = document.createElement('img');
          th.className = 'motion-thumb';
          th.src = im.src;
          th.alt = '';
          el.insertBefore(th, el.firstChild);
        }
      });
    };

    // 12-12 '✨ 단서' 이름표가 세리·인물 몸에 가려지던 문제: 인물을 다 그린 뒤 같은 자리에 다시 그림
    const pillQueue = [];
    const origPill = game.drawSpeechPill.bind(game);
    game.drawSpeechPill = function (ctx, x, y, text, bg, fg) {
      if (text === '✨ 단서' && !this._pillFlush) { pillQueue.push([ctx, ctx.getTransform(), x, y, text, bg, fg]); return; }
      return origPill(ctx, x, y, text, bg, fg);
    };
    const origLight = game.renderAtmosphericLighting.bind(game);
    game.renderAtmosphericLighting = function (ctx, sc) {
      if (pillQueue.length) {
        this._pillFlush = true;
        for (const [c, tf, x, y, text, bg, fg] of pillQueue.splice(0)) { c.save(); c.setTransform(tf); origPill(c, x, y, text, bg, fg); c.restore(); }
        this._pillFlush = false;
      }
      return origLight(ctx, sc);
    };

    const style = document.createElement('style');
    style.textContent = `
      .portrait-frame:has(img.motion-portrait) { overflow: hidden; border-radius: 18px 18px 0 0; }
      .portrait-frame img.motion-portrait { width: 100%; height: 100%; max-width: none; max-height: none; object-fit: cover; object-position: 50% 4%; border-radius: 0; -webkit-mask-image: linear-gradient(to bottom, #000 72%, transparent 100%); mask-image: linear-gradient(to bottom, #000 72%, transparent 100%); transform-origin: 50% 100%; }
      .portrait-frame img.motion-portrait.pop { animation: motionPop .42s cubic-bezier(.3,1.7,.5,1); }
      @keyframes motionPop { 0% { transform: scale(.55) translateY(18px); opacity: 0; } 100% { transform: none; opacity: 1; } }
      .town-card img.motion-thumb { float: right; height: 72px; margin: -4px 0 0 10px; }
    `;
    document.head.appendChild(style);
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 0));
  else setTimeout(install, 0);
})();
