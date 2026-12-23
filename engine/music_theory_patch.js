// 《우리 주인 데뷔시키기》 작곡·편곡·연주·믹싱 선택지별 음악 이론, 사운드 비교 미리듣기, NPC 피드백, 수첩 자동 기록 패치
(function attachMusicTheoryChoiceSystem() {
  'use strict';

  const STORAGE_KEY = 'owner_debut_theory_notes_v1';

  // ── 1. 영구 저장 (localStorage + game.flags 동기화) ──
  function loadLearnedMap() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveLearnedChoice(dialogueId, optionIdx, game) {
    const map = loadLearnedMap();
    map[dialogueId] = {
      optionIdx: Number(optionIdx),
      savedAt: Date.now()
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch (_) {}
    if (game && game.flags) {
      game.flags['theory_' + dialogueId] = true;
      game.flags['theory_choice_' + dialogueId] = Number(optionIdx);
    }
    return map;
  }

  // ── 2. Web Audio 사운드 비교 미리듣기 엔진 (40종 A/B/C 데모) ──
  class MusicTheoryAudioPreview {
    constructor() {
      this._ctx = null;
      this._activeBus = null;
      this._stopTimer = null;
      this._onEnd = null;
    }

    _getCtx() {
      if (window.gameSynth && typeof window.gameSynth.ensureContext === 'function') {
        try {
          window.gameSynth.ensureContext();
          if (window.gameSynth.ctx) return window.gameSynth.ctx;
        } catch (_) {}
      }
      if (!this._ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this._ctx = new AC();
      }
      if (this._ctx.state === 'suspended') {
        this._ctx.resume().catch(() => {});
      }
      return this._ctx;
    }

    stop() {
      this._playSeq = (this._playSeq || 0) + 1;
      if (this._stopTimer) {
        clearTimeout(this._stopTimer);
        this._stopTimer = null;
      }
      if (this._activeBus) {
        try {
          const ctx = this._activeBus.context;
          this._activeBus.gain.cancelScheduledValues(ctx.currentTime);
          this._activeBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
          const old = this._activeBus;
          setTimeout(() => { try { old.disconnect(); } catch (_) {} }, 120);
        } catch (_) {}
        this._activeBus = null;
      }
      if (typeof this._onEnd === 'function') {
        const cb = this._onEnd;
        this._onEnd = null;
        try { cb(); } catch (_) {}
      }
    }

    _midi(m) {
      return 440 * Math.pow(2, (m - 69) / 12);
    }

    _tone(ctx, dest, opts) {
      const {
        freq, start, dur, type = 'triangle', gain = 0.22,
        attack = 0.015, release = 0.08, filterFreq = 2600, filterQ = 0.9,
        detune = 0
      } = opts;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (detune) osc.detune.setValueAtTime(detune, start);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(filterFreq, start);
      flt.Q.setValueAtTime(filterQ, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gain, start + attack);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain * 0.65), start + Math.max(attack + 0.02, dur * 0.7));
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur + release);
      osc.connect(flt);
      flt.connect(env);
      env.connect(dest);
      osc.start(start);
      osc.stop(start + dur + release + 0.04);
    }

    _pianoChord(ctx, dest, midis, start, dur, gain = 0.14) {
      midis.forEach((m, idx) => {
        const f = this._midi(m);
        this._tone(ctx, dest, {
          freq: f, start: start + idx * 0.012, dur, type: 'triangle',
          gain: gain / Math.sqrt(midis.length), attack: 0.01, release: 0.22, filterFreq: 2400
        });
        this._tone(ctx, dest, {
          freq: f * 2, start: start + idx * 0.012, dur: dur * 0.45, type: 'sine',
          gain: (gain * 0.22) / Math.sqrt(midis.length), attack: 0.008, release: 0.08, filterFreq: 3200
        });
      });
    }

    _kick(ctx, dest, start, gain = 0.45) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, start);
      osc.frequency.exponentialRampToValueAtTime(44, start + 0.13);
      env.gain.setValueAtTime(gain, start);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(env);
      env.connect(dest);
      osc.start(start);
      osc.stop(start + 0.24);
    }

    _noiseHit(ctx, dest, start, dur = 0.12, hpFreq = 1400, gain = 0.2) {
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'highpass';
      flt.frequency.setValueAtTime(hpFreq, start);
      const env = ctx.createGain();
      env.gain.setValueAtTime(gain, start);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      src.connect(flt);
      flt.connect(env);
      env.connect(dest);
      src.start(start);
      src.stop(start + dur + 0.02);
    }

    _makeDistortion(ctx, amount = 28) {
      const ws = ctx.createWaveShaper();
      const n = 256;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
      }
      ws.curve = curve;
      ws.oversample = '2x';
      return ws;
    }

    _makeDelayBus(ctx, dest, delayTime = 0.34, feedback = 0.48, lpFreq = 1500) {
      const input = ctx.createGain();
      const delay = ctx.createDelay(1.5);
      const fb = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      delay.delayTime.setValueAtTime(delayTime, ctx.currentTime);
      fb.gain.setValueAtTime(feedback, ctx.currentTime);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(lpFreq, ctx.currentTime);
      input.connect(dest);
      input.connect(delay);
      delay.connect(lp);
      lp.connect(dest);
      lp.connect(fb);
      fb.connect(delay);
      return input;
    }

    play(previewId, onEnd) {
      this.stop();
      this._playSeq = (this._playSeq || 0) + 1;
      const mySeq = this._playSeq;
      const ctx = this._getCtx();
      if (!ctx) { if (onEnd) onEnd(); return; }
      this._onEnd = onEnd || null;

      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().then(() => {
          if (this._playSeq !== mySeq) return;
          this._schedulePreview(ctx, previewId, onEnd);
        }).catch(() => {
          if (this._playSeq !== mySeq) return;
          this._schedulePreview(ctx, previewId, onEnd);
        });
        return;
      }
      this._schedulePreview(ctx, previewId, onEnd);
    }

    _schedulePreview(ctx, previewId, onEnd) {
      if (window.gameBgm && typeof window.gameBgm.duckTemporarily === 'function') {
        try { window.gameBgm.duckTemporarily(3300); } catch (_) {}
      }

      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.82, ctx.currentTime);
      bus.connect(ctx.destination);
      this._activeBus = bus;
      this._onEnd = onEnd || null;

      const t0 = ctx.currentTime + 0.04;
      let totalSec = 2.6;

      switch (previewId) {
        // ── Prologue: p6_hall (허밍 보이싱) ──
        case 'p6_low':
          this._pianoChord(ctx, bus, [60, 64, 67, 71], t0, 1.0, 0.16);
          this._pianoChord(ctx, bus, [57, 60, 64, 69], t0 + 1.05, 1.1, 0.16);
          this._tone(ctx, bus, { freq: this._midi(48), start: t0 + 0.05, dur: 1.9, type: 'sine', gain: 0.24, attack: 0.12, release: 0.3, filterFreq: 900 });
          this._tone(ctx, bus, { freq: this._midi(55), start: t0 + 0.05, dur: 1.9, type: 'triangle', gain: 0.11, attack: 0.14, release: 0.3, filterFreq: 950 });
          break;
        case 'p6_high':
          this._pianoChord(ctx, bus, [60, 64, 67], t0, 1.0, 0.15);
          this._pianoChord(ctx, bus, [57, 60, 64], t0 + 1.05, 1.1, 0.15);
          this._tone(ctx, bus, { freq: this._midi(76), start: t0 + 0.1, dur: 0.85, type: 'sine', gain: 0.2, attack: 0.1, release: 0.25, filterFreq: 2800 });
          this._tone(ctx, bus, { freq: this._midi(79), start: t0 + 1.05, dur: 1.0, type: 'sine', gain: 0.22, attack: 0.09, release: 0.3, filterFreq: 3000 });
          break;
        case 'p6_offbeat':
          this._pianoChord(ctx, bus, [60, 64, 67], t0, 0.65, 0.16);
          this._pianoChord(ctx, bus, [57, 60, 64], t0 + 1.0, 0.65, 0.16);
          this._tone(ctx, bus, { freq: this._midi(72), start: t0 + 0.52, dur: 0.38, type: 'sine', gain: 0.21, attack: 0.04, release: 0.14 });
          this._tone(ctx, bus, { freq: this._midi(74), start: t0 + 1.52, dur: 0.45, type: 'sine', gain: 0.22, attack: 0.04, release: 0.18 });
          break;

        // ── C1: c1_bessie_1 (고밀도 vs 여백) ──
        case 'c1_dense':
          [60, 63, 65, 66, 67, 70, 67, 65, 63, 60].forEach((m, i) => {
            this._pianoChord(ctx, bus, [m - 12, m, m + 4], t0 + i * 0.2, 0.18, 0.14);
          });
          this._tone(ctx, bus, { freq: this._midi(67), start: t0 + 0.05, dur: 1.3, type: 'sawtooth', gain: 0.11, attack: 0.06, filterFreq: 1100 });
          break;
        case 'c1_space':
          this._tone(ctx, bus, { freq: this._midi(67), start: t0, dur: 0.5, type: 'sawtooth', gain: 0.15, attack: 0.05, filterFreq: 1150 });
          this._tone(ctx, bus, { freq: this._midi(63), start: t0 + 0.55, dur: 0.55, type: 'sawtooth', gain: 0.15, attack: 0.04, filterFreq: 1100 });
          // 의도적 쉼표 뒤 따뜻한 피아노 응답
          this._pianoChord(ctx, bus, [48, 55, 62, 64, 70], t0 + 1.55, 0.85, 0.18);
          break;

        // ── C1: c1_bessie_jam (반 박 / 한 박 / 두 박 쉼표) ──
        case 'c1_jam_half':
        case 'c1_jam_one':
        case 'c1_jam_two': {
          const rest = previewId === 'c1_jam_half' ? 0.22 : (previewId === 'c1_jam_one' ? 0.52 : 1.05);
          this._tone(ctx, bus, { freq: this._midi(67), start: t0, dur: 0.35, type: 'sawtooth', gain: 0.14, attack: 0.04, filterFreq: 1200 });
          this._tone(ctx, bus, { freq: this._midi(63), start: t0 + 0.38, dur: 0.38, type: 'sawtooth', gain: 0.14, attack: 0.04, filterFreq: 1100 });
          const ansStart = t0 + 0.78 + rest;
          this._pianoChord(ctx, bus, [48, 58, 64, 67], ansStart, 0.32, 0.17);
          this._pianoChord(ctx, bus, [48, 58, 63, 67], ansStart + 0.36, 0.52, 0.17);
          totalSec = Math.max(2.6, rest + 1.9);
          break;
        }

        // ── C1: c1_ros_club (짧은 어택 vs 오버드라이브) ──
        case 'c1_club_short':
          [64, 67, 69, 67, 64].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.28, dur: 0.11, type: 'sawtooth', gain: 0.2, attack: 0.005, release: 0.04, filterFreq: 3800 });
          });
          break;
        case 'c1_club_long': {
          const dist = this._makeDistortion(ctx, 42);
          dist.connect(bus);
          this._tone(ctx, dist, { freq: this._midi(52), start: t0, dur: 1.0, type: 'sawtooth', gain: 0.18, attack: 0.01, release: 0.25, filterFreq: 2400 });
          this._tone(ctx, dist, { freq: this._midi(59), start: t0, dur: 1.0, type: 'sawtooth', gain: 0.16, attack: 0.01, release: 0.25, filterFreq: 2400 });
          this._tone(ctx, dist, { freq: this._midi(55), start: t0 + 1.05, dur: 1.1, type: 'sawtooth', gain: 0.18, attack: 0.01, release: 0.3, filterFreq: 2500 });
          this._tone(ctx, dist, { freq: this._midi(62), start: t0 + 1.05, dur: 1.1, type: 'sawtooth', gain: 0.16, attack: 0.01, release: 0.3, filterFreq: 2500 });
          break;
        }

        // ── C1: c1_ros_church (돌벽 잔향: 스타카토 vs 서스테인) ──
        case 'c1_church_short': {
          const hall = this._makeDelayBus(ctx, bus, 0.21, 0.44, 1800);
          [60, 64, 67, 72].forEach((m, i) => {
            this._tone(ctx, hall, { freq: this._midi(m), start: t0 + i * 0.34, dur: 0.11, type: 'triangle', gain: 0.22, attack: 0.008, release: 0.05, filterFreq: 2800 });
          });
          break;
        }
        case 'c1_church_long': {
          const hall = this._makeDelayBus(ctx, bus, 0.27, 0.56, 1600);
          this._pianoChord(ctx, hall, [48, 55, 64, 67], t0, 1.5, 0.2);
          this._pianoChord(ctx, hall, [53, 60, 65, 69], t0 + 1.25, 1.2, 0.18);
          totalSec = 3.0;
          break;
        }

        // ── C2: c2_ell_2 (금관 트럼펫 vs 색소폰 리드) ──
        case 'c2_brass':
          [67, 71, 74, 79].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.36, dur: 0.28, type: 'sawtooth', gain: 0.16, attack: 0.018, release: 0.09, filterFreq: 3400, filterQ: 1.8 });
            this._tone(ctx, bus, { freq: this._midi(m - 5), start: t0 + i * 0.36, dur: 0.28, type: 'sawtooth', gain: 0.1, attack: 0.02, release: 0.09, filterFreq: 2800 });
          });
          break;
        case 'c2_sax':
          [67, 71, 74, 79].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.42, dur: 0.38, type: 'triangle', gain: 0.2, attack: 0.055, release: 0.16, filterFreq: 1450, filterQ: 1.2 });
            this._tone(ctx, bus, { freq: this._midi(m - 4), start: t0 + i * 0.42, dur: 0.38, type: 'sine', gain: 0.14, attack: 0.06, release: 0.16, filterFreq: 1300 });
          });
          break;

        // ── C3: 소니 롤린스 테이크 1 & 2 ──
        case 'c3_sonny_t1':
          [67, 72, 74, 72].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.42, dur: 0.14, type: 'sawtooth', gain: 0.15, attack: 0.015, release: 0.05, filterFreq: 1650 });
          });
          [48, 55, 57, 55].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.42 + 0.18, dur: 0.22, type: 'triangle', gain: 0.2, attack: 0.01, release: 0.08, filterFreq: 600 });
          });
          break;
        case 'c3_sonny_t2':
          this._tone(ctx, bus, { freq: this._midi(67), start: t0, dur: 0.42, type: 'sawtooth', gain: 0.15, attack: 0.04, release: 0.12, filterFreq: 1550 });
          this._tone(ctx, bus, { freq: this._midi(72), start: t0 + 0.44, dur: 0.95, type: 'sawtooth', gain: 0.16, attack: 0.05, release: 0.2, filterFreq: 1600 });
          this._tone(ctx, bus, { freq: this._midi(74), start: t0 + 1.42, dur: 0.35, type: 'sawtooth', gain: 0.15, attack: 0.04, release: 0.1, filterFreq: 1550 });
          this._tone(ctx, bus, { freq: this._midi(72), start: t0 + 1.8, dur: 0.65, type: 'sawtooth', gain: 0.16, attack: 0.04, release: 0.22, filterFreq: 1500 });
          break;

        // ── C3: 마일스 & 빌 에반스 (온비트 vs 오프비트 So-What 컴핑) ──
        case 'c3_comp_on':
        case 'c3_comp_off': {
          const soWhat = [50, 55, 60, 65, 69]; // D-G-C-F-A
          const soWhat2 = [52, 57, 62, 67, 71];
          [38, 43, 45, 43, 38, 40].forEach((b, i) => {
            this._tone(ctx, bus, { freq: this._midi(b), start: t0 + i * 0.4, dur: 0.32, type: 'triangle', gain: 0.22, attack: 0.01, filterFreq: 520 });
          });
          if (previewId === 'c3_comp_on') {
            this._pianoChord(ctx, bus, soWhat, t0, 0.72, 0.18);
            this._pianoChord(ctx, bus, soWhat2, t0 + 0.8, 0.72, 0.18);
            this._pianoChord(ctx, bus, soWhat, t0 + 1.6, 0.75, 0.18);
          } else {
            this._pianoChord(ctx, bus, soWhat, t0 + 0.24, 0.36, 0.18);
            this._pianoChord(ctx, bus, soWhat2, t0 + 1.04, 0.36, 0.18);
            this._pianoChord(ctx, bus, soWhat, t0 + 1.84, 0.55, 0.18);
          }
          break;
        }

        // ── C3: 도리안 상행 vs 하행 ──
        case 'c3_mel_up':
          this._pianoChord(ctx, bus, [50, 55, 60, 65, 69], t0, 2.0, 0.13);
          [69, 71, 72, 74].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.18 + i * 0.42, dur: 0.36, type: 'sine', gain: 0.2, attack: 0.04, release: 0.15 });
          });
          break;
        case 'c3_mel_down':
          this._pianoChord(ctx, bus, [50, 55, 60, 65, 69], t0, 2.0, 0.13);
          [72, 69, 67, 65, 62].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.15 + i * 0.36, dur: 0.34, type: 'sine', gain: 0.2, attack: 0.04, release: 0.16 });
          });
          break;

        // ── C4: 마빈 게이 (주고받는 후렴 vs 옥타브 확장 후렴) ──
        case 'c4_callresp':
          this._pianoChord(ctx, bus, [53, 57, 60, 64], t0, 2.1, 0.12);
          this._tone(ctx, bus, { freq: this._midi(69), start: t0 + 0.05, dur: 0.42, type: 'triangle', gain: 0.21, attack: 0.03 });
          this._pianoChord(ctx, bus, [64, 67, 72], t0 + 0.62, 0.38, 0.17);
          this._tone(ctx, bus, { freq: this._midi(71), start: t0 + 1.15, dur: 0.42, type: 'triangle', gain: 0.21, attack: 0.03 });
          this._pianoChord(ctx, bus, [65, 69, 74], t0 + 1.68, 0.5, 0.18);
          break;
        case 'c4_soar':
          this._pianoChord(ctx, bus, [53, 57, 60, 64], t0, 2.2, 0.14);
          this._tone(ctx, bus, { freq: this._midi(65), start: t0 + 0.05, dur: 0.38, type: 'triangle', gain: 0.18, attack: 0.03 });
          this._tone(ctx, bus, { freq: this._midi(77), start: t0 + 0.55, dur: 1.45, type: 'sine', gain: 0.24, attack: 0.08, release: 0.3 });
          this._tone(ctx, bus, { freq: this._midi(81), start: t0 + 0.55, dur: 1.45, type: 'triangle', gain: 0.12, attack: 0.1, release: 0.3 });
          break;

        // ── C5: 캐럴 킹 (가사 3가지 분위기) ──
        case 'c5_direct':
          this._pianoChord(ctx, bus, [48, 55, 62, 64, 67], t0, 1.0, 0.18); // Cadd9
          this._pianoChord(ctx, bus, [53, 60, 64, 67, 69], t0 + 1.05, 1.15, 0.18); // Fmaj9
          break;
        case 'c5_image':
          [60, 64, 67, 64, 62, 65, 69, 65].forEach((m, i) => {
            this._pianoChord(ctx, bus, [m - 12, m], t0 + i * 0.25, 0.22, 0.16);
          });
          break;
        case 'c5_night':
          this._pianoChord(ctx, bus, [45, 52, 59, 60, 64], t0, 1.1, 0.17); // Am9
          this._pianoChord(ctx, bus, [50, 57, 60, 64, 65], t0 + 1.15, 1.2, 0.17); // Dm9
          break;

        // ── C6: 지미 헨드릭스 (블루노트 해결 vs 박자 추진) ──
        case 'c6_embrace': {
          const dist = this._makeDistortion(ctx, 35);
          dist.connect(bus);
          this._tone(ctx, dist, { freq: this._midi(66), start: t0, dur: 0.48, type: 'sawtooth', gain: 0.18, filterFreq: 2400 }); // b5 텐션
          this._tone(ctx, dist, { freq: this._midi(67), start: t0 + 0.52, dur: 0.45, type: 'sawtooth', gain: 0.2, filterFreq: 2600 }); // 5도 해결
          this._tone(ctx, dist, { freq: this._midi(64), start: t0 + 1.02, dur: 1.0, type: 'sawtooth', gain: 0.19, filterFreq: 2500 });
          this._tone(ctx, dist, { freq: this._midi(71), start: t0 + 1.02, dur: 1.0, type: 'sawtooth', gain: 0.16, filterFreq: 2500 });
          break;
        }
        case 'c6_push': {
          const dist = this._makeDistortion(ctx, 30);
          dist.connect(bus);
          for (let i = 0; i < 6; i++) {
            const bt = t0 + i * 0.34;
            if (i % 2 === 0) this._kick(ctx, bus, bt, 0.4);
            else this._noiseHit(ctx, bus, bt, 0.11, 1600, 0.22);
            this._tone(ctx, dist, { freq: this._midi(i < 4 ? 52 : 55), start: bt, dur: 0.22, type: 'sawtooth', gain: 0.16, filterFreq: 2200 });
          }
          break;
        }

        // ── C7: 킹 터비 덥 믹싱 (비트2 드롭 vs 테이프 딜레이 에코) ──
        case 'c7_drop':
          this._kick(ctx, bus, t0, 0.42);
          this._pianoChord(ctx, bus, [60, 63, 67], t0 + 0.22, 0.12, 0.18);
          // 둘째 박 상부 악기 툭 비우고 묵직한 서브 베이스만 노출!
          this._tone(ctx, bus, { freq: this._midi(36), start: t0 + 0.48, dur: 0.75, type: 'sine', gain: 0.42, attack: 0.015, filterFreq: 320 });
          this._tone(ctx, bus, { freq: this._midi(41), start: t0 + 1.28, dur: 0.42, type: 'sine', gain: 0.38, attack: 0.015, filterFreq: 320 });
          this._kick(ctx, bus, t0 + 1.75, 0.42);
          this._pianoChord(ctx, bus, [60, 63, 67], t0 + 1.95, 0.16, 0.19);
          break;
        case 'c7_echo': {
          const dubDelay = this._makeDelayBus(ctx, bus, 0.33, 0.58, 1250);
          this._tone(ctx, bus, { freq: this._midi(36), start: t0, dur: 1.8, type: 'sine', gain: 0.28, attack: 0.02, filterFreq: 300 });
          this._noiseHit(ctx, dubDelay, t0 + 0.12, 0.1, 1500, 0.24);
          this._tone(ctx, dubDelay, { freq: this._midi(67), start: t0 + 0.12, dur: 0.22, type: 'triangle', gain: 0.22, attack: 0.01, filterFreq: 2100 });
          totalSec = 3.0;
          break;
        }

        // ── C8: 도나 서머 (16비트 시퀀서 + 롱톤 vs 플로팅) ──
        case 'c8_long':
        case 'c8_float': {
          const seq = [48, 48, 55, 55, 58, 58, 60, 58, 48, 48, 55, 55, 58, 58, 60, 55];
          seq.forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.135, dur: 0.09, type: 'sawtooth', gain: 0.13, attack: 0.005, release: 0.03, filterFreq: 1500 });
          });
          if (previewId === 'c8_long') {
            this._tone(ctx, bus, { freq: this._midi(72), start: t0 + 0.1, dur: 1.85, type: 'sine', gain: 0.24, attack: 0.18, release: 0.35, filterFreq: 2600 });
            this._tone(ctx, bus, { freq: this._midi(79), start: t0 + 0.1, dur: 1.85, type: 'triangle', gain: 0.1, attack: 0.22, release: 0.35, filterFreq: 2400 });
          } else {
            [72, 74, 75, 79, 75, 74].forEach((m, i) => {
              this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.18 + i * 0.33, dur: 0.18, type: 'sine', gain: 0.22, attack: 0.02, release: 0.1 });
            });
          }
          break;
        }

        // ── C9: DJ 쿨 허크 (타이트 정박 vs 레이백 스윙) ──
        case 'c9_tight':
        case 'c9_layback': {
          const step = 0.24;
          const lay = previewId === 'c9_layback' ? 0.034 : 0;
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * step;
            this._noiseHit(ctx, bus, bt + (i % 2 === 1 ? lay * 0.7 : 0), 0.045, 5200, 0.13);
            if (i === 0 || i === 4 || i === 5) this._kick(ctx, bus, bt, 0.44);
            if (i === 2 || i === 6) this._noiseHit(ctx, bus, bt + lay, 0.13, 1300, 0.26);
          }
          break;
        }

        // ── C10: 마이클 잭슨 & 퀸시 존스 (포켓 vs 싱코페이션) ──
        case 'c10_pocket':
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * 0.25;
            if (i % 2 === 0) this._kick(ctx, bus, bt, 0.42);
            else this._noiseHit(ctx, bus, bt, 0.1, 1700, 0.22);
            this._tone(ctx, bus, { freq: this._midi(i % 4 === 0 ? 42 : 45), start: bt, dur: 0.17, type: 'triangle', gain: 0.26, attack: 0.008, filterFreq: 750 });
          }
          break;
        case 'c10_sync':
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * 0.25;
            if (i % 2 === 0) this._kick(ctx, bus, bt, 0.36);
            else this._noiseHit(ctx, bus, bt, 0.1, 1800, 0.22);
          }
          [0, 0.375, 0.75, 1.125, 1.375, 1.75].forEach((off, idx) => {
            this._tone(ctx, bus, { freq: this._midi(idx % 2 === 0 ? 42 : 49), start: t0 + off, dur: 0.16, type: 'sawtooth', gain: 0.2, attack: 0.008, filterFreq: 1100 });
          });
          break;

        // ── Subquests C3 & C4 ──
        case 'sq_c3_modal':
          this._pianoChord(ctx, bus, [50, 55, 60, 65, 69], t0, 1.9, 0.16);
          [74, 72, 69, 71].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.15 + i * 0.42, dur: 0.35, type: 'triangle', gain: 0.17, attack: 0.04, filterFreq: 1800 });
          });
          break;
        case 'sq_c3_chordless':
          [38, 45, 43, 40, 38].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.4, dur: 0.32, type: 'triangle', gain: 0.24, attack: 0.01, filterFreq: 520 });
          });
          [74, 77, 79, 81, 74].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.18 + i * 0.36, dur: 0.26, type: 'sawtooth', gain: 0.15, attack: 0.02, filterFreq: 1700 });
          });
          break;
        case 'sq_c4_motown':
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * 0.24;
            this._kick(ctx, bus, bt, i % 2 === 0 ? 0.36 : 0.24);
            if (i % 2 === 1) this._noiseHit(ctx, bus, bt, 0.08, 4200, 0.22); // 2·4박 탬버린
            this._tone(ctx, bus, { freq: this._midi([48, 52, 55, 57, 55, 52, 50, 55][i]), start: bt, dur: 0.2, type: 'triangle', gain: 0.24, attack: 0.01, filterFreq: 900 });
          }
          break;
        case 'sq_c4_stax': {
          const room = this._makeDelayBus(ctx, bus, 0.09, 0.35, 1900);
          for (let i = 0; i < 4; i++) {
            const bt = t0 + i * 0.48;
            this._kick(ctx, room, bt, 0.4);
            this._noiseHit(ctx, room, bt + 0.24, 0.14, 1200, 0.24);
          }
          // 굵은 혼 스탭 응답
          [0.48, 1.44].forEach((off) => {
            [60, 64, 67, 70].forEach((m) => {
              this._tone(ctx, room, { freq: this._midi(m), start: t0 + off, dur: 0.28, type: 'sawtooth', gain: 0.09, attack: 0.015, filterFreq: 2600 });
            });
          });
          break;
        }

        // ── Subquests C5 ~ X2 (16 new comparison demos) ──
        case 'sq_c5_strum':
          for (let i = 0; i < 8; i++) {
            const chord = i < 4 ? [55, 60, 64, 67] : [53, 57, 60, 65];
            this._pianoChord(ctx, bus, chord, t0 + i * 0.24, 0.16, 0.14);
          }
          [67, 69, 67, 64, 65, 64, 62].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.08 + i * 0.26, dur: 0.22, type: 'sine', gain: 0.2, attack: 0.02, filterFreq: 2400 });
          });
          break;
        case 'sq_c5_rubato':
          this._pianoChord(ctx, bus, [48, 55, 62, 64], t0, 1.1, 0.14);
          this._tone(ctx, bus, { freq: this._midi(67), start: t0 + 0.16, dur: 0.48, type: 'sine', gain: 0.21, attack: 0.06, release: 0.2 });
          this._tone(ctx, bus, { freq: this._midi(64), start: t0 + 0.78, dur: 0.35, type: 'sine', gain: 0.19, attack: 0.04, release: 0.18 });
          this._pianoChord(ctx, bus, [53, 60, 64, 69], t0 + 1.28, 1.15, 0.14);
          this._tone(ctx, bus, { freq: this._midi(65), start: t0 + 1.42, dur: 0.85, type: 'sine', gain: 0.21, attack: 0.07, release: 0.28 });
          break;

        case 'sq_c6_double': {
          const dist = this._makeDistortion(ctx, 32);
          dist.connect(bus);
          [52, 52, 55, 57, 55, 52].forEach((m, i) => {
            const st = t0 + i * 0.32;
            this._tone(ctx, dist, { freq: this._midi(m), start: st, dur: 0.24, type: 'sawtooth', gain: 0.15, filterFreq: 2200, detune: -7 });
            this._tone(ctx, dist, { freq: this._midi(m), start: st + 0.018, dur: 0.24, type: 'sawtooth', gain: 0.15, filterFreq: 2350, detune: 8 });
            this._tone(ctx, dist, { freq: this._midi(m + 7), start: st + 0.008, dur: 0.24, type: 'sawtooth', gain: 0.11, filterFreq: 2100 });
          });
          break;
        }
        case 'sq_c6_pan': {
          const panL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
          const panR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
          const leftBus = panL ? (panL.pan.setValueAtTime(-0.72, ctx.currentTime), panL.connect(bus), panL) : bus;
          const rightBus = panR ? (panR.pan.setValueAtTime(0.72, ctx.currentTime), panR.connect(bus), panR) : bus;
          [64, 67, 69, 67, 64, 62].forEach((m, i) => {
            this._tone(ctx, leftBus, { freq: this._midi(m), start: t0 + i * 0.32, dur: 0.16, type: 'sawtooth', gain: 0.16, attack: 0.008, filterFreq: 2800 });
          });
          this._pianoChord(ctx, rightBus, [52, 59, 62, 66], t0 + 0.1, 1.0, 0.17);
          this._pianoChord(ctx, rightBus, [55, 62, 64, 69], t0 + 1.15, 1.1, 0.17);
          break;
        }

        case 'sq_c7_snare': {
          const spring = this._makeDelayBus(ctx, bus, 0.19, 0.62, 2100);
          this._tone(ctx, bus, { freq: this._midi(38), start: t0, dur: 0.8, type: 'sine', gain: 0.34, filterFreq: 280 });
          this._tone(ctx, bus, { freq: this._midi(41), start: t0 + 0.9, dur: 0.9, type: 'sine', gain: 0.32, filterFreq: 280 });
          this._noiseHit(ctx, spring, t0 + 0.32, 0.14, 1500, 0.3);
          this._tone(ctx, spring, { freq: this._midi(74), start: t0 + 0.32, dur: 0.08, type: 'triangle', gain: 0.12, filterFreq: 2600 });
          totalSec = 3.0;
          break;
        }
        case 'sq_c7_vocal': {
          const vDelay = this._makeDelayBus(ctx, bus, 0.3, 0.52, 1650);
          this._tone(ctx, bus, { freq: this._midi(38), start: t0, dur: 1.9, type: 'sine', gain: 0.25, filterFreq: 260 });
          this._tone(ctx, bus, { freq: this._midi(65), start: t0 + 0.08, dur: 0.32, type: 'sine', gain: 0.22, attack: 0.03 });
          this._tone(ctx, bus, { freq: this._midi(69), start: t0 + 0.44, dur: 0.32, type: 'sine', gain: 0.22, attack: 0.03 });
          // 마지막 음절만 딜레이 버스로 스로우!
          this._tone(ctx, vDelay, { freq: this._midi(72), start: t0 + 0.82, dur: 0.36, type: 'sine', gain: 0.23, attack: 0.03 });
          totalSec = 3.0;
          break;
        }

        case 'sq_c8_splice':
          [60, 67, 72, 67, 63, 67, 70, 67, 60, 72].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.19, dur: 0.07, type: 'square', gain: 0.14, attack: 0.003, release: 0.025, filterFreq: 2800 });
          });
          break;
        case 'sq_c8_filter': {
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const flt = ctx.createBiquadFilter();
          const env = ctx.createGain();
          osc.type = 'sawtooth';
          osc2.type = 'sawtooth';
          osc.frequency.setValueAtTime(this._midi(60), t0);
          osc2.frequency.setValueAtTime(this._midi(67), t0);
          osc2.detune.setValueAtTime(6, t0);
          flt.type = 'lowpass';
          flt.Q.setValueAtTime(4.2, t0);
          flt.frequency.setValueAtTime(240, t0);
          flt.frequency.exponentialRampToValueAtTime(3200, t0 + 1.35);
          flt.frequency.exponentialRampToValueAtTime(420, t0 + 2.2);
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(0.2, t0 + 0.15);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.35);
          osc.connect(flt);
          osc2.connect(flt);
          flt.connect(env);
          env.connect(bus);
          osc.start(t0);
          osc2.start(t0);
          osc.stop(t0 + 2.4);
          osc2.stop(t0 + 2.4);
          break;
        }

        case 'sq_c9_backcue':
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * 0.24;
            this._noiseHit(ctx, bus, bt, 0.04, 5200, 0.12);
            if (i === 0 || i === 3 || i === 4 || i === 7) this._kick(ctx, bus, bt, 0.44);
            if (i === 2 || i === 6) this._noiseHit(ctx, bus, bt, 0.12, 1300, 0.26);
          }
          break;
        case 'sq_c9_stoptime':
          for (let i = 0; i < 8; i++) {
            if (i === 5 || i === 6) continue; // 의도적 스톱 타임 정지!
            const bt = t0 + i * 0.25;
            if (i === 0 || i === 3 || i === 7) this._kick(ctx, bus, bt, i === 7 ? 0.54 : 0.42);
            if (i === 2 || i === 4) this._noiseHit(ctx, bus, bt, 0.12, 1350, 0.25);
          }
          // 스톱 타임 빈 자리에 보컬/MC 강조 음
          this._tone(ctx, bus, { freq: this._midi(69), start: t0 + 1.28, dur: 0.26, type: 'triangle', gain: 0.24, attack: 0.015 });
          break;

        case 'sq_c10_eqsplit':
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * 0.24;
            if (i % 2 === 0) this._kick(ctx, bus, bt, 0.4);
            else this._noiseHit(ctx, bus, bt, 0.1, 1800, 0.22);
            this._tone(ctx, bus, { freq: this._midi(i < 4 ? 41 : 43), start: bt, dur: 0.18, type: 'sine', gain: 0.28, filterFreq: 340 });
          }
          this._pianoChord(ctx, bus, [69, 72, 76, 79], t0, 1.85, 0.13); // 고음역 패드 분리
          break;
        case 'sq_c10_nobass_cut':
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * 0.24;
            if (i % 2 === 0) this._kick(ctx, bus, bt, 0.36);
            else this._noiseHit(ctx, bus, bt, 0.11, 2100, 0.24);
          }
          // 베이스 없이 날카로운 상부 신스 + 보컬 리드만!
          [69, 72, 74, 72, 69, 76].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.08 + i * 0.28, dur: 0.2, type: 'sawtooth', gain: 0.17, attack: 0.008, filterFreq: 3200 });
          });
          break;

        case 'sq_x1_glide': {
          // 탄푸라 드론
          this._tone(ctx, bus, { freq: this._midi(50), start: t0, dur: 2.3, type: 'triangle', gain: 0.18, attack: 0.1, filterFreq: 900 });
          this._tone(ctx, bus, { freq: this._midi(57), start: t0, dur: 2.3, type: 'sine', gain: 0.12, attack: 0.12, filterFreq: 1100 });
          // 미분음 글리산도(Meend)
          const lead = ctx.createOscillator();
          const env = ctx.createGain();
          lead.type = 'sine';
          lead.frequency.setValueAtTime(this._midi(62), t0 + 0.15);
          lead.frequency.exponentialRampToValueAtTime(this._midi(66.2), t0 + 0.85);
          lead.frequency.exponentialRampToValueAtTime(this._midi(69), t0 + 1.45);
          lead.frequency.exponentialRampToValueAtTime(this._midi(64), t0 + 2.05);
          env.gain.setValueAtTime(0.0001, t0 + 0.15);
          env.gain.linearRampToValueAtTime(0.24, t0 + 0.35);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.3);
          lead.connect(env);
          env.connect(bus);
          lead.start(t0 + 0.15);
          lead.stop(t0 + 2.35);
          break;
        }
        case 'sq_x1_tala':
          this._tone(ctx, bus, { freq: this._midi(50), start: t0, dur: 2.2, type: 'triangle', gain: 0.15, attack: 0.08, filterFreq: 850 });
          [0, 0.28, 0.56, 0.78, 1.0, 1.22, 1.44, 1.72].forEach((off, idx) => {
            const isSam = idx === 0 || idx === 7;
            this._tone(ctx, bus, { freq: this._midi(isSam ? 62 : 69), start: t0 + off, dur: 0.12, type: 'triangle', gain: isSam ? 0.3 : 0.17, attack: 0.005, filterFreq: isSam ? 1800 : 2400 });
          });
          break;

        case 'sq_x2_penta':
          this._pianoChord(ctx, bus, [45, 52, 57, 64], t0, 1.9, 0.14);
          [69, 72, 74, 76, 79, 76, 74, 69].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + 0.08 + i * 0.24, dur: 0.22, type: 'triangle', gain: 0.21, attack: 0.015, filterFreq: 2400 });
          });
          break;
        case 'sq_x2_rhythm':
          for (let i = 0; i < 8; i++) {
            const bt = t0 + i * 0.22;
            if (i % 2 === 0) this._kick(ctx, bus, bt, 0.36);
            else this._noiseHit(ctx, bus, bt, 0.08, 2400, 0.18);
          }
          [69, 69, 72, 69, 74, 72, 69, 76, 74, 72, 69].forEach((m, i) => {
            this._tone(ctx, bus, { freq: this._midi(m), start: t0 + i * 0.145, dur: 0.09, type: 'sawtooth', gain: 0.16, attack: 0.005, filterFreq: 2600 });
          });
          break;
        default:
          this._pianoChord(ctx, bus, [60, 64, 67, 71], t0, 1.2, 0.18);
          break;
      }

      this._stopTimer = setTimeout(() => {
        this.stop();
      }, Math.round(totalSec * 1000));
    }
  }

  window.musicTheoryAudio = new MusicTheoryAudioPreview();

  // ── 3. 스타일 주입 (수채화 아이보리·라벤더 대화창 & 펼친 책 수첩과 완벽 조화) ──
  function injectStyles() {
    if (document.getElementById('mt-choice-styles')) return;
    const st = document.createElement('style');
    st.id = 'mt-choice-styles';
    st.textContent = `
      .mt-choices-wrap {
        display: flex;
        flex-direction: column;
        gap: 7px;
        width: 100%;
        margin-top: 6px;
        max-height: min(44vh, 330px);
        overflow-y: auto;
        padding-right: 4px;
      }
      .mt-choices-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11.5px;
        color: #7c5c32;
        font-weight: 700;
        padding: 2px 4px 4px;
        border-bottom: 1px solid rgba(182, 152, 108, 0.28);
      }
      .mt-choices-hint {
        font-weight: 500;
        color: #7a6b96;
        font-size: 11px;
      }
      .mt-choice-card {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1.5px solid rgba(156, 136, 198, 0.42);
        background: linear-gradient(135deg, rgba(255, 253, 249, 0.96) 0%, rgba(246, 242, 253, 0.94) 100%);
        box-shadow: 0 3px 10px rgba(38, 28, 62, 0.08);
        cursor: pointer;
        text-align: left;
        transition: border-color 0.16s ease, background 0.16s ease, transform 0.14s ease, box-shadow 0.16s ease;
      }
      .mt-choice-card:hover {
        border-color: #8a72c4;
        background: linear-gradient(135deg, #fffdf8 0%, #f3ecff 100%);
        box-shadow: 0 5px 14px rgba(74, 54, 128, 0.14);
        transform: translateY(-1px);
      }
      .mt-choice-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .mt-choice-left {
        display: flex;
        align-items: center;
        gap: 7px;
        flex: 1;
        min-width: 0;
        flex-wrap: wrap;
      }
      .mt-choice-label {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 13.8px;
        font-weight: 700;
        color: #291f42;
        line-height: 1.35;
      }
      .mt-choice-badge {
        display: inline-flex;
        align-items: center;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(138, 114, 196, 0.13);
        border: 1px solid rgba(138, 114, 196, 0.3);
        color: #553f91;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 10.8px;
        font-weight: 700;
        white-space: nowrap;
      }
      .mt-choice-actions {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }
      .mt-mini-btn {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 3px 9px;
        border-radius: 999px;
        border: 1px solid rgba(182, 146, 94, 0.55);
        background: rgba(255, 249, 236, 0.92);
        color: #6b4b1e;
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
      }
      .mt-mini-btn:hover {
        background: #f5e6c4;
        border-color: #b88a44;
        color: #462e0e;
      }
      .mt-mini-btn.playing {
        background: linear-gradient(135deg, #7c64b8, #634aa3);
        border-color: #5b4398;
        color: #fffdf8;
      }
      .mt-mini-btn.theory {
        border-color: rgba(138, 114, 196, 0.45);
        background: rgba(244, 240, 255, 0.9);
        color: #4e3b82;
      }
      .mt-mini-btn.theory:hover,
      .mt-mini-btn.theory.open {
        background: #e7dcff;
        border-color: #7c64b8;
      }
      .mt-choice-effect {
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 12.2px;
        color: #4f4468;
        line-height: 1.48;
        word-break: keep-all;
      }
      .mt-theory-drawer {
        display: none;
        margin-top: 6px;
        padding: 9px 11px;
        border-radius: 8px;
        border-left: 2.5px solid #9e7538;
        background: rgba(255, 250, 240, 0.88);
        font-family: 'NEXON Lv2 Gothic', 'Pretendard', sans-serif;
        font-size: 11.8px;
        line-height: 1.58;
        color: #352b4d;
        word-break: keep-all;
      }
      .mt-theory-drawer.open {
        display: block;
      }
      .mt-theory-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 4px;
        margin-bottom: 6px;
      }
      .mt-theory-row b {
        color: #6f4e22;
        margin-right: 5px;
      }
      .mt-theory-deep {
        padding-top: 6px;
        border-top: 1px dashed rgba(176, 150, 114, 0.45);
        color: #2f2546;
      }
      .mt-theory-deep-lbl {
        font-size: 11px;
        font-weight: 700;
        color: #5d4799;
        margin-bottom: 2px;
      }

      /* 수첩 내부: 프로듀싱 · 편곡 이론 노트 섹션 */
      .mt-nb-section {
        margin-bottom: 14px;
        padding-bottom: 10px;
        border-bottom: 1.5px solid rgba(176, 150, 114, 0.36);
      }
      .mt-nb-card {
        border-bottom: 1px solid rgba(168, 150, 200, 0.24);
        padding: 9px 4px;
      }
      .mt-nb-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
      }
      .mt-nb-title {
        font-size: 13.5px;
        font-weight: 700;
        color: #271f3b;
      }
      .mt-nb-sub {
        font-size: 11.5px;
        color: #7c5c32;
        margin-top: 2px;
      }
      .mt-nb-body {
        display: none;
        margin-top: 8px;
        padding: 6px 6px 4px 12px;
        border-left: 2px solid rgba(158, 117, 56, 0.55);
      }
      .mt-nb-card.open .mt-nb-body {
        display: block;
      }
      .mt-nb-opt {
        margin-bottom: 8px;
        padding-bottom: 7px;
        border-bottom: 1px dashed rgba(168, 150, 200, 0.28);
        font-size: 12px;
        line-height: 1.56;
        color: #362c4e;
      }
      .mt-nb-opt:last-child {
        margin-bottom: 0;
        padding-bottom: 0;
        border-bottom: none;
      }
      .mt-nb-opt-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 3px;
        flex-wrap: wrap;
      }
      .mt-nb-opt-tag {
        font-weight: 700;
        color: #4e3b82;
      }
      .mt-nb-picked {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(184, 142, 80, 0.2);
        color: #7c5218;
        font-size: 10.5px;
        font-weight: 700;
        margin-left: 5px;
      }

      @media (max-width: 760px) {
        .mt-choices-wrap { max-height: 36vh; }
        .mt-choice-label { font-size: 12.8px; }
        .mt-choice-effect { font-size: 11.5px; }
      }
    `;
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── 4. 대화 선택지 렌더링 강화 + NPC 피드백 주입 + 수첩 자동 기록 ──
  function install() {
    const game = window.gameInstance;
    if (!game || game._mtChoicePatchInstalled) return;
    game._mtChoicePatchInstalled = true;
    injectStyles();

    function applyChoiceSetFlag(g, expr) {
      if (!expr || !g || !g.flags) return;
      const eq = expr.indexOf('=');
      if (eq < 0) g.flags[expr] = true;
      else g.flags[expr.slice(0, eq)] = expr.slice(eq + 1);
    }

    // 저장된 학습 기록을 game.flags에 복원 (이전에 선택지 setFlag가 누락된 소절 플래그도 자동 복구)
    const saved = loadLearnedMap();
    Object.entries(saved).forEach(([did, info]) => {
      if (game.flags) {
        game.flags['theory_' + did] = true;
        game.flags['theory_choice_' + did] = info.optionIdx;
        const lines = window.GAME_DIALOGUES && window.GAME_DIALOGUES[did];
        if (Array.isArray(lines)) {
          const choiceLine = lines.find((l) => l && Array.isArray(l.choices));
          const picked = choiceLine && choiceLine.choices[info.optionIdx];
          if (picked && picked.setFlag) {
            const eq = picked.setFlag.indexOf('=');
            const key = eq < 0 ? picked.setFlag : picked.setFlag.slice(0, eq);
            if (!game.flags[key]) applyChoiceSetFlag(game, picked.setFlag);
          }
        }
      }
    });

    // 선택지 영역 클릭은 각 wrap의 버블 단계에서 차단하여 내부 버튼(미리듣기·이론·카드) 클릭이 정상 전달되도록 함

    // 1) renderDialogueLine 래핑: 음악 선택지 카드 강화
    const origRender = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origRender();

      const ds = this.dialogueState;
      if (!ds || !ds.lines || !ds.lines[ds.index]) return;
      const line = ds.lines[ds.index];
      const cfg = window.MUSIC_THEORY_CHOICES && window.MUSIC_THEORY_CHOICES[ds.id];
      if (!line.choices || !cfg || !Array.isArray(cfg.options)) return;

      const choicesEl = document.getElementById('dialogue-choices');
      if (!choicesEl) return;

      choicesEl.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.className = 'mt-choices-wrap';
      wrap.addEventListener('click', (ev) => { ev.stopPropagation(); });
      wrap.innerHTML = `
        <div class="mt-choices-header">
          <span>♪ ${esc(cfg.topic)}</span>
          <span class="mt-choices-hint">미리듣기로 비교한 뒤 골라 보세요</span>
        </div>
      `;

      line.choices.forEach((ch, idx) => {
        const opt = cfg.options[idx];
        if (!opt) {
          const fallbackBtn = document.createElement('button');
          fallbackBtn.className = 'choice-btn';
          fallbackBtn.textContent = ch.label;
          fallbackBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (ch.setFlag) applyChoiceSetFlag(this, ch.setFlag);
            if (ch.sound && typeof this.playStorySound === 'function') this.playStorySound(ch.sound);
            this.openDialogue(ch.next);
          });
          wrap.appendChild(fallbackBtn);
          return;
        }

        const card = document.createElement('div');
        card.className = 'mt-choice-card choice-btn';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        card.innerHTML = `
          <div class="mt-choice-top">
            <div class="mt-choice-left">
              <span class="mt-choice-label">${esc(ch.label)}</span>
              <span class="mt-choice-badge">${esc(opt.badge)}</span>
            </div>
            <div class="mt-choice-actions">
              <button type="button" class="mt-mini-btn mt-preview-btn" data-preview="${esc(opt.previewId)}">🔊 미리듣기</button>
              <button type="button" class="mt-mini-btn theory mt-theory-btn" aria-expanded="false">📖 이론</button>
            </div>
          </div>
          <div class="mt-choice-effect">${esc(opt.effect)}</div>
          <div class="mt-theory-drawer">
            <div class="mt-theory-grid">
              <div class="mt-theory-row"><b>장점</b>${esc(opt.pros)}</div>
              <div class="mt-theory-row"><b>주의점</b>${esc(opt.cons)}</div>
              <div class="mt-theory-row"><b>어울리는 상황</b>${esc(opt.bestFor)}</div>
            </div>
            <div class="mt-theory-deep">
              <div class="mt-theory-deep-lbl">✦ 프로듀서 · 편곡 심화 노트</div>
              <div>${esc(opt.deepTheory)}</div>
            </div>
          </div>
        `;

        const previewBtn = card.querySelector('.mt-preview-btn');
        const theoryBtn = card.querySelector('.mt-theory-btn');
        const drawer = card.querySelector('.mt-theory-drawer');

        previewBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
          const wasPlaying = previewBtn.classList.contains('playing');
          wrap.querySelectorAll('.mt-preview-btn.playing').forEach((b) => {
            b.classList.remove('playing');
            b.textContent = '🔊 미리듣기';
          });
          if (wasPlaying) {
            window.musicTheoryAudio.stop();
            return;
          }
          previewBtn.classList.add('playing');
          previewBtn.textContent = '⏹ 재생 중';
          window.musicTheoryAudio.play(opt.previewId, () => {
            previewBtn.classList.remove('playing');
            previewBtn.textContent = '🔊 미리듣기';
          });
        });

        theoryBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
          const isOpen = drawer.classList.toggle('open');
          theoryBtn.classList.toggle('open', isOpen);
          theoryBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          theoryBtn.textContent = isOpen ? '📖 접기' : '📖 이론';
        });

        const selectOption = (ev) => {
          if (ev && ev.target && ev.target.closest && ev.target.closest('.mt-mini-btn, .mt-theory-drawer')) return;
          if (ev) ev.stopPropagation();
          window.musicTheoryAudio.stop();

          // 기존 선택지 플래그(bar_c1 등 소절/퀘스트 진행 플래그) 및 효과음 실행
          if (ch.setFlag) applyChoiceSetFlag(this, ch.setFlag);
          if (ch.sound && typeof this.playStorySound === 'function') this.playStorySound(ch.sound);

          // 기존 특수 액션 실행 (예: 소니 테이크 재생)
          if (ch.action === 'playSonnyTake1' && window.gameSynth) window.gameSynth.playSonnyTake(1);
          if (ch.action === 'playSonnyTake2' && window.gameSynth) window.gameSynth.playSonnyTake(2);

          // 수첩 자동 기록
          const alreadyLearned = !!loadLearnedMap()[ds.id];
          saveLearnedChoice(ds.id, idx, this);
          if (!alreadyLearned && typeof this.addNote === 'function') {
            this.addNote(`[편곡 · 프로듀싱] ${opt.notebookTitle} — ${opt.effect}`);
          }
          if (typeof this.showToast === 'function') {
            this.showToast(`♪ 수첩 [음악사 노트]에 「${opt.notebookTitle}」 기록됨`);
          }
          if (typeof this.requestAutosave === 'function') {
            try { this.requestAutosave(); } catch (_) {}
          }

          // NPC 프로듀서급 피드백 대사 1줄을 자연스럽게 끼워 넣은 뒤 ch.next로 연결
          if (opt.npcFeedback && window.GAME_DIALOGUES) {
            const fbId = `__mt_fb_${ds.id}_${idx}`;
            window.GAME_DIALOGUES[fbId] = [
              {
                speaker: cfg.npcSpeaker || line.speaker,
                portrait: cfg.npcPortrait || 'npc',
                text: opt.npcFeedback,
                _mtChainNext: ch.next
              }
            ];
            this.openDialogue(fbId);
          } else {
            this.openDialogue(ch.next);
          }
        };

        card.addEventListener('click', selectOption);
        card.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectOption(ev);
          }
        });

        wrap.appendChild(card);
      });

      choicesEl.appendChild(wrap);
    };

    // 2) advanceDialogue 래핑: 피드백 대사 끝나면 원래 분기(ch.next)로 매끄럽게 연결
    const origAdv = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      const ds = this.dialogueState;
      if (ds && ds.lines && ds.lines[ds.index] && ds.lines[ds.index]._mtChainNext) {
        const nextId = ds.lines[ds.index]._mtChainNext;
        window.musicTheoryAudio.stop();
        if (nextId && window.GAME_DIALOGUES && window.GAME_DIALOGUES[nextId]) {
          this.openDialogue(nextId);
          return;
        }
      }
      return origAdv();
    };

    // 3) 여정의 수첩 [음악사 노트] 탭에 배운 편곡·프로듀싱 이론 노트 자동 표시 + 다시 듣기
    const origOpenNotebook = game.openNotebookModal.bind(game);
    game.openNotebookModal = function (tab) {
      const res = origOpenNotebook(tab);
      const effectiveTab = tab || 'story';
      if (effectiveTab === 'study') {
        injectTheoryNotesIntoNotebook();
      }
      return res;
    };

    // 펼친 책 수첩의 오른쪽 책갈피 탭 전환 시에도 음악사 노트 상단에 자동 반영
    document.addEventListener('click', (e) => {
      const tabBtn = e.target && e.target.closest && e.target.closest('[data-jtab="study"], [data-nb-tab="study"]');
      if (tabBtn) {
        setTimeout(injectTheoryNotesIntoNotebook, 20);
      }
    });

    function injectTheoryNotesIntoNotebook() {
      const list = document.getElementById('notebook-list');
      if (!list) return;
      const choicesMap = window.MUSIC_THEORY_CHOICES || {};
      const allIds = Object.keys(choicesMap);
      const learned = loadLearnedMap();
      const learnedIds = allIds.filter((id) => !!learned[id]);

      const prev = list.querySelector('.mt-nb-section');
      if (prev) prev.remove();

      const sec = document.createElement('div');
      sec.className = 'mt-nb-section';

      if (!learnedIds.length) {
        sec.innerHTML = `
          <div class="nb-study-group-ttl">✦ 편곡 · 프로듀싱 이론 노트 (0 / ${allIds.length})</div>
          <div class="note-item" style="font-size:12.5px;color:#6b5d8a;">
            합주나 믹싱에서 음악적 선택을 내리면, 각 선택의 화성·리듬·프로덕션 원리와 비교 사운드가 이곳에 자동으로 정리됩니다.
          </div>
        `;
      } else {
        const cardsHtml = learnedIds.map((id) => {
          const cfg = choicesMap[id];
          const pickedIdx = learned[id].optionIdx;
          const pickedOpt = cfg.options[pickedIdx] || cfg.options[0];
          const optsHtml = cfg.options.map((opt, oi) => `
            <div class="mt-nb-opt">
              <div class="mt-nb-opt-head">
                <div>
                  <span class="mt-nb-opt-tag">${esc(opt.badge)}</span>
                  ${oi === pickedIdx ? '<span class="mt-nb-picked">내 선택</span>' : ''}
                </div>
                <button type="button" class="mt-mini-btn mt-nb-play" data-preview="${esc(opt.previewId)}">🔊 다시 듣기</button>
              </div>
              <div>${esc(opt.effect)}</div>
              <div style="margin-top:3px;color:#544672;"><b>장점</b> ${esc(opt.pros)} · <b>주의</b> ${esc(opt.cons)}</div>
              <div style="margin-top:3px;color:#3d2f66;"><b>심화</b> ${esc(opt.deepTheory)}</div>
            </div>
          `).join('');

          return `
            <div class="mt-nb-card" data-mt-nb-id="${esc(id)}">
              <div class="mt-nb-head">
                <div>
                  <div class="mt-nb-title">✦ ${esc(cfg.topic)}</div>
                  <div class="mt-nb-sub">${esc(cfg.chapter)} · 선택: ${esc(pickedOpt.notebookTitle)}</div>
                </div>
                <span class="nb-joke-toggle">펼치기 ▾</span>
              </div>
              <div class="mt-nb-body">${optsHtml}</div>
            </div>
          `;
        }).join('');

        sec.innerHTML = `
          <div class="nb-study-group-ttl">✦ 편곡 · 프로듀싱 이론 노트 (${learnedIds.length} / ${allIds.length})</div>
          ${cardsHtml}
        `;
      }

      // 기존 음악사 노트 상단에 삽입 (nb-tabs 다음)
      const nbTabs = list.querySelector('.nb-tabs');
      if (nbTabs && nbTabs.nextSibling) {
        list.insertBefore(sec, nbTabs.nextSibling);
      } else {
        list.prepend(sec);
      }

      sec.querySelectorAll('.mt-nb-card').forEach((card) => {
        const head = card.querySelector('.mt-nb-head');
        if (!head) return;
        head.addEventListener('click', () => {
          const isOpen = card.classList.toggle('open');
          const tg = card.querySelector('.nb-joke-toggle');
          if (tg) tg.textContent = isOpen ? '접기 ▴' : '펼치기 ▾';
        });
      });

      sec.querySelectorAll('.mt-nb-play').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const wasPlaying = btn.classList.contains('playing');
          sec.querySelectorAll('.mt-nb-play.playing').forEach((b) => {
            b.classList.remove('playing');
            b.textContent = '🔊 다시 듣기';
          });
          if (wasPlaying) {
            window.musicTheoryAudio.stop();
            return;
          }
          btn.classList.add('playing');
          btn.textContent = '⏹ 재생 중';
          window.musicTheoryAudio.play(btn.dataset.preview, () => {
            btn.classList.remove('playing');
            btn.textContent = '🔊 다시 듣기';
          });
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(install, 420));
  } else {
    setTimeout(install, 420);
  }
})();
