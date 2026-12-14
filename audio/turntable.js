// 공식 YouTube IFrame Player 기반 인게임 미니 LP 턴테이블 + YouTube Music 바로가기 컨트롤러

class MiniLpTurntable {
  constructor() {
    this.player = null;
    this.apiReady = false;
    this.currentRecord = null;
    this.isPlaying = false;
    this.pendingLoad = null;
    this.loadYouTubeApi();
  }

  loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
      this.apiReady = true;
      return;
    }
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) prevReady();
      this.apiReady = true;
      if (this.pendingLoad) {
        const { record, startSec } = this.pendingLoad;
        this.pendingLoad = null;
        this.playRecord(record, startSec);
      }
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

  playRecord(record, startSec = 0) {
    this.currentRecord = record;
    this.updateNowPlayingUI(record);

    // 게임 BGM 일시정지 (청취에 집중)
    if (window.gameBgm && window.gameBgm.isPlaying) {
      window.gameBgm.togglePlay();
    }

    const isFileProtocol = window.location.protocol === 'file:';
    const warnEl = document.getElementById('yt-file-warning');
    if (warnEl) {
      warnEl.style.display = isFileProtocol ? 'block' : 'none';
    }

    if (!this.apiReady) {
      this.pendingLoad = { record, startSec };
      return;
    }

    const mountId = 'yt-turntable-iframe';
    if (!this.player) {
      this.player = new window.YT.Player(mountId, {
        width: '100%',
        height: '170',
        videoId: record.youtubeId,
        playerVars: {
          autoplay: 1,
          start: startSec,
          rel: 0,
          modestbranding: 1
        },
        events: {
          onStateChange: (ev) => {
            const disc = document.getElementById('lp-spinning-disc');
            this.isPlaying = ev.data === window.YT.PlayerState.PLAYING;
            if (disc) disc.classList.toggle('spinning', this.isPlaying);
          }
        }
      });
    } else {
      this.player.loadVideoById({ videoId: record.youtubeId, startSeconds: startSec });
    }
  }

  seekTo(sec) {
    if (!this.currentRecord) return;
    if (this.player && typeof this.player.seekTo === 'function') {
      this.player.seekTo(sec, true);
      this.player.playVideo();
    } else {
      this.playRecord(this.currentRecord, sec);
    }
  }

  stop() {
    if (this.player && typeof this.player.pauseVideo === 'function') {
      this.player.pauseVideo();
    }
    const disc = document.getElementById('lp-spinning-disc');
    if (disc) disc.classList.remove('spinning');
  }

  updateNowPlayingUI(record) {
    document.getElementById('lp-now-title').textContent = `${record.artist} — ${record.title}`;
    document.getElementById('lp-now-meta').textContent = `${record.townCode} · ${record.townName} · ${record.year}`;
    document.getElementById('lp-now-point').textContent = record.point;

    const ytMusicBtn = document.getElementById('btn-open-ytmusic');
    ytMusicBtn.href = `https://music.youtube.com/watch?v=${record.youtubeId}`;
    ytMusicBtn.style.display = 'inline-flex';

    const cueWrap = document.getElementById('lp-cue-buttons');
    cueWrap.innerHTML = '';
    record.cues.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'synth-btn';
      btn.textContent = `⏭ ${c.label}`;
      btn.addEventListener('click', () => this.seekTo(c.sec));
      cueWrap.appendChild(btn);
    });
  }
}

window.gameTurntable = new MiniLpTurntable();
