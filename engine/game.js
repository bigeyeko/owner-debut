// 《우리 주인 데뷔시키기》 12개 도시 모듈형 2.5D 쿼터뷰 게임 엔진
// 야외: 위에서 내려다보는 대형 2.5D 쿼터뷰 건축물·다리·강·골목·연도별 레코드문 + 5.5등신 애니 캐릭터 + 숨은 이큐현(CAM001)
// 실내: 1.2~1.3배 시네마틱 2.5D 방 전환 + 햇살·빛망울 연출

class MusicWalkGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');

    this.playerName = '다현';
    this.flags = { portalOpened: false, metSonny: false };
    this.foundCameos = new Set(); // 이큐현(CAM001) 12곳 발견 기록 (중복 집계 없음)
    this.notes = ['D00: 늦은 밤 작업실. 세리가 노트북 쪽을 유심히 보고 있다.'];
    this.currentScene = null;
    this.sceneImages = {};
    this._sceneImageSrc = {};
    this._sceneImageLoading = {};
    this.portraitHeroine = null;
    this.portraitSeri = null;
    this.portraitHeroineSrc = null;
    this.portraitSeriSrc = null;
    this.spriteHeroine = null;
    this.spriteSeri = null;
    this.dpr = 1;
    this.viewWidth = window.innerWidth;
    this.viewHeight = window.innerHeight;
    this.selectedHair = (window.GAME_CHARACTER_SPEC && window.GAME_CHARACTER_SPEC.heroine.defaultHair) || 'loose_long_wave';
    this.selectedOutfit = (window.GAME_CHARACTER_SPEC && window.GAME_CHARACTER_SPEC.heroine.defaultOutfit) || 'flowy_white_shirt_jeans';

    this.player = { x: 860, y: 530, vx: 0, vy: 0, facing: 1, speed: 245, walkPhase: 0, idleTime: 0 };
    this.seri = { x: 760, y: 555, facing: 1, walkPhase: 0, bubble: '', bubbleTimer: 0, comfortMode: false, wagBoost: 0 };
    this.camera = { x: 0, y: 0, zoom: 1.0, targetZoom: 1.0 };
    this.cameoState = null;

    this.keys = {};
    this.activeInteractable = null;
    this.activeClue = null;
    this.dialogueState = null;
    this.synthOpen = false;
    this.particles = [];
    this.lastTimestamp = 0;

    this.initParticles();
    this.preloadAssets();
    this.bindEvents();
    this.buildPianoUI();
    this.initMIDI();
    this.resize();
  }

  initParticles() {
    this.particles = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.6 + Math.random() * 3.0,
      speedY: -0.008 - Math.random() * 0.015,
      drift: (Math.random() - 0.5) * 0.01,
      alpha: 0.25 + Math.random() * 0.55
    }));
  }

  stripWhiteBg(img) {
    try {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) return { canvas: img, dataUrl: null };
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const cctx = c.getContext('2d');
      cctx.drawImage(img, 0, 0);
      const id = cctx.getImageData(0, 0, w, h);
      const d = id.data;
      const isNearWhite = (idx) => d[idx + 3] > 20 && d[idx] > 240 && d[idx + 1] > 240 && d[idx + 2] > 240;
      const cornerIdx = [0, (w - 1) * 4, ((h - 1) * w) * 4, ((h - 1) * w + (w - 1)) * 4];
      if (!cornerIdx.some((ci) => isNearWhite(ci))) return { canvas: img, dataUrl: null };
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0, tail = 0;
      const push = (x, y) => {
        const p = y * w + x;
        if (visited[p]) return;
        const idx = p * 4;
        if (d[idx + 3] === 0 || (d[idx] > 236 && d[idx + 1] > 236 && d[idx + 2] > 236)) {
          visited[p] = 1;
          queue[tail++] = p;
        }
      };
      for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
      for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
      while (head < tail) {
        const p = queue[head++];
        d[p * 4 + 3] = 0;
        const x = p % w;
        const y = (p - x) / w;
        if (x > 0) push(x - 1, y);
        if (x + 1 < w) push(x + 1, y);
        if (y > 0) push(x, y - 1);
        if (y + 1 < h) push(x, y + 1);
      }
      cctx.putImageData(id, 0, 0);
      return { canvas: c, dataUrl: c.toDataURL('image/png') };
    } catch (e) {
      return { canvas: img, dataUrl: null };
    }
  }

  getBaseZoom(sc) {
    if (!sc) return 1.0;
    const fitW = sc.worldWidth ? this.viewWidth / sc.worldWidth : 1.0;
    const fitH = sc.worldHeight ? this.viewHeight / sc.worldHeight : 1.0;
    const cover = Math.max(fitW, fitH);
    if (sc.mode === 'wide-roam' && sc.bgImage) {
      const minZ = this.viewHeight <= 520 ? 0.48 : 0.58;
      return Math.max(cover, minZ);
    }
    const base = sc.cameraZoom || 1.0;
    // 모바일(세로/가로 모두)에서는 화면 높이에 맞게 자연스럽게 맞춤(검은 여백 방지)
    if (this.viewWidth <= 760 || this.viewHeight <= 520) {
      return Math.max(cover, Math.min(base, Math.max(cover, 0.58)));
    }
    return Math.max(base, cover);
  }

  ensureSceneImage(sc, attempt = 0) {
    if (!sc || !sc.bgImage) return;
    const id = sc.id;
    const targetSrc = sc.bgImage;
    const existing = this.sceneImages[id];
    if (existing && existing.complete && existing.naturalWidth > 0 && this._sceneImageSrc[id] === targetSrc) {
      return;
    }
    if (attempt === 0 && this._sceneImageLoading[id] === targetSrc) return;
    this._sceneImageLoading[id] = targetSrc;

    const baseSrc = targetSrc.split('?')[0];
    let loadUrl = targetSrc;
    if (attempt === 1) {
      loadUrl = targetSrc + (targetSrc.includes('?') ? '&' : '?') + 'retry=1';
    } else if (attempt === 2) {
      loadUrl = baseSrc;
    } else if (attempt >= 3) {
      loadUrl = baseSrc + '?retry=' + attempt + '&t=' + Date.now();
    }

    const img = new Image();
    try { img.decoding = 'async'; img.fetchPriority = 'high'; } catch (e) {}
    img.onload = () => {
      if (img.naturalWidth > 0) {
        this.sceneImages[id] = img;
        this._sceneImageSrc[id] = targetSrc;
      }
      if (this._sceneImageLoading[id] === targetSrc) delete this._sceneImageLoading[id];
    };
    img.onerror = () => {
      if (this._sceneImageLoading[id] === targetSrc) delete this._sceneImageLoading[id];
      if (attempt < 3) {
        const delay = attempt === 0 ? 450 : (attempt === 1 ? 1100 : 2200);
        setTimeout(() => this.ensureSceneImage(sc, attempt + 1), delay);
      }
    };
    img.src = loadUrl;
  }

  preloadAssets() {
    // 첫 진입 시 12개 4K 도시 맵을 한꺼번에 내려받아 사파리 연결/메모리가 막히는 문제 방지
    // 시작 방(studio_d00)만 미리 로드하고, 각 도시 맵은 진입 시 우선순위 높게 온디맨드 로드
    const firstSc = window.GAME_SCENES && window.GAME_SCENES.studio_d00;
    if (firstSc) this.ensureSceneImage(firstSc);
    const loadCharImg = (src, assign) => {
      const img = new Image();
      img.onload = () => {
        const cleaned = this.stripWhiteBg(img);
        assign(cleaned.canvas, cleaned.dataUrl || src);
      };
      img.src = src;
    };
    // 주인공 초상화는 햇살 배경을 보존하기 위해 흰 배경 제거(stripWhiteBg)를 건너뜀
    const heroPort = new Image();
    heroPort.onload = () => { this.portraitHeroine = heroPort; this.portraitHeroineSrc = 'assets/portrait_heroine.png'; };
    heroPort.src = 'assets/portrait_heroine.png';
    loadCharImg('assets/portrait_seri.png', (c, u) => { this.portraitSeri = c; this.portraitSeriSrc = u; });
    loadCharImg('assets/sprite_heroine.png?v=3', (c) => { this.spriteHeroine = c; });
    loadCharImg('assets/sprite_seri.png', (c) => { this.spriteSeri = c; });
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewWidth = window.innerWidth;
    this.viewHeight = window.innerHeight;
    this.canvas.width = Math.round(this.viewWidth * this.dpr);
    this.canvas.height = Math.round(this.viewHeight * this.dpr);
    this.canvas.style.width = `${this.viewWidth}px`;
    this.canvas.style.height = `${this.viewHeight}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
    if (this.currentScene && !this.dialogueState && !this.synthOpen) {
      this.camera.targetZoom = this.getBaseZoom(this.currentScene);
    }
  }

  bindEvents() {
    const onResize = () => this.resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => {
      this.resize();
      setTimeout(onResize, 160);
      setTimeout(onResize, 380);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize);
    }

    window.addEventListener('keydown', (e) => {
      if (document.getElementById('title-screen').style.display !== 'none') return;
      const k = e.key.toLowerCase();
      this.keys[k] = true;

      if (this.synthOpen) {
        if (k === 'escape') {
          this.closeSynth();
          return;
        }
        const matched = window.gameSynth.notes.find((n) => n.key === k);
        if (matched && !e.repeat) this.triggerNote(matched);
        return;
      }

      if (this.dialogueState) {
        if (k === ' ' || k === 'enter' || k === 'e') {
          e.preventDefault();
          this.advanceDialogue();
        }
        return;
      }

      if (k === 'e') this.tryInteract();
      else if (k === 'f') this.triggerSeriPawTrick();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    document.getElementById('start-game-btn').addEventListener('click', () => {
      const inputVal = document.getElementById('player-name-input').value.trim();
      this.playerName = inputVal || '다현';
      document.getElementById('title-screen').style.display = 'none';
      this.loadScene('studio_d00', null, false);
      setTimeout(() => this.openDialogue('d00_intro'), 450);
    });

    document.getElementById('dialogue-panel').addEventListener('click', (e) => {
      if (e.target.classList.contains('choice-btn')) return;
      this.advanceDialogue();
    });

    const closeMenu = () => { const d = document.getElementById('rpg-menu-drawer'); if (d) d.classList.remove('open'); };
    const menuBtn = document.getElementById('btn-menu-toggle');
    if (menuBtn) menuBtn.addEventListener('click', () => document.getElementById('rpg-menu-drawer').classList.toggle('open'));
    const qRib = document.getElementById('btn-quest-ribbon');
    if (qRib) qRib.addEventListener('click', () => this.openNotebookModal());
    const qBar = document.getElementById('btn-quest-bar');
    if (qBar) qBar.addEventListener('click', () => this.openNotebookModal());

    document.getElementById('btn-records').addEventListener('click', () => { closeMenu(); this.openRecordsModal(); });
    document.getElementById('btn-wardrobe').addEventListener('click', () => { closeMenu(); this.openWardrobeModal(); });
    document.getElementById('btn-notebook').addEventListener('click', () => { closeMenu(); this.openNotebookModal(); });
    document.getElementById('btn-worldmap').addEventListener('click', () => { closeMenu(); this.openTownMapModal(); });
    document.getElementById('btn-synth-toggle').addEventListener('click', () => {
      closeMenu();
      if (this.synthOpen) this.closeSynth();
      else this.openSynth('free');
    });

    document.querySelectorAll('.close-modal-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ['records-modal', 'wardrobe-modal', 'notebook-modal', 'worldmap-modal'].forEach((id) => {
          document.getElementById(id).classList.remove('open');
        });
        if (window.gameTurntable) window.gameTurntable.stop();
      });
    });

    const bgmSelect = document.getElementById('bgm-select');
    window.GAME_BGM_TRACKS.forEach((tr) => {
      const opt = document.createElement('option');
      opt.value = tr.id;
      opt.textContent = `♪ ${tr.title}`;
      bgmSelect.appendChild(opt);
    });
    bgmSelect.addEventListener('change', () => window.gameBgm.playTrack(bgmSelect.value));
    document.getElementById('bgm-toggle-btn').addEventListener('click', () => window.gameBgm.togglePlay());
    window.gameBgm.onChange = (track, playing, msg) => {
      if (track) bgmSelect.value = track.id;
      document.getElementById('bgm-toggle-btn').textContent = playing ? '⏸' : '▶';
      if (msg) this.showToast(msg);
    };

    document.getElementById('btn-sonny-t1').addEventListener('click', () => {
      window.gameBgm.duckTemporarily(2800);
      window.gameSynth.playSonnyTake(1);
      this.seri.wagBoost = 2.6;
      this.setSeriBubble('♪ 여백!');
      this.showToast('소니 테이크 1 (짧은 도 · 베이스 여백) 재생 중');
    });
    document.getElementById('btn-sonny-t2').addEventListener('click', () => {
      window.gameBgm.duckTemporarily(2800);
      window.gameSynth.playSonnyTake(2);
      this.seri.wagBoost = 2.6;
      this.setSeriBubble('♪ 따뜻!');
      this.showToast('소니 테이크 2 (긴 도 · 겹침) 재생 중');
    });
    document.getElementById('btn-rec-take').addEventListener('click', (e) => {
      if (!window.gameSynth.isRecording) {
        window.gameSynth.startRecording();
        e.target.classList.add('recording');
        e.target.textContent = '⏹ 녹음 중지';
        this.showToast('내 피아노 테이크 녹음 시작! 건반을 연주해 보세요.');
      } else {
        const count = window.gameSynth.stopRecording();
        e.target.classList.remove('recording');
        e.target.textContent = '⏺ 테이크 녹음';
        this.showToast(`테이크 저장 완료 (${count}음). 수첩에서 다시 들을 수 있어요!`);
        if (count > 0) this.addNote(`직접 연주한 피아노 테이크 (${count}음)를 수첩에 보관했다.`);
      }
    });
    document.getElementById('btn-play-take').addEventListener('click', () => {
      window.gameBgm.duckTemporarily(3000);
      const ok = window.gameSynth.playRecordedTake();
      if (!ok) this.showToast('먼저 [⏺ 테이크 녹음]으로 연주를 남겨보세요!');
      else {
        this.seri.wagBoost = 2.5;
        this.setSeriBubble('♪');
      }
    });
    document.getElementById('btn-close-synth').addEventListener('click', () => this.closeSynth());
  }

  buildPianoUI() {
    const wrap = document.getElementById('piano-keys');
    wrap.innerHTML = '';
    const notes = window.gameSynth.notes;
    const whites = notes.filter((n) => !n.black);
    const whiteCount = whites.length;

    const board = document.createElement('div');
    board.className = 'piano-board';

    let whiteIdx = 0;
    notes.forEach((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.noteId = n.id;
      if (!n.black) {
        btn.className = 'piano-key white';
        btn.innerHTML = `<span class="pk-en">${n.en || n.id}</span><small class="pk-ko">${n.label}</small>`;
        whiteIdx += 1;
      } else {
        btn.className = 'piano-key black';
        btn.style.left = `${(whiteIdx / whiteCount) * 100}%`;
        btn.innerHTML = `<span class="pk-en">${n.en || n.id}</span>`;
      }
      btn.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        this.triggerNote(n);
      });
      board.appendChild(btn);
    });
    wrap.appendChild(board);

    window.gameSynth.onNoteCallback = () => {
      this.seri.wagBoost = 1.6;
      window.gameBgm.duckTemporarily(1400);
    };
  }

  triggerNote(noteObj) {
    window.gameSynth.playPiano(noteObj.freq, 1.25, 0.30, noteObj.id);
    const el = document.querySelector(`.piano-key[data-note-id="${noteObj.id}"]`);
    if (el) {
      el.classList.add('active');
      setTimeout(() => el.classList.remove('active'), 180);
    }
    this.setSeriBubble('♪');
  }

  initMIDI() {
    const badge = document.getElementById('midi-status-badge');
    if (badge) badge.style.display = 'none';
    window.gameSynth.initMIDI((connected, label) => {
      if (!badge) return;
      if (connected && label) {
        badge.style.display = 'inline-flex';
        badge.textContent = `🎹 MIDI · ${label}`;
      } else {
        badge.style.display = 'none';
      }
    });
  }

  loadScene(sceneId, customSpawn = null, withFade = true) {
    const preSc = window.GAME_SCENES && window.GAME_SCENES[sceneId];
    if (preSc) this.ensureSceneImage(preSc);
    const apply = () => {
      const sc = window.GAME_SCENES[sceneId];
      this.currentScene = sc;
      this.ensureSceneImage(sc);
      const sp = customSpawn || sc.spawn;
      this.player.x = sp.x;
      this.player.y = sp.y;
      this.seri.x = sp.x - 78;
      this.seri.y = sp.y + 18;
      const baseZ = this.getBaseZoom(sc);
      this.camera.zoom = baseZ;
      this.camera.targetZoom = baseZ;

      sc.npcs.forEach((npc) => {
        npc._wpIndex = 0;
        npc._pauseTimer = Math.random() * 1.5;
        npc._facing = 1;
        npc._walkPhase = Math.random() * 6;
      });

      // 숨은 이큐현(CAM001) 초기화 (재방문 시 다시 만날 수 있음)
      if (sc.cameo) {
        this.cameoState = {
          spec: sc.cameo,
          x: sc.cameo.x,
          y: sc.cameo.y,
          facing: 1,
          walkPhase: 0,
          wpIndex: 0,
          pauseTimer: 1.5,
          phase: 'patrol', // patrol -> walking_to_car -> driving -> gone
          carX: sc.cameo.car.x,
          carY: sc.cameo.car.y
        };
      } else {
        this.cameoState = null;
      }

      document.getElementById('hud-loc-title').textContent = sc.title;
      document.getElementById('hud-loc-sub').textContent = sc.subtitle;
      document.getElementById('minimap-wrap').style.display = sc.mode === 'wide-roam' ? 'block' : 'none';
      window.gameBgm.playForScene(sceneId);
    };

    if (!withFade) {
      apply();
      return;
    }
    const fade = document.getElementById('fade-overlay');
    fade.classList.add('active');
    setTimeout(() => {
      apply();
      setTimeout(() => fade.classList.remove('active'), 120);
    }, 340);
  }

  showToast(msg) {
    const el = document.getElementById('toast-banner');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  addNote(text) {
    if (!this.notes.includes(text)) {
      this.notes.unshift(text);
      const cnt = document.getElementById('hud-note-count');
      if (cnt) cnt.textContent = String(this.notes.length);
      const qTxt = document.getElementById('hud-quest-text');
      if (qTxt) qTxt.textContent = text;
    }
  }

  setSeriBubble(text, sec = 2.2) {
    this.seri.bubble = text;
    this.seri.bubbleTimer = sec;
  }

  triggerSeriPawTrick() {
    window.gameSynth.playSeriPawNote();
    this.seri.wagBoost = 2.0;
    this.setSeriBubble('🐾 톡! ♪', 2.4);
    this.showToast('세리가 앞발로 가볍게 톡 건드려 맑은 음을 냈어요! ♪');
  }

  tryInteract() {
    if (this.activeClue) {
      this.activeClue.found = true;
      this.addNote(`[단서] ${this.activeClue.title} — ${this.activeClue.note}`);
      window.gameSynth.playSeriPawNote();
      this.setSeriBubble('🐾 찾았다!', 2.6);
      this.showToast(`세리가 "${this.activeClue.title}" 단서를 물어다 주었어요!`);
      this.activeClue = null;
      return;
    }

    if (!this.activeInteractable) return;
    const item = this.activeInteractable;

    if (item.action === 'dialogue') {
      if (item.isCameo && item.cameoId && this.foundCameos && this.foundCameos.has(item.cameoId) && typeof window.pickCameoRandomLine === 'function') {
        const randText = window.pickCameoRandomLine();
        const baseLines = (window.GAME_DIALOGUES && window.GAME_DIALOGUES[item.dialogueId]) || [];
        const randId = `__cameo_rand_${item.cameoId}`;
        const built = [{ speaker: '이큐현', portrait: 'npc', text: randText, onShow: 'triggerCameoExit' }];
        if (baseLines.length > 1) {
          built.push(baseLines[baseLines.length - 1]);
        }
        if (window.GAME_DIALOGUES) window.GAME_DIALOGUES[randId] = built;
        this.openDialogue(randId);
      } else {
        this.openDialogue(item.dialogueId);
      }
    } else if (item.action === 'synth') {
      this.openSynth(item.synthMode || 'free');
    } else if (item.action === 'transition') {
      if (item.requiresFlag && !this.flags[item.requiresFlag]) {
        this.openDialogue(item.lockedDialogueId);
      } else {
        this.loadScene(item.targetScene, item.targetSpawn, true);
      }
    }
  }

  openDialogue(dialogueId) {
    const lines = window.GAME_DIALOGUES[dialogueId];
    if (!lines) return;
    this.dialogueState = { id: dialogueId, lines, index: 0 };
    this.camera.targetZoom = this.getBaseZoom(this.currentScene);
    this.renderDialogueLine();
    document.getElementById('dialogue-box').classList.add('open');
  }

  renderDialogueLine() {
    const line = this.dialogueState.lines[this.dialogueState.index];
    const speaker = line.speaker.replaceAll('{player}', this.playerName);
    const text = line.text.replaceAll('{player}', this.playerName);

    document.getElementById('dialogue-speaker').textContent = speaker;
    document.getElementById('dialogue-text').textContent = text;

    const pWrap = document.getElementById('portrait-frame');
    if (line.portrait === 'heroine') {
      pWrap.innerHTML = `<img src="${this.portraitHeroineSrc || 'assets/portrait_heroine.png?v=2'}" alt="${this.playerName}">`;
    } else if (line.portrait === 'seri' && this.portraitSeri) {
      pWrap.innerHTML = `<img src="${this.portraitSeriSrc || 'assets/portrait_seri.png'}" alt="세리">`;
    } else if (line.portrait === 'seri') {
      pWrap.innerHTML = `<div class="portrait-fallback">🐕</div>`;
    } else if (line.portrait === 'sonny') {
      pWrap.innerHTML = `<div class="portrait-fallback">🎷</div>`;
    } else if (line.portrait === 'heroine') {
      pWrap.innerHTML = `<div class="portrait-fallback">🎹</div>`;
    } else {
      pWrap.innerHTML = `<div class="portrait-fallback">🎵</div>`;
    }

    if (line.onShow === 'playSeriPortalChime') {
      window.gameSynth.playPortalChime();
      window.gameBgm.playTrack('magic');
      this.setSeriBubble('🐾 띠링♪', 3.0);
    }
    if (line.onShow === 'triggerCameoExit' && this.cameoState && this.cameoState.phase === 'patrol') {
      this.cameoState.phase = 'walking_to_car';
      const cid = this.cameoState.spec.id;
      if (!this.foundCameos.has(cid)) {
        this.foundCameos.add(cid);
        this.addNote(`[숨은 만남 ${this.foundCameos.size}/12] ${this.cameoState.spec.note}`);
        if (typeof this.showToast === 'function') {
          this.showToast(`📓 수첩에 이큐현의 한마디가 기록됐어요 (${this.foundCameos.size}/12)`);
        }
      }
    }
    if (line.setFlag) this.flags[line.setFlag] = true;
    if (line.addNote) this.addNote(line.addNote);

    const choicesEl = document.getElementById('dialogue-choices');
    choicesEl.innerHTML = '';
    if (line.choices) {
      line.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = ch.label;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (ch.action === 'playSonnyTake1') window.gameSynth.playSonnyTake(1);
          if (ch.action === 'playSonnyTake2') window.gameSynth.playSonnyTake(2);
          this.openDialogue(ch.next);
        });
        choicesEl.appendChild(btn);
      });
    }
  }

  advanceDialogue() {
    if (!this.dialogueState) return;
    const cur = this.dialogueState.lines[this.dialogueState.index];
    if (cur.choices) return;

    this.dialogueState.index += 1;
    if (this.dialogueState.index >= this.dialogueState.lines.length) {
      this.dialogueState = null;
      document.getElementById('dialogue-box').classList.remove('open');
      this.camera.targetZoom = this.getBaseZoom(this.currentScene);
    } else {
      this.renderDialogueLine();
    }
  }

  openSynth(mode) {
    this.synthOpen = true;
    this.camera.targetZoom = this.getBaseZoom(this.currentScene);
    document.getElementById('synth-drawer').classList.add('open');
    const isSonny = mode === 'jam_d03';
    document.getElementById('synth-mode-label').textContent = isSonny ? '🎹 뉴욕 합주실 피아노' : '🎹 피아노';
    const t1 = document.getElementById('btn-sonny-t1');
    const t2 = document.getElementById('btn-sonny-t2');
    if (t1) t1.style.display = isSonny ? '' : 'none';
    if (t2) t2.style.display = isSonny ? '' : 'none';
    const recBtn = document.getElementById('btn-rec-take');
    const playBtn = document.getElementById('btn-play-take');
    if (recBtn && !window.gameSynth.isRecording) recBtn.textContent = '⏺ 녹음';
    if (playBtn) playBtn.textContent = '▶ 듣기';
  }

  closeSynth() {
    this.synthOpen = false;
    document.getElementById('synth-drawer').classList.remove('open');
    this.camera.targetZoom = this.getBaseZoom(this.currentScene);
  }

  openWardrobeModal() {
    const spec = window.GAME_CHARACTER_SPEC.heroine;
    const hairEl = document.getElementById('wardrobe-hair-list');
    const outfitEl = document.getElementById('wardrobe-outfit-list');
    hairEl.innerHTML = spec.hairOptions.map((h) => `
      <div class="town-card ${this.selectedHair === h.id ? 'playable' : ''}" style="cursor:pointer" data-hair="${h.id}">
        <h3>${h.label}</h3>
        <p>${h.desc}</p>
      </div>
    `).join('');
    outfitEl.innerHTML = spec.outfitOptions.map((o) => `
      <div class="town-card ${this.selectedOutfit === o.id ? 'playable' : ''}" style="cursor:pointer" data-outfit="${o.id}">
        <h3>${o.label}</h3>
        <p>${o.desc}</p>
      </div>
    `).join('');
    hairEl.querySelectorAll('[data-hair]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedHair = el.dataset.hair;
        this.showToast(`헤어 변경: ${el.querySelector('h3').textContent}`);
        this.openWardrobeModal();
      });
    });
    outfitEl.querySelectorAll('[data-outfit]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedOutfit = el.dataset.outfit;
        this.showToast(`의상 변경: ${el.querySelector('h3').textContent}`);
        this.openWardrobeModal();
      });
    });
    document.getElementById('wardrobe-modal').classList.add('open');
  }

  openNotebookModal() {
    const list = document.getElementById('notebook-list');
    list.innerHTML = this.notes.map((n) => `<div class="note-item">${n}</div>`).join('');
    document.getElementById('notebook-modal').classList.add('open');
  }

  openRecordsModal() {
    if (!document.getElementById('records-archive-style')) {
      const st = document.createElement('style');
      st.id = 'records-archive-style';
      st.textContent = `
        #records-list .rec-archive-card { display: flex; gap: 12px; align-items: flex-start; cursor: pointer; }
        #records-list .rec-cover-wrap { position: relative; width: 74px; height: 74px; flex: 0 0 74px; border-radius: 8px; overflow: hidden;
          background: radial-gradient(circle at 50% 50%, #2e2438 0%, #17121f 70%); border: 1px solid rgba(212, 175, 106, 0.45);
          display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.22); }
        #records-list .rec-cover-img { width: 100%; height: 100%; object-fit: cover; display: block; }
        #records-list .rec-cover-fb { font-size: 26px; opacity: 0.72; }
        #records-list .rec-info { flex: 1; min-width: 0; }
        #records-list .rec-credit { margin-top: 6px; font-size: 10.5px; opacity: 0.78; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        #records-list .rec-yt-link { color: inherit; text-decoration: underline; font-weight: 600; }
      `;
      document.head.appendChild(st);
    }
    const list = document.getElementById('records-list');
    list.innerHTML = window.GAME_RECORDS.map((r) => {
      const thumbUrl = r.youtubeId ? `https://i.ytimg.com/vi/${encodeURIComponent(r.youtubeId)}/hqdefault.jpg` : '';
      const ytUrl = r.youtubeId ? `https://music.youtube.com/watch?v=${encodeURIComponent(r.youtubeId)}` : '';
      return `
      <div class="town-card playable rec-archive-card" data-rec-id="${r.id}">
        <div class="rec-cover-wrap">
          ${thumbUrl
            ? `<img class="rec-cover-img" src="${thumbUrl}" alt="${r.title} 공식 커버" loading="lazy" referrerpolicy="no-referrer">`
            : '<span class="rec-cover-fb">💿</span>'}
        </div>
        <div class="rec-info">
          <div class="town-card-top">
            <span style="color:#ffd98e;font-weight:700">${r.townCode}</span>
            <span>▶ 듣기</span>
          </div>
          <h3>${r.title}</h3>
          <p style="color:#f6c873;font-size:11px;margin-bottom:3px">${r.artist} · ${r.year}</p>
          <div class="rec-credit">
            <span>출처: YouTube Music 공식 아트워크</span>
            ${ytUrl ? `<a class="rec-yt-link" href="${ytUrl}" target="_blank" rel="noopener">원곡 보기 ↗</a>` : ''}
          </div>
        </div>
      </div>
    `;
    }).join('');
    list.querySelectorAll('.rec-cover-img').forEach((img) => {
      img.addEventListener('error', () => {
        img.replaceWith(Object.assign(document.createElement('span'), { className: 'rec-cover-fb', textContent: '💿' }));
      });
    });
    list.querySelectorAll('.rec-yt-link').forEach((a) => {
      a.addEventListener('click', (ev) => ev.stopPropagation());
    });
    list.querySelectorAll('[data-rec-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const rec = window.GAME_RECORDS.find((r) => r.id === el.dataset.recId);
        if (rec && window.gameTurntable) {
          window.gameTurntable.playRecord(rec, rec.cues[0] ? rec.cues[0].sec : 0);
        }
      });
    });
    document.getElementById('records-modal').classList.add('open');
  }

  openTownMapModal() {
    const grid = document.getElementById('town-grid');
    grid.innerHTML = window.GAME_TOWNS_CATALOG.map((t) => {
      const badge = t.status === 'featured' ? '★ 1차 완성 · 바로 이동' : (t.status === 'playable' ? '● 탐색 가능' : '○ 청사진 확정');
      return `
        <div class="town-card ${t.sceneId ? 'playable' : ''}" ${t.sceneId ? `style="cursor:pointer" data-scene="${t.sceneId}"` : ''}>
          <div class="town-card-top">
            <span style="color:${t.theme};font-weight:700">${t.code} · ${t.npcs}명/팀</span>
            <span>${badge}</span>
          </div>
          <h3>${t.name}</h3>
          <p style="color:#ffd98e;font-size:11px;margin-bottom:4px">${t.era}</p>
          <p>${t.summary}</p>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('[data-scene]').forEach((el) => {
      el.addEventListener('click', () => {
        const target = el.dataset.scene;
        document.getElementById('worldmap-modal').classList.remove('open');
        this.loadScene(target, null, true);
      });
    });
    document.getElementById('worldmap-modal').classList.add('open');
  }

  update(dt) {
    if (!this.currentScene) return;
    const sc = this.currentScene;

    // 1. 플레이어 이동
    let dx = 0;
    let dy = 0;
    if (!this.dialogueState && !this.synthOpen) {
      if (this.keys['w'] || this.keys['arrowup']) dy -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) dy += 1;
      if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
      if (this.keys['d'] || this.keys['arrowright']) dx += 1;
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      const nextX = Math.max(sc.walkBounds.minX, Math.min(sc.walkBounds.maxX, this.player.x + dx * this.player.speed * dt));
      const nextY = Math.max(sc.walkBounds.minY, Math.min(sc.walkBounds.maxY, this.player.y + dy * this.player.speed * dt));
      const isBlocked = (tx, ty) => sc.obstacles.some((o) => tx > o.x && tx < o.x + o.w && ty > o.y && ty < o.y + o.h);
      if (!isBlocked(nextX, nextY)) {
        this.player.x = nextX;
        this.player.y = nextY;
      } else if (!isBlocked(nextX, this.player.y)) {
        this.player.x = nextX;
      } else if (!isBlocked(this.player.x, nextY)) {
        this.player.y = nextY;
      }
      if (dx !== 0) this.player.facing = dx > 0 ? 1 : -1;
      this.player.walkPhase += dt * 10;
      this.player.idleTime = 0;
      this.seri.comfortMode = false;
    } else {
      this.player.idleTime += dt;
      if (this.player.idleTime > 6.0 && !this.seri.comfortMode && !this.dialogueState) {
        this.seri.comfortMode = true;
        this.setSeriBubble('💛 주인 옆이 제일 좋아!', 3.5);
      }
    }

    // 2. 세리 자율 AI
    const unfoundClue = sc.clues.find((c) => !c.found && Math.hypot(c.x - this.player.x, c.y - this.player.y) < 260);
    let targetSeriX = this.player.x - this.player.facing * 68;
    let targetSeriY = this.player.y + 18;
    if (unfoundClue) {
      targetSeriX = unfoundClue.x - 24;
      targetSeriY = unfoundClue.y;
      if (this.seri.bubbleTimer <= 0) this.setSeriBubble('🐾 킁킁!', 1.5);
    } else if (this.seri.comfortMode) {
      targetSeriX = this.player.x + this.player.facing * 32;
      targetSeriY = this.player.y + 10;
    }

    const sdx = targetSeriX - this.seri.x;
    const sdy = targetSeriY - this.seri.y;
    const sDist = Math.hypot(sdx, sdy);
    if (sDist > 8) {
      this.seri.x += (sdx / sDist) * Math.min(sDist, 205 * dt);
      this.seri.y += (sdy / sDist) * Math.min(sDist, 205 * dt);
      this.seri.facing = sdx >= 0 ? 1 : -1;
      this.seri.walkPhase += dt * 11;
    }
    if (this.seri.bubbleTimer > 0) this.seri.bubbleTimer -= dt;
    if (this.seri.wagBoost > 0) this.seri.wagBoost = Math.max(0, this.seri.wagBoost - dt);

    // 3. 자율 이동 NPC
    sc.npcs.forEach((npc) => {
      if (!npc.speed || npc.waypoints.length < 2) return;
      if (npc._pauseTimer > 0) {
        npc._pauseTimer -= dt;
        return;
      }
      const wp = npc.waypoints[npc._wpIndex];
      const ndx = wp.x - npc.x;
      const ndy = wp.y - npc.y;
      const dist = Math.hypot(ndx, ndy);
      if (dist < 8) {
        npc._wpIndex = (npc._wpIndex + 1) % npc.waypoints.length;
        npc._pauseTimer = npc.pauseAt || 1.5;
      } else {
        npc.x += (ndx / dist) * npc.speed * dt;
        npc.y += (ndy / dist) * npc.speed * dt;
        npc._facing = ndx >= 0 ? 1 : -1;
        npc._walkPhase += dt * 7;
      }
    });

    // 4. 숨은 이큐현(CAM001) 순찰 및 차량 퇴장 연출
    if (this.cameoState) {
      const cs = this.cameoState;
      if (cs.phase === 'patrol') {
        if (cs.pauseTimer > 0) {
          cs.pauseTimer -= dt;
        } else {
          const wp = cs.spec.patrol[cs.wpIndex];
          const cdx = wp.x - cs.x;
          const cdy = wp.y - cs.y;
          const dist = Math.hypot(cdx, cdy);
          if (dist < 6) {
            cs.wpIndex = (cs.wpIndex + 1) % cs.spec.patrol.length;
            cs.pauseTimer = 2.8;
          } else {
            cs.x += (cdx / dist) * cs.spec.speed * dt;
            cs.y += (cdy / dist) * cs.spec.speed * dt;
            cs.facing = cdx >= 0 ? 1 : -1;
            cs.walkPhase += dt * 5;
          }
        }
      } else if (cs.phase === 'walking_to_car') {
        const tx = cs.carX - 24;
        const ty = cs.carY;
        const cdx = tx - cs.x;
        const cdy = ty - cs.y;
        const dist = Math.hypot(cdx, cdy);
        if (dist < 10) {
          cs.phase = 'driving';
        } else {
          cs.x += (cdx / dist) * 78 * dt;
          cs.y += (cdy / dist) * 78 * dt;
          cs.facing = cdx >= 0 ? 1 : -1;
          cs.walkPhase += dt * 8;
        }
      } else if (cs.phase === 'driving') {
        const ex = cs.spec.car.exitX;
        const ey = cs.spec.car.exitY;
        const cdx = ex - cs.carX;
        const cdy = ey - cs.carY;
        const dist = Math.hypot(cdx, cdy);
        if (dist < 16) {
          cs.phase = 'gone';
        } else {
          cs.carX += (cdx / dist) * 165 * dt;
          cs.carY += (cdy / dist) * 165 * dt;
        }
      }
    }

    // 5. 상호작용 대상 감지 (이큐현은 느낌표 없이 가까이 갔을 때만 조용히 [E] 표시)
    this.activeClue = sc.clues.find((c) => !c.found && Math.hypot(c.x - this.player.x, c.y - this.player.y) < 95) || null;
    this.activeInteractable = null;
    let bestDist = Infinity;

    sc.interactables.forEach((it) => {
      const d = Math.hypot(it.x - this.player.x, it.y - this.player.y);
      if (d < it.radius && d < bestDist) {
        bestDist = d;
        this.activeInteractable = it;
      }
    });

    if (this.cameoState && this.cameoState.phase === 'patrol') {
      const cd = Math.hypot(this.cameoState.x - this.player.x, this.cameoState.y - this.player.y);
      if (cd < 88 && cd < bestDist) {
        bestDist = cd;
        this.activeInteractable = {
          id: this.cameoState.spec.id,
          x: this.cameoState.x,
          y: this.cameoState.y,
          prompt: '[E] 말 걸어보기',
          action: 'dialogue',
          dialogueId: this.cameoState.spec.dialogueId,
          isCameo: true,
          cameoId: this.cameoState.spec.id
        };
      }
    }

    if (!this.activeInteractable) {
      sc.npcs.forEach((npc) => {
        if (!npc.dialogueId) return;
        const d = Math.hypot(npc.x - this.player.x, npc.y - this.player.y);
        if (d < 92 && d < bestDist) {
          bestDist = d;
          this.activeInteractable = {
            id: npc.id,
            x: npc.x,
            y: npc.y,
            prompt: `[E] ${npc.name}와 대화하기`,
            action: 'dialogue',
            dialogueId: npc.dialogueId
          };
        }
      });
    }

    // 6. 카메라 추적 (논리 뷰포트 기준 · Retina HiDPI 대응)
    this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * Math.min(1, dt * 5);
    const viewW = this.viewWidth / this.camera.zoom;
    const viewH = this.viewHeight / this.camera.zoom;
    const targetX = (this.dialogueState && this.activeInteractable && Number.isFinite(this.activeInteractable.x))
      ? (this.player.x * 0.68 + this.activeInteractable.x * 0.32)
      : this.player.x;
    const focusY = this.player.y - 120;
    const desiredCamX = Math.max(0, Math.min(Math.max(0, sc.worldWidth - viewW), targetX - viewW / 2));
    const desiredCamY = Math.max(0, Math.min(Math.max(0, sc.worldHeight - viewH), focusY - viewH / 2));
    this.camera.x += (desiredCamX - this.camera.x) * Math.min(1, dt * 6.5);
    this.camera.y += (desiredCamY - this.camera.y) * Math.min(1, dt * 6.5);

    this.particles.forEach((p) => {
      p.y += p.speedY * dt;
      p.x += p.drift * dt;
      if (p.y < -0.05) {
        p.y = 1.05;
        p.x = Math.random();
      }
    });
  }

  // =========================================================================
  // 모듈형 2.5D 쿼터뷰 건축·지형 렌더러 (PNG 배경이 없을 때도 시대상·지역 컨셉을 풍부하게 표현)
  // =========================================================================
  renderModularWorld(ctx, sc) {
    const arch = sc.architecture;
    if (!arch) {
      this.drawFallbackBackground(ctx, sc);
      return;
    }

    if (sc.mode === 'indoor-cinematic') {
      this.renderModularIndoor(ctx, sc, arch);
      return;
    }

    // 1. 기본 대지
    ctx.fillStyle = arch.groundBase || '#d8c5a8';
    ctx.fillRect(0, 0, sc.worldWidth, sc.worldHeight);

    // 2. 구역(정거장) & 강 & 다리
    (arch.zones || []).forEach((z) => {
      if (z.isWater) {
        const wGrad = ctx.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h);
        wGrad.addColorStop(0, '#5a93b0');
        wGrad.addColorStop(0.5, '#7cb7cf');
        wGrad.addColorStop(1, '#4e84a3');
        ctx.fillStyle = wGrad;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        // 반짝이는 햇살 물결
        const t = performance.now() * 0.002;
        ctx.strokeStyle = 'rgba(255, 248, 220, 0.35)';
        ctx.lineWidth = 2;
        for (let wy = z.y + 40; wy < z.y + z.h; wy += 68) {
          const offset = Math.sin(t + wy * 0.02) * 18;
          ctx.beginPath();
          ctx.moveTo(z.x + 80 + offset, wy);
          ctx.lineTo(z.x + 220 + offset, wy);
          ctx.moveTo(z.x + 360 - offset, wy + 22);
          ctx.lineTo(z.x + 540 - offset, wy + 22);
          ctx.stroke();
        }
        return;
      }

      if (z.isBridge) {
        // 열린 화성의 다리 (아치형 강철 다리)
        ctx.fillStyle = '#aba08e';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.fillStyle = '#756c63';
        ctx.fillRect(z.x, z.y + 46, z.w, z.h - 92);
        // 다리 난간 & 아치 트러스
        ctx.strokeStyle = '#4e555e';
        ctx.lineWidth = 7;
        ctx.strokeRect(z.x, z.y + 8, z.w, 16);
        ctx.strokeRect(z.x, z.y + z.h - 24, z.w, 16);
        ctx.strokeStyle = '#5c6670';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(z.x + z.w / 2, z.y + 110, 290, Math.PI, Math.PI * 2);
        ctx.stroke();
        this.drawZoneBadge(ctx, z.x + z.w / 2, z.y - 18, z.label);
        return;
      }

      ctx.fillStyle = z.color;
      ctx.beginPath();
      ctx.roundRect(z.x, z.y, z.w, z.h, 24);
      ctx.fill();
      if (z.border) {
        ctx.strokeStyle = z.border;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      this.drawZoneBadge(ctx, z.x + 260, z.y + 34, z.label);
    });

    // 3. 도로 & 숨은 골목
    (arch.roads || []).forEach((rd) => {
      ctx.fillStyle = rd.color;
      ctx.fillRect(rd.x, rd.y, rd.w, rd.h);
      if (rd.stripe) {
        ctx.strokeStyle = 'rgba(255, 224, 140, 0.55)';
        ctx.lineWidth = 3;
        ctx.setLineDash([28, 22]);
        ctx.beginPath();
        ctx.moveTo(rd.x + 20, rd.y + rd.h / 2);
        ctx.lineTo(rd.x + rd.w - 20, rd.y + rd.h / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    // 4. 광장 (쿠바/브라질 광장 등)
    (arch.plazas || []).forEach((pl) => {
      ctx.fillStyle = pl.color;
      ctx.strokeStyle = '#c2a06c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 32);
      ctx.fill();
      ctx.stroke();
      this.drawZoneBadge(ctx, pl.x + pl.w / 2, pl.y + 26, pl.label);
    });

    // 5. 숨겨진 이큐현 차량 (퇴장 전에는 모퉁이 뒤에 반쯤 가려져 있음)
    if (this.cameoState && this.cameoState.phase !== 'gone') {
      const c = this.cameoState.spec.car;
      this.drawVintageCar(ctx, this.cameoState.carX, this.cameoState.carY, c.color, `${c.model}`);
    }

    // 6. 2.5D 건물 외관 & 간판 & 외부 철제 계단
    (arch.buildings || []).forEach((b) => {
      // 그림자
      ctx.fillStyle = 'rgba(35, 26, 20, 0.25)';
      ctx.beginPath();
      ctx.roundRect(b.x + 14, b.y + 18, b.w, b.h, 12);
      ctx.fill();

      // 벽면 (앞면)
      ctx.fillStyle = b.wallColor;
      ctx.strokeStyle = '#3c2e28';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y + 65, b.w, b.h - 65, 8);
      ctx.fill();
      ctx.stroke();

      // 지붕 (쿼터뷰 상단면)
      ctx.fillStyle = b.roofColor;
      ctx.beginPath();
      ctx.roundRect(b.x - 6, b.y, b.w + 12, 82, 10);
      ctx.fill();
      ctx.stroke();

      // 따뜻한 창문들
      const winCount = b.windows || 3;
      const spacing = (b.w - 50) / winCount;
      for (let i = 0; i < winCount; i++) {
        const wx = b.x + 28 + i * spacing;
        ctx.fillStyle = '#ffe9b8';
        ctx.strokeStyle = '#4c382c';
        ctx.lineWidth = 2;
        ctx.fillRect(wx, b.y + 108, 36, 48);
        ctx.strokeRect(wx, b.y + 108, 36, 48);
      }

      // 어닝 & 문
      if (b.doorX && b.doorY) {
        ctx.fillStyle = '#33241c';
        ctx.fillRect(b.doorX - 24, b.doorY - 62, 48, 62);
        ctx.fillStyle = b.awningColor || '#9e3b33';
        ctx.beginPath();
        ctx.roundRect(b.doorX - 48, b.doorY - 78, 96, 22, 6);
        ctx.fill();
      }

      // 외부 철제 계단 (이큐현 숨은 장소)
      if (b.hasExteriorStairs) {
        ctx.strokeStyle = '#2f343d';
        ctx.lineWidth = 4;
        for (let s = 0; s < 5; s++) {
          ctx.beginPath();
          ctx.moveTo(b.x + 12, b.y + 120 + s * 22);
          ctx.lineTo(b.x + 76, b.y + 132 + s * 22);
          ctx.stroke();
        }
        ctx.strokeRect(b.x + 12, b.y + 108, 64, 118);
      }

      // 건물 간판
      ctx.fillStyle = 'rgba(28, 22, 18, 0.88)';
      ctx.beginPath();
      ctx.roundRect(b.x + 18, b.y + 18, b.w - 36, 44, 8);
      ctx.fill();
      ctx.fillStyle = '#ffdf9e';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.name, b.x + b.w / 2, b.y + 37);
      ctx.fillStyle = '#e7d7bf';
      ctx.font = '500 11px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(b.sub, b.x + b.w / 2, b.y + 53);

      // 1959/1962 전단 표기
      if (b.flyer) {
        ctx.fillStyle = '#fff3d4';
        ctx.fillRect(b.x + b.w - 135, b.y + b.h - 42, 120, 22);
        ctx.fillStyle = '#3b2418';
        ctx.font = '700 9.5px -apple-system, sans-serif';
        ctx.fillText(b.flyer, b.x + b.w - 75, b.y + b.h - 28);
      }
    });

    // 7. 소품 (1959 옐로 캡, 아티스트 스토리 소품, 가로등, 분수대, 가을 가로수)
    (arch.props || []).forEach((p) => {
      if (p.type === 'taxi') {
        this.drawVintageCar(ctx, p.x, p.y, p.color, 'TAXI 1959');
      } else if (p.type === 'motif_tiles') {
        ['#d9b37c', '#c89a64', '#e3c491'].forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.strokeStyle = '#6b4c32';
          ctx.lineWidth = 2;
          ctx.fillRect(p.x - 54 + idx * 38, p.y - 16, 32, 32);
          ctx.strokeRect(p.x - 54 + idx * 38, p.y - 16, 32, 32);
        });
      } else if (p.type === 'stepping_stones') {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = '#c8c3b8';
          ctx.strokeStyle = '#6b675f';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(p.x + i * 28, p.y + (i % 2) * 14, 14, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (p.type === 'misty_pier') {
        ctx.fillStyle = '#8b6a4d';
        ctx.strokeStyle = '#4c3828';
        ctx.lineWidth = 2;
        ctx.fillRect(p.x - 60, p.y - 18, 95, 36);
        ctx.strokeRect(p.x - 60, p.y - 18, 95, 36);
        ctx.strokeStyle = '#d4b483';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x - 42, p.y, 8, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'trio_chairs') {
        [-36, 0, 36].forEach((ox) => {
          ctx.fillStyle = '#7c5338';
          ctx.strokeStyle = '#3b2416';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(p.x + ox - 10, p.y - 10, 20, 20, 4);
          ctx.fill();
          ctx.stroke();
        });
      } else if (p.type === 'lamppost') {
        ctx.fillStyle = '#373c44';
        ctx.fillRect(p.x - 4, p.y - 82, 8, 82);
        ctx.fillStyle = 'rgba(255, 232, 165, 0.9)';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 86, 11, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'fountain') {
        ctx.fillStyle = '#d9cbb5';
        ctx.strokeStyle = '#7a6c5a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 56, 36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7bc2d9';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 44, 26, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'tree') {
        ctx.fillStyle = 'rgba(40, 28, 18, 0.2)';
        ctx.beginPath();
        ctx.ellipse(p.x + 8, p.y + 10, 38, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#704b32';
        ctx.fillRect(p.x - 6, p.y - 26, 12, 34);
        ctx.fillStyle = '#e09a43';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 46, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2be63';
        ctx.beginPath();
        ctx.arc(p.x - 10, p.y - 54, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  renderModularIndoor(ctx, sc, arch) {
    // 벽 & 바닥
    ctx.fillStyle = arch.wallColor;
    ctx.fillRect(0, 0, sc.worldWidth, 415);
    ctx.fillStyle = arch.floorColor;
    ctx.fillRect(0, 415, sc.worldWidth, sc.worldHeight - 415);

    // 나무 마루선
    ctx.strokeStyle = 'rgba(255, 232, 198, 0.08)';
    ctx.lineWidth = 1.5;
    for (let y = 435; y < sc.worldHeight; y += 34) {
      ctx.beginPath();
      ctx.moveTo(220, y);
      ctx.lineTo(1220, y);
      ctx.stroke();
    }

    // 러그
    if (arch.rug) {
      ctx.fillStyle = arch.rug.color;
      ctx.strokeStyle = 'rgba(255, 220, 155, 0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(arch.rug.x, arch.rug.y, arch.rug.w, arch.rug.h, 16);
      ctx.fill();
      ctx.stroke();
    }

    // 가구·악기·조정실 유리창·문
    (arch.furniture || []).forEach((f) => {
      if (f.type === 'piano') {
        ctx.fillStyle = '#2d201c';
        ctx.strokeStyle = '#8b6244';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(f.x + 14, f.y + f.h - 24, f.w - 28, 14);
      } else if (f.type === 'control_booth') {
        ctx.fillStyle = 'rgba(130, 185, 215, 0.28)';
        ctx.strokeStyle = '#d4b483';
        ctx.lineWidth = 4;
        ctx.fillRect(f.x, f.y, f.w, f.h);
        ctx.strokeRect(f.x, f.y, f.w, f.h);
      } else if (f.type === 'era_portal') {
        ctx.fillStyle = '#3b2c44';
        ctx.strokeStyle = '#ffd98e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 10);
        ctx.fill();
        ctx.stroke();
      } else if (f.type === 'door') {
        ctx.fillStyle = '#5c3c28';
        ctx.strokeStyle = '#ffd98e';
        ctx.lineWidth = 2.5;
        ctx.fillRect(f.x, f.y, f.w, f.h);
        ctx.strokeRect(f.x, f.y, f.w, f.h);
      } else {
        ctx.fillStyle = '#5a4134';
        ctx.strokeStyle = '#2d1f18';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 8);
        ctx.fill();
        ctx.stroke();
      }
      if (f.label) {
        ctx.fillStyle = '#ffe5b0';
        ctx.font = '600 12px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(f.label, f.x + f.w / 2, f.y - 10);
      }
    });
  }

  drawVintageCar(ctx, x, y, color, label) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(20, 18, 16, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-52, -18, 108, 48, 14);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#2d3138';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-54, -24, 108, 46, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a6c6d9';
    ctx.beginPath();
    ctx.roundRect(-28, -18, 56, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#262930';
    ctx.font = '700 9px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, 3);
    ctx.restore();
  }

  drawZoneBadge(ctx, x, y, text) {
    ctx.save();
    ctx.font = '700 13px -apple-system, BlinkMacSystemFont, sans-serif';
    const w = ctx.measureText(text).width + 26;
    ctx.fillStyle = 'rgba(28, 22, 18, 0.72)';
    ctx.strokeStyle = 'rgba(255, 222, 152, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 14, w, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe6b3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  drawFallbackBackground(ctx, sc) {
    const grad = ctx.createLinearGradient(0, 0, sc.worldWidth, sc.worldHeight);
    grad.addColorStop(0, '#d8ecff');
    grad.addColorStop(0.5, '#f2ddc1');
    grad.addColorStop(1, '#d7b48a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, sc.worldWidth, sc.worldHeight);
  }

  // =========================================================================
  // 5.5등신 애니 비율 캐릭터 렌더러 (PNG 스프라이트 자동 지원 + 의상/헤어 실시간 반영)
  // =========================================================================
  drawCharacterSprite(ctx, x, y, facing, phase, type, color = '#f4ead7', label = '', cameoOutfit = null) {
    const bob = Math.abs(Math.sin(phase)) * 3.5;
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(24, 18, 14, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'heroine') {
      ctx.strokeStyle = 'rgba(255, 232, 175, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 5, 26, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -bob);

    const isWideBg = this.currentScene && this.currentScene.mode === 'wide-roam' && this.currentScene.bgImage;
    const charScale = isWideBg ? 1.45 : 1.0;
    if (type === 'heroine' && this.spriteHeroine) {
      const w = 104 * charScale;
      const h = 152 * charScale;
      ctx.save();
      ctx.scale(facing, 1);
      ctx.drawImage(this.spriteHeroine, -w / 2, -h + 4, w, h);
      ctx.restore();
      ctx.restore();
      return;
    }
    if (type === 'seri' && this.spriteSeri) {
      const w = 86 * charScale;
      const h = 86 * charScale;
      ctx.save();
      ctx.scale(facing, 1);
      ctx.drawImage(this.spriteSeri, -w / 2, -h + 6, w, h);
      ctx.restore();
      if (this.seri.bubbleTimer > 0 && this.seri.bubble) {
        this.drawSpeechPill(ctx, 0, -h - 8, this.seri.bubble, '#fff7e0', '#38291d');
      }
      ctx.restore();
      return;
    }

    if (type === 'seri') {
      // 세리: 중형 진돗개 비율 · 따뜻한 크림샌드 모색 · 쫑긋 귀 · 빨간 러프웨어 목줄 + 갈색 가죽 SERI 택
      const tailWag = Math.sin(performance.now() * (0.008 + this.seri.wagBoost * 0.01)) * 0.45;
      ctx.save();
      ctx.scale(facing, 1);
      // 꼬리
      ctx.save();
      ctx.translate(-20, -24);
      ctx.rotate(tailWag);
      ctx.fillStyle = '#f8e9cf';
      ctx.beginPath();
      ctx.arc(-5, -8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // 다리 4개 (흰 발끝)
      ctx.strokeStyle = '#efe0c4';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -14); ctx.lineTo(-13 - Math.sin(phase) * 3, 2);
      ctx.moveTo(10, -14); ctx.lineTo(11 + Math.sin(phase) * 3, 2);
      ctx.stroke();
      // 몸통
      ctx.fillStyle = '#f2dec0';
      ctx.strokeStyle = '#6b533e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-21, -29, 38, 19, 9);
      ctx.fill();
      ctx.stroke();
      // 흰 가슴털
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.ellipse(13, -19, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // 머리 & 쫑긋 귀 & 자연스러운 주둥이
      ctx.fillStyle = '#f2dec0';
      ctx.beginPath();
      ctx.arc(16, -34, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, -41); ctx.lineTo(12, -54); ctx.lineTo(17, -43);
      ctx.moveTo(17, -42); ctx.lineTo(22, -53); ctx.lineTo(25, -40);
      ctx.fill();
      ctx.stroke();
      // 빨간 러프웨어 목줄 + 갈색 가죽 인식표
      ctx.strokeStyle = '#d13f37';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(7, -25); ctx.lineTo(20, -23);
      ctx.stroke();
      ctx.fillStyle = '#7a4526';
      ctx.beginPath();
      ctx.arc(16, -20, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // 눈 & 갈색 코
      ctx.fillStyle = '#3d281c';
      ctx.beginPath();
      ctx.arc(20, -35, 1.7, 0, Math.PI * 2);
      ctx.arc(27, -33, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (this.seri.bubbleTimer > 0 && this.seri.bubble) {
        this.drawSpeechPill(ctx, 0, -68, this.seri.bubble, '#fff7e0', '#38291d');
      }
      ctx.restore();
      return;
    }

    // 5.5등신 슬림 애니 비율 (전체 키 ~116px, 머리 반지름 11px -> 약 5.3~5.5등신)
    ctx.save();
    ctx.scale(facing, 1);
    const stride = Math.sin(phase) * 5;

    // 1. 긴 머리카락 뒷부분 (주인공: 허리 아래까지 찰랑이는 흑갈발 웨이브/생머리)
    if (type === 'heroine') {
      ctx.fillStyle = '#2b2429';
      const hairW = this.selectedHair === 'loose_long_wave' ? 30 : 25;
      ctx.beginPath();
      ctx.roundRect(-hairW / 2, -106, hairW, 66, 13);
      ctx.fill();
      // 햇살 림 하이라이트
      ctx.strokeStyle = 'rgba(255, 224, 165, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -96, 12, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }

    // 2. 다리 & 신발 (5.5등신 길쭉한 비율)
    const pantsColor = type === 'heroine'
      ? (this.selectedOutfit === 'flowy_white_shirt_jeans' ? '#58789e' : '#ffe3cf')
      : (cameoOutfit ? '#2f3542' : '#3a4254');
    ctx.strokeStyle = pantsColor;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.5, -42); ctx.lineTo(-5 - stride, -3);
    ctx.moveTo(4.5, -42); ctx.lineTo(5 + stride, -3);
    ctx.stroke();

    // 주인공 시그니처 크림베이지 운동화 + 연핑크 포인트
    ctx.fillStyle = type === 'heroine' ? '#f5ebd8' : '#2c2927';
    ctx.beginPath();
    ctx.ellipse(-5 - stride, 0, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(5 + stride, 0, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (type === 'heroine') {
      ctx.fillStyle = '#f2b8c6';
      ctx.fillRect(-7 - stride, -1, 4, 2);
      ctx.fillRect(3 + stride, -1, 4, 2);
    }

    // 3. 상의/원피스/코트
    if (type === 'heroine') {
      if (this.selectedOutfit === 'sunlit_onepiece') {
        ctx.fillStyle = '#fff5e4';
        ctx.strokeStyle = '#6b5347';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-11, -78); ctx.lineTo(11, -78); ctx.lineTo(16, -30); ctx.lineTo(-16, -30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (this.selectedOutfit === 'cozy_cardigan') {
        ctx.fillStyle = '#e8d5c0';
        ctx.strokeStyle = '#6b5347';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-12, -78, 24, 38, 7);
        ctx.fill();
        ctx.stroke();
      } else {
        // 하늘하늘 화이트 셔츠 & 청바지
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#6b5b52';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-12, -78, 24, 36, 7);
        ctx.fill();
        ctx.stroke();
      }
      // 시그니처 블랙 크로스백 + 은색 카시오 시계
      ctx.strokeStyle = '#222226';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-8, -76); ctx.lineTo(10, -48);
      ctx.stroke();
      ctx.fillStyle = '#1f2024';
      ctx.beginPath();
      ctx.roundRect(6, -50, 10, 9, 2.5);
      ctx.fill();
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(11, -46, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (cameoOutfit) {
      // 이큐현: 긴 코트 + 좁은 넥타이
      ctx.fillStyle = cameoOutfit.coat;
      ctx.strokeStyle = '#23262e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-12, -80, 24, 52, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = cameoOutfit.shirt;
      ctx.fillRect(-4, -80, 8, 16);
      ctx.fillStyle = cameoOutfit.tie;
      ctx.fillRect(-1.5, -78, 3, 18);
    } else {
      ctx.fillStyle = color;
      ctx.strokeStyle = '#3c2e28';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-12, -78, 24, 38, 7);
      ctx.fill();
      ctx.stroke();
    }

    // 4. 얼굴 (맑고 투명한 애니 5.5등신)
    ctx.fillStyle = '#ffe9d9';
    ctx.strokeStyle = '#5c463d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -93, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 앞머리 (자연스러운 가르마)
    ctx.fillStyle = type === 'heroine' ? '#2b2429' : (cameoOutfit ? '#252329' : '#3a2d28');
    ctx.beginPath();
    ctx.arc(0, -95.5, 11, Math.PI, Math.PI * 2);
    ctx.fill();

    // 눈
    ctx.fillStyle = '#2d201c';
    ctx.beginPath();
    ctx.arc(3.5, -92.5, 1.5, 0, Math.PI * 2);
    ctx.arc(-2.5, -92.5, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // 이큐현이 악보로 얼굴 일부를 가리는 디테일 (CAM001_C3)
    if (cameoOutfit && cameoOutfit.holdsScore) {
      ctx.fillStyle = '#fff9ec';
      ctx.strokeStyle = '#7a6855';
      ctx.lineWidth = 1.2;
      ctx.fillRect(3, -95, 13, 16);
      ctx.strokeRect(3, -95, 13, 16);
    }

    ctx.restore();

    if (label) {
      this.drawSpeechPill(ctx, 0, -118, label, 'rgba(22,26,40,0.82)', '#ffd98e');
    }
    ctx.restore();
  }

  drawSpeechPill(ctx, x, y, text, bg, fg) {
    ctx.save();
    ctx.font = '600 12px -apple-system, BlinkMacSystemFont, sans-serif';
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = bg;
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 13, w, 24, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y - 1);
    ctx.restore();
  }

  render() {
    if (!this.currentScene) return;
    const sc = this.currentScene;
    const ctx = this.ctx;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);
    ctx.save();
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    // 1. 배경판 (12개 도시 실맵 2.5배 확대 + 일본 애니 햇살 색감 보정 자동 적용)
    const bg = this.sceneImages[sc.id];
    const bgReady = !!(bg && bg.complete && bg.naturalWidth > 0);
    if (!bgReady && sc.bgImage) this.ensureSceneImage(sc);
    if (bgReady) {
      ctx.save();
      if (sc.animeGrade) {
        ctx.filter = 'brightness(1.08) contrast(0.93) saturate(1.05)';
      }
      ctx.drawImage(bg, 0, 0, sc.worldWidth, sc.worldHeight);
      ctx.restore();
      if (this.cameoState && this.cameoState.phase !== 'gone') {
        const c = this.cameoState.spec.car;
        this.drawVintageCar(ctx, this.cameoState.carX, this.cameoState.carY, c.color, c.model);
      }
    } else {
      this.renderModularWorld(ctx, sc);
    }

    // 2. 상호작용 빛 링 & 연도별 레코드문 표식
    sc.interactables.forEach((it) => {
      const pulse = 0.75 + Math.sin(performance.now() * 0.004) * 0.25;
      ctx.strokeStyle = it.highlightColor || '#ffd98e';
      ctx.globalAlpha = 0.55 * pulse;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(it.x, it.y + 8, 34, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    sc.clues.forEach((c) => {
      if (c.found) return;
      const glow = 0.6 + Math.sin(performance.now() * 0.006) * 0.4;
      ctx.fillStyle = `rgba(255, 228, 140, ${glow})`;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 8, 0, Math.PI * 2);
      ctx.fill();
      if (Math.hypot(c.x - this.player.x, c.y - this.player.y) < 170) {
        this.drawSpeechPill(ctx, c.x, c.y - 22, '✨ 단서', 'rgba(28,24,18,0.0)', '#fff7e0');
      }
    });

    // 3. Y-정렬 캐릭터 렌더링 (주인공 · 세리 · NPC · 숨은 이큐현)
    const renderList = [
      { y: this.player.y, draw: () => this.drawCharacterSprite(ctx, this.player.x, this.player.y, this.player.facing, this.player.walkPhase, 'heroine') },
      { y: this.seri.y, draw: () => this.drawCharacterSprite(ctx, this.seri.x, this.seri.y, this.seri.facing, this.seri.walkPhase, 'seri') }
    ];

    sc.npcs.forEach((npc) => {
      renderList.push({
        y: npc.y,
        draw: () => this.drawCharacterSprite(ctx, npc.x, npc.y, npc._facing || 1, npc._walkPhase || 0, 'npc', npc.color, npc.bubble)
      });
    });

    if (this.cameoState && (this.cameoState.phase === 'patrol' || this.cameoState.phase === 'walking_to_car')) {
      const cs = this.cameoState;
      renderList.push({
        y: cs.y,
        draw: () => this.drawCharacterSprite(ctx, cs.x, cs.y, cs.facing, cs.walkPhase, 'cameo', '#3c4352', '', cs.spec.outfit)
      });
    }

    renderList.sort((a, b) => a.y - b.y);
    renderList.forEach((item) => item.draw());

    // 4. 가까운 상호작용 프롬프트
    if (!this.dialogueState && !this.synthOpen) {
      if (this.activeClue) {
        this.drawSpeechPill(ctx, this.activeClue.x, this.activeClue.y - 46, '[E] 세리가 찾은 단서 줍기', 'rgba(28, 38, 56, 0.88)', '#fff6e0');
      } else if (this.activeInteractable) {
        this.drawSpeechPill(ctx, this.activeInteractable.x, this.activeInteractable.y - 124, this.activeInteractable.prompt, 'rgba(28, 38, 56, 0.88)', '#fff6e0');
      }
    }

    ctx.restore();

    // 5. 햇살 빛줄기 & 금빛 빛망울 오버레이
    this.renderAtmosphericLighting(ctx, sc);

    // 6. 야외 미니맵 (실맵 썸네일 반영 · 이큐현은 규칙대로 미표시)
    if (sc.mode === 'wide-roam') {
      this.renderMinimap(sc);
    }
  }

  renderAtmosphericLighting(ctx, sc) {
    ctx.save();
    const vw = this.viewWidth;
    const vh = this.viewHeight;
    const now = performance.now() * 0.001;

    if (sc.lighting === 'golden-afternoon' || sc.lighting === 'bright-day') {
      // 일본 애니 스타일 사선 햇살 빛줄기 2겹
      const ray1 = ctx.createLinearGradient(0, 0, vw * 0.78, vh * 0.85);
      ray1.addColorStop(0, 'rgba(255, 244, 204, 0.28)');
      ray1.addColorStop(0.35, 'rgba(255, 236, 182, 0.12)');
      ray1.addColorStop(0.75, 'rgba(255, 232, 175, 0.03)');
      ray1.addColorStop(1, 'rgba(255, 232, 175, 0)');
      ctx.fillStyle = ray1;
      ctx.fillRect(0, 0, vw, vh);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sunGlow = ctx.createRadialGradient(vw * 0.14, vh * 0.06, 20, vw * 0.18, vh * 0.12, vw * 0.62);
      sunGlow.addColorStop(0, 'rgba(255, 248, 220, 0.30)');
      sunGlow.addColorStop(0.45, 'rgba(255, 232, 175, 0.10)');
      sunGlow.addColorStop(1, 'rgba(255, 232, 175, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
    } else if (sc.lighting === 'cozy-night') {
      const lamp = ctx.createRadialGradient(
        vw * 0.42, vh * 0.48, 30,
        vw * 0.42, vh * 0.48, vw * 0.55
      );
      lamp.addColorStop(0, 'rgba(255, 198, 118, 0.18)');
      lamp.addColorStop(1, 'rgba(12, 16, 36, 0.26)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, vw, vh);
    }

    // 반짝이는 햇살 빛망울 + 다이아몬드 스파클
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    this.particles.forEach((p, idx) => {
      const px = p.x * vw;
      const py = p.y * vh;
      const twinkle = 0.55 + 0.45 * Math.sin(now * 2.4 + idx * 1.3);
      const a = p.alpha * twinkle;
      ctx.fillStyle = `rgba(255, 246, 206, ${a})`;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();

      // 일부 입자는 일본 애니 특유의 4각 별빛 반짝임으로 표현
      if (idx % 4 === 0 && p.r > 2.2) {
        const s = p.r * 2.8 * twinkle;
        ctx.strokeStyle = `rgba(255, 250, 224, ${a * 0.9})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px - s, py); ctx.lineTo(px + s, py);
        ctx.moveTo(px, py - s); ctx.lineTo(px, py + s);
        ctx.stroke();
      }
    });
    ctx.restore();
    ctx.restore();
  }

  renderMinimap(sc) {
    const mctx = this.minimapCtx;
    const mw = this.minimapCanvas.width;
    const mh = this.minimapCanvas.height;
    mctx.clearRect(0, 0, mw, mh);

    const bg = this.sceneImages[sc.id];
    if (bg && bg.complete && bg.naturalWidth > 0) {
      mctx.save();
      mctx.globalAlpha = 0.55;
      mctx.drawImage(bg, 0, 0, mw, mh);
      mctx.restore();
    }

    const sx = mw / sc.worldWidth;
    const sy = mh / sc.worldHeight;
    sc.npcs.forEach((n) => {
      mctx.fillStyle = '#7fe0a8';
      mctx.beginPath();
      mctx.arc(n.x * sx, n.y * sy, 3, 0, Math.PI * 2);
      mctx.fill();
    });

    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    mctx.arc(this.seri.x * sx, this.seri.y * sy, 3, 0, Math.PI * 2);
    mctx.fill();

    mctx.fillStyle = '#ffd98e';
    mctx.beginPath();
    mctx.arc(this.player.x * sx, this.player.y * sy, 4, 0, Math.PI * 2);
    mctx.fill();
  }

  start() {
    const loop = (ts) => {
      const dt = Math.min(0.05, (ts - this.lastTimestamp) / 1000 || 0.016);
      this.lastTimestamp = ts;
      this.update(dt);
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new MusicWalkGame();
  window.gameInstance = game;
  game.start();
});
