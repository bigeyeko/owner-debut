// 공식 YouTube IFrame Player 기반 인게임 미니 LP 턴테이블
// - 음반장 창을 닫아도 유튜브 노래가 백그라운드에서 계속 재생 (플로팅 미니 플레이어 연동)
// - 곡이 끝나면 다음 음반으로 자동 연속 재생
// - 모바일(iOS/Android)에서는 해당 곡을 YouTube Music 앱으로 바로 열기 지원

class MiniLpTurntable {
  constructor() {
    this.player = null;
    this.apiReady = false;
    this.currentRecord = null;
    this.isPlaying = false;
    this.pendingLoad = null;
    this.bgmPausedByTurntable = false;
    this.injectStyles();
    this.createMiniDock();
    this.loadYouTubeApi();
  }

  isMobile() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }

  isAndroid() {
    return /Android/i.test(navigator.userAgent || '');
  }

  getYtMusicUrl(videoId) {
    const webUrl = `https://music.youtube.com/watch?v=${videoId}`;
    if (this.isAndroid()) {
      return `intent://music.youtube.com/watch?v=${videoId}#Intent;scheme=https;package=com.google.android.apps.youtube.music;S.browser_fallback_url=${encodeURIComponent(webUrl)};end`;
    }
    return webUrl;
  }

  injectStyles() {
    if (document.getElementById('yt-turntable-v2-style')) return;
    const style = document.createElement('style');
    style.id = 'yt-turntable-v2-style';
    style.textContent = `
      /* 음반장 모달이 닫혀도 재생 중이면 display:none 대신 화면 밖에서 유지해 YouTube 재생 지속 */
      #records-modal.yt-keep-alive:not(.open) {
        display: flex !important;
        opacity: 0 !important;
        pointer-events: none !important;
        transform: translateX(-220vw) !important;
      }
      #yt-mini-dock {
        position: fixed;
        left: 50%;
        bottom: 16px;
        transform: translateX(-50%);
        z-index: 68;
        display: none;
        align-items: center;
        gap: 8px;
        max-width: min(94vw, 530px);
        padding: 7px 11px 7px 8px;
        border-radius: 999px;
        background: rgba(255, 250, 247, 0.92);
        border: 1.5px solid rgba(181, 160, 222, 0.65);
        box-shadow: 0 10px 30px rgba(40, 28, 80, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.78);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        color: #3b3352;
        font-family: 'Gowun Batang', 'Apple SD Gothic Neo', sans-serif;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
      }
      #yt-mini-dock.visible { display: flex; }
      #yt-mini-dock.ytm-custom-pos { transform: none !important; bottom: auto !important; right: auto !important; }
      #yt-mini-dock.ytm-dragging { cursor: grabbing !important; box-shadow: 0 16px 38px rgba(40, 28, 80, 0.36); opacity: 0.96; }
      #yt-mini-dock .ytm-grip {
        display: inline-flex; align-items: center; justify-content: center;
        width: 18px; height: 26px; flex-shrink: 0;
        color: rgba(116, 100, 184, 0.72); font-size: 13px; letter-spacing: -1px;
        cursor: grab; border-radius: 999px;
      }
      #yt-mini-dock .ytm-grip:hover { background: rgba(181, 160, 222, 0.18); color: #5b48a8; }
      #yt-mini-dock .ytm-disc {
        width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
        background: radial-gradient(circle at center, #f5c4d4 0 28%, #3b3352 30% 100%);
        border: 1.5px solid #fff;
        box-shadow: 0 2px 6px rgba(59, 51, 82, 0.25);
        cursor: pointer;
      }
      #yt-mini-dock.playing .ytm-disc { animation: ytmSpin 4s linear infinite; }
      @keyframes ytmSpin { to { transform: rotate(360deg); } }
      #yt-mini-dock .ytm-meta {
        min-width: 0; flex: 1; cursor: pointer;
        display: flex; flex-direction: column; line-height: 1.2;
      }
      #yt-mini-dock .ytm-title {
        font-size: 12.5px; font-weight: 700; color: #3b3352;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      #yt-mini-dock .ytm-sub {
        font-size: 10.5px; color: #7464b8;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      #yt-mini-dock .ytm-btn {
        border: 1px solid rgba(181, 160, 222, 0.55);
        background: #fff; color: #3b3352;
        border-radius: 999px; height: 28px; padding: 0 9px;
        font-size: 12px; font-weight: 600; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 3px;
        text-decoration: none; flex-shrink: 0;
        transition: background 0.15s ease, transform 0.15s ease;
      }
      #yt-mini-dock .ytm-btn:hover { background: #f4eeff; transform: translateY(-1px); }
      #yt-mini-dock .ytm-btn-app {
        background: linear-gradient(180deg, #ff3b5c, #d91c3d);
        border-color: transparent; color: #fff;
      }
      #yt-mini-dock .ytm-btn-app:hover { background: linear-gradient(180deg, #ff516f, #e02445); color: #fff; }
      @media (max-width: 760px) {
        #yt-mini-dock {
          top: max(54px, calc(env(safe-area-inset-top) + 46px));
          bottom: auto;
          padding: 5px 8px;
          gap: 5px;
          max-width: 92vw;
        }
        #yt-mini-dock .ytm-disc { width: 22px; height: 22px; }
        #yt-mini-dock .ytm-title { font-size: 11px; }
        #yt-mini-dock .ytm-sub { font-size: 9.5px; }
        #yt-mini-dock .ytm-btn { height: 24px; padding: 0 7px; font-size: 10.5px; }
      }
    `;
    document.head.appendChild(style);
  }

  createMiniDock() {
    if (document.getElementById('yt-mini-dock')) return;
    const dock = document.createElement('div');
    dock.id = 'yt-mini-dock';
    dock.innerHTML = `
      <div class="ytm-grip" id="ytm-drag-grip" title="드래그해서 원하는 위치로 이동">⋮⋮</div>
      <div class="ytm-disc" id="ytm-open-modal-disc" title="음반장 열기 (드래그 이동 가능)"></div>
      <div class="ytm-meta" id="ytm-open-modal-meta" title="음반장 열기 (드래그 이동 가능)">
        <span class="ytm-title" id="ytm-dock-title">재생 중인 곡 없음</span>
        <span class="ytm-sub" id="ytm-dock-sub">YouTube 연동 재생 중</span>
      </div>
      <button type="button" class="ytm-btn" id="ytm-btn-toggle" title="재생 / 일시정지">⏸</button>
      <button type="button" class="ytm-btn" id="ytm-btn-next" title="다음 곡">⏭</button>
      <a class="ytm-btn ytm-btn-app" id="ytm-btn-app" href="#" target="_blank" rel="noopener noreferrer" title="YouTube Music에서 열기">🎵 앱</a>
      <button type="button" class="ytm-btn" id="ytm-btn-close" title="끄기">✕</button>
    `;
    const POS_KEY = 'owner_debut_yt_dock_pos_v1';
    const clampDockPos = (left, top) => {
      const rect = dock.getBoundingClientRect();
      const w = rect.width || 320;
      const h = rect.height || 46;
      const maxL = Math.max(8, window.innerWidth - w - 8);
      const maxT = Math.max(8, window.innerHeight - h - 8);
      return {
        left: Math.min(maxL, Math.max(8, left)),
        top: Math.min(maxT, Math.max(8, top))
      };
    };
    const applySavedPos = () => {
      try {
        const raw = localStorage.getItem(POS_KEY);
        if (!raw) return;
        const p = JSON.parse(raw);
        if (typeof p.left === 'number' && typeof p.top === 'number') {
          dock.classList.add('ytm-custom-pos');
          const c = clampDockPos(p.left, p.top);
          dock.style.left = `${c.left}px`;
          dock.style.top = `${c.top}px`;
        }
      } catch (_) {}
    };
    const mount = () => {
      if (!document.body || document.getElementById('yt-mini-dock')) return;
      document.body.appendChild(dock);
      applySavedPos();

      let dragState = null;
      let draggedRecently = false;
      const onPointerDown = (e) => {
        if (e.target.closest('button, a')) return;
        const pt = e.touches ? e.touches[0] : e;
        const rect = dock.getBoundingClientRect();
        dragState = {
          startX: pt.clientX,
          startY: pt.clientY,
          origLeft: rect.left,
          origTop: rect.top,
          moved: false
        };
      };
      const onPointerMove = (e) => {
        if (!dragState) return;
        const pt = e.touches ? e.touches[0] : e;
        const dx = pt.clientX - dragState.startX;
        const dy = pt.clientY - dragState.startY;
        if (!dragState.moved && Math.hypot(dx, dy) < 5) return;
        dragState.moved = true;
        dock.classList.add('ytm-custom-pos', 'ytm-dragging');
        const c = clampDockPos(dragState.origLeft + dx, dragState.origTop + dy);
        dock.style.left = `${c.left}px`;
        dock.style.top = `${c.top}px`;
        if (e.cancelable) e.preventDefault();
      };
      const onPointerUp = () => {
        if (!dragState) return;
        if (dragState.moved) {
          draggedRecently = true;
          setTimeout(() => { draggedRecently = false; }, 160);
          const rect = dock.getBoundingClientRect();
          try {
            localStorage.setItem(POS_KEY, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }));
          } catch (_) {}
        }
        dock.classList.remove('ytm-dragging');
        dragState = null;
      };
      dock.addEventListener('mousedown', onPointerDown);
      window.addEventListener('mousemove', onPointerMove);
      window.addEventListener('mouseup', onPointerUp);
      dock.addEventListener('touchstart', onPointerDown, { passive: true });
      window.addEventListener('touchmove', onPointerMove, { passive: false });
      window.addEventListener('touchend', onPointerUp);
      window.addEventListener('resize', () => {
        if (!dock.classList.contains('ytm-custom-pos')) return;
        const rect = dock.getBoundingClientRect();
        const c = clampDockPos(rect.left, rect.top);
        dock.style.left = `${c.left}px`;
        dock.style.top = `${c.top}px`;
      });

      const reopen = () => {
        if (draggedRecently) return;
        const modal = document.getElementById('records-modal');
        if (modal) modal.classList.add('open');
        this.syncMiniDock();
      };
      dock.querySelector('#ytm-open-modal-disc').addEventListener('click', reopen);
      dock.querySelector('#ytm-open-modal-meta').addEventListener('click', reopen);
      dock.querySelector('#ytm-btn-toggle').addEventListener('click', () => this.togglePlayPause());
      dock.querySelector('#ytm-btn-next').addEventListener('click', () => this.playNext());
      dock.querySelector('#ytm-btn-close').addEventListener('click', () => this.stop(true));
    };
    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount);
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
    if (!record) return;
    this.currentRecord = record;
    this.updateNowPlayingUI(record);

    const modal = document.getElementById('records-modal');
    if (modal) modal.classList.add('yt-keep-alive');

    // 게임 BGM 일시정지 (유튜브 노래에 집중)
    if (window.gameBgm && window.gameBgm.isPlaying) {
      this.bgmPausedByTurntable = true;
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
          playsinline: 1,
          start: startSec,
          rel: 0,
          modestbranding: 1
        },
        events: {
          onStateChange: (ev) => {
            const disc = document.getElementById('lp-spinning-disc');
            const state = ev.data;
            this.isPlaying = state === window.YT.PlayerState.PLAYING;
            if (disc) disc.classList.toggle('spinning', this.isPlaying);
            this.syncMiniDock();
            // 곡이 끝나면 자동으로 다음 음반 연속 재생
            if (state === window.YT.PlayerState.ENDED) {
              this.playNext();
            }
          }
        }
      });
    } else {
      this.player.loadVideoById({ videoId: record.youtubeId, startSeconds: startSec });
    }
    this.syncMiniDock();
  }

  playNext() {
    const list = window.GAME_RECORDS || [];
    if (!list.length) return;
    const idx = this.currentRecord ? list.findIndex((r) => r.id === this.currentRecord.id) : -1;
    const next = list[(idx + 1) % list.length];
    if (next) this.playRecord(next, 0);
  }

  togglePlayPause() {
    if (!this.player) return;
    if (this.isPlaying && typeof this.player.pauseVideo === 'function') {
      this.player.pauseVideo();
    } else if (typeof this.player.playVideo === 'function') {
      this.player.playVideo();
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

  // force=false(모달 닫기): 노래 계속 재생 + 미니 플레이어 표시
  // force=true(미니 플레이어 ✕ 클릭): 실제로 정지 후 게임 BGM 복귀
  stop(force = false) {
    if (!force && this.currentRecord) {
      this.syncMiniDock();
      return;
    }
    if (this.player && typeof this.player.pauseVideo === 'function') {
      this.player.pauseVideo();
    }
    this.isPlaying = false;
    this.currentRecord = null;
    const disc = document.getElementById('lp-spinning-disc');
    if (disc) disc.classList.remove('spinning');
    const modal = document.getElementById('records-modal');
    if (modal) modal.classList.remove('yt-keep-alive');
    const dock = document.getElementById('yt-mini-dock');
    if (dock) {
      dock.classList.remove('visible', 'playing');
    }
    if (this.bgmPausedByTurntable && window.gameBgm && !window.gameBgm.isPlaying && !window.gameBgm.isMuted) {
      this.bgmPausedByTurntable = false;
      window.gameBgm.togglePlay();
    }
  }

  syncMiniDock() {
    const dock = document.getElementById('yt-mini-dock');
    if (!dock) return;
    const modal = document.getElementById('records-modal');
    const modalOpen = !!(modal && modal.classList.contains('open'));
    const showDock = !!this.currentRecord && !modalOpen;
    dock.classList.toggle('visible', showDock);
    dock.classList.toggle('playing', this.isPlaying);
    const toggleBtn = document.getElementById('ytm-btn-toggle');
    if (toggleBtn) toggleBtn.textContent = this.isPlaying ? '⏸' : '▶';
  }

  updateNowPlayingUI(record) {
    const titleEl = document.getElementById('lp-now-title');
    if (titleEl) titleEl.textContent = `${record.artist} — ${record.title}`;
    const metaEl = document.getElementById('lp-now-meta');
    if (metaEl) metaEl.textContent = `${record.townCode} · ${record.townName} · ${record.year}`;
    const pointEl = document.getElementById('lp-now-point');
    if (pointEl) pointEl.textContent = record.point;

    const appUrl = this.getYtMusicUrl(record.youtubeId);
    const ytMusicBtn = document.getElementById('btn-open-ytmusic');
    if (ytMusicBtn) {
      ytMusicBtn.href = appUrl;
      ytMusicBtn.rel = 'noopener noreferrer';
      ytMusicBtn.textContent = this.isMobile() ? '🎵 YouTube Music 앱에서 듣기' : '🎵 YouTube Music에서 열기';
      ytMusicBtn.style.display = 'inline-flex';
    }

    const dockTitle = document.getElementById('ytm-dock-title');
    if (dockTitle) dockTitle.textContent = `${record.artist} — ${record.title}`;
    const dockSub = document.getElementById('ytm-dock-sub');
    if (dockSub) dockSub.textContent = this.isMobile() ? '계속 재생 중 · 탭하면 음반장' : 'YouTube 계속 재생 중 · 클릭하면 음반장';
    const dockApp = document.getElementById('ytm-btn-app');
    if (dockApp) {
      dockApp.href = appUrl;
      dockApp.textContent = this.isMobile() ? '🎵 YM 앱' : '🎵 YM';
    }

    const cueWrap = document.getElementById('lp-cue-buttons');
    if (cueWrap) {
      cueWrap.innerHTML = '';
      (record.cues || []).forEach((c) => {
        const btn = document.createElement('button');
        btn.className = 'synth-btn';
        btn.textContent = `⏭ ${c.label}`;
        btn.addEventListener('click', () => this.seekTo(c.sec));
        cueWrap.appendChild(btn);
      });
    }
  }
}

window.gameTurntable = new MiniLpTurntable();
