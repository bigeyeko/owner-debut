// 《우리 주인 데뷔시키기》 localStorage + window.name + Wix 서버(postMessage) 자동 저장 / 불러오기 드롭인 패치
// 사용법: index.html에서 engine/game.js (및 다른 패치) 아래에 <script src="engine/save_patch.js"></script>
//
// 저장 내용: 이름 · 현재 씬/위치 · flags · 숨은 이큐현 발견 · 음악 수첩 · 단서 발견 · 헤어/의상 · 408 아티스트 선택 · 진행 중 대화
// 자동 저장: 씬 이동 직후 · 대화 시작/진행/종료 시 · 수첩 기록 시 · 5초마다 · 탭을 닫거나 새로고침/숨길 때 (Safari pagehide 포함)
// 타이틀: 저장이 있으면 '이어하기' 버튼 표시, 새로 시작하면 덮어쓰기 확인
// 메뉴: '지금 저장' · '저장 지우고 처음부터'

(function attachSavePatch() {
  const SAVE_KEY = 'wjds_save_v1';
  const WN_PREFIX = 'WJDS_WN_SAVE:';
  const SAVE_VERSION = 1;
  const AUTOSAVE_MS = 5000;

  const storage = (() => {
    try {
      const k = '__wjds_probe__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return window.localStorage;
    } catch (e) {
      return null; // 사파리 개인 정보 보호 모드 / ITP 차단 등
    }
  })();

  function isValidSave(data) {
    return !!(data && data.v === SAVE_VERSION && data.sceneId && window.GAME_SCENES && window.GAME_SCENES[data.sceneId]);
  }

  function readWindowNameSave() {
    try {
      const wn = window.name || '';
      if (!wn.startsWith(WN_PREFIX)) return null;
      const data = JSON.parse(wn.slice(WN_PREFIX.length));
      return isValidSave(data) ? data : null;
    } catch (e) {
      return null;
    }
  }

  function writeWindowNameSave(payload) {
    try {
      window.name = WN_PREFIX + JSON.stringify(payload);
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearWindowNameSave() {
    try {
      if ((window.name || '').startsWith(WN_PREFIX)) window.name = '';
    } catch (e) {}
  }

  function pickNewerSave(a, b) {
    if (!isValidSave(a)) return isValidSave(b) ? b : null;
    if (!isValidSave(b)) return a;
    const ta = new Date(a.savedAt || 0).getTime() || 0;
    const tb = new Date(b.savedAt || 0).getTime() || 0;
    if (ta !== tb) return ta > tb ? a : b;
    const na = Array.isArray(a.notes) ? a.notes.length : 0;
    const nb = Array.isArray(b.notes) ? b.notes.length : 0;
    return na >= nb ? a : b;
  }

  function readSave() {
    let localData = null;
    if (storage) {
      try {
        const raw = storage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (isValidSave(parsed)) localData = parsed;
        }
      } catch (e) {}
    }
    const wnData = readWindowNameSave();
    return pickNewerSave(localData, wnData);
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._savePatchInstalled) return;
    game._savePatchInstalled = true;

    const titleEl = document.getElementById('title-screen');
    const inTitle = () => titleEl && titleEl.style.display !== 'none';
    const inWixIframe = !!(window.parent && window.parent !== window);

    function postToWix(msg) {
      if (!inWixIframe) return;
      try { window.parent.postMessage(msg, '*'); } catch (e) {}
      try {
        if (window.parent.parent && window.parent.parent !== window.parent) {
          window.parent.parent.postMessage(msg, '*');
        }
      } catch (e) {}
    }

    function collect() {
      const clues = [];
      Object.values(window.GAME_SCENES).forEach((sc) => {
        (sc.clues || []).forEach((c) => { if (c.found) clues.push(`${sc.id}:${c.id}`); });
      });
      return {
        v: SAVE_VERSION,
        savedAt: new Date().toISOString(),
        playerName: game.playerName,
        sceneId: game.currentScene.id,
        pos: { x: Math.round(game.player.x), y: Math.round(game.player.y) },
        flags: Object.assign({}, game.flags),
        foundCameos: Array.from(game.foundCameos || []),
        notes: game.notes.slice(0, 500),
        clues,
        hair: game.selectedHair,
        outfit: game.selectedOutfit,
        artistMet: Object.assign({}, game.artistMet || {}),
        activeDialogue: (game.dialogueState && game.dialogueState.id)
          ? { id: game.dialogueState.id, index: Math.max(0, Number(game.dialogueState.index) || 0) }
          : null
      };
    }

    game.saveGame = function (silent = true) {
      if (inTitle() || !this.currentScene) return false;
      const payload = collect();
      let savedLocal = false;
      if (storage) {
        try {
          storage.setItem(SAVE_KEY, JSON.stringify(payload));
          savedLocal = true;
        } catch (e) {}
      }
      const savedWN = writeWindowNameSave(payload);
      // Wix iframe 환경이면 부모 창(Wix Velo) 및 상위 프레임에도 서버 저장 요청 전송
      if (inWixIframe) {
        postToWix({ type: 'WJDS_SAVE', payload });
      }
      const ok = savedLocal || savedWN || inWixIframe;
      if (!silent) {
        this.showToast(ok ? '💾 저장했어요' : '저장 공간이 부족해 저장하지 못했어요');
      }
      return ok;
    };

    let pending = null;
    game.requestAutosave = function () {
      clearTimeout(pending);
      pending = setTimeout(() => this.saveGame(true), 250);
    };

    game.applySave = function (data) {
      this.playerName = data.playerName || this.playerName;
      Object.assign(this.flags, data.flags || {});
      this.foundCameos = new Set(data.foundCameos || []);
      if (Array.isArray(data.notes) && data.notes.length) this.notes = data.notes.slice();
      if (data.hair) this.selectedHair = data.hair;
      if (data.outfit) this.selectedOutfit = data.outfit;
      this.artistMet = Object.assign({}, data.artistMet || {});
      const found = new Set(data.clues || []);
      Object.values(window.GAME_SCENES).forEach((sc) => {
        (sc.clues || []).forEach((c) => { c.found = found.has(`${sc.id}:${c.id}`); });
      });
      const cnt = document.getElementById('hud-note-count');
      if (cnt) cnt.textContent = String(this.notes.length);
      const qTxt = document.getElementById('hud-quest-text');
      if (qTxt && this.notes[0]) qTxt.textContent = this.notes[0];
      const nameInput = document.getElementById('player-name-input');
      if (nameInput) nameInput.value = this.playerName;
    };

    let activeSaveData = null;
    let overwriteHooked = false;

    function mountContinueButton(existing) {
      const startBtn = document.getElementById('start-game-btn');
      if (!startBtn || !existing) return;
      activeSaveData = pickNewerSave(activeSaveData, existing);
      const best = activeSaveData;
      const sc = window.GAME_SCENES[best.sceneId];
      const when = new Date(best.savedAt);
      const stamp = isNaN(when) ? '' : `${when.getMonth() + 1}/${when.getDate()} ${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}`;
      const place = (sc && sc.title ? sc.title : '').replace(/^(?:C\d{1,2}|X\d|D\d{2}|P\d)\s*·\s*/, '');

      let cont = document.getElementById('continue-game-btn');
      if (!cont) {
        cont = document.createElement('button');
        cont.id = 'continue-game-btn';
        cont.className = 'ts-btn ts-btn-sub';
        cont.type = 'button';
        startBtn.parentNode.insertBefore(cont, startBtn.nextSibling);
        cont.addEventListener('click', () => {
          const data = pickNewerSave(readSave(), activeSaveData);
          if (!data) return;
          game.applySave(data);
          titleEl.style.display = 'none';
          game.loadScene(data.sceneId, data.pos, false);
          if (data.activeDialogue && data.activeDialogue.id && window.GAME_DIALOGUES && window.GAME_DIALOGUES[data.activeDialogue.id]) {
            const ad = data.activeDialogue;
            const resumeDlg = () => {
              game.openDialogue(ad.id);
              if (game.dialogueState && Array.isArray(game.dialogueState.lines) && game.dialogueState.lines.length) {
                game.dialogueState.index = Math.max(0, Math.min(Number(ad.index) || 0, game.dialogueState.lines.length - 1));
                game.renderDialogueLine();
              }
            };
            setTimeout(resumeDlg, 60);
            setTimeout(() => {
              if (!game.dialogueState || game.dialogueState.id !== ad.id) resumeDlg();
            }, 520);
            game.showToast('이어 보던 대화부터 다시 불러왔어요');
          } else {
            game.showToast(`저장된 여정을 불러왔어요 · ${window.GAME_SCENES[data.sceneId].title}`);
          }
        });
      }
      cont.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="17" height="17"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/></svg> 이어하기<span class="ts-save-meta">${best.playerName} · ${place}${stamp ? ` · ${stamp}` : ''}</span>`;

      // 새로 시작 시 덮어쓰기 확인 (한 번만 바인딩)
      if (!overwriteHooked) {
        overwriteHooked = true;
        startBtn.addEventListener('click', (e) => {
          if (pickNewerSave(readSave(), activeSaveData) && !window.confirm('새로 시작하면 이전 저장이 덮어써져요. 계속할까요?')) {
            e.stopImmediatePropagation();
            e.preventDefault();
          }
        }, true);
      }
    }

    // ── 타이틀 화면 홈페이지 로그인 연동 (Wix Velo postMessage) ──────
    const loginBtn = document.getElementById('ts-login-btn');
    let authState = { loggedIn: false, memberName: '' };
    let loginReplyTimer = null;

    function renderLoginButton() {
      if (!loginBtn) return;
      if (authState.loggedIn) {
        const who = authState.memberName ? `${authState.memberName}` : 'Member';
        loginBtn.classList.add('is-logged-in');
        loginBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="17" height="17"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> ✓ ${who}`;
      } else {
        loginBtn.classList.remove('is-logged-in');
        loginBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="17" height="17"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg> Login`;
      }
    }

    if (loginBtn) {
      renderLoginButton();
      loginBtn.addEventListener('click', () => {
        if (inWixIframe) {
          if (authState.loggedIn) {
            if (window.confirm('로그아웃할까요?')) {
              postToWix({ type: 'WJDS_LOGOUT_REQUEST' });
            }
          } else {
            clearTimeout(loginReplyTimer);
            postToWix({ type: 'WJDS_LOGIN_REQUEST' });
            loginReplyTimer = setTimeout(() => {
              if (typeof game.showToast === 'function') {
                game.showToast('Wix #html1 연결이 아직 안 됐어요. Wix 코드 편집에 릴레이를 넣어 주세요!');
              }
            }, 1500);
          }
        } else {
          window.open('https://www.onyourear.com', '_blank', 'noopener');
        }
      });
    }

    // ── Wix Velo 서버 저장 & 로그인 상태 수신 (iframe 부모 창 연동) ────
    if (inWixIframe) {
      window.addEventListener('message', (ev) => {
        const msg = ev.data;
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'WJDS_AUTH_ACK') {
          clearTimeout(loginReplyTimer);
          return;
        }
        if (msg.type === 'WJDS_AUTH_ERROR') {
          clearTimeout(loginReplyTimer);
          if (typeof game.showToast === 'function') {
            game.showToast(msg.message || '게시된 홈페이지(www.onyourear.com)에서 로그인할 수 있어요.');
          }
          return;
        }
        if (msg.type === 'WJDS_AUTH_STATUS') {
          clearTimeout(loginReplyTimer);
          authState = {
            loggedIn: !!msg.loggedIn,
            memberName: typeof msg.memberName === 'string' ? msg.memberName : ''
          };
          renderLoginButton();
          return;
        }
        if (msg.type !== 'WJDS_LOAD_RESPONSE' || !msg.payload) return;
        const remote = msg.payload;
        if (!isValidSave(remote)) return;
        const local = readSave();
        const winner = pickNewerSave(local, remote);
        if (winner === remote) {
          if (storage) {
            try { storage.setItem(SAVE_KEY, JSON.stringify(remote)); } catch (e) {}
          }
          writeWindowNameSave(remote);
          mountContinueButton(remote);
        } else if (local) {
          // 로컬(또는 window.name)이 서버보다 최신이면 서버에도 최신본을 다시 동기화
          postToWix({ type: 'WJDS_SAVE', payload: local });
          mountContinueButton(local);
        }
      });
      postToWix({ type: 'WJDS_AUTH_STATUS_REQUEST' });
      postToWix({ type: 'WJDS_LOAD_REQUEST' });
    }

    // ── 자동 저장 훅 ────────────────────────────────────────────
    const origLoadScene = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      origLoadScene(sceneId, customSpawn, withFade);
      setTimeout(() => this.saveGame(true), 60);
      if (withFade) setTimeout(() => this.saveGame(true), 700);
    };

    if (typeof game.openDialogue === 'function') {
      const origOpen = game.openDialogue.bind(game);
      game.openDialogue = function (id) {
        const res = origOpen(id);
        this.requestAutosave();
        return res;
      };
    }

    const origAdvance = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      const wasOpen = !!this.dialogueState;
      origAdvance();
      if (wasOpen) this.requestAutosave();
    };

    if (typeof game.addNote === 'function') {
      const origAddNote = game.addNote.bind(game);
      game.addNote = function (text) {
        const res = origAddNote(text);
        this.requestAutosave();
        return res;
      };
    }

    setInterval(() => game.saveGame(true), AUTOSAVE_MS);
    window.addEventListener('pagehide', () => game.saveGame(true));
    window.addEventListener('beforeunload', () => game.saveGame(true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) game.saveGame(true); });

    // ── 타이틀: 이어하기 ─────────────────────────────────────────
    const existing = readSave();
    if (existing) mountContinueButton(existing);

    // ── 메뉴 드로어: 저장 / 삭제 ──────────────────────────────────
    const drawer = document.getElementById('rpg-menu-drawer');
    if (drawer) {
      const divider = drawer.querySelector('.drawer-divider');
      const saveBtn = document.createElement('button');
      saveBtn.className = 'drawer-item';
      saveBtn.id = 'btn-save-now';
      const canSave = !!(storage || inWixIframe);
      saveBtn.textContent = canSave ? '💾 지금 저장' : '💾 저장 (현재 탭 임시 저장)';
      saveBtn.disabled = false;
      saveBtn.addEventListener('click', () => { drawer.classList.remove('open'); game.saveGame(false); });

      const resetBtn = document.createElement('button');
      resetBtn.className = 'drawer-item';
      resetBtn.id = 'btn-save-reset';
      resetBtn.textContent = '🗑 저장 지우고 처음부터';
      resetBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
        if (!window.confirm('저장된 여정을 지우고 타이틀로 돌아갈까요? 되돌릴 수 없어요.')) return;
        if (storage) storage.removeItem(SAVE_KEY);
        clearWindowNameSave();
        if (inWixIframe) postToWix({ type: 'WJDS_RESET' });
        game.saveGame = () => false; // 새로고침 직전 자동 저장 방지
        window.location.reload();
      });

      drawer.insertBefore(saveBtn, divider || null);
      drawer.insertBefore(resetBtn, divider || null);
    }
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 0));
  else setTimeout(install, 0);
})();
