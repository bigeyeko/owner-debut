// 《우리 주인 데뷔시키기》 localStorage + Wix 서버(postMessage) 자동 저장 / 불러오기 드롭인 패치
// 사용법: index.html에서 engine/game.js (및 다른 패치) 아래에 <script src="engine/save_patch.js"></script>
//
// 저장 내용: 이름 · 현재 씬/위치 · flags · 숨은 이큐현 발견 · 음악 수첩 · 단서 발견 · 헤어/의상 · 408 아티스트 선택
// 자동 저장: 씬 이동 직후 · 대화 종료 시 · 아티스트 선택 시 · 20초마다 · 탭을 닫거나 숨길 때
// 타이틀: 저장이 있으면 '이어하기' 버튼 표시, 새로 시작하면 덮어쓰기 확인
// 메뉴: '지금 저장' · '저장 지우고 처음부터'

(function attachSavePatch() {
  const SAVE_KEY = 'wjds_save_v1';
  const SAVE_VERSION = 1;
  const AUTOSAVE_MS = 20000;

  const storage = (() => {
    try {
      const k = '__wjds_probe__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return window.localStorage;
    } catch (e) {
      return null; // 사파리 개인 정보 보호 모드 등
    }
  })();

  function readSave() {
    if (!storage) return null;
    try {
      const raw = storage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.v !== SAVE_VERSION || !window.GAME_SCENES[data.sceneId]) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._savePatchInstalled) return;
    game._savePatchInstalled = true;

    const titleEl = document.getElementById('title-screen');
    const inTitle = () => titleEl && titleEl.style.display !== 'none';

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
      // Wix iframe 환경이면 부모 창(Wix Velo)에도 서버 저장 요청 전송
      if (window.parent && window.parent !== window) {
        try {
          window.parent.postMessage({ type: 'WJDS_SAVE', payload }, '*');
        } catch (e) {}
      }
      if (!silent) {
        this.showToast(savedLocal || (window.parent !== window) ? '💾 저장했어요' : '저장 공간이 부족해 저장하지 못했어요');
      }
      return savedLocal || (window.parent !== window);
    };

    let pending = null;
    game.requestAutosave = function () {
      clearTimeout(pending);
      pending = setTimeout(() => this.saveGame(true), 400);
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
      activeSaveData = existing;
      const sc = window.GAME_SCENES[existing.sceneId];
      const when = new Date(existing.savedAt);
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
          const data = readSave() || activeSaveData;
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
      cont.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="17" height="17"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/></svg> 이어하기<span class="ts-save-meta">${existing.playerName} · ${place}${stamp ? ` · ${stamp}` : ''}</span>`;

      // 새로 시작 시 덮어쓰기 확인 (한 번만 바인딩)
      if (!overwriteHooked) {
        overwriteHooked = true;
        startBtn.addEventListener('click', (e) => {
          if ((readSave() || activeSaveData) && !window.confirm('새로 시작하면 이전 저장이 덮어써져요. 계속할까요?')) {
            e.stopImmediatePropagation();
            e.preventDefault();
          }
        }, true);
      }
    }

    // ── 타이틀 화면 홈페이지 로그인 연동 (Wix Velo postMessage) ──────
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
        if (remote.v !== SAVE_VERSION || !window.GAME_SCENES[remote.sceneId]) return;
        const local = readSave();
        const useRemote = !local || new Date(remote.savedAt || 0) >= new Date(local.savedAt || 0);
        if (useRemote) {
          if (storage) {
            try { storage.setItem(SAVE_KEY, JSON.stringify(remote)); } catch (e) {}
          }
          mountContinueButton(remote);
        }
      });
      postToWix({ type: 'WJDS_AUTH_STATUS_REQUEST' });
      postToWix({ type: 'WJDS_LOAD_REQUEST' });
    }

    // ── 자동 저장 훅 ────────────────────────────────────────────
    const origLoadScene = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      origLoadScene(sceneId, customSpawn, withFade);
      setTimeout(() => this.saveGame(true), withFade ? 700 : 50);
    };

    const origAdvance = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      const wasOpen = !!this.dialogueState;
      origAdvance();
      if (wasOpen) this.requestAutosave();
    };

    setInterval(() => game.saveGame(true), AUTOSAVE_MS);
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
      saveBtn.textContent = canSave ? '💾 지금 저장' : '💾 저장 불가 (브라우저 저장소 꺼짐)';
      saveBtn.disabled = !canSave;
      saveBtn.addEventListener('click', () => { drawer.classList.remove('open'); game.saveGame(false); });

      const resetBtn = document.createElement('button');
      resetBtn.className = 'drawer-item';
      resetBtn.id = 'btn-save-reset';
      resetBtn.textContent = '🗑 저장 지우고 처음부터';
      resetBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
        if (!window.confirm('저장된 여정을 지우고 타이틀로 돌아갈까요? 되돌릴 수 없어요.')) return;
        if (storage) storage.removeItem(SAVE_KEY);
        if (window.parent && window.parent !== window) {
          try { window.parent.postMessage({ type: 'WJDS_RESET' }, '*'); } catch (e) {}
        }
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
