// 《우리 주인 데뷔시키기》 크리스마스 이벤트 번외편 — 《The Christmas Song》 업라이트 피아노 × 빨간 노드 키보드 듀엣
// byKo (업라이트 피아노 · 주인공) & byLee (빨간 노드 키보드 · 대표님) + 가운데서 듣는 세리
(function () {
  'use strict';

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }

  // ── 1. 크리스마스 듀엣 전용 Web Audio 신스 (업라이트 피아노 vs 빨간 노드 EP) ──
  class XmasDuetAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverbIn = null;
      this.playing = false;
      this.mode = 'ko'; // 'ko' | 'lee' | 'alternate'
      this.startCtxTime = 0;
      this.offsetSec = 0;
      this.endLimit = null;
      this.timer = null;
      this.activeNodes = new Set();
      this.idxKo = 0;
      this.idxLee = 0;
      this.activeSide = 'none'; // 'ko' | 'lee' | 'none'
      this.recentPitches = { ko: [], lee: [] };
      this.onEndCb = null;
    }

    ensureAudio() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 3.5;
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.78;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        // 따뜻한 방 잔향
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2300;
        const d1 = this.ctx.createDelay(1.0);
        const d2 = this.ctx.createDelay(1.0);
        d1.delayTime.value = 0.058;
        d2.delayTime.value = 0.097;
        const fb1 = this.ctx.createGain(); fb1.gain.value = 0.28;
        const fb2 = this.ctx.createGain(); fb2.gain.value = 0.25;
        const wet = this.ctx.createGain(); wet.gain.value = 0.22;
        this.reverbIn = this.ctx.createGain();
        this.reverbIn.connect(lp);
        lp.connect(d1); lp.connect(d2);
        d1.connect(fb1); fb1.connect(d2);
        d2.connect(fb2); fb2.connect(d1);
        d1.connect(wet); d2.connect(wet);
        wet.connect(comp);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    getCurrentTime() {
      if (!this.playing || !this.ctx) return this.offsetSec;
      return Math.max(0, this.ctx.currentTime - this.startCtxTime);
    }

    getDuration() {
      const sc = window.CHRISTMAS_DUET_SCORES;
      if (!sc) return 156;
      if (this.mode === 'ko') return sc.byKo.duration;
      if (this.mode === 'lee') return sc.byLee.duration;
      return Math.max(sc.byKo.duration, sc.byLee.duration);
    }

    stop() {
      this.playing = false;
      this.activeSide = 'none';
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      const now = this.ctx ? this.ctx.currentTime : 0;
      this.activeNodes.forEach((e) => {
        try {
          if (e.gain) { e.gain.gain.cancelScheduledValues(now); e.gain.gain.setTargetAtTime(0.0001, now, 0.025); }
          if (e.oscs) e.oscs.forEach((o) => { try { o.stop(now + 0.1); } catch (_) {} });
        } catch (_) {}
      });
      this.activeNodes.clear();
    }

    play(opts) {
      const sc = window.CHRISTMAS_DUET_SCORES;
      if (!sc) return;
      const ctx = this.ensureAudio();
      if (!ctx) return;

      this.stop();
      if (window.byeBluePlayer && window.byeBluePlayer.playing) window.byeBluePlayer.stop(false);
      if (window.gameInstance && window.gameInstance.stopBgm) {
        try { window.gameInstance.stopBgm(); } catch (_) {}
      }

      const o = opts || {};
      this.mode = o.mode || 'ko';
      this.offsetSec = Math.max(0, o.fromSec || 0);
      this.endLimit = typeof o.toSec === 'number' ? o.toSec : this.getDuration();
      this.onEndCb = typeof o.onEnd === 'function' ? o.onEnd : null;
      this.startCtxTime = ctx.currentTime - this.offsetSec;
      this.playing = true;
      this.activeSide = this.mode === 'lee' ? 'lee' : 'ko';

      const seekIdx = (notes, sec) => {
        let lo = 0, hi = notes.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (notes[mid][0] < sec - 0.02) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      };
      this.idxKo = seekIdx(sc.byKo.notes, this.offsetSec);
      this.idxLee = seekIdx(sc.byLee.notes, this.offsetSec);

      this.schedule();
      this.timer = setInterval(() => this.schedule(), 70);
    }

    schedule() {
      if (!this.playing || !this.ctx) return;
      const sc = window.CHRISTMAS_DUET_SCORES;
      if (!sc) return;
      const cur = this.getCurrentTime();
      if (cur >= this.endLimit) {
        const cb = this.onEndCb;
        this.stop();
        if (cb) cb();
        return;
      }

      const lookAhead = Math.min(this.endLimit, cur + 0.28);

      // alternate 모드: 16초(4마디 @ 60BPM)마다 업라이트(ko) ↔ 빨간 노드(lee) 자동 교대!
      const sideAt = (t) => {
        if (this.mode === 'ko') return 'ko';
        if (this.mode === 'lee') return 'lee';
        return (Math.floor(t / 16) % 2 === 0) ? 'ko' : 'lee';
      };
      this.activeSide = sideAt(cur);

      const koNotes = sc.byKo.notes;
      while (this.idxKo < koNotes.length && koNotes[this.idxKo][0] <= lookAhead) {
        const [t0, dur, midi, vel] = koNotes[this.idxKo++];
        if (t0 < this.offsetSec - 0.05) continue;
        if (sideAt(t0) === 'ko') {
          this.triggerUpright(this.startCtxTime + t0, dur, midi, vel);
          this.recentPitches.ko.push({ midi, ts: performance.now() });
        }
      }

      const leeNotes = sc.byLee.notes;
      while (this.idxLee < leeNotes.length && leeNotes[this.idxLee][0] <= lookAhead) {
        const [t0, dur, midi, vel] = leeNotes[this.idxLee++];
        if (t0 < this.offsetSec - 0.05) continue;
        if (sideAt(t0) === 'lee') {
          this.triggerNordEP(this.startCtxTime + t0, dur, midi, vel);
          this.recentPitches.lee.push({ midi, ts: performance.now() });
        }
      }
    }

    // 업라이트 피아노 음색 (포근한 나무 공명, 맑은 어택)
    triggerUpright(when, dur, midi, vel) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);
      const amp = Math.max(0.02, Math.min(1, vel)) * 0.24;

      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.type = 'triangle';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq, when);
      o2.frequency.setValueAtTime(freq * 2, when);
      const g2 = ctx.createGain(); g2.gain.value = 0.22;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      const bright = Math.min(4200, 850 + vel * 2600 + (midi - 48) * 30);
      filter.frequency.setValueAtTime(Math.max(650, bright), when);
      filter.frequency.exponentialRampToValueAtTime(Math.max(380, bright * 0.4), when + Math.max(0.3, dur));

      const env = ctx.createGain();
      const hold = Math.max(0.08, Math.min(dur, 4.5));
      const rel = 0.38;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(amp, when + 0.009);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0008, amp * 0.34), when + Math.min(hold, 0.95));
      env.gain.exponentialRampToValueAtTime(0.0001, when + hold + rel);

      o1.connect(filter);
      o2.connect(g2); g2.connect(filter);
      filter.connect(env);
      env.connect(this.master);
      if (this.reverbIn) env.connect(this.reverbIn);

      const entry = { oscs: [o1, o2], gain: env };
      this.activeNodes.add(entry);
      const stopAt = when + hold + rel + 0.06;
      o1.start(when); o2.start(when);
      o1.stop(stopAt); o2.stop(stopAt);
      o1.onended = () => { this.activeNodes.delete(entry); try { env.disconnect(); filter.disconnect(); } catch (_) {} };
    }

    // 빨간 노드 키보드(Nord Stage EP/Rhodes 스타일) 음색 — 따뜻하고 몽글몽글한 벨 어택 + 부드러운 서스테인
    triggerNordEP(when, dur, midi, vel) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);
      const amp = Math.max(0.02, Math.min(1, vel)) * 0.25;

      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator(); // Rhodes tine bell
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, when);
      o2.frequency.setValueAtTime(freq * 3, when);

      const tineEnv = ctx.createGain();
      tineEnv.gain.setValueAtTime(0.0001, when);
      tineEnv.gain.linearRampToValueAtTime(0.18 * vel, when + 0.005);
      tineEnv.gain.exponentialRampToValueAtTime(0.0001, when + 0.16);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, when);

      const env = ctx.createGain();
      const hold = Math.max(0.08, Math.min(dur, 4.8));
      const rel = 0.45;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(amp, when + 0.012);
      env.gain.exponentialRampToValueAtTime(Math.max(0.001, amp * 0.48), when + Math.min(hold, 1.2));
      env.gain.exponentialRampToValueAtTime(0.0001, when + hold + rel);

      o1.connect(filter);
      o2.connect(tineEnv); tineEnv.connect(filter);
      filter.connect(env);
      env.connect(this.master);
      if (this.reverbIn) env.connect(this.reverbIn);

      const entry = { oscs: [o1, o2], gain: env };
      this.activeNodes.add(entry);
      const stopAt = when + hold + rel + 0.06;
      o1.start(when); o2.start(when);
      o1.stop(stopAt); o2.stop(stopAt);
      o1.onended = () => { this.activeNodes.delete(entry); try { env.disconnect(); filter.disconnect(); } catch (_) {} };
    }
  }

  const audio = new XmasDuetAudio();

  // ── 2. 크리스마스 번외편 스토리 & 레슨 시퀀스 ──
  function getPlayerName() {
    return (window.gameInstance && window.gameInstance.playerName) ? window.gameInstance.playerName : '주인공';
  }

  function buildSteps() {
    const p = getPlayerName();
    return [
      {
        speaker: '🎄 크리스마스 번외편 · 눈 오는 밤의 작업실',
        side: 'none',
        text: `창밖으로 함박눈이 내리는 크리스마스 밤. 작업실 한쪽엔 ${p}의 업라이트 피아노, 맞은편엔 대표님(이규현)의 빨간색 노드 키보드가 나란히 놓여 있다. 가운데 포근한 방석 위엔 세리가 귀를 쫑긋 세우고 자리 잡았다.`,
        btnLabel: '🎹 업라이트 피아노로 먼저 쳐 보기',
        action: null
      },
      {
        speaker: `${p} (업라이트 피아노 · byKo)`,
        side: 'ko',
        text: `“대표님, 저 《The Christmas Song》 악보로 정리해 봤어요! 업라이트 피아노로 도입부부터 한번 쳐 볼게요.” (업라이트 피아노로 첫 4마디를 또박또박 연주한다.)`,
        btnLabel: '다음 (대표님 피드백 듣기) ▶',
        action: { mode: 'ko', fromSec: 0, toSec: 16.5 }
      },
      {
        speaker: '대표님 · 이규현 (빨간 노드 키보드 · byLee)',
        side: 'lee',
        text: `“오, 화성 진행이랑 멜로디 정리는 아주 깔끔하게 잘했네! 근데 이런 크리스마스 재즈 발라드는 정박에 꾹꾹 눌러 치기보다, 왼손 보이싱을 살짝 풀어 주고 강약(셈여림)에 여유를 두면 훨씬 따뜻해져. 빨간 노드로 내가 바로 화답해 줄게, 들어 봐!”`,
        btnLabel: '다음 (중간 구간 주고받기) ▶',
        action: { mode: 'lee', fromSec: 0, toSec: 16.8 }
      },
      {
        speaker: `${p} (업라이트 피아노 · byKo)`,
        side: 'ko',
        text: `“아! 확실히 왼손 보이싱을 넓히고 박자감을 조금 느긋하게 가져가니까 공기가 달라지네요! 다음 프레이즈도 방금 감각으로 이어 쳐 볼게요.”`,
        btnLabel: '다음 (대표님 화답 이어 듣기) ▶',
        action: { mode: 'ko', fromSec: 32, toSec: 48.5 }
      },
      {
        speaker: '대표님 · 이규현 (빨간 노드 키보드 · byLee)',
        side: 'lee',
        text: `“좋아, 방금 강약 살아났어! 그다음 브릿지에서는 텐션음을 하나씩 얹으면서 박자를 살짝 뒤로 밀어(레이백) 넘기면 더 포근해져. 세리도 딱 귀 기울이고 있네?”`,
        btnLabel: '다음 (세리 반응 보기) ▶',
        action: { mode: 'lee', fromSec: 32, toSec: 48.8 }
      },
      {
        speaker: '세리 (가운데 방석 위 🐾)',
        side: 'both',
        text: `(왼쪽 업라이트 피아노와 오른쪽 빨간 노드 키보드를 번갈아 쳐다보며 고개를 까딱, 까딱— 꼬리를 기분 좋게 살랑인다! ♪ 💛) 대표님: “이 정도면 올겨울 제일 따뜻한 합주네. 메리 크리스마스! 아래 버튼으로 완곡이나 4마디 교대 듀엣도 마음껏 들어 봐.”`,
        btnLabel: '✨ 4마디씩 자동 주고받기 듀엣 듣기',
        action: { mode: 'alternate', fromSec: 0, toSec: 156 }
      }
    ];
  }

  // ── 3. 크리스마스 방 실시간 캔버스 일러스트 (bg_christmas_studio.jpg + 실제 캐릭터 스프라이트 + 눈·반짝임·음표 연출) ──
  let modal = null;
  let canvas = null;
  let ctx2d = null;
  let rafId = null;
  let stepIdx = 0;
  let steps = [];
  const xmasAssets = { bg: null, heroine: null, seri: null, eqhyun: null, loaded: false };

  function loadXmasAssets() {
    if (xmasAssets.loaded) return;
    xmasAssets.loaded = true;
    const loadImg = (src, key, stripBg) => {
      const img = new Image();
      img.onload = () => {
        if (stripBg && window.gameInstance && typeof window.gameInstance.stripWhiteBg === 'function') {
          xmasAssets[key] = window.gameInstance.stripWhiteBg(img).canvas || img;
        } else {
          xmasAssets[key] = img;
        }
      };
      img.src = src;
    };
    loadImg('assets/bg_christmas_studio.jpg?v=1', 'bg', false);
    loadImg('assets/sprite_heroine.png', 'heroine', true);
    loadImg('assets/sprite_seri.png', 'seri', true);
    loadImg('assets/npcs/CAM001.png', 'eqhyun', false);
  }

  const snowflakes = Array.from({ length: 48 }, () => ({
    x: Math.random() * 310,
    y: Math.random() * 195,
    r: 1.1 + Math.random() * 2.2,
    vy: 0.35 + Math.random() * 0.65,
    vx: -0.22 + Math.random() * 0.44
  }));
  const twinklePoints = [
    [665, 165], [692, 185], [648, 215], [712, 222], [675, 250],
    [635, 285], [718, 290], [662, 325], [705, 342], [690, 118],
    [135, 62], [265, 68], [395, 58], [545, 54], [790, 62], [895, 42]
  ];
  const floatingNotes = [];

  function spawnNote(side) {
    floatingNotes.push({
      x: side === 'ko' ? 195 + (Math.random() - 0.5) * 90 : 795 + (Math.random() - 0.5) * 90,
      y: side === 'ko' ? 295 + (Math.random() - 0.5) * 28 : 305 + (Math.random() - 0.5) * 28,
      vy: -0.8 - Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.4,
      alpha: 1,
      char: Math.random() < 0.5 ? '♪' : '♫',
      color: side === 'ko' ? '#ffe08a' : '#ff9494'
    });
  }

  function drawLabelPill(c, x, y, text, active, accentColor) {
    c.save();
    c.font = 'bold 12px "Noto Sans KR", "Pretendard", sans-serif';
    const w = c.measureText(text).width + 20;
    const h = 24;
    c.fillStyle = active ? 'rgba(28, 18, 22, 0.84)' : 'rgba(18, 15, 22, 0.68)';
    c.strokeStyle = active ? accentColor : 'rgba(255, 224, 165, 0.32)';
    c.lineWidth = active ? 1.6 : 1;
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, 12);
    c.fill();
    c.stroke();
    c.fillStyle = active ? accentColor : '#e8dcc8';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y + 0.5);
    c.restore();
  }

  function drawSpriteFit(c, img, cx, footY, targetH, flipX) {
    if (!img) return;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const drawW = (iw / ih) * targetH;
    c.save();
    c.translate(cx, footY);
    if (flipX) c.scale(-1, 1);
    c.drawImage(img, -drawW / 2, -targetH, drawW, targetH);
    c.restore();
  }

  function drawRoom(now) {
    if (!ctx2d || !canvas) return;
    const W = 960, H = 540;
    const c = ctx2d;
    c.clearRect(0, 0, W, H);

    // 1) 풀 일러스트 크리스마스 작업실 배경
    if (xmasAssets.bg) {
      c.drawImage(xmasAssets.bg, 0, 0, W, H);
    } else {
      const bgGrad = c.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#221926');
      bgGrad.addColorStop(1, '#3d2519');
      c.fillStyle = bgGrad;
      c.fillRect(0, 0, W, H);
    }

    // 2) 창밖 함박눈 애니메이션 (베이어 윈도우 영역에 자연스럽게 클리핑)
    const wx = 322, wy = 115, ww = 312, wh = 198;
    c.save();
    c.beginPath();
    c.rect(wx, wy, ww, wh);
    c.clip();
    c.fillStyle = 'rgba(255, 252, 245, 0.88)';
    snowflakes.forEach((s) => {
      s.y += s.vy;
      s.x += s.vx + Math.sin(now * 0.0012 + s.r) * 0.12;
      if (s.y > wh) { s.y = -4; s.x = Math.random() * ww; }
      if (s.x < 0) s.x = ww;
      if (s.x > ww) s.x = 0;
      c.beginPath();
      c.arc(wx + s.x, wy + s.y, s.r, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();

    // 3) 트리 & 전구 반짝임 글로우
    c.save();
    c.globalCompositeOperation = 'screen';
    twinklePoints.forEach(([tx, ty], i) => {
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.0036 + i * 1.35));
      const r = i === 9 ? 20 : 11;
      const g = c.createRadialGradient(tx, ty, 1, tx, ty, r);
      g.addColorStop(0, `rgba(255, 240, 175, ${0.72 * pulse})`);
      g.addColorStop(1, 'rgba(255, 210, 110, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(tx, ty, r, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();

    // 현재 연주 중인 쪽 하이라이트
    const side = audio.playing ? audio.activeSide : (steps[stepIdx] ? steps[stepIdx].side : 'none');
    const koGlow = side === 'ko' || side === 'both';
    const leeGlow = side === 'lee' || side === 'both';

    // 따뜻한 스포트라이트
    c.save();
    c.globalCompositeOperation = 'screen';
    if (koGlow) {
      const g = c.createRadialGradient(235, 345, 18, 235, 345, 185);
      g.addColorStop(0, 'rgba(255, 214, 128, 0.30)');
      g.addColorStop(1, 'rgba(255, 214, 128, 0)');
      c.fillStyle = g;
      c.fillRect(20, 120, 420, 400);
      if (audio.playing && Math.random() < 0.11) spawnNote('ko');
    }
    if (leeGlow) {
      const g = c.createRadialGradient(765, 355, 18, 765, 355, 195);
      g.addColorStop(0, 'rgba(255, 118, 118, 0.28)');
      g.addColorStop(1, 'rgba(255, 118, 118, 0)');
      c.fillStyle = g;
      c.fillRect(540, 120, 420, 400);
      if (audio.playing && Math.random() < 0.11) spawnNote('lee');
    }
    c.restore();

    const gInst = window.gameInstance;
    const heroImg = (gInst && gInst.spriteHeroine) || xmasAssets.heroine;
    const seriImg = (gInst && gInst.spriteSeri) || xmasAssets.seri;
    const eqImg = xmasAssets.eqhyun;

    // 4) 왼쪽: 주인공 다현 (업라이트 피아노 옆)
    const bobKo = koGlow ? Math.sin(now * 0.0075) * 2.5 : Math.sin(now * 0.0024) * 1;
    c.fillStyle = 'rgba(22, 12, 8, 0.34)';
    c.beginPath(); c.ellipse(274, 472, 34, 10, 0, 0, Math.PI * 2); c.fill();
    drawSpriteFit(c, heroImg, 274, 472 + bobKo, 224, true);
    drawLabelPill(c, 224, 514, `🎹 ${getPlayerName()} (업라이트 피아노)`, koGlow, '#ffe082');

    // 5) 가운데: 세리 (체크 방석 위 특등석)
    const seriBob = (koGlow || leeGlow) ? Math.abs(Math.sin(now * 0.007)) * 3 : Math.sin(now * 0.003) * 1;
    const seriFlip = side === 'ko';
    c.fillStyle = 'rgba(28, 14, 10, 0.26)';
    c.beginPath(); c.ellipse(480, 422, 32, 9, 0, 0, Math.PI * 2); c.fill();
    drawSpriteFit(c, seriImg, 480, 424 - seriBob, 112, seriFlip);
    if (koGlow || leeGlow) {
      c.font = '18px sans-serif';
      c.fillStyle = '#ffe066';
      c.textAlign = 'center';
      c.fillText('♪', 450, 314 - Math.sin(now * 0.006) * 5);
      c.fillText('💛', 512, 310 - Math.cos(now * 0.005) * 5);
    }
    drawLabelPill(c, 480, 514, '🐾 세리 (가운데 특등석)', koGlow || leeGlow, '#ffe6a8');

    // 6) 오른쪽: 이큐현 대표님 (실제 CAM001.png 스프라이트 그대로 · 빨간 노드 키보드 옆)
    const bobLee = leeGlow ? Math.sin(now * 0.0072 + 1) * 2.5 : Math.sin(now * 0.0022 + 1) * 1;
    c.fillStyle = 'rgba(22, 12, 8, 0.36)';
    c.beginPath(); c.ellipse(694, 474, 36, 10, 0, 0, Math.PI * 2); c.fill();
    drawSpriteFit(c, eqImg, 694, 474 + bobLee, 236, false);
    drawLabelPill(c, 742, 514, '🎹 이큐현 대표님 (빨간 노드)', leeGlow, '#ff9b9b');

    // 7) 떠다니는 음표
    for (let i = floatingNotes.length - 1; i >= 0; i--) {
      const n = floatingNotes[i];
      n.y += n.vy;
      n.x += n.vx;
      n.alpha -= 0.011;
      if (n.alpha <= 0) { floatingNotes.splice(i, 1); continue; }
      c.save();
      c.globalAlpha = n.alpha;
      c.fillStyle = n.color;
      c.font = 'bold 22px sans-serif';
      c.textAlign = 'center';
      c.fillText(n.char, n.x, n.y);
      c.restore();
    }

    // 진행 바 갱신
    updateProgressUi();
    rafId = requestAnimationFrame(drawRoom);
  }

  function updateProgressUi() {
    if (!modal) return;
    const prog = modal.querySelector('#xmas-prog');
    const tm = modal.querySelector('#xmas-time');
    const badge = modal.querySelector('#xmas-now-playing');
    const dur = audio.getDuration();
    const cur = Math.min(dur, audio.getCurrentTime());
    if (prog && document.activeElement !== prog) {
      prog.max = Math.ceil(dur);
      prog.value = cur.toFixed(1);
    }
    if (tm) tm.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (badge) {
      if (!audio.playing) badge.textContent = '⏸ 대기 중';
      else if (audio.activeSide === 'ko') badge.textContent = `🎹 연주 중: ${getPlayerName()} (업라이트 피아노 · byKo)`;
      else badge.textContent = '🎹 연주 중: 대표님 · 이규현 (빨간 노드 키보드 · byLee)';
    }
  }

  function renderStep() {
    if (!modal || !steps.length) return;
    const s = steps[stepIdx];
    modal.querySelector('#xmas-speaker').textContent = s.speaker;
    modal.querySelector('#xmas-text').textContent = s.text;
    const nextBtn = modal.querySelector('#xmas-next-btn');
    nextBtn.textContent = s.btnLabel || '다음 ▶';
    if (s.action) {
      audio.play(s.action);
    }
  }

  // ── 4. 이큐현 대표님 친밀도(카메오 만남 횟수) 기반 해금 시스템 ──
  const XMAS_UNLOCK_AFFINITY = 5;

  function getEqhyunAffinity() {
    const g = window.gameInstance;
    let count = 0;
    if (g && g.foundCameos && typeof g.foundCameos.size === 'number') {
      count = g.foundCameos.size;
    }
    if (g && g.flags) {
      const flagCount = Object.keys(g.flags).filter((k) => k.startsWith('eqjoke_') && g.flags[k]).length;
      if (flagCount > count) count = flagCount;
    }
    const total = Array.isArray(window.EQHYUN_JOKES) ? window.EQHYUN_JOKES.length : 12;
    let levelTitle = '낯선 행인';
    if (count >= 12) levelTitle = '12개 마을 영혼의 콤비 ✨';
    else if (count >= 9) levelTitle = '단골 세션 파트너';
    else if (count >= XMAS_UNLOCK_AFFINITY) levelTitle = '크리스마스 합주 메이트 🎄';
    else if (count >= 3) levelTitle = '음악 얘기 트는 사이';
    else if (count >= 1) levelTitle = '스쳐 지나가는 안면';

    return {
      count,
      required: XMAS_UNLOCK_AFFINITY,
      total,
      unlocked: count >= XMAS_UNLOCK_AFFINITY,
      remaining: Math.max(0, XMAS_UNLOCK_AFFINITY - count),
      levelTitle
    };
  }
  window.getEqhyunAffinity = getEqhyunAffinity;

  let lockModal = null;

  function ensureBaseStyles() {
    if (document.getElementById('xmas-bonus-style')) return;
    const st = document.createElement('style');
    st.id = 'xmas-bonus-style';
    st.textContent = `
      #christmas-bonus-modal, #xmas-lock-modal {
        position: fixed; inset: 0; z-index: 9600;
        background: rgba(8, 10, 18, 0.82); backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center; padding: 14px;
        font-family: 'Noto Sans KR', 'Pretendard', system-ui, sans-serif;
      }
      #christmas-bonus-modal.open, #xmas-lock-modal.open { display: flex; }
      .xmas-card {
        width: min(920px, 100%); max-height: 94vh; overflow-y: auto;
        background: linear-gradient(180deg, #1b1622 0%, #14121c 100%);
        border: 1.5px solid rgba(255, 210, 130, 0.42);
        border-radius: 18px; padding: 16px 18px; color: #f8f2e8;
        box-shadow: 0 22px 60px rgba(0,0,0,0.65);
      }
      .xmas-lock-card {
        width: min(440px, 100%);
        background: linear-gradient(180deg, #211a2b 0%, #16131f 100%);
        border: 1.5px solid rgba(255, 214, 130, 0.48);
        border-radius: 18px; padding: 20px 22px; color: #f8f2e8;
        box-shadow: 0 20px 55px rgba(0,0,0,0.65);
      }
      .xmas-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
      .xmas-head h2 { margin: 0; font-size: 17px; color: #ffe19c; display: flex; align-items: center; gap: 8px; }
      .xmas-close { background: rgba(255,255,255,0.08); border: none; color: #ddd; border-radius: 8px; padding: 5px 10px; cursor: pointer; font-size: 14px; }
      .xmas-close:hover { background: rgba(255,255,255,0.18); color: #fff; }
      #xmas-canvas { width: 100%; height: auto; border-radius: 12px; display: block; border: 1px solid rgba(255,215,150,0.22); }
      .xmas-dialogue {
        margin-top: 12px; background: rgba(255, 248, 235, 0.06);
        border: 1px solid rgba(255, 215, 140, 0.25); border-radius: 12px; padding: 12px 14px;
      }
      .xmas-speaker { font-size: 13px; font-weight: 700; color: #ffd67a; margin-bottom: 5px; }
      .xmas-text { font-size: 14px; line-height: 1.62; color: #f6efe4; min-height: 44px; }
      .xmas-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
      .xmas-btn {
        background: rgba(255, 214, 122, 0.16); color: #fff3d6;
        border: 1px solid rgba(255, 214, 122, 0.38); border-radius: 9px;
        padding: 7px 13px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      }
      .xmas-btn:hover { background: rgba(255, 214, 122, 0.28); }
      .xmas-btn.primary { background: #c93434; border-color: #ff7b7b; color: #fff; }
      .xmas-btn.primary:hover { background: #df4141; }
      .xmas-btn.ko { background: rgba(235, 178, 76, 0.22); border-color: rgba(255, 210, 120, 0.55); }
      .xmas-btn.lee { background: rgba(214, 58, 58, 0.24); border-color: rgba(255, 120, 120, 0.55); }
      .xmas-player-bar {
        margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.1);
        display: flex; flex-direction: column; gap: 8px;
      }
      .xmas-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .xmas-badge { font-size: 12px; color: #ffd990; font-weight: 600; }
      .xmas-range { flex: 1; accent-color: #e04848; cursor: pointer; }
      .xmas-time { font-size: 11.5px; color: #c7bca8; font-variant-numeric: tabular-nums; min-width: 78px; text-align: right; }
      .xmas-aff-box {
        margin: 12px 0; padding: 13px 14px; border-radius: 12px;
        background: rgba(255, 245, 224, 0.06);
        border: 1px solid rgba(255, 214, 130, 0.28);
      }
      .xmas-aff-row { display: flex; justify-content: space-between; align-items: center; font-size: 13px; margin-bottom: 8px; }
      .xmas-aff-bar {
        width: 100%; height: 10px; border-radius: 999px;
        background: rgba(255,255,255,0.12); overflow: hidden;
      }
      .xmas-aff-fill {
        height: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #f5b942, #e04848);
        transition: width 0.3s ease;
      }
      .xmas-aff-desc { font-size: 13.5px; line-height: 1.62; color: #e8dfd2; margin: 10px 0 0; }
      .xmas-preview-link {
        background: transparent; border: none; color: rgba(255, 224, 160, 0.62);
        font-size: 11.5px; cursor: pointer; text-decoration: underline; padding: 4px 0;
      }
      .xmas-preview-link:hover { color: #ffe3a3; }
      #hud-xmas-btn {
        margin-top: 6px;
        background: linear-gradient(135deg, rgba(58, 46, 68, 0.92), rgba(40, 34, 52, 0.92));
        color: #eadfc8; border: 1.5px solid rgba(255, 216, 135, 0.42);
        border-radius: 999px; padding: 5px 11px; font-size: 11.5px; font-weight: 700;
        cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.28);
        pointer-events: auto; white-space: nowrap;
        transition: transform 0.15s ease, filter 0.15s ease;
      }
      #hud-xmas-btn.unlocked {
        background: linear-gradient(135deg, #b82929, #246b3e);
        color: #fff8e7; border-color: rgba(255, 224, 130, 0.78);
      }
      #hud-xmas-btn:hover { filter: brightness(1.12); transform: translateY(-1px); }
    `;
    document.head.appendChild(st);
  }

  function openLockInfoModal() {
    ensureBaseStyles();
    const aff = getEqhyunAffinity();
    const pct = Math.min(100, Math.round((aff.count / aff.required) * 100));

    if (!lockModal) {
      lockModal = document.createElement('div');
      lockModal.id = 'xmas-lock-modal';
      document.body.appendChild(lockModal);
    }

    lockModal.innerHTML = `
      <div class="xmas-lock-card">
        <div class="xmas-head">
          <h2>🔒 크리스마스 번외편 · 친밀도 해금</h2>
          <button class="xmas-close" id="xmas-lock-close">✕</button>
        </div>
        <div class="xmas-aff-box">
          <div class="xmas-aff-row">
            <span>💛 이큐현 대표님 친밀도</span>
            <b style="color:#ffd87a;">${aff.count} / ${aff.required} (총 ${aff.count}/${aff.total}곳)</b>
          </div>
          <div class="xmas-aff-bar"><div class="xmas-aff-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12px;color:#cbbda4;margin-top:7px;">현재 관계: <b style="color:#fff2d6;">${aff.levelTitle}</b></div>
        </div>
        <p class="xmas-aff-desc">
          각 마을 골목에 숨어 있는 <b>이큐현 대표님(카메오)</b>에게 말을 걸어 친해져 보세요!<br/>
          앞으로 <b>${aff.remaining}번</b> 더 만나 친밀도 ${aff.required}를 채우면, 눈 오는 밤 작업실에서
          <b>《The Christmas Song》 업라이트 × 빨간 노드 합주 번외편</b> 초대장이 열립니다.
        </p>
        <div class="xmas-actions" style="margin-top:14px;">
          <button type="button" class="xmas-preview-link" id="xmas-lock-preview">🎹 미리보기 (바로 체험하기)</button>
          <button type="button" class="xmas-btn primary" id="xmas-lock-ok">알겠어요</button>
        </div>
      </div>
    `;

    lockModal.querySelector('#xmas-lock-close').addEventListener('click', () => lockModal.classList.remove('open'));
    lockModal.querySelector('#xmas-lock-ok').addEventListener('click', () => lockModal.classList.remove('open'));
    lockModal.querySelector('#xmas-lock-preview').addEventListener('click', () => {
      lockModal.classList.remove('open');
      openChristmasBonus(true);
    });
    lockModal.classList.add('open');
  }

  function openChristmasBonus(forceOpen) {
    const aff = getEqhyunAffinity();
    if (!aff.unlocked && !forceOpen) {
      return;
    }

    ensureBaseStyles();
    loadXmasAssets();
    steps = buildSteps();
    stepIdx = 0;

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'christmas-bonus-modal';
      modal.innerHTML = `
        <div class="xmas-card">
          <div class="xmas-head">
            <h2>🎄 크리스마스 이벤트 번외편 · 《The Christmas Song》 합주 레슨</h2>
            <button class="xmas-close" id="xmas-close-btn">✕ 닫기</button>
          </div>
          <canvas id="xmas-canvas" width="960" height="540"></canvas>
          <div class="xmas-dialogue">
            <div class="xmas-speaker" id="xmas-speaker"></div>
            <div class="xmas-text" id="xmas-text"></div>
            <div class="xmas-actions">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="xmas-btn" id="xmas-prev-btn">◀ 이전 장면</button>
                <button class="xmas-btn primary" id="xmas-next-btn">다음 ▶</button>
              </div>
              <button class="xmas-btn" id="xmas-stop-btn">⏹ 소리 멈추기</button>
            </div>
          </div>
          <div class="xmas-player-bar">
            <div class="xmas-row">
              <span class="xmas-badge" id="xmas-now-playing">⏸ 대기 중</span>
            </div>
            <div class="xmas-row">
              <input type="range" class="xmas-range" id="xmas-prog" min="0" max="156" value="0" step="0.5" />
              <span class="xmas-time" id="xmas-time">0:00 / 2:35</span>
            </div>
            <div class="xmas-row">
              <button class="xmas-btn ko" id="xmas-full-ko">🎹 내 연주 완곡 (업라이트 · byKo)</button>
              <button class="xmas-btn lee" id="xmas-full-lee">🎹 대표님 화답 완곡 (빨간 노드 · byLee)</button>
              <button class="xmas-btn" id="xmas-full-alt">✨ 4마디씩 자동 주고받기 듀엣</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      canvas = modal.querySelector('#xmas-canvas');
      ctx2d = canvas.getContext('2d');

      const closeModal = () => {
        audio.stop();
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        modal.classList.remove('open');
      };

      modal.querySelector('#xmas-close-btn').addEventListener('click', closeModal);
      modal.querySelector('#xmas-stop-btn').addEventListener('click', () => audio.stop());
      modal.querySelector('#xmas-prev-btn').addEventListener('click', () => {
        stepIdx = Math.max(0, stepIdx - 1);
        renderStep();
      });
      modal.querySelector('#xmas-next-btn').addEventListener('click', () => {
        if (stepIdx < steps.length - 1) {
          stepIdx++;
          renderStep();
        } else {
          audio.play({ mode: 'alternate', fromSec: 0 });
        }
      });
      modal.querySelector('#xmas-full-ko').addEventListener('click', () => audio.play({ mode: 'ko', fromSec: 0 }));
      modal.querySelector('#xmas-full-lee').addEventListener('click', () => audio.play({ mode: 'lee', fromSec: 0 }));
      modal.querySelector('#xmas-full-alt').addEventListener('click', () => audio.play({ mode: 'alternate', fromSec: 0 }));
      modal.querySelector('#xmas-prog').addEventListener('change', (e) => {
        audio.play({ mode: audio.mode || 'ko', fromSec: parseFloat(e.target.value) || 0 });
      });
    }

    modal.classList.add('open');
    renderStep();
    if (!rafId) rafId = requestAnimationFrame(drawRoom);
  }

  window.openChristmasBonus = openChristmasBonus;

  // ── 5. HUD 버튼 & MENU 드로어 동기화 + 카메오 대화 시 친밀도 상승/해금 알림 ──
  function syncChristmasHud() {
    const aff = getEqhyunAffinity();
    const btn = document.getElementById('hud-xmas-btn');
    if (btn) {
      btn.style.display = aff.unlocked ? '' : 'none';
      btn.classList.toggle('unlocked', aff.unlocked);
      btn.textContent = '🎄 크리스마스 번외 ✨';
      btn.title = `이큐현 대표님 친밀도 ${aff.count}/${aff.total} · 크리스마스 합주 번외편 입장`;
    }
    const drawerBtn = document.getElementById('btn-drawer-xmas');
    if (drawerBtn) {
      drawerBtn.style.display = aff.unlocked ? '' : 'none';
      drawerBtn.textContent = '🎄 크리스마스 번외편 ✨';
    }
  }
  window.syncChristmasHud = syncChristmasHud;

  function mountHudButton() {
    ensureBaseStyles();
    if (!document.getElementById('hud-xmas-btn')) {
      const hudTopRight = document.getElementById('hud-top-right');
      const drawer = document.getElementById('rpg-menu-drawer');
      const btn = document.createElement('button');
      btn.id = 'hud-xmas-btn';
      btn.type = 'button';
      btn.addEventListener('click', () => openChristmasBonus(false));

      if (hudTopRight) {
        if (drawer && drawer.parentNode === hudTopRight) {
          hudTopRight.insertBefore(btn, drawer);
        } else {
          hudTopRight.appendChild(btn);
        }
      } else {
        btn.style.cssText = 'position:fixed;top:64px;right:14px;z-index:8800;';
        document.body.appendChild(btn);
      }
    }

    const menuDrawer = document.getElementById('rpg-menu-drawer');
    if (menuDrawer && !document.getElementById('btn-drawer-xmas')) {
      const dBtn = document.createElement('button');
      dBtn.type = 'button';
      dBtn.id = 'btn-drawer-xmas';
      dBtn.className = 'drawer-item';
      dBtn.addEventListener('click', () => {
        menuDrawer.classList.remove('open');
        openChristmasBonus(false);
      });
      const divider = menuDrawer.querySelector('.drawer-divider');
      if (divider) menuDrawer.insertBefore(dBtn, divider);
      else menuDrawer.appendChild(dBtn);
    }

    syncChristmasHud();
  }

  function hookAffinityEvents() {
    const g = window.gameInstance;
    if (!g || g._xmasAffinityHooked) return;
    g._xmasAffinityHooked = true;

    const origRender = g.renderDialogueLine.bind(g);
    g.renderDialogueLine = function () {
      const prevCount = getEqhyunAffinity().count;
      origRender();
      const next = getEqhyunAffinity();
      if (next.count > prevCount) {
        syncChristmasHud();
        if (next.count === XMAS_UNLOCK_AFFINITY) {
          if (typeof g.addNote === 'function') {
            g.addNote('[특별 초대] 이큐현 대표님과 많이 친해졌다! 크리스마스 번외편 《The Christmas Song》 합주 초대장이 열렸다.');
          }
          setTimeout(() => {
            if (typeof g.showToast === 'function') {
              g.showToast('🎄 깜짝 초대! 이큐현 대표님과의 [크리스마스 번외편]이 열렸어요!');
            }
          }, 2600);
        }
      }
    };

    if (typeof g.applySave === 'function') {
      const origApply = g.applySave.bind(g);
      g.applySave = function (data) {
        origApply(data);
        setTimeout(syncChristmasHud, 50);
      };
    }

    syncChristmasHud();
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => { mountHudButton(); hookAffinityEvents(); }, 350);
  });
  setTimeout(() => { mountHudButton(); hookAffinityEvents(); }, 1000);
})();
