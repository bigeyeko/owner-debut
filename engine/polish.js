// 《우리 주인 데뷔시키기》 사운드 · 연출 다듬기 드롭인 패치
// 사용법: index.html 맨 아래(다른 패치들 뒤)에 <script src="engine/polish.js"></script>
//
// ① 대화창 타이핑: 글자가 한 자씩 나오고, 작은 '톡톡' 소리(코드 합성, 말하는 사람마다 음높이 다름)
//    - 글자가 나오는 중에 E/Space/클릭 → 문장을 바로 다 보여 줌. 한 번 더 → 다음 줄
//    - 선택지는 문장이 다 나온 뒤에 나타남
// ② 말 걸 때 카메라: 주인과 말 상대 사이로 부드럽게 옮겨 가며 살짝 줌인, 대화창이 톡 튀어오름
//    (NPC가 '통!' 튀는 것은 motion_patch.js 가 이미 하고 있어요)
// ③ 장면 전환: 조금 더 부드러운 페이드 + 도시 이름 카드
// ④ BGM: 두 개의 재생기로 장면이 바뀔 때 겹쳐 넘기기(크로스페이드), 곡 끝↔처음 이음새를 살짝 페이드,
//    파일이 없으면 지금 곡을 끊지 않음
// 설정: 메뉴의 '⌨ 타이핑 소리' 로 켜고 끔 (localStorage 'wjds_typing_sound')

(function attachPolish() {
  const now = () => performance.now() / 1000;

  // ── iOS 오디오 세션 동적 전환: BGM이 켜져 있을 때만 'playback', 꺼짐/음소거 시 'ambient'로 두어 유튜브 뮤직 등 외부 음악을 끊지 않음 ──
  function syncAudioSession() {
    try {
      if (!navigator.audioSession) return;
      const bgm = window.gameBgm;
      const bgmActive = !!(bgm && !bgm.isMuted && !bgm._userPaused && bgm.baseVolume > 0.001 && (bgm.isPlaying || bgm._pendingTrack));
      const want = bgmActive ? 'playback' : 'ambient';
      if (navigator.audioSession.type !== want) {
        navigator.audioSession.type = want;
      }
    } catch (e) {}
  }
  syncAudioSession();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncAudioSession();
  });

  // ── 효과음 (Web Audio 합성, Safari/iOS 제스처 잠금 해제 포함) ──────
  let ac = null;
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
    }
    if (ac.state === 'suspended') {
      try { ac.resume(); } catch (e) {}
    }
    return ac;
  }
  function unlockAudio() {
    syncAudioSession();
    if (typingSound) {
      const a = audio();
      if (a) {
        if (a.state === 'suspended') {
          try { a.resume(); } catch (e) {}
        }
        try {
          const b = a.createBuffer(1, 1, 22050);
          const s = a.createBufferSource();
          s.buffer = b;
          s.connect(a.destination);
          s.start(0);
        } catch (e) {}
      }
    }
    if (window.gameSynth && window.gameSynth.ctx && window.gameSynth.ctx.state === 'suspended') {
      try { window.gameSynth.ctx.resume(); } catch (e) {}
    }
    // iOS 모바일에서 자동재생이 막혀 멈춰 있던 BGM이 있으면 첫 터치 시 즉시 재생 재개
    const bgm = window.gameBgm;
    if (bgm && !bgm.isMuted && !bgm.isPlaying && bgm._pendingTrack && !bgm._userPaused) {
      const id = bgm._pendingTrack;
      bgm._pendingTrack = null;
      try { bgm.playTrack(id); } catch (e) {}
    }
  }
  ['pointerdown', 'keydown', 'touchstart', 'click'].forEach((ev) => {
    window.addEventListener(ev, unlockAudio, { capture: true, passive: true });
  });

  // 아주 짧은 나무 건반 같은 '톡' (BGM 위에서도 또렷하게 들리도록 음량 보강)
  function blip(freq, vol = 0.18, dur = 0.05) {
    const a = audio();
    if (!a || a.state === 'suspended') return;
    const t = a.currentTime;
    const o = a.createOscillator();
    const g = a.createGain();
    const f = a.createBiquadFilter();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.84, t + dur);
    f.type = 'lowpass';
    f.frequency.value = 3200;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  // 장면 전환 때 부드러운 '쉬익' (필터 걸린 잡음)
  function whoosh() {
    if (!typingSound) return;
    const a = audio();
    if (!a || a.state === 'suspended') return;
    const t = a.currentTime;
    const len = Math.floor(a.sampleRate * 0.55);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(380, t);
    f.frequency.exponentialRampToValueAtTime(1600, t + 0.45);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
    src.connect(f); f.connect(g); g.connect(a.destination);
    src.start(t);
  }

  const SOUND_KEY = 'wjds_typing_sound';
  let typingSound = true;
  try { typingSound = localStorage.getItem(SOUND_KEY) !== 'off'; } catch (e) { /* 무시 */ }

  window.gameSfx = {
    isEnabled: () => typingSound,
    setEnabled: (v) => {
      typingSound = !!v;
      try { localStorage.setItem(SOUND_KEY, typingSound ? 'on' : 'off'); } catch (e) {}
      if (typingSound) { unlockAudio(); blip(660, 0.18, 0.055); }
    },
    toggle: () => {
      window.gameSfx.setEnabled(!typingSound);
      return typingSound;
    },
    blip,
    whoosh,
    unlock: unlockAudio
  };

  function install() {
    const game = window.gameInstance;
    if (!game || game._polishInstalled) return;
    game._polishInstalled = true;

    // ── 스타일 ─────────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = `
      #dialogue-box.open.polish-pop { animation: polishBoxPop .38s cubic-bezier(.25,1.5,.5,1); }
      @keyframes polishBoxPop { 0% { transform: translateX(-50%) translateY(34px) scale(.96); opacity: 0; } 100% { transform: translateX(-50%) translateY(0) scale(1); opacity: 1; } }
      #dialogue-box .dialogue-speaker.polish-pop { animation: polishName .3s ease-out; }
      @keyframes polishName { 0% { transform: translateY(6px); opacity: .2; } 100% { transform: none; opacity: 1; } }
      #dialogue-box.polish-typing .dialogue-next-indicator { opacity: 0 !important; }
      #dialogue-box.polish-typing .dialogue-choices { visibility: hidden; }
      #dialogue-box .dialogue-choices.polish-in .choice-btn { animation: polishChoice .28s ease-out both; }
      #dialogue-box .dialogue-choices.polish-in .choice-btn:nth-child(2) { animation-delay: .06s; }
      #dialogue-box .dialogue-choices.polish-in .choice-btn:nth-child(3) { animation-delay: .12s; }
      @keyframes polishChoice { 0% { transform: translateY(8px); opacity: 0; } 100% { transform: none; opacity: 1; } }
      #fade-overlay { transition: opacity .34s ease-in-out !important; background: radial-gradient(ellipse at center, #1b2233 0%, #0d111a 70%) !important; }
      #polish-title-card { position: fixed; left: 50%; top: 38%; transform: translate(-50%, -50%); z-index: 95; pointer-events: none; text-align: center; opacity: 0; transition: opacity .6s ease, transform .9s ease; }
      #polish-title-card.show { opacity: 1; transform: translate(-50%, -56%); }
      #polish-title-card .t { font-family: Georgia, 'Nanum Myeongjo', serif; font-size: clamp(26px, 4.2vw, 46px); color: #fff3d6; letter-spacing: 2px; text-shadow: 0 3px 18px rgba(0,0,0,.75); }
      #polish-title-card .line { width: 0; height: 1.5px; margin: 10px auto; background: linear-gradient(90deg, transparent, #e6c78d, transparent); transition: width .9s ease .15s; }
      #polish-title-card.show .line { width: min(420px, 70vw); }
      #polish-title-card .s { font-size: clamp(12px, 1.5vw, 15px); color: #e6c78d; letter-spacing: 1px; text-shadow: 0 2px 10px rgba(0,0,0,.8); }
    `;
    document.head.appendChild(style);

    const box = document.getElementById('dialogue-box');
    const textEl = document.getElementById('dialogue-text');
    const nameEl = document.getElementById('dialogue-speaker');
    const choicesEl = document.getElementById('dialogue-choices');

    // ── ① 타이핑 ───────────────────────────────────────────────
    const typer = { full: '', shown: 0, timer: null, active: false, pitch: 520, last: 0 };
    const CPS = 38; // 1초에 나오는 글자 수

    function speakerPitch(line) {
      if (!line) return 520;
      if (line.portrait === 'heroine') return 660;
      if (line.portrait === 'seri') return 900;
      const nm = String(line.speaker || '');
      if (nm.startsWith('🎼') || nm.startsWith('(')) return 440;
      let h = 0;
      for (let i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) % 997;
      return 330 + (h % 9) * 28; // 사람마다 조금씩 다른 높이
    }

    function finishTyping() {
      clearInterval(typer.timer);
      typer.timer = null;
      typer.active = false;
      textEl.textContent = typer.full;
      box.classList.remove('polish-typing');
      if (choicesEl.children.length) {
        choicesEl.classList.remove('polish-in');
        void choicesEl.offsetWidth;
        choicesEl.classList.add('polish-in');
      }
    }

    function startTyping(line) {
      clearInterval(typer.timer);
      typer.full = textEl.textContent || '';
      typer.shown = 0;
      typer.pitch = speakerPitch(line);
      typer.active = typer.full.length > 0;
      if (!typer.active) return;
      box.classList.add('polish-typing');
      textEl.textContent = '';
      const t0 = now();
      typer.timer = setInterval(() => {
        const target = Math.min(typer.full.length, Math.floor((now() - t0) * CPS) + 1);
        if (target <= typer.shown) return;
        const prev = typer.shown;
        typer.shown = target;
        textEl.textContent = typer.full.slice(0, typer.shown);
        // 두 글자마다 한 번, 공백·문장부호는 조용히
        const ch = typer.full[typer.shown - 1];
        if (typingSound && Math.floor(typer.shown / 2) !== Math.floor(prev / 2) && /[^\s.,!?…·()\-~"'“”‘’]/.test(ch) && now() - typer.last > 0.05) {
          typer.last = now();
          const seriLine = line && line.portrait === 'seri';
          blip(typer.pitch * (1 + (Math.random() - 0.5) * 0.08), seriLine ? 0.14 : 0.18, seriLine ? 0.038 : 0.05);
        }
        if (typer.shown >= typer.full.length) finishTyping();
      }, 16);
    }

    let lastSpeaker = null;
    const origRender = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origRender();
      const line = this.dialogueState && this.dialogueState.lines[this.dialogueState.index];
      if (!line) return;
      if (nameEl && nameEl.textContent !== lastSpeaker) {
        lastSpeaker = nameEl.textContent;
        nameEl.classList.remove('polish-pop');
        void nameEl.offsetWidth;
        nameEl.classList.add('polish-pop');
      }
      startTyping(line);
    };

    const origAdvance = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      if (typer.active) { finishTyping(); return; }
      origAdvance();
      if (!this.dialogueState) {
        lastSpeaker = null;
        clearInterval(typer.timer);
        typer.active = false;
        box.classList.remove('polish-typing', 'polish-pop');
      }
    };
    // 선택지 버튼은 타이핑 중엔 숨겨져 있어서 눌리지 않음(visibility:hidden)

    // ── ② 말 걸 때 카메라 · 대화창 튀어오름 · 화자별 동적 포커싱 ────
    const isPortraitMobile = () => (game.viewWidth || window.innerWidth) <= 760 && (game.viewHeight || window.innerHeight) >= (game.viewWidth || window.innerWidth);
    const isLandscapeMobile = () => (game.viewHeight || window.innerHeight) <= 520 && (game.viewWidth || window.innerWidth) > (game.viewHeight || window.innerHeight);
    const isMobileViewport = () => isPortraitMobile() || isLandscapeMobile();

    function normName(s) {
      return String(s || '').replace(/[✎🐾🎵🎼()·\s]/g, '').toLowerCase();
    }

    function resolveSpeakerTarget(g, sc, line) {
      const mobile = isMobileViewport();
      const base = g.getBaseZoom(sc);
      const actor = g.seriMode ? g.seri : g.player;
      const talker = g._motionTalker;
      const talkerValid = talker && typeof talker.x === 'number' && Math.hypot(talker.x - actor.x, talker.y - actor.y) < 900;

      if (!line) {
        return { x: actor.x, y: actor.y - 60, zoom: base * (mobile ? 1.16 : 1.12) };
      }

      const sp = String(line.speaker || '');
      const spNorm = normName(sp);

      // 1) 세리가 말할 때 → 세리에게 클로즈업
      if (line.portrait === 'seri' || sp.includes('세리')) {
        return { x: g.seri.x, y: g.seri.y - 34, zoom: base * (mobile ? 1.30 : 1.24) };
      }

      // 2) 주인공이 말할 때 → 주인공에게 포커싱 (P-2 잠든 상태면 책상 위 주인)
      if (line.portrait === 'heroine' || (g.playerName && sp.includes(g.playerName))) {
        if (g.seriMode && sc.storyPose) {
          return { x: sc.storyPose.x, y: sc.storyPose.y - sc.storyPose.h * 0.55, zoom: base * (mobile ? 1.24 : 1.18) };
        }
        return { x: g.player.x, y: g.player.y - 72, zoom: base * (mobile ? 1.24 : 1.18) };
      }

      // 3) 지문/내레이션/시스템 안내 → 주인과 상대의 투샷 미드포인트
      if (!sp || sp.startsWith('(') || sp.startsWith('🎼') || sp.startsWith('🐾') || sp.startsWith('📖')) {
        if (talkerValid) {
          return {
            x: (actor.x + talker.x) * 0.5,
            y: (actor.y + talker.y) * 0.5 - 56,
            zoom: base * (mobile ? 1.16 : 1.12)
          };
        }
        return { x: actor.x, y: actor.y - 60, zoom: base * (mobile ? 1.14 : 1.08) };
      }

      // 4) 특정 NPC/카메오가 말할 때 → 이름이 일치하는 NPC 우선, 없으면 _motionTalker
      if (spNorm.length >= 2) {
        const candidates = [];
        if (Array.isArray(sc.npcs)) candidates.push(...sc.npcs);
        if (g.cameoState && typeof g.cameoState.x === 'number') candidates.push(g.cameoState);
        let bestNpc = null;
        let bestDist = Infinity;
        for (let i = 0; i < candidates.length; i++) {
          const c = candidates[i];
          if (!c || typeof c.x !== 'number') continue;
          const cn = normName(c.name || c.label || '');
          if (!cn) continue;
          if (cn.includes(spNorm) || spNorm.includes(cn)) {
            const d = Math.hypot(c.x - actor.x, c.y - actor.y);
            if (d < 950 && d < bestDist) { bestDist = d; bestNpc = c; }
          }
        }
        if (bestNpc) {
          return { x: bestNpc.x, y: bestNpc.y - 72, zoom: base * (mobile ? 1.28 : 1.22) };
        }
      }

      if (talkerValid) {
        return { x: talker.x, y: talker.y - 70, zoom: base * (mobile ? 1.26 : 1.20) };
      }

      return { x: actor.x, y: actor.y - 64, zoom: base * (mobile ? 1.18 : 1.14) };
    }

    function applyLineCameraZoom(g) {
      const sc = g.currentScene;
      const ds = g.dialogueState;
      if (!sc || !ds) return;
      const line = ds.lines && ds.lines[ds.index];
      const tgt = resolveSpeakerTarget(g, sc, line);
      g._polishSpeakerTarget = tgt;
      g.camera.targetZoom = Math.min(1.68, Math.max(g.getBaseZoom(sc), tgt.zoom));
    }

    const origOpen = game.openDialogue.bind(game);
    game.openDialogue = function (id) {
      const wasOpen = !!this.dialogueState;
      origOpen(id);
      if (!wasOpen && this.dialogueState) {
        box.classList.remove('polish-pop');
        void box.offsetWidth;
        box.classList.add('polish-pop');
      }
      if (this.dialogueState) applyLineCameraZoom(this);
    };

    const origRenderCam = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origRenderCam();
      if (this.dialogueState) applyLineCameraZoom(this);
    };

    const origAdvCam = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      origAdvCam();
      if (!this.dialogueState && this.currentScene) {
        this._polishSpeakerTarget = null;
        this.camera.targetZoom = this.getBaseZoom(this.currentScene);
      }
    };

    // 카메라 무빙: 대화 중엔 말하는 인물에게 부드럽게 패닝+포커싱(모바일 세로 화면은 대화창 위로 프레이밍), 이동 중엔 진행 방향 살짝 선행
    let focusW = 0;
    let smoothFx = null;
    let smoothFy = null;
    let lookX = 0;
    let lookY = 0;
    let lastActorX = null;
    let lastActorY = null;
    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      const sc = this.currentScene;
      const prevX = this.camera.x;
      const prevY = this.camera.y;
      origUpdate(dt);
      if (!sc || this.currentScene !== sc) {
        focusW = 0; smoothFx = null; smoothFy = null; lookX = 0; lookY = 0; lastActorX = null; lastActorY = null;
        return;
      }

      const mobile = isMobileViewport();
      const actor = this.seriMode ? this.seri : this.player;
      const inDialogue = !!this.dialogueState;
      const viewW = this.viewWidth / this.camera.zoom;
      const viewH = this.viewHeight / this.camera.zoom;

      // 이동 방향 선행(모바일 좁은 화면에서 앞길 시야 확보)
      if (lastActorX !== null && dt > 0.001) {
        const vx = (actor.x - lastActorX) / dt;
        const vy = (actor.y - lastActorY) / dt;
        const speed = Math.hypot(vx, vy);
        const wantLX = (!inDialogue && mobile && speed > 20) ? (vx / speed) * 48 : 0;
        const wantLY = (!inDialogue && mobile && speed > 20) ? (vy / speed) * 24 : 0;
        lookX += (wantLX - lookX) * Math.min(1, dt * 3.5);
        lookY += (wantLY - lookY) * Math.min(1, dt * 3.5);
      }
      lastActorX = actor.x;
      lastActorY = actor.y;

      focusW += ((inDialogue ? 1 : 0) - focusW) * Math.min(1, dt * 4.4);

      if (inDialogue) {
        const line = this.dialogueState.lines && this.dialogueState.lines[this.dialogueState.index];
        const tgt = this._polishSpeakerTarget || resolveSpeakerTarget(this, sc, line);
        if (smoothFx === null) { smoothFx = tgt.x; smoothFy = tgt.y; }
        const sk = Math.min(1, dt * 5.2);
        smoothFx += (tgt.x - smoothFx) * sk;
        smoothFy += (tgt.y - smoothFy) * sk;
      } else if (focusW < 0.004) {
        focusW = 0;
        smoothFx = null;
        smoothFy = null;
        if (mobile && (Math.abs(lookX) > 0.5 || Math.abs(lookY) > 0.5)) {
          const cx = actor.x + lookX;
          const cy = actor.y - 36 + lookY;
          const dX = Math.max(0, Math.min(Math.max(0, sc.worldWidth - viewW), cx - viewW / 2));
          const dY = Math.max(0, Math.min(Math.max(0, sc.worldHeight - viewH), cy - viewH / 2));
          const k = Math.min(1, dt * 5.0);
          this.camera.x = prevX + (dX - prevX) * k;
          this.camera.y = prevY + (dY - prevY) * k;
        }
        return;
      }

      const fx = smoothFx !== null ? smoothFx : actor.x;
      const fy = smoothFy !== null ? smoothFy : actor.y - 60;
      const cx = actor.x + (fx - actor.x) * focusW + lookX * (1 - focusW);
      // 모바일 세로/가로 화면 모두 하단 대화창에 인물이 가리지 않게 상단 중앙으로 자동 프레이밍
      const offsetRatio = isPortraitMobile() ? 0.17 : (isLandscapeMobile() ? 0.12 : 0.05);
      const dialogueYOffset = viewH * offsetRatio * focusW;
      const cy = actor.y + (fy - actor.y) * focusW + dialogueYOffset + lookY * (1 - focusW);
      const dX = Math.max(0, Math.min(Math.max(0, sc.worldWidth - viewW), cx - viewW / 2));
      const dY = Math.max(0, Math.min(Math.max(0, sc.worldHeight - viewH), cy - viewH / 2));
      const k = Math.min(1, dt * 5.4);
      this.camera.x = prevX + (dX - prevX) * k;
      this.camera.y = prevY + (dY - prevY) * k;
    };

    // ── ③ 장면 전환: 쉬익 + 도시 이름 카드 ───────────────────────
    const card = document.createElement('div');
    card.id = 'polish-title-card';
    card.innerHTML = '<div class="t"></div><div class="line"></div><div class="s"></div>';
    document.body.appendChild(card);
    let cardTimer = null;
    function showTitleCard(sc) {
      if (!sc) return;
      card.querySelector('.t').textContent = sc.title || '';
      card.querySelector('.s').textContent = sc.subtitle || '';
      card.classList.remove('show');
      void card.offsetWidth;
      card.classList.add('show');
      clearTimeout(cardTimer);
      cardTimer = setTimeout(() => card.classList.remove('show'), 2300);
    }
    const origLoad = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      const from = this.currentScene && this.currentScene.id;
      origLoad(sceneId, customSpawn, withFade);
      if (from && from !== sceneId) {
        if (withFade) whoosh();
        const sc = window.GAME_SCENES[sceneId];
        // 바깥 마을(wide-roam)과 에필로그에 들어갈 때만 이름 카드
        if (sc && (sc.mode === 'wide-roam' || /^epilogue/.test(sceneId))) setTimeout(() => showTitleCard(sc), withFade ? 420 : 60);
      }
    };

    // ── ④ BGM 크로스페이드 · 루프 이음새 ─────────────────────────
    upgradeBgm();

    // ── 메뉴 중복 버튼 제거: 하단 사운드 박스의 [효과음 (타이핑)] 토글과 단일 연동 ──
  }

  // ── BGM 매니저 보강 ───────────────────────────────────────────
  // 장면 → 곡 (bgm.js 트랙 설명 기준): D00 작업실=믿는사람, 합주실·실내 아지트=세상을 선물이라…,
  // 바깥 12마을=안녕 파랑, 에필로그=나의 봄, 너(파일 없으면 지금 곡 유지)
  const ALT_FILES = {
    main_blue: ['assets/audio/안녕 파랑.mp3'],
    believe: ['assets/audio/믿는사람.mp3'],
    gift: [],
    magic: [],
    spring: ['assets/audio/나의 봄, 너.wav']
  };
  function sceneTrack(sceneId) {
    const sc = window.GAME_SCENES && window.GAME_SCENES[sceneId];
    if (!sc) return null;
    if (sceneId === 'studio_d00') return 'believe';
    if (/^epilogue/.test(sceneId)) return 'spring';
    if (sceneId === 'ny_rehearsal_d03' || /^afterhours/.test(sceneId) || sceneId === 'c3_club_jim_hall') return 'gift';
    if (sc.mode === 'wide-roam') return 'main_blue';
    return null; // 그 밖의 장면은 지금 곡 유지
  }

  function upgradeBgm() {
    const bgm = window.gameBgm;
    if (!bgm || bgm._polished) return;
    bgm._polished = true;
    const tracks = window.GAME_BGM_TRACKS || [];
    const players = [bgm.audio, new Audio()];
    players.forEach((p) => { p.loop = true; p.preload = 'auto'; });
    let cur = 0; // 지금 소리 나는 재생기
    const gains = [1, 0]; // 크로스페이드 게인
    let duck = 1; let duckTarget = 1; let duckUntil = 0;
    let wantTrack = null;
    let loading = -1; // 새 곡을 불러오는 중인 재생기 (이건 멈추지 않음)

    // 루프 이음새: 끝나기 1.2초 전부터 살짝 줄이고, 처음으로 돌아오면 0.8초 동안 다시 올림
    function seamGain(p) {
      if (!p.duration || !isFinite(p.duration)) return 1;
      const left = p.duration - p.currentTime;
      if (left < 1.2) return 0.35 + 0.65 * (left / 1.2);
      if (p.currentTime < 0.8) return 0.35 + 0.65 * (p.currentTime / 0.8);
      return 1;
    }

    setInterval(() => {
      const t = now();
      duckTarget = t < duckUntil ? 0.25 : 1;
      duck += (duckTarget - duck) * 0.25;
      const silent = bgm.isMuted || bgm.baseVolume <= 0.001;
      players.forEach((p, i) => {
        const target = i === cur ? 1 : 0;
        gains[i] += (target - gains[i]) * 0.09; // 약 1초 크로스페이드
        if (silent) {
          p.muted = true;
          if (!p.paused) p.pause();
          return;
        }
        p.muted = false;
        if (gains[i] < 0.005 && i !== cur && i !== loading && !p.paused) { p.pause(); gains[i] = 0; }
        const v = bgm.baseVolume * gains[i] * duck * seamGain(p);
        p.volume = Math.max(0, Math.min(1, v));
      });
    }, 50);

    function trySources(p, files, ok, fail) {
      let i = 0;
      const next = () => {
        if (i >= files.length) { fail(); return; }
        p.src = encodeURI(files[i++]);
        p.currentTime = 0;
        const pr = p.play();
        if (pr && pr.then) pr.then(ok).catch(next);
        else ok();
      };
      next();
    }

    bgm.playTrack = function (trackId, loop = true) {
      const track = tracks.find((t) => t.id === trackId);
      if (!track) return;
      wantTrack = trackId;
      if (this.isMuted || this.baseVolume <= 0.001) {
        this.currentTrack = track;
        this._pendingTrack = trackId;
        players.forEach((p) => { p.muted = true; if (!p.paused) p.pause(); });
        this.isPlaying = false;
        if (this.onChange) this.onChange(track, false, '');
        return;
      }
      if (this.currentTrack && this.currentTrack.id === trackId && this.isPlaying) return;
      const nextIdx = 1 - cur;
      const p = players[nextIdx];
      p.loop = loop;
      p.muted = false;
      gains[nextIdx] = 0;
      const files = [track.file].concat(ALT_FILES[trackId] || []);
      loading = nextIdx;
      trySources(p, files, () => {
        if (loading === nextIdx) loading = -1;
        if (wantTrack !== trackId || this.isMuted) { p.pause(); return; }
        cur = nextIdx;
        this.audio = p;
        this.currentTrack = track;
        this.isPlaying = true;
        this._pendingTrack = null;
        this._userPaused = false;
        syncAudioSession();
        if (this.onChange) this.onChange(track, true, '');
      }, () => {
        if (loading === nextIdx) loading = -1;
        // 모바일 자동재생 차단 시 첫 터치에서 다시 시작할 수 있도록 보류 기록
        this._pendingTrack = trackId;
        if (this.onChange) this.onChange(this.currentTrack || track, this.isPlaying, `'${track.title}' 음원이 아직 없어요 (assets/audio/)`);
      });
    };

    bgm.playForScene = function (sceneId) {
      const id = sceneTrack(sceneId);
      if (id) this.playTrack(id);
    };

    bgm.duckTemporarily = function (ms = 1400) {
      duckUntil = now() + ms / 1000;
    };

    bgm.togglePlay = function () {
      const p = players[cur];
      if (!this.currentTrack) { this.playTrack('main_blue'); return; }
      if (this.isPlaying) {
        p.pause();
        this.isPlaying = false;
        this._userPaused = true;
        syncAudioSession();
        if (this.onChange) this.onChange(this.currentTrack, false, '일시정지');
      } else {
        this.isMuted = false;
        this._userPaused = false;
        p.muted = false;
        if (this.baseVolume <= 0.001) this.baseVolume = 0.42;
        syncAudioSession();
        if (p.src) {
          p.play().then(() => {
            this.isPlaying = true;
            syncAudioSession();
            if (this.onChange) this.onChange(this.currentTrack, true, '');
          }).catch(() => {});
        } else {
          this.playTrack(this.currentTrack.id || 'main_blue');
        }
      }
    };

    bgm.setVolume = function (v) {
      const clamped = Math.max(0, Math.min(1, Number(v) || 0));
      this.baseVolume = clamped;
      try { localStorage.setItem('owner_debut_bgm_vol', String(clamped)); } catch (e) {}
      if (clamped <= 0.001) {
        this.isMuted = true;
        this._userPaused = true;
        try { localStorage.setItem('owner_debut_bgm_muted', '1'); } catch (e) {}
        players.forEach((p) => { p.muted = true; if (!p.paused) p.pause(); });
        this.isPlaying = false;
      } else {
        this.isMuted = false;
        this._userPaused = false;
        try { localStorage.setItem('owner_debut_bgm_muted', '0'); } catch (e) {}
        players.forEach((p) => { p.muted = false; p.volume = clamped; });
        const p = players[cur];
        if (p && p.paused && p.src) {
          p.play().then(() => { this.isPlaying = true; syncAudioSession(); if (this.onChange) this.onChange(this.currentTrack, true, ''); }).catch(() => {});
        } else if (!this.isPlaying && (this._pendingTrack || wantTrack)) {
          this.playTrack(this._pendingTrack || wantTrack);
        }
      }
      syncAudioSession();
      if (this.onChange) this.onChange(this.currentTrack, this.isPlaying, '');
    };

    bgm.toggleMute = function () {
      this.isMuted = !this.isMuted;
      try { localStorage.setItem('owner_debut_bgm_muted', this.isMuted ? '1' : '0'); } catch (e) {}
      if (this.isMuted) {
        // iOS Safari는 audio.volume 변경을 무시하므로 반드시 muted=true + pause() 호출
        this._userPaused = true;
        players.forEach((p) => { p.muted = true; if (!p.paused) p.pause(); });
        this.isPlaying = false;
        syncAudioSession();
        if (this.onChange) this.onChange(this.currentTrack, false, '음소거');
      } else {
        this._userPaused = false;
        if (this.baseVolume <= 0.001) this.baseVolume = 0.42;
        players.forEach((p) => { p.muted = false; });
        syncAudioSession();
        const p = players[cur];
        if (p && p.src) {
          p.play().then(() => {
            this.isPlaying = true;
            syncAudioSession();
            if (this.onChange) this.onChange(this.currentTrack, true, '');
          }).catch(() => {});
        } else {
          this.playTrack(this._pendingTrack || wantTrack || 'main_blue');
        }
        if (this.onChange) this.onChange(this.currentTrack, this.isPlaying, '');
      }
    };
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 0));
  else setTimeout(install, 0);
})();
