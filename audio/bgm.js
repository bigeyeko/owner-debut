// 사용자 오리지널 음원 5곡 기반 BGM & 시네마틱 오디오 매니저
// Music games/game/assets/audio/ 폴더에 음원을 넣으면 씬과 시네마틱 이벤트에 맞춰 자동 재생·덕킹됩니다.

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

class BgmManager {
  constructor() {
    this.audio = new Audio();
    this.audio.loop = true;
    this.baseVolume = 0.42;
    this.audio.volume = this.baseVolume;
    this.currentTrack = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.duckTimer = null;
    this.onChange = null;
  }

  playTrack(trackId, loop = true) {
    const track = window.GAME_BGM_TRACKS.find((t) => t.id === trackId);
    if (!track) return;
    if (this.currentTrack && this.currentTrack.id === track.id && this.isPlaying) return;

    this.currentTrack = track;
    this.audio.loop = loop;
    this.audio.src = encodeURI(track.file);
    this.audio.volume = this.isMuted ? 0 : this.baseVolume;

    const promise = this.audio.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          this.isPlaying = true;
          if (this.onChange) this.onChange(track, true, '');
        })
        .catch(() => {
          this.isPlaying = false;
          if (this.onChange) this.onChange(track, false, 'assets/audio/ 폴더에 음원 파일을 넣으면 재생됩니다');
        });
    }
  }

  playForScene(sceneId) {
    if (sceneId === 'studio_d00' || sceneId === 'ny_street_1959') this.playTrack('main_blue');
    else if (sceneId === 'ny_rehearsal_d03') this.playTrack('gift');
  }

  // 건반 연주 중 BGM 볼륨을 부드럽게 낮춤 (Audio Ducking)
  duckTemporarily(ms = 1400) {
    if (!this.isPlaying || this.isMuted) return;
    this.audio.volume = this.baseVolume * 0.25;
    clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      if (!this.isMuted) this.audio.volume = this.baseVolume;
    }, ms);
  }

  togglePlay() {
    if (!this.currentTrack) {
      this.playTrack('main_blue');
      return;
    }
    if (this.isPlaying) {
      this.audio.pause();
      this.isPlaying = false;
      if (this.onChange) this.onChange(this.currentTrack, false, '일시정지');
    } else {
      this.audio.play().then(() => {
        this.isPlaying = true;
        if (this.onChange) this.onChange(this.currentTrack, true, '');
      }).catch(() => {});
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.audio.volume = this.isMuted ? 0 : this.baseVolume;
    if (this.onChange) this.onChange(this.currentTrack, this.isPlaying, this.isMuted ? '음소거' : '');
  }
}

window.gameBgm = new BgmManager();
