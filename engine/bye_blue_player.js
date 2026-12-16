// 《우리 주인 데뷔시키기》 — 오리지널 엔딩곡 《안녕, 파랑》 7트랙 Web Audio 피아노·현악 플레이어
// data/bye_blue_score.js (안녕, 파랑.mid 변환 스코어)를 실시간 멀티트랙 합성 + 완곡 감상 미니 플레이어로 제공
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

  class ByeBluePlayer {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverbIn = null;
      this.playing = false;
      this.pianoOnly = false;
      this.cutAt = null;
      this.startCtxTime = 0;
      this.offsetSec = 0;
      this.scheduledUntil = 0;
      this.timer = null;
      this.raf = null;
      this.activeNodes = new Set();
      this.ui = null;
      this.trackIndices = [];
    }

    getScore() {
      return window.BYE_BLUE_SCORE || null;
    }

    ensureAudio() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.008;
        comp.release.value = 0.22;

        this.master = this.ctx.createGain();
        this.master.gain.value = 0.72;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        // 따뜻한 콘서트홀 느낌의 경량 딜레이 리버브 버스
        const revFilter = this.ctx.createBiquadFilter();
        revFilter.type = 'lowpass';
        revFilter.frequency.value = 2100;
        const d1 = this.ctx.createDelay(1.0);
        const d2 = this.ctx.createDelay(1.0);
        d1.delayTime.value = 0.067;
        d2.delayTime.value = 0.113;
        const fb1 = this.ctx.createGain();
        const fb2 = this.ctx.createGain();
        fb1.gain.value = 0.32;
        fb2.gain.value = 0.28;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.24;

        this.reverbIn = this.ctx.createGain();
        this.reverbIn.gain.value = 1.0;
        this.reverbIn.connect(revFilter);
        revFilter.connect(d1);
        revFilter.connect(d2);
        d1.connect(fb1); fb1.connect(d2);
        d2.connect(fb2); fb2.connect(d1);
        d1.connect(wet);
        d2.connect(wet);
        wet.connect(comp);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    getCurrentTime() {
      if (!this.playing || !this.ctx) return this.offsetSec;
      return Math.max(0, this.ctx.currentTime - this.startCtxTime);
    }

    stop(keepUi) {
      this.playing = false;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
      const now = this.ctx ? this.ctx.currentTime : 0;
      this.activeNodes.forEach((entry) => {
        try {
          if (entry.gain) {
            entry.gain.gain.cancelScheduledValues(now);
            entry.gain.gain.setTargetAtTime(0.0001, now, 0.03);
          }
          if (entry.oscs) {
            entry.oscs.forEach((o) => { try { o.stop(now + 0.12); } catch (_) {} });
          }
        } catch (_) {}
      });
      this.activeNodes.clear();
      this.offsetSec = 0;
      this.updateUiState();
      if (!keepUi && this.ui) this.ui.classList.remove('open');
    }

    pause() {
      if (!this.playing) return;
      this.offsetSec = this.getCurrentTime();
      this.playing = false;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
      const now = this.ctx ? this.ctx.currentTime : 0;
      this.activeNodes.forEach((entry) => {
        try {
          if (entry.gain) {
            entry.gain.gain.cancelScheduledValues(now);
            entry.gain.gain.setTargetAtTime(0.0001, now, 0.025);
          }
          if (entry.oscs) entry.oscs.forEach((o) => { try { o.stop(now + 0.1); } catch (_) {} });
        } catch (_) {}
      });
      this.activeNodes.clear();
      this.updateUiState();
    }

    play(opts) {
      const score = this.getScore();
      if (!score) return;
      const o = opts || {};
      const ctx = this.ensureAudio();
      if (!ctx) return;

      // 기존 재생 정지 (UI 유지)
      const resumeSec = (typeof o.fromSec === 'number') ? o.fromSec : 0;
      this.pause();

      // 기존 게임 BGM이 겹치지 않게 잠시 낮추기
      if (window.gameInstance && window.gameInstance.stopBgm) {
        try { window.gameInstance.stopBgm(); } catch (_) {}
      }

      this.pianoOnly = !!o.pianoOnly;
      this.cutAt = (typeof o.cutAt === 'number') ? o.cutAt : null;
      this.offsetSec = Math.max(0, Math.min(score.duration, resumeSec));
      this.startCtxTime = ctx.currentTime - this.offsetSec;
      this.scheduledUntil = this.offsetSec;
      this.playing = true;

      // 각 트랙의 시작 인덱스 이진 탐색
      this.trackIndices = score.tracks.map((tr) => {
        let lo = 0, hi = tr.notes.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (tr.notes[mid][0] < this.offsetSec - 0.02) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      });

      if (o.showPlayer !== false) {
        this.ensureUi();
        this.ui.classList.add('open');
      }
      this.updateUiState();

      this.scheduleWindow();
      this.timer = setInterval(() => this.scheduleWindow(), 75);
      const tickUi = () => {
        if (!this.playing) return;
        this.updateUiProgress();
        this.raf = requestAnimationFrame(tickUi);
      };
      this.raf = requestAnimationFrame(tickUi);
    }

    playIntro4() {
      const score = this.getScore();
      if (!score) return;
      this.play({
        fromSec: 0,
        pianoOnly: true,
        cutAt: score.introCutSec || 12.58,
        showPlayer: false
      });
    }

    playFull(fromSec) {
      this.play({
        fromSec: typeof fromSec === 'number' ? fromSec : 0,
        pianoOnly: false,
        cutAt: null,
        showPlayer: true
      });
    }

    scheduleWindow() {
      if (!this.playing || !this.ctx) return;
      const score = this.getScore();
      if (!score) return;

      const cur = this.getCurrentTime();
      const endLimit = this.cutAt !== null ? this.cutAt : score.duration;

      if (cur >= endLimit) {
        if (this.cutAt !== null) {
          // 프롤로그 4마디 '뚝' 끊김 연출
          this.stop(false);
        } else {
          this.stop(true);
        }
        return;
      }

      const lookAhead = Math.min(endLimit, cur + 0.30);
      for (let ti = 0; ti < score.tracks.length; ti++) {
        const tr = score.tracks[ti];
        if (this.pianoOnly && tr.kind !== 'piano') continue;
        let idx = this.trackIndices[ti];
        const notes = tr.notes;
        while (idx < notes.length && notes[idx][0] <= lookAhead) {
          const [t0, dur, midi, vel] = notes[idx];
          idx++;
          if (t0 < this.offsetSec - 0.05) continue;
          const when = this.startCtxTime + t0;
          if (when < this.ctx.currentTime - 0.05) continue;
          const clampedDur = this.cutAt !== null ? Math.max(0.05, Math.min(dur, this.cutAt - t0)) : dur;
          this.triggerNote(tr.kind, tr.gain || 0.5, when, clampedDur, midi, vel);
        }
        this.trackIndices[ti] = idx;
      }
      this.scheduledUntil = lookAhead;
    }

    triggerNote(kind, trackGain, when, dur, midi, vel) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);
      const amp = Math.max(0.015, Math.min(1.0, vel)) * trackGain * 0.24;

      const env = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';

      const oscs = [];
      let rel = 0.25;

      if (kind === 'piano') {
        // 따뜻한 어쿠스틱 피아노 보이스
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'triangle';
        o2.type = 'sine';
        o1.frequency.setValueAtTime(freq, when);
        o2.frequency.setValueAtTime(freq * 2, when);
        const g2 = ctx.createGain();
        g2.gain.value = 0.26;
        o1.connect(filter);
        o2.connect(g2);
        g2.connect(filter);
        oscs.push(o1, o2);

        const bright = Math.min(5200, 900 + vel * 3400 + (midi - 48) * 35);
        filter.frequency.setValueAtTime(Math.max(700, bright), when);
        filter.frequency.exponentialRampToValueAtTime(Math.max(420, bright * 0.38), when + Math.max(0.25, dur));

        rel = 0.35;
        const hold = Math.max(0.06, Math.min(dur, 4.2));
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(amp, when + 0.008);
        env.gain.exponentialRampToValueAtTime(Math.max(0.0008, amp * 0.35), when + Math.min(hold, 0.9));
        env.gain.exponentialRampToValueAtTime(0.0001, when + hold + rel);
      } else {
        // 현악 솔로 & 앙상블 보이스 (부드러운 활 어택 + 따뜻한 로우패스)
        const isSolo = (kind === 'solo_vn' || kind === 'solo_vc');
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'sawtooth';
        o2.type = 'triangle';
        o1.frequency.setValueAtTime(freq, when);
        o2.frequency.setValueAtTime(freq, when);
        o1.detune.setValueAtTime(isSolo ? 2 : -5, when);
        o2.detune.setValueAtTime(isSolo ? -2 : 5, when);

        const g1 = ctx.createGain();
        g1.gain.value = isSolo ? 0.42 : 0.32;
        const g2 = ctx.createGain();
        g2.gain.value = 0.58;
        o1.connect(g1); g1.connect(filter);
        o2.connect(g2); g2.connect(filter);
        oscs.push(o1, o2);

        if (isSolo && dur > 0.45) {
          const lfo = ctx.createOscillator();
          const lfoG = ctx.createGain();
          lfo.frequency.value = kind === 'solo_vn' ? 5.3 : 4.6;
          lfoG.gain.value = kind === 'solo_vn' ? 7 : 5;
          lfo.connect(lfoG);
          lfoG.connect(o1.detune);
          lfoG.connect(o2.detune);
          oscs.push(lfo);
        }

        const cutoff = kind === 'solo_vc' ? 980 : (kind === 'solo_vn' ? 2100 : 1450);
        filter.frequency.setValueAtTime(cutoff, when);
        filter.Q.value = 0.7;

        const atk = Math.min(isSolo ? 0.14 : 0.22, dur * 0.45);
        rel = isSolo ? 0.28 : 0.42;
        const strAmp = amp * (isSolo ? 0.85 : 0.55);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(strAmp, when + atk);
        env.gain.setValueAtTime(strAmp * 0.92, when + Math.max(atk + 0.01, dur));
        env.gain.exponentialRampToValueAtTime(0.0001, when + dur + rel);
      }

      filter.connect(env);
      env.connect(this.master);
      if (this.reverbIn) env.connect(this.reverbIn);

      const stopAt = when + Math.min(dur, 6.0) + rel + 0.05;
      const entry = { oscs, gain: env };
      this.activeNodes.add(entry);

      oscs.forEach((o) => {
        try {
          o.start(when);
          o.stop(stopAt);
        } catch (_) {}
      });
      oscs[0].onended = () => {
        this.activeNodes.delete(entry);
        try { env.disconnect(); filter.disconnect(); } catch (_) {}
      };
    }

    ensureUi() {
      if (this.ui) return;
      if (!document.getElementById('bye-blue-style')) {
        const st = document.createElement('style');
        st.id = 'bye-blue-style';
        st.textContent = `
          #bye-blue-player {
            position: fixed; right: 18px; bottom: 18px; z-index: 9500;
            width: min(360px, calc(100vw - 24px));
            background: rgba(18, 22, 36, 0.94);
            border: 1.5px solid rgba(154, 198, 255, 0.48);
            border-radius: 16px; padding: 12px 14px; color: #f4f7ff;
            box-shadow: 0 14px 36px rgba(0,0,0,0.48);
            backdrop-filter: blur(10px);
            font-family: 'Noto Sans KR', system-ui, sans-serif;
            display: none; flex-direction: column; gap: 8px;
          }
          #bye-blue-player.open { display: flex; }
          .bbp-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
          .bbp-title { font-size: 13.5px; font-weight: 700; color: #cfe4ff; display: flex; align-items: center; gap: 6px; }
          .bbp-sub { font-size: 11px; color: #9db2d4; }
          .bbp-close { background: none; border: none; color: #9db2d4; font-size: 16px; cursor: pointer; padding: 2px 6px; border-radius: 6px; }
          .bbp-close:hover { background: rgba(255,255,255,0.1); color: #fff; }
          .bbp-bar-wrap { display: flex; align-items: center; gap: 8px; }
          .bbp-time { font-size: 11px; color: #b7c8e6; font-variant-numeric: tabular-nums; min-width: 72px; text-align: right; }
          .bbp-range { flex: 1; accent-color: #79b8ff; cursor: pointer; height: 5px; }
          .bbp-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
          .bbp-btn {
            background: rgba(121, 184, 255, 0.16); color: #e8f2ff;
            border: 1px solid rgba(121, 184, 255, 0.36); border-radius: 8px;
            padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
          }
          .bbp-btn:hover { background: rgba(121, 184, 255, 0.30); }
          .bbp-btn.primary { background: #3b7be5; border-color: #6aa4ff; color: #fff; }
          .bbp-sections { display: flex; gap: 4px; flex-wrap: wrap; }
          .bbp-sec {
            background: rgba(255,255,255,0.06); color: #c7d6ef;
            border: 1px solid rgba(255,255,255,0.12); border-radius: 999px;
            padding: 3px 8px; font-size: 11px; cursor: pointer;
          }
          .bbp-sec:hover { background: rgba(121,184,255,0.22); color: #fff; }
        `;
        document.head.appendChild(st);
      }

      const score = this.getScore();
      const el = document.createElement('div');
      el.id = 'bye-blue-player';
      el.innerHTML = `
        <div class="bbp-top">
          <div>
            <div class="bbp-title">🎼 《안녕, 파랑》 <span style="font-size:11px;font-weight:500;color:#8bb9ff">완곡 플레이어</span></div>
            <div class="bbp-sub" id="bbp-active-inst">피아노 · 첼로 · 바이올린 · 현악 앙상블 (78 BPM)</div>
          </div>
          <button class="bbp-close" id="bbp-close-btn" title="닫기">✕</button>
        </div>
        <div class="bbp-bar-wrap">
          <input type="range" class="bbp-range" id="bbp-seek" min="0" max="${Math.ceil(score ? score.duration : 247)}" value="0" step="0.5" />
          <div class="bbp-time" id="bbp-time">0:00 / ${fmtTime(score ? score.duration : 247)}</div>
        </div>
        <div class="bbp-controls">
          <button class="bbp-btn primary" id="bbp-toggle">⏸ 일시정지</button>
          <button class="bbp-btn" id="bbp-stop">⏹ 처음부터</button>
        </div>
        <div class="bbp-sections" id="bbp-sections"></div>
      `;
      document.body.appendChild(el);
      this.ui = el;

      const secBox = el.querySelector('#bbp-sections');
      if (score && Array.isArray(score.sections)) {
        score.sections.forEach((sec) => {
          const b = document.createElement('button');
          b.className = 'bbp-sec';
          b.textContent = sec.label;
          b.addEventListener('click', () => this.playFull(sec.sec));
          secBox.appendChild(b);
        });
      }

      el.querySelector('#bbp-close-btn').addEventListener('click', () => this.stop(false));
      el.querySelector('#bbp-stop').addEventListener('click', () => this.playFull(0));
      el.querySelector('#bbp-toggle').addEventListener('click', () => {
        if (this.playing) this.pause();
        else this.playFull(this.offsetSec);
      });
      const seek = el.querySelector('#bbp-seek');
      seek.addEventListener('change', () => {
        this.playFull(parseFloat(seek.value) || 0);
      });
    }

    updateUiState() {
      if (!this.ui) return;
      const btn = this.ui.querySelector('#bbp-toggle');
      if (btn) btn.textContent = this.playing ? '⏸ 일시정지' : '▶ 재생';
      this.updateUiProgress();
    }

    updateUiProgress() {
      if (!this.ui) return;
      const score = this.getScore();
      if (!score) return;
      const cur = Math.min(score.duration, this.getCurrentTime());
      const seek = this.ui.querySelector('#bbp-seek');
      const tm = this.ui.querySelector('#bbp-time');
      if (seek && document.activeElement !== seek) seek.value = cur.toFixed(1);
      if (tm) tm.textContent = `${fmtTime(cur)} / ${fmtTime(score.duration)}`;
    }
  }

  const player = new ByeBluePlayer();
  window.byeBluePlayer = player;

  // gameInstance.playStorySound 훅: sanchaek4(도입 4마디 피아노) & sanchaek_full(현악 풀 편곡 + 완곡 플레이어)
  function patchGame() {
    const g = window.gameInstance;
    if (!g || !g.playStorySound || g._byeBluePatched) return false;
    g._byeBluePatched = true;
    const origPlay = g.playStorySound.bind(g);
    g.playStorySound = function (name) {
      if (name === 'sanchaek4' && window.BYE_BLUE_SCORE) {
        player.playIntro4();
        return;
      }
      if (name === 'sanchaek_full' && window.BYE_BLUE_SCORE) {
        player.playFull(0);
        return;
      }
      return origPlay(name);
    };

    // 작업 노트(N) 모달이 열릴 때 《안녕, 파랑》 완곡 감상 버튼 자동 삽입
    if (typeof g.openBarsModal === 'function') {
      const origBars = g.openBarsModal.bind(g);
      g.openBarsModal = function () {
        origBars();
        const modal = document.getElementById('story-bars-modal');
        if (!modal || modal.querySelector('#bbp-bars-btn')) return;
        const h3 = modal.querySelector('h3');
        if (h3 && h3.parentNode) {
          const wrap = document.createElement('div');
          wrap.style.cssText = 'margin: 8px 0 10px; display: flex; gap: 8px; flex-wrap: wrap;';
          wrap.innerHTML = `
            <button id="bbp-bars-btn" style="background:#3b7be5;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12.5px;font-weight:700;cursor:pointer;">
              🎼 《안녕, 파랑》 완곡 듣기 (피아노·현악 풀 편곡)
            </button>
            <button id="bbp-intro-btn" style="background:rgba(121,184,255,0.18);color:#dceaff;border:1px solid rgba(121,184,255,0.4);border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer;">
              🎹 도입 4마디(미완성) 듣기
            </button>
          `;
          h3.parentNode.insertBefore(wrap, h3.nextSibling);
          wrap.querySelector('#bbp-bars-btn').addEventListener('click', () => player.playFull(0));
          wrap.querySelector('#bbp-intro-btn').addEventListener('click', () => player.playIntro4());
        }
      };
    }
    return true;
  }

  let tries = 0;
  const iv = setInterval(() => {
    if (patchGame() || ++tries > 80) clearInterval(iv);
  }, 150);
  window.addEventListener('DOMContentLoaded', patchGame);
})();
