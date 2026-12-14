// Web Audio API 가벼운 합성음 + Web MIDI API 지원 엔진
// 마우스 클릭, PC 키보드(A W S E D F T G Y H U J K), 실제 MIDI 건반 연결을 모두 지원합니다.

class LightweightSynth {
  constructor() {
    this.ctx = null;
    this.midiAccess = null;
    this.midiConnected = false;
    this.midiDeviceName = '';
    this.onNoteCallback = null;
    this.isRecording = false;
    this.recordStart = 0;
    this.recordedTake = [];
    this.lastPlayedTime = 0;

    // 1옥타브 + 높은 도/레 (G3 ~ E5 범위 매핑)
    this.notes = [
      { id: 'G3', label: '낮은 솔', midi: 55, freq: 196.00, key: 'z', black: false },
      { id: 'C4', label: '도', midi: 60, freq: 261.63, key: 'a', black: false },
      { id: 'C#4', label: '도#', midi: 61, freq: 277.18, key: 'w', black: true },
      { id: 'D4', label: '레', midi: 62, freq: 293.66, key: 's', black: false },
      { id: 'D#4', label: '레#', midi: 63, freq: 311.13, key: 'e', black: true },
      { id: 'E4', label: '미', midi: 64, freq: 329.63, key: 'd', black: false },
      { id: 'F4', label: '파', midi: 65, freq: 349.23, key: 'f', black: false },
      { id: 'F#4', label: '파#', midi: 66, freq: 369.99, key: 't', black: true },
      { id: 'G4', label: '솔', midi: 67, freq: 392.00, key: 'g', black: false },
      { id: 'G#4', label: '솔#', midi: 68, freq: 415.30, key: 'y', black: true },
      { id: 'A4', label: '라', midi: 69, freq: 440.00, key: 'h', black: false },
      { id: 'A#4', label: '라#', midi: 70, freq: 466.16, key: 'u', black: true },
      { id: 'B4', label: '시', midi: 71, freq: 493.88, key: 'j', black: false },
      { id: 'C5', label: '높은 도', midi: 72, freq: 523.25, key: 'k', black: false },
      { id: 'D5', label: '높은 레', midi: 74, freq: 587.33, key: 'l', black: false }
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // 따뜻한 일렉트릭/업라이트 합성 피아노
  playPiano(freq, duration = 0.65, velocity = 0.28, noteId = '') {
    this.ensureContext();
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(velocity, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, now);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);

    this.lastPlayedTime = performance.now();
    if (this.isRecording) {
      this.recordedTake.push({
        time: performance.now() - this.recordStart,
        freq,
        duration,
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
    gain.connect(this.ctx.destination);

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
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  // 소니 롤린스의 솔-도-레-도 2가지 테이크 시연
  playSonnyTake(takeNumber = 1) {
    // 솔(G4) - 도(C5) - 레(D5) - 도(C5)
    this.playSax(392.00, 0.00, 0.34);
    this.playSax(523.25, 0.38, 0.34);
    this.playSax(587.33, 0.76, 0.34);
    if (takeNumber === 1) {
      // 짧은 도: 마지막 도를 일찍 끊어 베이스 여백이 도드라짐
      this.playSax(523.25, 1.14, 0.24);
    } else {
      // 긴 도: 베이스가 들어와도 색소폰이 길게 겹쳐 울림
      this.playSax(523.25, 1.14, 1.05);
    }
    // 베이스 두 음 (C3 -> G2)
    this.playBass(130.81, 1.42, 0.45);
    this.playBass(98.00, 1.92, 0.55);
  }

  // 세리 앞발 톡 소리 장난 (펜타토닉 랜덤 한 음)
  playSeriPawNote() {
    const pentatonic = [392.00, 440.00, 523.25, 587.33, 659.25];
    const pick = pentatonic[Math.floor(Math.random() * pentatonic.length)];
    this.playPiano(pick, 0.45, 0.22, 'SERI');
  }

  // 세리 노트북 포털 차임
  playPortalChime() {
    const seq = [392.00, 523.25, 587.33, 659.25, 783.99];
    seq.forEach((f, idx) => {
      setTimeout(() => this.playPiano(f, 0.7, 0.2), idx * 110);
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
        this.playPiano(ev.freq, ev.duration, 0.26, ev.noteId);
      }, ev.time);
    });
    return true;
  }

  async initMIDI(onStatusChange) {
    if (!navigator.requestMIDIAccess) {
      if (onStatusChange) onStatusChange(false, '브라우저 MIDI 미지원');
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
              const vol = Math.max(0.1, Math.min(0.4, (velocity / 127) * 0.35));
              this.playPiano(freq, 0.75, vol, `MIDI-${note}`);
            }
          };
        }
        this.midiConnected = Boolean(foundName);
        this.midiDeviceName = foundName;
        if (onStatusChange) {
          onStatusChange(this.midiConnected, foundName || 'MIDI 대기 중');
        }
      };
      bindInputs();
      this.midiAccess.onstatechange = bindInputs;
    } catch (err) {
      if (onStatusChange) onStatusChange(false, 'MIDI 권한 대기');
    }
  }
}

window.gameSynth = new LightweightSynth();
