// 《우리 주인 데뷔시키기》 크리스마스 이벤트 번외편 — 뉴욕 펜트하우스 시네마틱 12컷 애니 무비
// 하얀 그랜드 피아노 (byKo · 다현) × 빨간 노드 키보드 (byLee · 이큐현 대표님) + 루돌프 세리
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

  // ── 1. 크리스마스 듀엣 전용 Web Audio 신스 (하얀 그랜드 피아노 vs 빨간 노드 EP) ──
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
        comp.threshold.value = -15;
        comp.knee.value = 14;
        comp.ratio.value = 3.2;
        comp.attack.value = 0.008;
        comp.release.value = 0.18;

        this.master = this.ctx.createGain();
        this.master.gain.value = 0.82;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        // 따뜻한 뉴욕 펜트하우스 스테레오 홀 잔향 (Convolution Reverb)
        this.reverbIn = this.ctx.createGain();
        const revLp = this.ctx.createBiquadFilter();
        revLp.type = 'lowpass';
        revLp.frequency.value = 3400;
        const conv = this.ctx.createConvolver();
        const sr = this.ctx.sampleRate;
        const irLen = Math.floor(sr * 2.15);
        const ir = this.ctx.createBuffer(2, irLen, sr);
        for (let ch = 0; ch < 2; ch++) {
          const data = ir.getChannelData(ch);
          for (let i = 0; i < irLen; i++) {
            const t = i / sr;
            const env = Math.pow(1 - i / irLen, 2.4) * Math.exp(-t * 1.45);
            data[i] = (Math.random() * 2 - 1) * env * 0.52;
          }
        }
        conv.buffer = ir;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.28;
        this.reverbIn.connect(revLp);
        revLp.connect(conv);
        conv.connect(wet);
        wet.connect(comp);

        // 그랜드 피아노 해머 펠트 타건 노이즈 버퍼 (1회 생성)
        const nLen = Math.floor(sr * 0.045);
        const nBuf = this.ctx.createBuffer(1, nLen, sr);
        const nd = nBuf.getChannelData(0);
        for (let i = 0; i < nLen; i++) {
          nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nLen, 2.6);
        }
        this.hammerNoiseBuf = nBuf;

        // 대표님 빨간 노드 EPiano 전용 따뜻한 튜브 프리앰프 + 4.2Hz 스테레오 트레몰로 버스
        this.epBus = this.ctx.createGain();
        this.epBus.gain.value = 1.0;
        const epDrive = this.ctx.createWaveShaper();
        const curve = new Float32Array(1024);
        for (let i = 0; i < 1024; i++) {
          const x = (i * 2) / 1024 - 1;
          curve[i] = Math.tanh(x * 1.65) / Math.tanh(1.65);
        }
        epDrive.curve = curve;
        const epTone = this.ctx.createBiquadFilter();
        epTone.type = 'lowshelf';
        epTone.frequency.value = 260;
        epTone.gain.value = 3.2;
        const epTrem = this.ctx.createGain();
        epTrem.gain.value = 0.90;
        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 4.2;
        const lfoDepth = this.ctx.createGain();
        lfoDepth.gain.value = 0.11;
        lfo.connect(lfoDepth);
        lfoDepth.connect(epTrem.gain);
        lfo.start();

        this.epBus.connect(epDrive);
        epDrive.connect(epTone);
        epTone.connect(epTrem);
        if (typeof this.ctx.createStereoPanner === 'function') {
          const epPan = this.ctx.createStereoPanner();
          epPan.pan.value = 0.18;
          epTrem.connect(epPan);
          epPan.connect(this.master);
          epPan.connect(this.reverbIn);
        } else {
          epTrem.connect(this.master);
          epTrem.connect(this.reverbIn);
        }

        // 다현 하얀 그랜드 피아노 전용 어쿠스틱 바디 버스
        this.grandBus = this.ctx.createGain();
        this.grandBus.gain.value = 1.0;
        const grandBody = this.ctx.createBiquadFilter();
        grandBody.type = 'peaking';
        grandBody.frequency.value = 340;
        grandBody.Q.value = 0.9;
        grandBody.gain.value = 2.4;
        const grandAir = this.ctx.createBiquadFilter();
        grandAir.type = 'highshelf';
        grandAir.frequency.value = 3600;
        grandAir.gain.value = 1.8;
        this.grandBus.connect(grandBody);
        grandBody.connect(grandAir);
        if (typeof this.ctx.createStereoPanner === 'function') {
          const gpPan = this.ctx.createStereoPanner();
          gpPan.pan.value = -0.18;
          grandAir.connect(gpPan);
          gpPan.connect(this.master);
          gpPan.connect(this.reverbIn);
        } else {
          grandAir.connect(this.master);
          grandAir.connect(this.reverbIn);
        }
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

      // alternate 모드: 16초(4마디 @ 60BPM)마다 하얀 그랜드(ko) ↔ 빨간 노드 EPiano(lee) 자동 교대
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
          this.triggerGrandPiano(this.startCtxTime + t0, dur, midi, vel);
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

    // 🎹 다현 — 하얀 콘서트 그랜드 피아노 (6배음 + 현 비조화성 + 유니즌 디튠 + 펠트 해머 타건)
    triggerGrandPiano(when, dur, midi, vel) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);
      const v = Math.max(0.08, Math.min(1, vel));
      const amp = v * 0.22;
      const hold = Math.max(0.10, Math.min(dur, 4.8));
      const rel = 0.52;
      const stopAt = when + hold + rel + 0.08;

      const regFactor = Math.max(0.35, Math.min(1.5, (84 - midi) / 36));
      const B = 0.00018;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      const bright = Math.min(7200, 1200 + v * 4600 + (midi - 48) * 42);
      filter.frequency.setValueAtTime(Math.max(850, bright), when);
      filter.frequency.exponentialRampToValueAtTime(Math.max(460, bright * 0.34), when + Math.max(0.38, hold * 0.85));
      filter.Q.value = 0.7;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(amp, when + 0.004);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0008, amp * 0.42), when + Math.min(hold, 0.72 * regFactor));
      env.gain.exponentialRampToValueAtTime(0.0001, when + hold + rel);

      const oscs = [];
      const partials = [
        { n: 1, g: 1.00, d: -1.1 },
        { n: 1, g: 0.72, d: 1.1 },
        { n: 2, g: 0.44, d: 0.4 },
        { n: 3, g: 0.24, d: -0.5 },
        { n: 4, g: 0.13, d: 0.3 },
        { n: 5, g: 0.065, d: 0 },
        { n: 6, g: 0.035, d: 0 }
      ];
      for (const p of partials) {
        const pf = freq * p.n * Math.sqrt(1 + B * p.n * p.n);
        if (pf > 11500) continue;
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(pf, when);
        if (p.d) o.detune.setValueAtTime(p.d, when);
        const pg = ctx.createGain();
        const pGain = p.g * (p.n > 2 ? (0.55 + 0.45 * v) : 1);
        pg.gain.setValueAtTime(pGain, when);
        if (p.n >= 3) {
          pg.gain.exponentialRampToValueAtTime(Math.max(0.001, pGain * 0.15), when + Math.max(0.18, (hold * 0.65) / (p.n * 0.55)));
        }
        o.connect(pg);
        pg.connect(filter);
        o.start(when);
        o.stop(stopAt);
        oscs.push(o);
      }

      if (this.hammerNoiseBuf) {
        const ns = ctx.createBufferSource();
        ns.buffer = this.hammerNoiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(Math.min(4800, 1400 + midi * 28), when);
        bp.Q.value = 1.6;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(v * 0.11, when);
        ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.036);
        ns.connect(bp); bp.connect(ng); ng.connect(this.grandBus || this.master);
        ns.start(when);
        oscs.push(ns);
      }

      filter.connect(env);
      env.connect(this.grandBus || this.master);

      const entry = { oscs, gain: env };
      this.activeNodes.add(entry);
      oscs[0].onended = () => {
        this.activeNodes.delete(entry);
        try { env.disconnect(); filter.disconnect(); } catch (_) {}
      };
    }

    // 🎹 이큐현 대표님 — 빨간 노드 EPiano (Rhodes / Nord Stage 스타일: 따뜻한 바디 + 금속 타인 벨 FM 어택 + 트레몰로)
    triggerNordEP(when, dur, midi, vel) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);
      const v = Math.max(0.08, Math.min(1, vel));
      const amp = v * 0.25;
      const hold = Math.max(0.10, Math.min(dur, 5.0));
      const rel = 0.48;
      const stopAt = when + hold + rel + 0.08;

      const carrier = ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, when);

      const mod = ctx.createOscillator();
      mod.type = 'sine';
      mod.frequency.setValueAtTime(freq * 2, when);
      const modGain = ctx.createGain();
      const bark = freq * (0.28 + v * v * 1.45);
      modGain.gain.setValueAtTime(bark, when);
      modGain.gain.exponentialRampToValueAtTime(Math.max(1, bark * 0.08), when + 0.14);
      modGain.gain.exponentialRampToValueAtTime(0.01, when + Math.min(hold, 0.9));
      mod.connect(modGain);
      modGain.connect(carrier.frequency);

      const tine = ctx.createOscillator();
      tine.type = 'sine';
      tine.frequency.setValueAtTime(Math.min(11000, freq * 7), when);
      const tineEnv = ctx.createGain();
      tineEnv.gain.setValueAtTime(0.0001, when);
      tineEnv.gain.linearRampToValueAtTime(0.14 * v * v, when + 0.003);
      tineEnv.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);

      const warm3 = ctx.createOscillator();
      warm3.type = 'sine';
      warm3.frequency.setValueAtTime(freq * 3, when);
      const warm3Gain = ctx.createGain();
      warm3Gain.gain.setValueAtTime(0.08 * v, when);
      warm3Gain.gain.exponentialRampToValueAtTime(0.001, when + 0.32);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(4200, 1500 + v * 2200), when);
      filter.frequency.exponentialRampToValueAtTime(1150, when + Math.max(0.35, hold));

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(amp, when + 0.007);
      env.gain.exponentialRampToValueAtTime(Math.max(0.001, amp * 0.54), when + Math.min(hold, 1.35));
      env.gain.exponentialRampToValueAtTime(0.0001, when + hold + rel);

      carrier.connect(filter);
      warm3.connect(warm3Gain); warm3Gain.connect(filter);
      tine.connect(tineEnv); tineEnv.connect(filter);
      filter.connect(env);
      env.connect(this.epBus || this.master);

      const oscs = [carrier, mod, tine, warm3];
      const entry = { oscs, gain: env };
      this.activeNodes.add(entry);
      oscs.forEach((o) => { o.start(when); o.stop(stopAt); });
      carrier.onended = () => {
        this.activeNodes.delete(entry);
        try { env.disconnect(); filter.disconnect(); } catch (_) {}
      };
    }
  }

  const audio = new XmasDuetAudio();

  // ── 2. 12컷 시네마틱 CG 스토리보드 (부드러운 크로스페이드 + 켄 번즈 카메라 무빙) ──
  const CG_VERSION = 'v=1';
  const CG_FILES = {
    wide:          `assets/xmas_cg/xmas_cg_01_wide.jpg?${CG_VERSION}`,
    dahyunSolo:    `assets/xmas_cg/xmas_cg_02_dahyun_solo.jpg?${CG_VERSION}`,
    ceoListen:     `assets/xmas_cg/xmas_cg_03_ceo_listen.jpg?${CG_VERSION}`,
    ceoSolo:       `assets/xmas_cg/xmas_cg_04_ceo_solo.jpg?${CG_VERSION}`,
    seriWatch:     `assets/xmas_cg/xmas_cg_05_seri_watch.jpg?${CG_VERSION}`,
    dahyunListen:  `assets/xmas_cg/xmas_cg_06_dahyun_listen.jpg?${CG_VERSION}`,
    sheetTalk:     `assets/xmas_cg/xmas_cg_07_sheet_talk.jpg?${CG_VERSION}`,
    pizzaBeg:      `assets/xmas_cg/xmas_cg_08_pizza_beg.jpg?${CG_VERSION}`,
    treatPaw:      `assets/xmas_cg/xmas_cg_09_treat_paw.jpg?${CG_VERSION}`,
    giftSwap:      `assets/xmas_cg/xmas_cg_10_gift_swap.jpg?${CG_VERSION}`,
    giftPrank:     `assets/xmas_cg/xmas_cg_11_gift_prank.jpg?${CG_VERSION}`,
    seriSleep:     `assets/xmas_cg/xmas_cg_12_seri_sleep.jpg?${CG_VERSION}`
  };

  function getPlayerName() {
    return (window.gameInstance && window.gameInstance.playerName) ? window.gameInstance.playerName : '다현';
  }

  function buildSteps() {
    const p = getPlayerName();
    return [
      {
        cg: 'wide',
        cam: { s0: 1.00, s1: 1.07, x0: 0.0, y0: 0.0, x1: 0.0, y1: -0.012, dur: 9.5 },
        speaker: '🎄 크리스마스 번외편 · 눈 내리는 뉴욕 펜트하우스',
        side: 'none',
        text: `함박눈이 흩날리는 맨해튼의 크리스마스 밤. 통창 너머 엠파이어 스테이트 빌딩이 반짝이는 하얀 펜트하우스에 전구를 두른 하얀 콘서트 그랜드 피아노와 빨간 노드 키보드가 나란히 놓여 있다. 가운데 쇼파에는 루돌프 머리띠를 쓴 세리가 기분 좋게 자리 잡았다.`,
        btnLabel: '다음 (도입 인사) ▶',
        action: null
      },
      {
        cg: 'wide',
        cam: { s0: 1.04, s1: 1.00, x0: -0.010, y0: 0.0, x1: 0.010, y1: -0.008, dur: 9.5 },
        speaker: '대표님 · 이큐현 (따뜻하게 웃으며)',
        side: 'none',
        text: `“${p} 씨, 메리 크리스마스예요. 오늘 들려주시겠다고 준비해 오신 《The Christmas Song》, 저도 엄청 기대하고 있었어요. 편하게 하얀 그랜드 피아노부터 먼저 들려주실래요?”`,
        btnLabel: '🎹 도입부 먼저 쳐 보기 (하얀 그랜드) ▶',
        action: null
      },
      {
        cg: 'dahyunSolo',
        cam: { s0: 1.01, s1: 1.08, x0: 0.015, y0: 0.0, x1: -0.012, y1: -0.015, dur: 11.0 },
        speaker: `${p} (하얀 그랜드 피아노 · 도입부 0:00~0:16)`,
        side: 'ko',
        text: `“네, 대표님! 저도 대표님처럼 따뜻하게 쳐 보고 싶어서 제 방식대로 편곡해 봤어요. 하얀 그랜드 피아노 울림이 예뻐서 도입부부터 천천히 쳐 볼게요. 들어 봐 주세요!” (맑고 단정한 콘서트 그랜드 선율이 눈 내리는 거실에 번진다.)`,
        btnLabel: '다음 (대표님 첫 감상 듣기) ▶',
        action: { mode: 'ko', fromSec: 0, toSec: 16.5 },
        compare: { label: '도입부 (0:00 ~ 0:16)', fromSec: 0, toSec: 16.5 }
      },
      {
        cg: 'ceoListen',
        cam: { s0: 1.03, s1: 1.08, x0: -0.018, y0: 0.0, x1: 0.020, y1: -0.010, dur: 9.5 },
        speaker: '대표님 · 이큐현 (쇼파에서 세리와 감상 중)',
        side: 'ko',
        text: `(쇼파에서 세리 귀를 살살 쓰다듬으며 귀 기울이던 대표님이 반가운 미소를 짓는다.) “어, ${p} 씨… 도입부 왼손 정리가 정말 깔끔해지셨는데요? 특히 8초쯤 넘어가면서 왼손 아래에 낮은 도(C3) 베이스를 딱 받쳐 주니까 화성 뼈대가 흔들리지 않고 맑게 들려요.”`,
        btnLabel: '다음 (다현의 의도 설명) ▶',
        action: null
      },
      {
        cg: 'dahyunSolo',
        cam: { s0: 1.02, s1: 1.07, x0: -0.010, y0: -0.005, x1: 0.014, y1: 0.006, dur: 9.5 },
        speaker: `${p} (건반 위에서 살짝 수줍게 웃으며)`,
        side: 'ko',
        text: `“헤헤, 거기 알아봐 주셨어요?! 예전엔 왼손 코드를 뭉뚱그려 쳤는데, 이번엔 한 음씩 또박또박 쌓아 보려고 했거든요. 그런데 제가 치면 깔끔하긴 한데… 대표님이 치실 때 나오는 그 포근한 재즈 느낌이 잘 안 살더라고요. 뭐가 다른 걸까요?”`,
        btnLabel: '🎹 대표님 EPiano로 같은 도입부 비교하기 ▶',
        action: null
      },
      {
        cg: 'ceoSolo',
        cam: { s0: 1.00, s1: 1.08, x0: -0.010, y0: 0.008, x1: 0.012, y1: -0.012, dur: 11.0 },
        speaker: '대표님 · 이큐현 (빨간 노드 EPiano · 도입부 비교)',
        side: 'lee',
        text: `“오, 딱 핵심을 짚으셨어요. 자, 똑같은 도입부를 제가 빨간 노드 EPiano로 한 번 쳐 볼게요. 여기는 이렇게 해 봤어요, 한 번 들어 보세요.” (벽난로 옆에서 몽글몽글하고 따뜻한 EPiano 선율이 한 템포 여유롭게 흘러나온다.)`,
        btnLabel: '다음 (다현이 차이점 발견!) ▶',
        action: { mode: 'lee', fromSec: 0, toSec: 16.8 },
        compare: { label: '도입부 A/B 비교 (0:00 ~ 0:16)', fromSec: 0, toSec: 16.8 }
      },
      {
        cg: 'dahyunListen',
        cam: { s0: 1.02, s1: 1.08, x0: -0.016, y0: 0.0, x1: 0.018, y1: -0.010, dur: 10.0 },
        speaker: `${p} (세리를 품에 안고 눈을 동그랗게 뜨며)`,
        side: 'lee',
        text: `“어?! 대표님, 진짜 완전히 다르네요! 같은 음인데 왜 이렇게 포근하죠? 저는 메트로놈처럼 거의 정박에 맞춰 쳤는데, 대표님은 왼손 코드를 먼저 부드럽게 깔고 오른손 멜로디가 숨 한 번 고르듯 살짝 뒤에서 따라오는 느낌이에요!”`,
        btnLabel: '다음 (대표님의 레이백 설명) ▶',
        action: null,
        compare: { label: '도입부 A/B 비교 (0:00 ~ 0:16)', fromSec: 0, toSec: 16.8 }
      },
      {
        cg: 'ceoSolo',
        cam: { s0: 1.02, s1: 1.08, x0: 0.010, y0: 0.0, x1: -0.012, y1: -0.010, dur: 10.5 },
        speaker: '대표님 · 이큐현 (빨간 노드 EPiano · 2절 강약 시범)',
        side: 'lee',
        text: `“와, 귀가 정말 밝아지셨어요! 바로 ‘레이백(Lay-back)’ 루바토예요. 한 0.2초쯤 여유를 두고 숨을 쉬어 주는 거죠. 그리고 여기 2절(0:24~0:32)도 들어 보세요. 안쪽 반주 음은 속삭이듯 고스트 노트로 스치고, 들려주고 싶은 탑노트만 꾹 눌러서 강약 폭을 크게 벌려 봤어요.”`,
        btnLabel: '🐾 세리 반응 보기 ▶',
        action: { mode: 'lee', fromSec: 24, toSec: 33.0 },
        compare: { label: '2절 강약 폭 비교 (0:24 ~ 0:32)', fromSec: 24, toSec: 33.0 }
      },
      {
        cg: 'seriWatch',
        cam: { s0: 1.02, s1: 1.08, x0: 0.015, y0: -0.005, x1: -0.018, y1: 0.012, dur: 9.0 },
        speaker: '세리 (노드 키보드 옆 바닥 🐾)',
        side: 'lee',
        text: `(대표님의 따뜻한 EPiano 트레몰로가 잔잔하게 울리자, 세리가 부드러운 러그 위에 얌전히 앉아 루돌프 머리띠를 까딱이며 두 사람을 번갈아 올려다본다. “멍! (귀가 녹는다!)” 꼬리가 살랑살랑 리듬을 탄다! ♪)`,
        btnLabel: '🎼 하얀 피아노 앞에서 브릿지 악보 보기 ▶',
        action: null
      },
      {
        cg: 'sheetTalk',
        cam: { s0: 1.01, s1: 1.08, x0: 0.014, y0: 0.005, x1: -0.012, y1: -0.012, dur: 11.0 },
        speaker: '대표님 · 이큐현 (하얀 피아노 앞 악보를 짚으며)',
        side: 'ko',
        text: `(대표님이 피아노 옆으로 다가와 악보의 브릿지 진입 구간을 가리킨다.) “자, 이제 0:32 브릿지 들어가는 부분 볼까요? 여기 ${p} 씨가 오른손에 살짝 끼워 넣은 내림레(Db4) 경과음, 이거 일부러 넣으신 거예요? 한 번 다시 들려주세요.”`,
        btnLabel: '🎹 다현의 브릿지(0:32~0:40) 들어 보기 ▶',
        action: { mode: 'ko', fromSec: 32, toSec: 41.0 },
        compare: { label: '브릿지 진입 비교 (0:32 ~ 0:40)', fromSec: 32, toSec: 41.0 }
      },
      {
        cg: 'sheetTalk',
        cam: { s0: 1.04, s1: 1.09, x0: -0.012, y0: -0.006, x1: 0.012, y1: 0.004, dur: 10.0 },
        speaker: `${p} (눈이 반짝이며 대답한다)`,
        side: 'ko',
        text: `“네! 그냥 넘어가면 조금 심심한 것 같아서, 반음 내려오는 텐션 느낌으로 Db4를 살짝 스치듯 넣어 봤어요! 대표님은 이 뒷부분(0:48~0:56)에서 어떤 음으로 연결하셨어요?”`,
        btnLabel: '🎹 대표님의 내성 보이싱(0:48~0:56) 듣기 ▶',
        action: null,
        compare: { label: '브릿지 진입 비교 (0:32 ~ 0:40)', fromSec: 32, toSec: 41.0 }
      },
      {
        cg: 'ceoSolo',
        cam: { s0: 1.01, s1: 1.07, x0: -0.012, y0: 0.004, x1: 0.010, y1: -0.008, dur: 10.0 },
        speaker: '대표님 · 이큐현 (빨간 노드 EPiano · 내성 연결)',
        side: 'lee',
        text: `“저는 0:48쯤 넘어갈 때 가운데 성부에 미(E4)를 부드럽게 얹어서 다음 코드로 자연스럽게 미끄러지게 해 봤어요. ${p} 씨의 Db4 텐션은 톡 쏘는 겨울 공기 같고, 제 E4 내성은 따뜻한 코코아 같아서 서로 대비가 참 좋네요.”`,
        btnLabel: '🎹 핵심 리하모니제이션 구간(1:28~1:44) 비교 ▶',
        action: { mode: 'lee', fromSec: 48, toSec: 56.5 },
        compare: { label: '브릿지 연결 비교 (0:48 ~ 0:56)', fromSec: 48, toSec: 56.5 }
      },
      {
        cg: 'dahyunSolo',
        cam: { s0: 1.02, s1: 1.09, x0: 0.012, y0: 0.005, x1: -0.014, y1: -0.012, dur: 11.5 },
        speaker: `${p} (하얀 그랜드 피아노 · 리하모니제이션 1:28~1:44)`,
        side: 'ko',
        text: `“대표님, 그럼 여기 1분 28초부터 나오는 구간 꼭 들어 봐 주세요! 여기는 제가 제일 고민해서 고쳐 본 부분이에요. 원래 도미넌트 자리인데, 과감하게 트라이톤 대리 코드(B2·Gb3)랑 촘촘한 재즈 텐션(Gb2·C3·A3·E4)으로 바꿔서 쳐 봤거든요!”`,
        btnLabel: '다음 (대표님 깜짝 놀란 반응!) ▶',
        action: { mode: 'ko', fromSec: 88, toSec: 104.5 },
        compare: { label: '리하모니제이션 비교 (1:28 ~ 1:44)', fromSec: 88, toSec: 104.5 }
      },
      {
        cg: 'ceoListen',
        cam: { s0: 1.03, s1: 1.09, x0: -0.015, y0: 0.0, x1: 0.016, y1: -0.010, dur: 10.5 },
        speaker: '대표님 · 이큐현 (눈을 크게 뜨며 감탄)',
        side: 'ko',
        text: `“우와… ${p} 씨, 방금 그 코드 진행 진짜 멋졌어요! 저는 똑같은 자리에서 정통 재즈 느낌으로 따뜻한 F2·A3 도미넌트랑 넓은 오픈 보이싱(Bb2·G3)을 썼거든요. 한 번 나란히 비교해서 들어 보실래요?”`,
        btnLabel: '🎹 대표님의 오픈 보이싱(1:28~1:44) 비교 듣기 ▶',
        action: null,
        compare: { label: '리하모니제이션 비교 (1:28 ~ 1:44)', fromSec: 88, toSec: 104.5 }
      },
      {
        cg: 'ceoSolo',
        cam: { s0: 1.02, s1: 1.08, x0: -0.010, y0: 0.004, x1: 0.012, y1: -0.010, dur: 11.0 },
        speaker: '대표님 · 이큐현 (빨간 노드 EPiano · 오픈 보이싱 비교)',
        side: 'lee',
        text: `(대표님의 EPiano에서 여유롭고 둥근 오픈 보이싱이 공간을 채운다.) “느껴지시죠? 제 버전은 정통 발라드처럼 마음을 푹 놓게 만드는 색깔이고, ${p} 씨 버전은 텐션이 쫀득하게 당겨졌다 풀리는 세련된 재즈 색깔이에요. 이 부분을 스스로 찾아서 바꾸셨다니 정말 대단해요.”`,
        btnLabel: '🎹 다현의 하이라이트(1:52~2:16) 들려드리기 ▶',
        action: { mode: 'lee', fromSec: 88, toSec: 104.5 },
        compare: { label: '리하모니제이션 비교 (1:28 ~ 1:44)', fromSec: 88, toSec: 104.5 }
      },
      {
        cg: 'dahyunSolo',
        cam: { s0: 1.02, s1: 1.09, x0: 0.010, y0: 0.004, x1: -0.014, y1: -0.012, dur: 12.0 },
        speaker: `${p} (하얀 그랜드 피아노 · 하이라이트 1:52~2:16)`,
        side: 'ko',
        text: `“헤헤, 신나서 제일 아껴 둔 부분도 쳐 볼게요! 여기 1분 52초부터는 왼손을 저~ 아래 낮은 솔(G1)까지 쭉 내려서 반음계(G2·Ab2·Bb2·B2)로 걸어 올라가다가, 오른손 높은 음역(C6·Eb6·Bb5)에서 겨울 별빛처럼 반짝이는 필인을 넣어 봤어요!”`,
        btnLabel: '다음 (대표님의 진심 어린 칭찬) ▶',
        action: { mode: 'ko', fromSec: 112, toSec: 136.0 },
        compare: { label: '하이라이트 별빛 필인 비교 (1:52 ~ 2:16)', fromSec: 112, toSec: 136.0 }
      },
      {
        cg: 'ceoListen',
        cam: { s0: 1.02, s1: 1.08, x0: -0.012, y0: 0.0, x1: 0.014, y1: -0.008, dur: 10.5 },
        speaker: '대표님 · 이큐현 (박수를 치며 환하게 웃는다)',
        side: 'ko',
        text: `(대표님이 감탄하며 천천히 박수를 친다.) “와… ${p} 씨, 진짜 깜짝 놀랐어요. 저 깊은 G1 베이스에서 시작해서 높은 옥타브 별빛 필인까지 한 번에 쫙 펼쳐지는 구성… 정말 많이 느셨어요!”`,
        btnLabel: '다음 (대표님의 따뜻한 격려 듣기) ▶',
        action: null,
        compare: { label: '하이라이트 별빛 필인 비교 (1:52 ~ 2:16)', fromSec: 112, toSec: 136.0 }
      },
      {
        cg: 'sheetTalk',
        cam: { s0: 1.01, s1: 1.07, x0: 0.008, y0: 0.004, x1: -0.008, y1: -0.008, dur: 10.5 },
        speaker: '대표님 · 이큐현 (악보를 다정하게 정리해 주며)',
        side: 'none',
        text: `“예전엔 틀리지 않으려고 건반을 조심스럽게 누르시던 느낌이 있었거든요. 그런데 지금은 ‘이 마디에서 어떤 풍경을 들려주고 싶은지’가 손끝에서 그대로 들려요. 제 EPiano는 벽난로 앞 재즈 바 같고, ${p} 씨 그랜드 피아노는 눈 내리는 창가 같아서 둘이 같이 치면 완벽해요. 그동안 정말 열심히 연습하셨네요.”`,
        btnLabel: '다음 (뭉클해진 다현의 대답) ▶',
        action: null
      },
      {
        cg: 'dahyunListen',
        cam: { s0: 1.01, s1: 1.06, x0: -0.010, y0: 0.004, x1: 0.010, y1: -0.006, dur: 9.5 },
        speaker: `${p} (얼굴이 환해지며 뭉클한 미소)`,
        side: 'none',
        text: `“와… 대표님한테 그렇게 말씀 들으니까 진짜 울컥하네요! 같은 곡인데도 서로 다른 부분을 바로바로 비교해서 들어 보니까, 제가 어떤 색깔로 치고 있었는지도 처음 알았어요. 오늘 알려 주신 레이백 호흡이랑 고스트 노트, 데뷔곡 녹음할 때도 꼭 써먹어 볼게요!”`,
        btnLabel: '🍕 잠깐 쉬는 시간! 뉴욕 피자 타임 ▶',
        action: null
      },
      {
        cg: 'pizzaBeg',
        cam: { s0: 1.01, s1: 1.07, x0: -0.010, y0: 0.008, x1: 0.010, y1: -0.008, dur: 9.0 },
        speaker: '🍕 쉬는 시간 · 뉴욕 피자 파티 & 세리의 항의',
        side: 'none',
        text: `열심히 음악 이야기를 나누고 시킨 따끈한 뉴욕 피자를 한 입 베어 무는 순간— 가운데 있던 세리가 앞발을 동동 구르며 간식 달라고 귀여운 떼를 쓰기 시작한다! “멍! (나도 열심히 들었으니까 크리스마스 간식 주세요!)” 두 사람이 웃음을 터뜨린다.`,
        btnLabel: '🦴 대표님이 세리 간식 챙겨 주기 ▶',
        action: null
      },
      {
        cg: 'treatPaw',
        cam: { s0: 1.01, s1: 1.08, x0: 0.012, y0: 0.006, x1: -0.010, y1: -0.008, dur: 9.0 },
        speaker: '대표님 · 이큐현 (세리에게 간식 주는 중 🦴)',
        side: 'none',
        text: `대표님이 웃으며 러그에 무릎을 굽히고 뼈다귀 간식을 내밀자, 세리가 눈을 반짝이며 앞발을 척! 올려놓는다. “아이고, 세리 손도 참 잘 주네요. 오늘 제일 훌륭한 관객상이에요.” 쇼파에서 턱을 괴고 바라보는 ${p}의 얼굴에도 따뜻한 미소가 번진다.`,
        btnLabel: '🎁 크리스마스 선물 교환하기 ▶',
        action: null
      },
      {
        cg: 'giftSwap',
        cam: { s0: 1.01, s1: 1.08, x0: -0.008, y0: 0.0, x1: 0.008, y1: -0.010, dur: 9.0 },
        speaker: `🎁 ${p} & 이큐현 대표님 (크리스마스 선물 교환)`,
        side: 'none',
        text: `“메리 크리스마스, 대표님! 늘 감사한 마음으로 준비했어요.” ${p}가 정성스레 고른 초록색 쇼핑백을 건네자, 대표님도 버건디 벨벳 리본이 묶인 고급스러운 둥근 상자를 내민다. “저도 ${p} 씨 생각하면서 골라 봤어요. 지금 바로 열어 보실래요?”`,
        btnLabel: '🎀 두근두근… 상자 열어 보기 ▶',
        action: null
      },
      {
        cg: 'giftPrank',
        cam: { s0: 1.00, s1: 1.09, x0: 0.0, y0: 0.005, x1: 0.0, y1: -0.010, dur: 8.5 },
        speaker: '😂 반전! 장난 선물 오픈',
        side: 'none',
        text: `뚜껑을 여는 순간— 선글라스 낀 노란 고무닭이 스프링을 타고 띠용!! 튀어나왔다! “대표님!! 진짜 이게 뭐예요?!” 볼이 빵빵해진 ${p}와 배를 잡고 빵 터진 대표님, 가운데서 어리둥절 고개를 갸웃하는 세리. 대표님: “하하, 죄송해요! 놀라신 표정이 너무 귀여워서요. 진짜 선물은 트리 밑에 따로 챙겨 뒀어요.”`,
        btnLabel: '🎹 마지막 엔딩(2:24~2:36) 비교해 보기 ▶',
        action: null
      },
      {
        cg: 'dahyunSolo',
        cam: { s0: 1.01, s1: 1.07, x0: 0.010, y0: 0.0, x1: -0.010, y1: -0.008, dur: 10.0 },
        speaker: `${p} (하얀 그랜드 피아노 · 엔딩 2:24~2:32)`,
        side: 'ko',
        text: `“자, 웃음 참느라 힘들었지만 마지막 엔딩도 비교해 봐요! 저는 2분 32초쯤에 F2·B3·Ab4 화음으로 군더더기 없이 딱 여운만 남기고 깔끔하게 마무리해 봤어요.”`,
        btnLabel: '🎹 대표님의 재즈 아르페지오 엔딩(2:24~2:36) 듣기 ▶',
        action: { mode: 'ko', fromSec: 144, toSec: 155.3 },
        compare: { label: '엔딩 마무리 비교 (2:24 ~ 2:36)', fromSec: 144, toSec: 155.7 }
      },
      {
        cg: 'ceoSolo',
        cam: { s0: 1.01, s1: 1.08, x0: -0.010, y0: 0.004, x1: 0.012, y1: -0.010, dur: 10.5 },
        speaker: '대표님 · 이큐현 (빨간 노드 EPiano · EbMaj9/13 엔딩)',
        side: 'lee',
        text: `“저는 반대로 마지막에 눈꽃이 천천히 올라가는 느낌으로 Bb2부터 Bb5까지 EbMaj9/13 재즈 아르페지오를 길게 흩뿌려 봤어요. 여기는 이렇게 해 봤어요, 끝까지 잔향 한 번 들어 보세요.”`,
        btnLabel: '다음 (다현 감탄 & 합주 제안) ▶',
        action: { mode: 'lee', fromSec: 144, toSec: 155.8 },
        compare: { label: '엔딩 마무리 비교 (2:24 ~ 2:36)', fromSec: 144, toSec: 155.7 }
      },
      {
        cg: 'dahyunListen',
        cam: { s0: 1.01, s1: 1.06, x0: -0.008, y0: 0.004, x1: 0.008, y1: -0.006, dur: 9.5 },
        speaker: `${p} (감탄하며 웃는다)`,
        side: 'lee',
        text: `“우와… 그 마지막 아르페지오 진짜 영화 엔딩 크레딧 올라가는 느낌이에요! 제 깔끔한 마무리랑 대표님의 반짝이는 아르페지오를 이어서 들으니까 한 곡이 완전히 살아 움직이는 것 같아요.”`,
        btnLabel: '🎹 마지막으로 4마디 교대 합주 맞추기 ▶',
        action: null,
        compare: { label: '엔딩 마무리 비교 (2:24 ~ 2:36)', fromSec: 144, toSec: 155.7 }
      },
      {
        cg: 'wide',
        cam: { s0: 1.01, s1: 1.06, x0: -0.006, y0: 0.0, x1: 0.006, y1: -0.008, dur: 10.0 },
        speaker: `${p} & 이큐현 대표님 (크리스마스 듀엣 호흡 맞추기)`,
        side: 'both',
        text: `“그럼 마무리로 우리 4마디씩 주고받으면서 처음부터 끝까지 한 번 합주해 볼까요, ${p} 씨? 하얀 그랜드로 먼저 열어 주시면 제가 빨간 노드로 따뜻하게 받아 볼게요. 준비되셨죠? 원, 투, 쓰리…” 두 사람의 눈빛이 마주치고, 크리스마스 듀엣이 시작된다.`,
        btnLabel: '🌙 피날레: 4마디 교대 듀엣 완곡 감상 ▶',
        action: null
      },
      {
        cg: 'seriSleep',
        cam: { s0: 1.07, s1: 1.00, x0: 0.012, y0: -0.008, x1: -0.008, y1: 0.005, dur: 12.0 },
        speaker: '🌙 피날레 · 세리의 크리스마스 낮잠 & 4마디 교대 합주',
        side: 'both',
        text: `하얀 그랜드 피아노의 투명한 울림과 빨간 노드 EPiano의 따뜻한 여운이 4마디마다 서로에게 말을 건네듯 교차한다. 포근한 니트 담요에 웅크린 세리가 루돌프 머리띠를 쓴 채 행복한 미소로 스르르 잠든다. — 올겨울 제일 따뜻한 밤, 메리 크리스마스! 🎄✨`,
        btnLabel: '✨ 4마디 교대 듀엣 처음부터 다시 듣기',
        action: { mode: 'alternate', fromSec: 0, toSec: 156 }
      }
    ];
  }

  // ── 3. 시네마틱 12컷 캔버스 렌더러 (부드러운 크로스페이드 + 켄 번즈 카메라 무빙 + 눈·보케·음표) ──
  let modal = null;
  let canvas = null;
  let ctx2d = null;
  let rafId = null;
  let stepIdx = 0;
  let steps = [];

  const cgImages = {};
  let cgPreloaded = false;

  // 전환 상태
  let activeCgKey = 'wide';
  let prevCgKey = null;
  let prevCam = null;
  let prevStepStartTs = 0;
  let stepStartTs = 0;
  const XFADE_MS = 900;

  function preloadCgs() {
    if (cgPreloaded) return;
    cgPreloaded = true;
    Object.keys(CG_FILES).forEach((key) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = CG_FILES[key];
      cgImages[key] = img;
    });
  }

  // 부드러운 함박눈 & 따뜻한 크리스마스 보케
  const snowflakes = Array.from({ length: 42 }, () => ({
    x: Math.random() * 960,
    y: Math.random() * 540,
    r: 1.2 + Math.random() * 2.4,
    vy: 0.28 + Math.random() * 0.55,
    vx: -0.18 + Math.random() * 0.36,
    alpha: 0.35 + Math.random() * 0.45
  }));

  const bokehLights = Array.from({ length: 14 }, (_, i) => ({
    x: 40 + ((i * 73) % 880),
    y: 35 + ((i * 59) % 450),
    r: 8 + (i % 4) * 5,
    phase: i * 1.17
  }));

  const floatingNotes = [];

  function spawnNote(side) {
    const isKo = side === 'ko';
    floatingNotes.push({
      x: isKo ? 210 + (Math.random() - 0.5) * 140 : 730 + (Math.random() - 0.5) * 140,
      y: 340 + (Math.random() - 0.5) * 60,
      vy: -0.65 - Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.35,
      alpha: 0.95,
      char: Math.random() < 0.5 ? '♪' : '♫',
      color: isKo ? '#ffe8a3' : '#ffadad'
    });
  }

  function easeInOutSine(t) {
    const u = Math.max(0, Math.min(1, t));
    return -(Math.cos(Math.PI * u) - 1) / 2;
  }

  function drawCgWithCamera(c, img, cam, elapsedSec, alpha) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const W = 960, H = 540;
    const cfg = cam || { s0: 1.0, s1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0, dur: 10 };
    // 부드럽게 갔다가 돌아오는 시네마틱 호흡(핑퐁)
    const raw = (elapsedSec / Math.max(2, cfg.dur));
    const cyc = raw % 2;
    const t = easeInOutSine(cyc <= 1 ? cyc : 2 - cyc);

    const scale = cfg.s0 + (cfg.s1 - cfg.s0) * t;
    const panX = (cfg.x0 + (cfg.x1 - cfg.x0) * t) * W;
    const panY = (cfg.y0 + (cfg.y1 - cfg.y0) * t) * H;

    const dw = W * scale;
    const dh = H * scale;
    const dx = (W - dw) / 2 + panX;
    const dy = (H - dh) / 2 + panY;

    c.save();
    c.globalAlpha = alpha;
    c.drawImage(img, dx, dy, dw, dh);
    c.restore();
  }

  function drawCinemaFrame(now) {
    if (!ctx2d || !canvas) return;
    const W = 960, H = 540;
    const c = ctx2d;

    c.fillStyle = '#14111a';
    c.fillRect(0, 0, W, H);

    const curStep = steps[stepIdx] || {};
    const curElapsed = Math.max(0, (now - stepStartTs) / 1000);
    const fadeT = prevCgKey ? Math.min(1, (now - stepStartTs) / XFADE_MS) : 1;
    const easedFade = easeInOutSine(fadeT);

    // 1) 이전 컷 → 새 컷 부드러운 크로스페이드 + 켄 번즈 카메라 무빙
    if (prevCgKey && fadeT < 1) {
      const prevElapsed = Math.max(0, (now - prevStepStartTs) / 1000);
      drawCgWithCamera(c, cgImages[prevCgKey], prevCam, prevElapsed, 1);
      drawCgWithCamera(c, cgImages[activeCgKey], curStep.cam, curElapsed, easedFade);
    } else {
      prevCgKey = null;
      drawCgWithCamera(c, cgImages[activeCgKey], curStep.cam, curElapsed, 1);
    }

    // 2) 은은한 영화관 비네팅 (가장자리 따뜻한 분위기)
    const vig = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(12, 8, 18, 0.34)');
    c.fillStyle = vig;
    c.fillRect(0, 0, W, H);

    // 3) 따뜻한 황금빛 크리스마스 보케 반짝임
    c.save();
    c.globalCompositeOperation = 'screen';
    bokehLights.forEach((b) => {
      const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(now * 0.0022 + b.phase));
      const g = c.createRadialGradient(b.x, b.y, 0.5, b.x, b.y, b.r);
      g.addColorStop(0, `rgba(255, 236, 178, ${0.22 * pulse})`);
      g.addColorStop(1, 'rgba(255, 210, 120, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();

    // 4) 잔잔하게 흩날리는 눈송이 (앞경에 아주 살짝만 얹어 영화 같은 깊이감)
    c.save();
    snowflakes.forEach((s) => {
      s.y += s.vy;
      s.x += s.vx + Math.sin(now * 0.001 + s.r * 2) * 0.14;
      if (s.y > H + 6) { s.y = -6; s.x = Math.random() * W; }
      if (s.x < -6) s.x = W + 6;
      if (s.x > W + 6) s.x = -6;
      c.fillStyle = `rgba(255, 252, 245, ${s.alpha * 0.48})`;
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();

    // 5) 연주 중일 때 부드럽게 떠오르는 음표
    const activeSide = audio.playing ? audio.activeSide : 'none';
    if (activeSide === 'ko' && Math.random() < 0.08) spawnNote('ko');
    if (activeSide === 'lee' && Math.random() < 0.08) spawnNote('lee');

    for (let i = floatingNotes.length - 1; i >= 0; i--) {
      const n = floatingNotes[i];
      n.y += n.vy;
      n.x += n.vx;
      n.alpha -= 0.010;
      if (n.alpha <= 0) { floatingNotes.splice(i, 1); continue; }
      c.save();
      c.globalAlpha = n.alpha;
      c.fillStyle = n.color;
      c.shadowColor = 'rgba(0,0,0,0.45)';
      c.shadowBlur = 6;
      c.font = 'bold 21px sans-serif';
      c.textAlign = 'center';
      c.fillText(n.char, n.x, n.y);
      c.restore();
    }

    // 6) 우측 상단 장면 번호 배지 (예: SCENE 01 / 12)
    c.save();
    const sceneLabel = `SCENE ${String(stepIdx + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
    c.font = '600 11px "Pretendard", "Noto Sans KR", sans-serif';
    const lw = c.measureText(sceneLabel).width + 20;
    c.fillStyle = 'rgba(16, 12, 22, 0.56)';
    c.strokeStyle = 'rgba(255, 226, 165, 0.38)';
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(W - lw - 14, 14, lw, 24, 12);
    c.fill();
    c.stroke();
    c.fillStyle = '#ffe9b8';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(sceneLabel, W - lw / 2 - 14, 26.5);
    c.restore();

    updateProgressUi();
    rafId = requestAnimationFrame(drawCinemaFrame);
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
      else if (audio.activeSide === 'ko') badge.textContent = `🎹 연주 중: ${getPlayerName()} (하얀 그랜드 피아노 · byKo)`;
      else badge.textContent = '🎹 연주 중: 이큐현 대표님 (빨간 노드 키보드 · byLee)';
    }
  }

  function renderDots() {
    if (!modal) return;
    const dotsWrap = modal.querySelector('#xmas-scene-dots');
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    steps.forEach((s, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'xmas-dot' + (i === stepIdx ? ' active' : '');
      d.title = `${i + 1}. ${s.speaker}`;
      d.addEventListener('click', () => goToStep(i));
      dotsWrap.appendChild(d);
    });
  }

  function goToStep(nextIndex) {
    if (!steps.length) return;
    const clamped = Math.max(0, Math.min(steps.length - 1, nextIndex));
    const prevStep = steps[stepIdx];
    const now = performance.now();

    if (prevStep && prevStep.cg && prevStep.cg !== steps[clamped].cg) {
      prevCgKey = prevStep.cg;
      prevCam = prevStep.cam;
      prevStepStartTs = stepStartTs;
    } else if (clamped !== stepIdx) {
      prevCgKey = null;
    }

    stepIdx = clamped;
    activeCgKey = steps[stepIdx].cg;
    stepStartTs = now;
    renderStep();
  }

  function renderStep() {
    if (!modal || !steps.length) return;
    const s = steps[stepIdx];
    modal.querySelector('#xmas-speaker').textContent = s.speaker;
    modal.querySelector('#xmas-text').textContent = s.text;
    const nextBtn = modal.querySelector('#xmas-next-btn');
    nextBtn.textContent = s.btnLabel || '다음 ▶';
    const prevBtn = modal.querySelector('#xmas-prev-btn');
    if (prevBtn) prevBtn.disabled = stepIdx === 0;
    renderDots();

    const cmpBar = modal.querySelector('#xmas-compare-bar');
    if (cmpBar) {
      if (s.compare) {
        cmpBar.style.display = 'flex';
        cmpBar.innerHTML = `
          <span class="xmas-cmp-lbl">🎧 구간 비교 · ${s.compare.label}</span>
          <button type="button" class="xmas-btn ko" id="xmas-cmp-ko">🎹 내 연주 (그랜드)</button>
          <button type="button" class="xmas-btn lee" id="xmas-cmp-lee">🎹 대표님 (EPiano)</button>
        `;
        cmpBar.querySelector('#xmas-cmp-ko').addEventListener('click', () => {
          audio.play({ mode: 'ko', fromSec: s.compare.fromSec, toSec: s.compare.toSec });
        });
        cmpBar.querySelector('#xmas-cmp-lee').addEventListener('click', () => {
          audio.play({ mode: 'lee', fromSec: s.compare.fromSec, toSec: s.compare.toSec });
        });
      } else {
        cmpBar.style.display = 'none';
        cmpBar.innerHTML = '';
      }
    }

    if (s.action) {
      audio.play(s.action);
    }
  }

  // ── 4. 이큐현 대표님 친밀도(카메오 만남 횟수) 기반 비밀 해금 시스템 ──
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

  function ensureBaseStyles() {
    if (document.getElementById('xmas-bonus-style')) return;
    const st = document.createElement('style');
    st.id = 'xmas-bonus-style';
    st.textContent = `
      #christmas-bonus-modal {
        position: fixed; inset: 0; z-index: 9600;
        background: rgba(7, 8, 16, 0.86); backdrop-filter: blur(10px);
        display: none; align-items: center; justify-content: center; padding: 12px;
        font-family: 'Noto Sans KR', 'Pretendard', system-ui, sans-serif;
      }
      #christmas-bonus-modal.open { display: flex; }
      .xmas-card {
        width: min(940px, 100%); max-height: 95vh; overflow-y: auto;
        background: linear-gradient(180deg, #1b1623 0%, #12101a 100%);
        border: 1.5px solid rgba(255, 214, 140, 0.42);
        border-radius: 18px; padding: 14px 16px; color: #f8f2e8;
        box-shadow: 0 24px 64px rgba(0,0,0,0.72);
      }
      .xmas-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; gap: 8px; }
      .xmas-head h2 { margin: 0; font-size: 16px; color: #ffe3a3; display: flex; align-items: center; gap: 8px; }
      .xmas-close { background: rgba(255,255,255,0.09); border: none; color: #e2d8c8; border-radius: 8px; padding: 5px 11px; cursor: pointer; font-size: 13.5px; }
      .xmas-close:hover { background: rgba(255,255,255,0.2); color: #fff; }
      .xmas-stage-wrap {
        position: relative; border-radius: 13px; overflow: hidden;
        border: 1px solid rgba(255, 218, 154, 0.28);
        box-shadow: 0 10px 30px rgba(0,0,0,0.45);
        cursor: pointer;
      }
      #xmas-canvas { width: 100%; height: auto; display: block; }
      .xmas-dots {
        display: flex; align-items: center; justify-content: center; gap: 6px;
        margin-top: 9px; flex-wrap: wrap;
      }
      .xmas-dot {
        width: 8px; height: 8px; border-radius: 999px; border: none; padding: 0;
        background: rgba(255, 224, 165, 0.25); cursor: pointer;
        transition: all 0.22s ease;
      }
      .xmas-dot.active {
        width: 24px; background: linear-gradient(90deg, #ffd479, #e85252);
      }
      .xmas-dot:hover { background: rgba(255, 224, 165, 0.65); }
      .xmas-dialogue {
        margin-top: 10px; background: rgba(255, 248, 236, 0.06);
        border: 1px solid rgba(255, 215, 140, 0.24); border-radius: 12px; padding: 12px 14px;
      }
      .xmas-speaker { font-size: 13px; font-weight: 700; color: #ffd984; margin-bottom: 5px; }
      .xmas-text { font-size: 14px; line-height: 1.65; color: #f6efe4; min-height: 44px; }
      .xmas-compare-bar {
        display: none; align-items: center; gap: 7px; flex-wrap: wrap;
        margin-top: 9px; padding: 7px 10px; border-radius: 10px;
        background: rgba(255, 224, 150, 0.08);
        border: 1px dashed rgba(255, 214, 130, 0.34);
      }
      .xmas-cmp-lbl { font-size: 11.5px; color: #ffe4a8; font-weight: 700; margin-right: 4px; }
      .xmas-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
      .xmas-btn {
        background: rgba(255, 214, 122, 0.16); color: #fff3d6;
        border: 1px solid rgba(255, 214, 122, 0.38); border-radius: 9px;
        padding: 7px 13px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      }
      .xmas-btn:hover:not(:disabled) { background: rgba(255, 214, 122, 0.28); }
      .xmas-btn:disabled { opacity: 0.38; cursor: default; }
      .xmas-btn.primary { background: #c93434; border-color: #ff8282; color: #fff; }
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

  function openChristmasBonus(forceOpen) {
    const aff = getEqhyunAffinity();
    if (!aff.unlocked && !forceOpen) {
      return;
    }

    ensureBaseStyles();
    preloadCgs();
    steps = buildSteps();
    stepIdx = 0;
    activeCgKey = steps[0].cg;
    prevCgKey = null;
    stepStartTs = performance.now();

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'christmas-bonus-modal';
      modal.innerHTML = `
        <div class="xmas-card">
          <div class="xmas-head">
            <h2>🎄 크리스마스 번외편 · 뉴욕 펜트하우스 《The Christmas Song》</h2>
            <button class="xmas-close" id="xmas-close-btn">✕ 닫기</button>
          </div>
          <div class="xmas-stage-wrap" id="xmas-stage-wrap" title="클릭하면 다음 장면으로 넘어갑니다">
            <canvas id="xmas-canvas" width="960" height="540"></canvas>
          </div>
          <div class="xmas-dots" id="xmas-scene-dots"></div>
          <div class="xmas-dialogue">
            <div class="xmas-speaker" id="xmas-speaker"></div>
            <div class="xmas-text" id="xmas-text"></div>
            <div class="xmas-compare-bar" id="xmas-compare-bar"></div>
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
              <button class="xmas-btn ko" id="xmas-full-ko">🎹 내 연주 완곡 (하얀 그랜드 · byKo)</button>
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
        if (stepIdx > 0) goToStep(stepIdx - 1);
      });
      const advance = () => {
        if (stepIdx < steps.length - 1) {
          goToStep(stepIdx + 1);
        } else {
          audio.play({ mode: 'alternate', fromSec: 0 });
        }
      };
      modal.querySelector('#xmas-next-btn').addEventListener('click', advance);
      modal.querySelector('#xmas-stage-wrap').addEventListener('click', advance);

      modal.querySelector('#xmas-full-ko').addEventListener('click', () => audio.play({ mode: 'ko', fromSec: 0 }));
      modal.querySelector('#xmas-full-lee').addEventListener('click', () => audio.play({ mode: 'lee', fromSec: 0 }));
      modal.querySelector('#xmas-full-alt').addEventListener('click', () => audio.play({ mode: 'alternate', fromSec: 0 }));
      modal.querySelector('#xmas-prog').addEventListener('change', (e) => {
        audio.play({ mode: audio.mode || 'ko', fromSec: parseFloat(e.target.value) || 0 });
      });
    }

    modal.classList.add('open');
    renderStep();
    if (!rafId) rafId = requestAnimationFrame(drawCinemaFrame);
  }

  window.openChristmasBonus = openChristmasBonus;

  // ── 5. HUD 버튼 & MENU 드로어 동기화 + 카메오 대화 시 친밀도 해금 알림 (해금 전 완전 비공개) ──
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
            g.addNote('[특별 초대] 이큐현 대표님과 많이 친해졌다! 크리스마스 번외편 《The Christmas Song》 뉴욕 펜트하우스 합주 초대장이 열렸다.');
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
