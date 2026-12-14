// 《우리 주인 데뷔시키기》 408명 아티스트 연동 드롭인 패치
// 데이터: data/artists_408.js (tools/build_artists_408.py 로 생성)
// 사용법: index.html에서 engine/game.js 아래에 <script src="engine/artists_patch.js"></script>
//
// - 12개 도시마다 [E] '아티스트 레코드문'을 놓고, 그 도시(장)의 조우 항목 명부를 연다.
// - 명부에서 고르면: 첫 만남 → 창작 대사(✎) → 의뢰 → 함께 하는 행동 → 선택 A/B → 결과 + 세리 행동(무발화) → 음악 수첩 기억.
// - 다시 고르면 재방문 대화 + 지난 선택 회상, 선택을 바꿀 수 있다.
// - 선택 상태는 game.artistMet = { NPC001: 'A', ... } 에 저장 (save_patch.js 가 localStorage에 보존).

(function attachArtistsPatch() {
  const PROLOGUE_SCENE = 'studio_d00';

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function install() {
    const game = window.gameInstance;
    const artists = Array.isArray(window.GAME_ARTISTS_408) ? (window.PlayerText ? window.GAME_ARTISTS_408.map(window.PlayerText.view) : window.GAME_ARTISTS_408) : window.GAME_ARTISTS_408;
    if (!game || game._artistsPatchInstalled || !Array.isArray(artists)) return;
    game._artistsPatchInstalled = true;
    game.artistMet = game.artistMet || {};

    const byId = {};
    const byChapter = {};
    artists.forEach((a) => {
      byId[a.id] = a;
      (byChapter[a.chapter] = byChapter[a.chapter] || []).push(a);
    });

    // 장 코드 → 도시 정보
    const towns = {};
    (window.GAME_TOWNS_CATALOG || []).forEach((t) => { towns[t.code] = t; });
    const chapterLabel = (code) => (window.PlayerText ? window.PlayerText.chapterCity(code) : code);
    const chapterOrder = ['P0', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'X1', 'X2'].filter((c) => byChapter[c]);

    // ── 1. 도시마다 '아티스트 레코드문' 상호작용 지점 배치 ─────────────
    Object.values(towns).forEach((t) => {
      const sc = window.GAME_SCENES && window.GAME_SCENES[t.sceneId];
      const list = byChapter[t.code];
      if (!sc || !list || sc.interactables.some((it) => it.action === 'artistDirectory')) return;
      const wb = sc.walkBounds || { minX: 0, maxX: sc.worldWidth, minY: 0, maxY: sc.worldHeight };
      const x = Math.max(wb.minX + 60, Math.min(wb.maxX - 60, sc.spawn.x + 230));
      const y = Math.max(wb.minY + 60, Math.min(wb.maxY - 60, sc.spawn.y - 80));
      sc.interactables.push({
        id: `artist_gate_${t.code}`,
        type: 'era_door',
        eraTag: `아티스트 레코드문 · ${list.length}명/팀`,
        x, y, radius: 120,
        prompt: `[E] ${t.name}의 아티스트 만나기`,
        action: 'artistDirectory',
        chapter: t.code,
        highlightColor: t.theme || '#ffd98e'
      });
    });

    const origTryInteract = game.tryInteract.bind(game);
    game.tryInteract = function () {
      const it = this.activeInteractable;
      if (!this.activeClue && it && it.action === 'artistDirectory') {
        this.openArtistDirectory(it.chapter);
        return;
      }
      origTryInteract();
    };

    // ── 2. 대화 데이터 생성 (GAME_DIALOGUES 에 지연 등록) ────────────
    const pickText = (a, pick) => (pick === 'A' ? a.choiceA : a.choiceB);
    const resultText = (a, pick) => (pick === 'A' ? a.resultA : a.resultB);
    const speakerName = (a) => (a.lineAuthored ? `${a.name} ✎` : a.name);

    function choiceLine(a) {
      return {
        speaker: '{player}', portrait: 'heroine', text: '어떻게 해 볼까?',
        choices: [
          { label: `A · ${a.choiceA}`, next: `art_${a.id}_A` },
          { label: `B · ${a.choiceB}`, next: `art_${a.id}_B` }
        ]
      };
    }

    function linkLine(a) {
      const names = (a.links || []).map((id) => byId[id]).filter(Boolean).slice(0, 3).map((n) => n.name);
      if (!names.length) return null;
      return { speaker: '🎼 이어지는 만남', portrait: 'npc', text: `(${names.join(' · ')} 쪽으로 이어지는 소개를 받았다.)` };
    }

    function registerDialogues(a) {
      const D = window.GAME_DIALOGUES;
      if (D[`art_${a.id}`]) return;
      const place = a.visitCity || a.city || chapterLabel(a.chapter);

      D[`art_${a.id}`] = [
        { speaker: `${chapterLabel(a.chapter)} · ${a.era || place}`, portrait: 'npc', text: `(${a.name} — ${a.firstMeet})`, seriBubble: '🐾 킁킁!' },
        { speaker: speakerName(a), portrait: 'npc', text: a.line },
        { speaker: '🎼 의뢰', portrait: 'npc', text: a.need },
        { speaker: '🎼 함께 하기', portrait: 'npc', text: a.action },
        choiceLine(a)
      ];
      D[`art_${a.id}_choose`] = [choiceLine(a)];

      ['A', 'B'].forEach((pick) => {
        const lines = [
          { speaker: '{player}', portrait: 'heroine', text: `(${pickText(a, pick)})` },
          {
            speaker: '🎼 결과', portrait: 'npc', text: resultText(a, pick),
            artistPick: { id: a.id, pick },
            addNote: `[${chapterLabel(a.chapter)} 만남 · ${a.name}] ${pickText(a, pick)} → ${resultText(a, pick)}${a.memory ? ` (${a.memory})` : ''}`
          },
          // 세리 절대 무발화: 행동 지문만
          { speaker: '세리', portrait: 'seri', text: `🐾 (${a.seriAction})`, seriBubble: '♪' }
        ];
        const ll = linkLine(a);
        if (ll) lines.push(ll);
        D[`art_${a.id}_${pick}`] = lines;
      });

      D[`art_${a.id}_R`] = [
        { speaker: `${a.name} · 재방문`, portrait: 'npc', text: `(${a.revisit || a.trait || a.action})`, seriBubble: '♪' },
        null, // 지난 선택 회상: 열 때마다 채움
        {
          speaker: '{player}', portrait: 'heroine', text: '이번엔 다르게 해 볼까?',
          choices: [
            { label: '↺ 다시 골라 보기', next: `art_${a.id}_choose` },
            { label: '이대로 좋아', next: `art_${a.id}_keep` }
          ]
        }
      ];
      D[`art_${a.id}_keep`] = [{ speaker: '{player}', portrait: 'heroine', text: '(지난번 선택을 그대로 마음에 담아 둔다.)' }];
    }

    game.startArtistMeeting = function (id) {
      const a = byId[id];
      if (!a) return;
      registerDialogues(a);
      const prev = this.artistMet[id];
      if (prev) {
        const R = window.GAME_DIALOGUES[`art_${id}_R`];
        R[1] = { speaker: '{player}', portrait: 'heroine', text: `(지난번엔 "${pickText(a, prev)}" 쪽을 골랐다 — ${resultText(a, prev)})` };
        this.openDialogue(`art_${id}_R`);
      } else {
        this.openDialogue(`art_${id}`);
      }
    };

    const origRender = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origRender();
      const line = this.dialogueState && this.dialogueState.lines[this.dialogueState.index];
      if (!line) return;
      if (line.seriBubble) this.setSeriBubble(line.seriBubble, 2.2);
      if (line.artistPick) {
        const first = !this.artistMet[line.artistPick.id];
        this.artistMet[line.artistPick.id] = line.artistPick.pick;
        if (first) {
          const n = Object.keys(this.artistMet).length;
          this.showToast(`아티스트 만남 ${n}/${artists.length} 기록 ♪`);
        }
        if (typeof this.requestAutosave === 'function') this.requestAutosave();
      }
    };

    // ── 3. 명부(디렉터리) 모달 ─────────────────────────────────────
    const modal = document.createElement('div');
    modal.id = 'artists-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-card" style="width:min(940px,95vw);">
        <div class="modal-header">
          <h2>🎙 아티스트 명부 <span id="artists-progress" style="font-size:13px;color:#cfc6b4;font-family:inherit"></span></h2>
          <button class="hud-btn" id="btn-close-artists">닫기</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <select id="artists-chapter" class="hud-btn" style="padding:6px 8px"></select>
          <select id="artists-weight" class="hud-btn" style="display:none">
            <option value="">모든 만남</option>
            <option value="주연유지">주연유지</option>
            <option value="선택연작">선택연작</option>
            <option value="짧은만남">짧은만남</option>
            <option value="본편추가제안">본편추가제안</option>
          </select>
          <select id="artists-met" class="hud-btn" style="padding:6px 8px">
            <option value="">전체</option>
            <option value="new">아직 안 만남</option>
            <option value="met">만남 완료</option>
          </select>
          <input id="artists-search" class="hud-btn" style="flex:1;min-width:160px;padding:6px 10px" placeholder="이름 · 작품 검색" />
        </div>
        <div id="artists-grid" class="town-grid"></div>
        <p style="margin-top:14px;font-size:11px;color:#a9a294">✎ 표시는 게임 창작 대사입니다. 실존 인물의 실제 발언을 인용한 것이 아닙니다.</p>
      </div>`;
    document.getElementById('game-container').appendChild(modal);

    const chSel = modal.querySelector('#artists-chapter');
    chSel.innerHTML = '<option value="">모든 도시 (408)</option>' +
      chapterOrder.map((c) => `<option value="${c}">${esc(chapterLabel(c))} (${byChapter[c].length})</option>`).join('');

    const weightColor = { 주연유지: '#ffd27d', 선택연작: '#9ec9ff', 짧은만남: '#b8e0b0', 본편추가제안: '#e0b0e8' };

    function renderGrid() {
      const ch = chSel.value;
      const w = modal.querySelector('#artists-weight').value;
      const metF = modal.querySelector('#artists-met').value;
      const q = modal.querySelector('#artists-search').value.trim().toLowerCase();
      const list = (ch ? byChapter[ch] : artists).filter((a) => {
        if (w && a.weight !== w) return false;
        const met = !!game.artistMet[a.id];
        if (metF === 'new' && met) return false;
        if (metF === 'met' && !met) return false;
        if (q && !(`${a.name} ${a.work} ${a.id}`.toLowerCase().includes(q))) return false;
        return true;
      });
      const grid = modal.querySelector('#artists-grid');
      grid.innerHTML = list.map((a) => {
        const pick = game.artistMet[a.id];
        return `
        <div class="town-card ${pick ? 'playable' : ''}" style="cursor:pointer" data-artist="${a.id}">
          <div class="town-card-top">
            <span style="color:${weightColor[a.weight] || '#ffd98e'};font-weight:700">${esc(chapterLabel(a.chapter))}</span>
            <span>${pick ? `✓ 선택 ${pick}` : (a.kind === '팀' ? '👥 팀' : '🎵')}</span>
          </div>
          <h3>${esc(a.name)}</h3>
          <p style="color:#f6c873;font-size:11px;margin-bottom:4px">${esc(a.work)}</p>
          <p>${esc(a.trait)}</p>
        </div>`;
      }).join('') || '<p style="color:#cfc6b4">조건에 맞는 아티스트가 없어요.</p>';
      const n = Object.keys(game.artistMet).length;
      modal.querySelector('#artists-progress').textContent = `· 만남 ${n}/${artists.length} · 표시 ${list.length}`;
      grid.querySelectorAll('[data-artist]').forEach((el) => {
        el.addEventListener('click', () => {
          modal.classList.remove('open');
          game.startArtistMeeting(el.dataset.artist);
        });
      });
    }

    ['#artists-chapter', '#artists-weight', '#artists-met'].forEach((s) => modal.querySelector(s).addEventListener('change', renderGrid));
    modal.querySelector('#artists-search').addEventListener('input', renderGrid);
    // 검색창 입력이 WASD 이동/E 상호작용으로 새지 않게
    modal.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') modal.classList.remove('open'); });
    modal.querySelector('#btn-close-artists').addEventListener('click', () => modal.classList.remove('open'));

    game.openArtistDirectory = function (chapter) {
      chSel.value = chapter && byChapter[chapter] ? chapter : '';
      renderGrid();
      modal.classList.add('open');
    };

    // 메뉴 드로어에 명부 버튼 추가
    const drawer = document.getElementById('rpg-menu-drawer');
    if (drawer) {
      const btn = document.createElement('button');
      btn.id = 'btn-artists';
      btn.className = 'drawer-item';
      btn.textContent = `🎙 ${artists.length} 아티스트 명부`;
      btn.addEventListener('click', () => {
        drawer.classList.remove('open');
        const code = Object.keys(towns).find((c) => towns[c].sceneId === (game.currentScene && game.currentScene.id));
        game.openArtistDirectory(code || (game.currentScene && game.currentScene.id === PROLOGUE_SCENE ? 'P0' : ''));
      });
      const divider = drawer.querySelector('.drawer-divider');
      drawer.insertBefore(btn, divider || null);
    }
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 0));
  else setTimeout(install, 0);
})();
