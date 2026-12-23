// 사용자 오리지널 음원 5곡 기반 BGM & 시네마틱 오디오 매니저
// Music games/game/assets/audio/ 폴더에 음원을 넣으면 씬과 시네마틱 이벤트에 맞춰 재생·덕킹됩니다.
// 기본값은 꺼짐(OFF)이며, 사용자가 직접 BGM을 켰을 때만 재생됩니다.

window.GAME_BGM_TRACKS = [
  {
    id: 'main_blue',
    title: '안녕파랑 MR (메인 테마)',
    file: 'assets/audio/안녕파랑 mr.mp3',
    scene: 'main',
    mood: '타이틀 · 메인 탐색 기본 브금'
  },
  {
    id: 'believe',
    title: '믿는사람',
    file: 'assets/audio/믿는사람.wav',
    scene: 'studio_d00',
    mood: 'D00 프롤로그 독백 · 감정선 시네마틱'
  },
  {
    id: 'gift',
    title: '세상을 선물이라 생각할 수 있어서',
    file: 'assets/audio/세상을 선물이라 생각할 수 있어서.mp3',
    scene: 'ny_rehearsal_d03',
    mood: '합주실 · 레코드 가게 · 여유로운 산책 BGM'
  },
  {
    id: 'magic',
    title: '마법',
    file: 'assets/audio/마법.mp3',
    scene: 'seri_event',
    mood: '세리 포털 오픈 · 세리 교감 시네마틱'
  },
  {
    id: 'spring',
    title: '나의 봄, 너',
    file: 'assets/audio/나의 봄, 너.mp3',
    scene: 'finale_d13',
    mood: 'D13 첫 정식 무대 · 에필로그 피날레'
  }
];

function safeStorageGet(key) {
  try { return window.localStorage.getItem(key); } catch (e) { return null; }
}
function safeStorageSet(key, val) {
  try { window.localStorage.setItem(key, val); } catch (e) {}
}

class BgmManager {
  constructor() {
    this.audio = new Audio();
    this.audio.loop = true;
    const savedVol = parseFloat(safeStorageGet('owner_debut_bgm_vol'));
    this.baseVolume = Number.isFinite(savedVol) ? Math.max(0, Math.min(1, savedVol)) : 0.42;
    // 기본값 OFF: 사용자가 직접 켠 경우(owner_debut_bgm_opt_in === '1')에만 재생
    this.isMuted = safeStorageGet('owner_debut_bgm_opt_in') !== '1';
    this._userPaused = this.isMuted;
    this._pendingTrack = null;
    this.audio.volume = this.isMuted ? 0 : this.baseVolume;
    this.currentTrack = null;
    this.isPlaying = false;
    this.duckTimer = null;
    this.onChange = null;
  }

  playTrack(trackId, loop = true) {
    const track = window.GAME_BGM_TRACKS.find((t) => t.id === trackId);
    if (!track) return;
    if (this.currentTrack && this.currentTrack.id === track.id && this.isPlaying) return;

    this.currentTrack = track;
    this._pendingTrack = trackId;
    this.audio.loop = loop;
    this.audio.src = encodeURI(track.file);
    this.audio.volume = this.isMuted ? 0 : this.baseVolume;

    if (this.isMuted || this.baseVolume <= 0.001) {
      this.isPlaying = false;
      if (this.onChange) this.onChange(track, false, '');
      return;
    }

    const promise = this.audio.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          this.isPlaying = true;
          this._pendingTrack = null;
          if (this.onChange) this.onChange(track, true, '');
        })
        .catch(() => {
          this.isPlaying = false;
          if (this.onChange) this.onChange(track, false, '');
        });
    }
  }

  playForScene(sceneId) {
    if (sceneId === 'studio_d00' || sceneId === 'ny_street_1959') this.playTrack('main_blue');
    else if (sceneId === 'ny_rehearsal_d03') this.playTrack('gift');
  }

  duckTemporarily(ms = 1400) {
    if (!this.isPlaying || this.isMuted) return;
    this.audio.volume = this.baseVolume * 0.25;
    clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      if (!this.isMuted) this.audio.volume = this.baseVolume;
    }, ms);
  }

  setVolume(val) {
    const v = Math.max(0, Math.min(1, Number(val)));
    this.baseVolume = v;
    safeStorageSet('owner_debut_bgm_vol', String(v));
    if (v > 0 && this.isMuted) {
      this.isMuted = false;
      this._userPaused = false;
      safeStorageSet('owner_debut_bgm_opt_in', '1');
      safeStorageSet('owner_debut_bgm_muted', '0');
    } else if (v === 0 && !this.isMuted) {
      this.isMuted = true;
      this._userPaused = true;
      safeStorageSet('owner_debut_bgm_opt_in', '0');
      safeStorageSet('owner_debut_bgm_muted', '1');
    }
    this.audio.volume = this.isMuted ? 0 : this.baseVolume;
    if (!this.isMuted && !this.isPlaying) {
      if (!this.currentTrack) this.playTrack('main_blue');
      else this.audio.play().then(() => { this.isPlaying = true; if (this.onChange) this.onChange(this.currentTrack, true, ''); }).catch(() => {});
    } else if (this.onChange) {
      this.onChange(this.currentTrack, this.isPlaying, '');
    }
  }

  togglePlay() {
    if (!this.currentTrack) {
      this.isMuted = false;
      this._userPaused = false;
      safeStorageSet('owner_debut_bgm_opt_in', '1');
      safeStorageSet('owner_debut_bgm_muted', '0');
      this.playTrack('main_blue');
      return;
    }
    if (this.isPlaying) {
      this.audio.pause();
      this.isPlaying = false;
      this._userPaused = true;
      safeStorageSet('owner_debut_bgm_opt_in', '0');
      if (this.onChange) this.onChange(this.currentTrack, false, '배경음악을 껐어요.');
    } else {
      this.isMuted = false;
      this._userPaused = false;
      safeStorageSet('owner_debut_bgm_opt_in', '1');
      safeStorageSet('owner_debut_bgm_muted', '0');
      this.audio.volume = this.baseVolume || 0.42;
      this.audio.play().then(() => {
        this.isPlaying = true;
        if (this.onChange) this.onChange(this.currentTrack, true, '배경음악을 켰어요.');
      }).catch(() => {});
    }
  }

  toggleMute() {
    if (!this.currentTrack) {
      this.isMuted = false;
      this._userPaused = false;
      safeStorageSet('owner_debut_bgm_opt_in', '1');
      safeStorageSet('owner_debut_bgm_muted', '0');
      this.playTrack('main_blue');
      return;
    }
    this.isMuted = !this.isMuted;
    this._userPaused = this.isMuted;
    safeStorageSet('owner_debut_bgm_opt_in', this.isMuted ? '0' : '1');
    safeStorageSet('owner_debut_bgm_muted', this.isMuted ? '1' : '0');
    if (this.isMuted) {
      this.audio.volume = 0;
      if (this.onChange) this.onChange(this.currentTrack, this.isPlaying, '배경음악 끔');
    } else {
      if (this.baseVolume <= 0) {
        this.baseVolume = 0.42;
        safeStorageSet('owner_debut_bgm_vol', '0.42');
      }
      this.audio.volume = this.baseVolume;
      if (!this.isPlaying) {
        this.audio.play().then(() => {
          this.isPlaying = true;
          if (this.onChange) this.onChange(this.currentTrack, true, '배경음악 켬');
        }).catch(() => {});
      } else if (this.onChange) {
        this.onChange(this.currentTrack, this.isPlaying, '배경음악 켬');
      }
    }
  }
}

window.gameBgm = new BgmManager();
