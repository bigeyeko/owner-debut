// Web Audio API 어쿠스틱 피아노 신스 + Web MIDI API 지원 엔진
// - 다중 배음 + 미세 비조화성(inharmonicity) + 유니즌 디튠 + 펠트 해머 어택 + 룸 리버브로
//   따뜻한 업라이트/그랜드 피아노 음색 구현
// - G3 ~ D5 연속 건반(흰건반 12개 · 검은건반 8개)

class LightweightSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverbSend = null;
    this.noiseBuffer = null;
    this.midiAccess = null;
    this.midiConnected = false;
    this.midiDeviceName = '';
    this.onNoteCallback = null;
    this.isRecording = false;
    this.recordStart = 0;
    this.recordedTake = [];
    this.lastPlayedTime = 0;

    // 실제 피아노 배열 그대로 G3 ~ D5 (빠진 음 없이 연속 배치)
    this.notes = [
      { id: 'G3',  en: 'G',  label: '솔',  midi: 55, freq: 196.00, key: 'z', black: false },
      { id: 'G#3', en: 'G#', label: '솔#', midi: 56, freq: 207.65, key: '',  black: true  },
      { id: 'A3',  en: 'A',  label: '라',  midi: 57, freq: 220.00, key: 'x', black: false },
      { id: 'A#3', en: 'A#', label: '라#', midi: 58, freq: 233.08, key: '',  black: true  },
      { id: 'B3',  en: 'B',  label: '시',  midi: 59, freq: 246.94, key: 'c', black: false },
      { id: 'C4',  en: 'C4', label: '도',  midi: 60, freq: 261.63, key: 'a', black: false },
      { id: 'C#4', en: 'C#', label: '도#', midi: 61, freq: 277.18, key: 'w', black: true  },
      { id: 'D4',  en: 'D',  label: '레',  midi: 62, freq: 293.66, key: 's', black: false },
      { id: 'D#4', en: 'D#', label: '레#', midi: 63, freq: 311.13, key: 'e', black: true  },
      { id: 'E4',  en: 'E',  label: '미',  midi: 64, freq: 329.63, key: 'd', black: false },
      { id: 'F4',  en: 'F',  label: '파',  midi: 65, freq: 349.23, key: 'f', black: false },
      { id: 'F#4', en: 'F#', label: '파#', midi: 66, freq: 369.99, key: 't', black: true  },
      { id: 'G4',  en: 'G',  label: '솔',  midi: 67, freq: 392.00, key: 'g', black: false },
      { id: 'G#4', en: 'G#', label: '솔#', midi: 68, freq: 415.30, key: 'y', black: true  },
      { id: 'A4',  en: 'A',  label: '라',  midi: 69, freq: 440.00, key: 'h', black: false },
      { id: 'A#4', en: 'A#', label: '라#', midi: 70, freq: 466.16, key: 'u', black: true  },
      { id: 'B4',  en: 'B',  label: '시',  midi: 71, freq: 493.88, key: 'j', black: false },
      { id: 'C5',  en: 'C5', label: '도',  midi: 72, freq: 523.25, key: 'k', black: false },
      { id: 'C#5', en: 'C#', label: '도#', midi: 73, freq: 554.37, key: 'o', black: true  },
      { id: 'D5',  en: 'D',  label: '레',  midi: 74, freq: 587.33, key: 'l', black: false }
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // 마스터 컴프레서 (화음 연주 시 부드럽고 뭉개지지 않게)
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, this.ctx.currentTime);
      comp.knee.setValueAtTime(18, this.ctx.currentTime);
      comp.ratio.setValueAtTime(3.2, this.ctx.currentTime);
      comp.attack.setValueAtTime(0.004, this.ctx.currentTime);
      comp.release.setValueAtTime(0.18, this.ctx.currentTime);

      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0.92, this.ctx.currentTime);

      comp.connect(masterGain);
      masterGain.connect(this.ctx.destination);
      this.master = comp;

      // 따뜻한 우드 홀 룸 리버브 (프로시저럴 IR)
      const sr = this.ctx.sampleRate;
      const irLen = Math.floor(sr * 1.45);
      const ir = this.ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        for (let i = 0; i < irLen; i++) {
          const decay = Math.pow(1 - i / irLen, 2.7);
          data[i] = (Math.random() * 2 - 1) * decay * 0.42;
        }
      }
      const convolver = this.ctx.createConvolver();
      convolver.buffer = ir;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.setValueAtTime(2400, this.ctx.currentTime);
      const wetGain = this.ctx.createGain();
      wetGain.gain.setValueAtTime(0.22, this.ctx.currentTime);
      convolver.connect(wetFilter);
      wetFilter.connect(wetGain);
      wetGain.connect(this.master);
      this.reverbSend = convolver;

      // 해머 펠트 어택용 짧은 노이즈 버퍼
      const nLen = Math.floor(sr * 0.045);
      const nb = this.ctx.createBuffer(1, nLen, sr);
      const nd = nb.getChannelData(0);
      for (let i = 0; i < nLen; i++) {
        nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nLen, 2.4);
      }
      this.noiseBuffer = nb;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // 따뜻한 어쿠스틱 피아노 합성 (다중 배음 + 현 디튠 + 펠트 해머 타건음 + 룸 리버브)
  playPiano(freq, duration = 1.25, velocity = 0.30, noteId = '') {
    this.ensureContext();
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 음역별 자연스러운 잔향 길이 (저음은 길고 따뜻하게, 고음은 맑고 또렷하게)
    const pitchRatio = Math.max(0.45, Math.min(2.2, freq / 261.63));
    const ringDur = Math.max(duration, 1.35 / Math.pow(pitchRatio, 0.38));

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(velocity, now + 0.005);
    // 피아노 특유의 2단계 감쇠 (초반 펀치 -> 부드러운 서스테인)
    voiceGain.gain.exponentialRampToValueAtTime(velocity * 0.42, now + Math.min(0.24, ringDur * 0.25));
    voiceGain.gain.exponentialRampToValueAtTime(0.0005, now + ringDur);

    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    const strikeCutoff = Math.min(7200, Math.max(2400, freq * 11));
    const tailCutoff = Math.min(2200, Math.max(680, freq * 3.1));
    bodyFilter.frequency.setValueAtTime(strikeCutoff, now);
    bodyFilter.frequency.exponentialRampToValueAtTime(tailCutoff, now + ringDur * 0.82);
    bodyFilter.Q.setValueAtTime(0.7, now);

    // 따뜻한 목재 공명 살짝 부스트
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'peaking';
    warmth.frequency.setValueAtTime(290, now);
    warmth.Q.setValueAtTime(0.9, now);
    warmth.gain.setValueAtTime(2.6, now);

    bodyFilter.connect(warmth);
    warmth.connect(voiceGain);
    voiceGain.connect(this.master);
    if (this.reverbSend) voiceGain.connect(this.reverbSend);

    // 피아노 배음 구조 (기음 + 2~6배음, 미세 비조화성 + 2중 현 디튠)
    const partials = [
      { n: 1, amp: 1.00, decay: 1.00, detune: -1.1 },
      { n: 1, amp: 0.72, decay: 0.94, detune: +1.1 },
      { n: 2, amp: 0.48, decay: 0.72, detune: +0.6 },
      { n: 3, amp: 0.22, decay: 0.50, detune: -0.5 },
      { n: 4, amp: 0.11, decay: 0.34, detune: +0.8 },
      { n: 5, amp: 0.055, decay: 0.23, detune: -0.4 },
      { n: 6, amp: 0.028, decay: 0.16, detune: +0.3 }
    ];
    const inharm = 0.00024;
    const nyquist = ctx.sampleRate * 0.45;

    partials.forEach((p) => {
      const f = freq * p.n * Math.sqrt(1 + inharm * p.n * p.n);
      if (f >= nyquist) return;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      if (p.detune) osc.detune.setValueAtTime(p.detune, now);

      const pGain = ctx.createGain();
      const pDur = Math.max(0.08, ringDur * p.decay);
      pGain.gain.setValueAtTime(p.amp * 0.42, now);
      pGain.gain.exponentialRampToValueAtTime(0.0004, now + pDur);

      osc.connect(pGain);
      pGain.connect(bodyFilter);
      osc.start(now);
      osc.stop(now + pDur + 0.03);
    });

    // 펠트 해머 타건음 (짧은 우디 어택)
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const nFilter = ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.setValueAtTime(Math.min(3200, Math.max(700, freq * 3.4)), now);
      nFilter.Q.setValueAtTime(1.4, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(velocity * 0.34, now);
      nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
      noise.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(this.master);
      noise.start(now);
      noise.stop(now + 0.04);
    }

    this.lastPlayedTime = performance.now();
    if (this.isRecording) {
      this.recordedTake.push({
        time: performance.now() - this.recordStart,
        freq,
        duration: ringDur,
        noteId
      });
    }
    if (this.onNoteCallback) {
      this.onNoteCallback(noteId || freq);
    }
  }

  // 가벼운 테너 색소폰 합성음 (소니 롤린스 시연용)
  playSax(freq, startOffset, duration, volume = 0.16) {
    this.ensureContext();
    const t = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, t);
    filter.Q.setValueAtTime(2.5, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.04);
    gain.gain.setValueAtTime(volume * 0.85, t + Math.max(0.06, duration - 0.06));
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master || this.ctx.destination);

    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  // 따뜻한 우드 베이스 합성음
  playBass(freq, startOffset, duration = 0.55) {
    this.ensureContext();
    const t = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(this.master || this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  // 소니 롤린스의 솔-도-레-도 2가지 테이크 시연
  playSonnyTake(takeNumber = 1) {
    this.playSax(392.00, 0.00, 0.34);
    this.playSax(523.25, 0.38, 0.34);
    this.playSax(587.33, 0.76, 0.34);
    if (takeNumber === 1) {
      this.playSax(523.25, 1.14, 0.24);
    } else {
      this.playSax(523.25, 1.14, 1.05);
    }
    this.playBass(130.81, 1.42, 0.45);
    this.playBass(98.00, 1.92, 0.55);
  }

  // 세리 앞발 톡 소리 장난 (펜타토닉 랜덤 한 음)
  playSeriPawNote() {
    const pentatonic = [392.00, 440.00, 523.25, 587.33, 659.25];
    const pick = pentatonic[Math.floor(Math.random() * pentatonic.length)];
    this.playPiano(pick, 0.75, 0.24, 'SERI');
  }

  // 세리 노트북 포털 차임
  playPortalChime() {
    const seq = [392.00, 523.25, 587.33, 659.25, 783.99];
    seq.forEach((f, idx) => {
      setTimeout(() => this.playPiano(f, 1.1, 0.22), idx * 110);
    });
  }

  startRecording() {
    this.recordedTake = [];
    this.recordStart = performance.now();
    this.isRecording = true;
  }

  stopRecording() {
    this.isRecording = false;
    return this.recordedTake.length;
  }

  playRecordedTake() {
    if (!this.recordedTake.length) return false;
    this.recordedTake.forEach((ev) => {
      setTimeout(() => {
        this.playPiano(ev.freq, ev.duration, 0.28, ev.noteId);
      }, ev.time);
    });
    return true;
  }

  async initMIDI(onStatusChange) {
    if (!navigator.requestMIDIAccess) {
      if (onStatusChange) onStatusChange(false, '');
      return;
    }
    try {
      this.midiAccess = await navigator.requestMIDIAccess();
      const bindInputs = () => {
        let foundName = '';
        for (const input of this.midiAccess.inputs.values()) {
          foundName = input.name || 'MIDI 건반';
          input.onmidimessage = (msg) => {
            const [status, note, velocity] = msg.data;
            const cmd = status & 0xf0;
            if (cmd === 0x90 && velocity > 0) {
              const freq = this.midiToFreq(note);
              const vol = Math.max(0.12, Math.min(0.42, (velocity / 127) * 0.36));
              this.playPiano(freq, 1.25, vol, `MIDI-${note}`);
            }
          };
        }
        this.midiConnected = Boolean(foundName);
        this.midiDeviceName = foundName;
        if (onStatusChange) {
          onStatusChange(this.midiConnected, foundName);
        }
      };
      bindInputs();
      this.midiAccess.onstatechange = bindInputs;
    } catch (err) {
      if (onStatusChange) onStatusChange(false, '');
    }
  }
}

window.gameSynth = new LightweightSynth();
