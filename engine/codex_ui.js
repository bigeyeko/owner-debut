// 《우리 주인 데뷔시키기》 아티스트 도감 · 숨은 이큐현 12곳 체크리스트 드롭인 패치
// 사용법: index.html 맨 아래(다른 패치들 뒤)에 <script src="engine/codex_ui.js"></script>
//
// - 메뉴 '📖 도감' 또는 키보드 C 로 열기
// - [아티스트 도감] 도시별 만남 n / 전체, 그림 붙은 아티스트 수, 만난 사람은 컬러·안 만난 사람은 실루엣
//   카드를 누르면 작품·특징·시대·지난 선택을 보여 줌 (만남 자체는 도시의 '아티스트 레코드문'에서)
// - [숨은 이큐현] 12곳 찾기 체크리스트. 안 찾은 곳은 '살짝 힌트' 를 눌러야 장소 단서가 보임
// - 읽기만 함: game.artistMet, game.foundCameos, window.MOTION_SPRITES.artists (다른 파일은 고치지 않음)

(function attachCodexUI() {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ORDER = ['P0', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'X1', 'X2'];

  function install() {
    const game = window.gameInstance;
    const artists = Array.isArray(window.GAME_ARTISTS_408) ? (window.PlayerText ? window.GAME_ARTISTS_408.map(window.PlayerText.view) : window.GAME_ARTISTS_408) : window.GAME_ARTISTS_408;
    if (!game || game._codexInstalled || !Array.isArray(artists)) return;
    game._codexInstalled = true;
    game.artistMet = game.artistMet || {};

    // 메인 스토리·NPC 대화·저장된 플래그/수첩 기록에서도 만난 아티스트를 도감에 자동 반영
    const STORY_NAME_ALIASES = {
      '레지널드 드와이트': '엘튼 존',
      '레지널드': '엘튼 존',
      '버니': '버니 토핀',
      '로제타 사프': '시스터 로제타 사프',
      '로제타': '시스터 로제타 사프',
      '빅 마마': '빅 마마 손턴',
      '베시': '베시 스미스',
      '엘링턴': '듀크 엘링턴',
      '빌리': '빌리 홀리데이',
      '릴 하딘': '릴 하딘 암스트롱',
      '소니 롤린스': '소니 롤린스',
      '마일스': '마일스 데이비스',
      '콜트레인': '존 콜트레인',
      '주앙': '주앙 지우베르투',
      '마빈': '마빈 게이',
      '스티비': '스티비 원더',
      '캐럴 킹': '캐럴 킹',
      '비틀스': '비틀스',
      '킹 터비': '킹 터비',
      '도나 서머': '도나 서머',
      '쿨 허크': 'DJ 쿨 허크',
      '마이클 잭슨': '마이클 잭슨',
      '라비 샹카르': '라비 샹카르'
    };

    const nameToArtist = new Map();
    artists.forEach((a) => {
      if (a && a.name) nameToArtist.set(a.name.trim(), a);
    });

    function markArtistMetByName(rawText) {
      if (!rawText) return false;
      const s = String(rawText).replace(/[✎♪♫]/g, '').trim();
      if (!s) return false;
      let changed = false;
      // 1) 별칭 매칭
      Object.entries(STORY_NAME_ALIASES).forEach(([alias, canon]) => {
        if (s.includes(alias)) {
          const hit = nameToArtist.get(canon);
          if (hit && !game.artistMet[hit.id]) {
            game.artistMet[hit.id] = 'story';
            changed = true;
          }
        }
      });
      // 2) 408명 실명 매칭
      artists.forEach((a) => {
        if (!a || !a.name || a.name.length < 2 || game.artistMet[a.id]) return;
        if (s === a.name || s.includes(a.name)) {
          game.artistMet[a.id] = 'story';
          changed = true;
        }
      });
      return changed;
    }

    function syncMetArtistsFromProgress() {
      let changed = false;
      const f = game.flags || {};
      const curId = game.currentScene && game.currentScene.id;
      const pastPrologue = !!(f.p_doorOpen || f.p_jammed || f.p_toHall || f.p_gotEnvelope || (curId && curId !== 'studio_d00' && curId !== 'p_london_1967'));
      if (pastPrologue) {
        artists.filter((a) => a.chapter === 'P0').forEach((a) => {
          if (!game.artistMet[a.id]) { game.artistMet[a.id] = 'story'; changed = true; }
        });
      }
      if (f.bar_c1) changed = markArtistMetByName('베시 스미스') || changed;
      if (f.c1_ros_done) changed = markArtistMetByName('시스터 로제타 사프') || changed;
      if (f.c1_bigmama1) changed = markArtistMetByName('빅 마마 손턴') || changed;
      if (f.c2_named) changed = markArtistMetByName('듀크 엘링턴') || changed;
      if (f.c2_listened) changed = markArtistMetByName('빌리 홀리데이') || changed;
      if (f.c2_memo) changed = markArtistMetByName('릴 하딘 암스트롱') || changed;
      if (Array.isArray(game.notes)) {
        game.notes.forEach((nt) => {
          const txt = typeof nt === 'string' ? nt : (nt && (nt.text || nt.title) || '');
          if (txt) changed = markArtistMetByName(txt) || changed;
        });
      }
      if (changed && typeof game.requestAutosave === 'function') game.requestAutosave();
    }

    if (typeof game.renderDialogueLine === 'function' && !game._codexDlgHooked) {
      game._codexDlgHooked = true;
      const origDlgRender = game.renderDialogueLine.bind(game);
      game.renderDialogueLine = function () {
        origDlgRender();
        const line = this.dialogueState && this.dialogueState.lines[this.dialogueState.index];
        if (line && line.speaker) {
          if (markArtistMetByName(line.speaker) && typeof this.requestAutosave === 'function') {
            this.requestAutosave();
          }
        }
      };
    }

    const towns = {};
    (window.GAME_TOWNS_CATALOG || []).forEach((t) => { towns[t.code] = t; });
    const byChapter = {};
    artists.forEach((a) => { (byChapter[a.chapter] = byChapter[a.chapter] || []).push(a); });
    const chapters = ORDER.filter((c) => byChapter[c]);
    const cityName = (c) => (towns[c] ? towns[c].name : (c === 'P0' ? '프롤로그' : c));

    // 그림 경로 (motion_patch 와 같은 규칙)
    const artMap = (window.MOTION_SPRITES && window.MOTION_SPRITES.artists) || {};
    const artSrc = (id) => {
      const f = artMap[id];
      if (!f) return null;
      return /[/.]/.test(f) ? f : `assets/npcs/gallery/${f}.png`;
    };

    // 숨은 이큐현 12곳: towns.js 의 cameo 정의를 그대로 읽음
    const cameos = (window.GAME_TOWNS_CATALOG || []).map((t) => {
      const sc = window.GAME_SCENES && window.GAME_SCENES[t.sceneId];
      if (!sc || !sc.cameo) return null;
      // 힌트: 마을 소개의 '가판대 뒤 이큐현(벤츠)' 같은 조각. 장소가 안 적혀 있으면 차 이름으로
      const part = ((t.summary || '').split('·').map((s) => s.trim()).find((s) => s.includes('이큐현')) || '').replace(/숨은\s*/, '');
      const car = sc.cameo.car && sc.cameo.car.model;
      const hint = part && !/^이큐현/.test(part) ? part : (car ? `골목 어딘가에 세워진 '${car}'를 찾아보세요` : '');
      return { code: t.code, name: t.name, theme: t.theme, sceneId: t.sceneId, cameo: sc.cameo, hint };
    }).filter(Boolean);

    // ── 스타일 ─────────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = `
      #codex-modal .modal-card {
        width: min(1020px, 95vw) !important;
        max-height: 88vh !important;
        padding: 20px 24px 22px !important;
        border-radius: 22px !important;
        background: linear-gradient(148deg, rgba(22, 20, 42, 0.86) 0%, rgba(40, 34, 68, 0.78) 54%, rgba(24, 21, 46, 0.88) 100%) !important;
        backdrop-filter: blur(22px) saturate(1.35) !important;
        -webkit-backdrop-filter: blur(22px) saturate(1.35) !important;
        border: 1px solid rgba(232, 224, 255, 0.28) !important;
        box-shadow: 0 24px 64px rgba(8, 6, 22, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
        color: #f7f4ff !important;
        font-family: 'Gowun Batang', serif !important;
      }
      #codex-modal .modal-header {
        border-bottom: 1px solid rgba(232, 224, 255, 0.16) !important;
        padding-bottom: 12px !important;
        margin-bottom: 14px !important;
      }
      #codex-modal .modal-header h2 {
        color: #ffffff !important;
        font-size: 21px !important;
        font-weight: 700 !important;
        letter-spacing: 0.03em;
        text-shadow: 0 2px 10px rgba(10, 8, 26, 0.5);
      }
      #codex-modal #btn-close-codex {
        background: rgba(255, 255, 255, 0.10) !important;
        border: 1px solid rgba(232, 224, 255, 0.28) !important;
        color: #f6f3ff !important;
        border-radius: 999px !important;
        padding: 6px 15px !important;
        font-size: 13px !important;
      }
      #codex-modal #btn-close-codex:hover {
        background: rgba(214, 200, 255, 0.22) !important;
        border-color: rgba(246, 220, 156, 0.55) !important;
      }
      .codex-tabs { display: flex; gap: 8px; margin: 0 0 14px; }
      .codex-tab {
        padding: 7px 16px;
        border-radius: 999px;
        border: 1px solid rgba(232, 224, 255, 0.22);
        background: rgba(255, 255, 255, 0.07);
        color: #d8d0f2;
        cursor: pointer;
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        transition: background .15s, border-color .15s, color .15s;
      }
      .codex-tab:hover { background: rgba(206, 192, 255, 0.18); color: #ffffff; }
      .codex-tab.on {
        background: linear-gradient(135deg, rgba(154, 134, 236, 0.52), rgba(246, 220, 156, 0.24));
        border-color: rgba(246, 220, 156, 0.65);
        color: #ffffff;
      }
      .codex-total { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; font-size: 13px; color: #d7cdf5; flex-wrap: wrap; }
      .codex-total b { color: #f6dc9c; font-size: 19px; letter-spacing: .5px; }
      .codex-bar { height: 7px; border-radius: 99px; background: rgba(255,255,255,.10); overflow: hidden; flex: 1; min-width: 120px; }
      .codex-bar > i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #b8a4f6, #f6dc9c); transition: width .5s ease; }
      .codex-cities { display: grid; grid-template-columns: repeat(auto-fill, minmax(146px, 1fr)); gap: 7px; margin-bottom: 14px; }
      .codex-city {
        text-align: left;
        padding: 8px 11px;
        border-radius: 12px;
        border: 1px solid rgba(232, 224, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #cbc1eb;
        cursor: pointer;
        font: inherit;
        font-size: 11.5px;
        transition: background .15s, border-color .15s;
      }
      .codex-city:hover { background: rgba(206, 192, 255, 0.14); border-color: rgba(232, 224, 255, 0.34); }
      .codex-city.on {
        border-color: rgba(246, 220, 156, 0.65);
        background: linear-gradient(135deg, rgba(164, 146, 240, 0.28), rgba(246, 220, 156, 0.12));
        color: #ffffff;
      }
      .codex-city .nm { display: block; color: #ffffff; font-size: 12.5px; font-weight: 600; margin-bottom: 3px; }
      .codex-city .codex-bar { height: 3.5px; margin-top: 5px; }
      .codex-filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
      #codex-modal #codex-filter,
      #codex-modal #codex-search {
        background: rgba(255, 255, 255, 0.09) !important;
        border: 1px solid rgba(232, 224, 255, 0.24) !important;
        color: #ffffff !important;
        border-radius: 10px !important;
        font-family: inherit !important;
      }
      #codex-modal #codex-search::placeholder { color: #b8aed8; }
      .codex-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 9px; }
      .codex-card {
        position: relative;
        padding: 9px 7px 8px;
        border-radius: 13px;
        border: 1px solid rgba(232, 224, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        cursor: pointer;
        text-align: center;
        transition: transform .15s ease, border-color .15s ease, background .15s ease;
      }
      .codex-card:hover { transform: translateY(-2px); border-color: rgba(246, 220, 156, 0.55); background: rgba(206, 192, 255, 0.14); }
      .codex-card.met {
        border-color: rgba(246, 220, 156, 0.55);
        background: linear-gradient(160deg, rgba(168, 150, 242, 0.20), rgba(246, 220, 156, 0.09));
      }
      .codex-card .pic { height: 92px; display: flex; align-items: flex-end; justify-content: center; margin-bottom: 6px; }
      .codex-card .pic img { max-height: 92px; max-width: 100%; object-fit: contain; }
      .codex-card:not(.met) .pic img { filter: brightness(0) invert(0.75) opacity(0.32); }
      .codex-card .ph { font-size: 32px; opacity: .35; line-height: 92px; color: #dcd4f6; }
      .codex-card .nm { font-size: 12px; color: #ffffff; font-weight: 600; line-height: 1.3; word-break: keep-all; }
      .codex-card:not(.met) .nm { color: #c4badf; }
      .codex-card .cd { font-size: 10px; color: #a79cc8; margin-top: 2px; }
      .codex-card .ok { position: absolute; top: 6px; right: 8px; font-size: 11px; color: #f6dc9c; }
      .codex-detail {
        margin-top: 14px;
        padding: 15px 18px;
        border-radius: 15px;
        border: 1px solid rgba(232, 224, 255, 0.24);
        background: rgba(16, 14, 34, 0.62);
        display: none;
        gap: 16px;
        align-items: center;
      }
      .codex-detail.show { display: flex; }
      .codex-detail img { max-height: 170px; max-width: 150px; object-fit: contain; }
      .codex-detail h3 { color: #ffffff; font-size: 17px; margin-bottom: 6px; }
      .codex-detail p { font-size: 12.8px; color: #eae4fc; line-height: 1.62; margin-bottom: 4px; }
      .codex-detail .k { color: #f6dc9c; margin-right: 6px; font-weight: 600; }
      .cameo-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(226px, 1fr)); gap: 10px; }
      .cameo-item {
        padding: 13px 14px;
        border-radius: 14px;
        border: 1px solid rgba(232, 224, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        font-size: 12.5px;
        color: #dfd8f5;
        line-height: 1.56;
      }
      .cameo-item.found {
        border-color: rgba(246, 220, 156, 0.52);
        background: linear-gradient(145deg, rgba(164, 146, 240, 0.20), rgba(246, 220, 156, 0.09));
      }
      .cameo-item .hd { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
      .cameo-item .bx {
        width: 20px; height: 20px; border-radius: 6px;
        border: 1.5px solid rgba(246, 220, 156, 0.55);
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 12px; color: #f6dc9c; flex: none;
      }
      .cameo-item .tt { color: #ffffff; font-size: 13.5px; font-weight: 700; }
      .cameo-item .hint-btn {
        margin-top: 6px; padding: 4px 11px; border-radius: 99px;
        border: 1px dashed rgba(232, 224, 255, 0.36);
        background: rgba(255, 255, 255, 0.06);
        color: #dcd4f6; cursor: pointer; font: inherit; font-size: 11px;
      }
      .cameo-item .hint { color: #f6dc9c; }
      .codex-note { margin-top: 14px; font-size: 11.5px; color: #b1a7d2; }
    `;
    document.head.appendChild(style);

    // ── 모달 ───────────────────────────────────────────────────
    const modal = document.createElement('div');
    modal.id = 'codex-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h2>✦ 음악 세계 도감</h2>
          <button class="hud-btn" id="btn-close-codex">닫기</button>
        </div>
        <div class="codex-tabs">
          <button class="codex-tab on" data-tab="artists">아티스트 도감</button>
          <button class="codex-tab" data-tab="cameo" id="codex-tab-cameo" style="display:none">숨은 인연</button>
        </div>
        <div id="codex-artists"></div>
        <div id="codex-cameo" style="display:none"></div>
        <p class="codex-note">✎ 표시는 게임 창작 대사입니다. 아티스트는 각 도시의 '아티스트 레코드문'에서 만날 수 있어요.</p>
      </div>`;
    document.getElementById('game-container').appendChild(modal);

    const state = { tab: 'artists', chapter: '', filter: '', q: '', sel: null };
    const metOf = (list) => list.filter((a) => game.artistMet[a.id]).length;
    const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

    function renderArtists() {
      const root = modal.querySelector('#codex-artists');
      const total = artists.length;
      const met = metOf(artists);
      const drawn = artists.filter((a) => artMap[a.id]).length;
      const list = (state.chapter ? byChapter[state.chapter] : artists).filter((a) => {
        const m = !!game.artistMet[a.id];
        if (state.filter === 'met' && !m) return false;
        if (state.filter === 'new' && m) return false;
        if (state.filter === 'pic' && !artMap[a.id]) return false;
        if (state.q && !`${a.name} ${a.work} ${a.id}`.toLowerCase().includes(state.q)) return false;
        return true;
      });
      root.innerHTML = `
        <div class="codex-total">
          <span>만난 아티스트 <b>${met} / ${total}</b></span>
          <div class="codex-bar"><i style="width:${pct(met, total)}%"></i></div>
          <span>그림 있는 아티스트 ${drawn} / ${total}</span>
        </div>
        <div class="codex-cities">
          <button class="codex-city ${state.chapter === '' ? 'on' : ''}" data-ch=""><span class="nm">전체</span>${met} / ${total}<div class="codex-bar"><i style="width:${pct(met, total)}%"></i></div></button>
          ${chapters.map((c) => {
            const l = byChapter[c]; const m = metOf(l);
            return `<button class="codex-city ${state.chapter === c ? 'on' : ''}" data-ch="${c}"><span class="nm">${esc(window.PlayerText ? window.PlayerText.chapterCity(c) : c)}</span>${m} / ${l.length}${m === l.length ? ' ✦' : ''}<div class="codex-bar"><i style="width:${pct(m, l.length)}%"></i></div></button>`;
          }).join('')}
        </div>
        <div class="codex-filters">
          <select class="hud-btn" id="codex-filter" style="padding:6px 8px">
            <option value="">모두 보기</option>
            <option value="met" ${state.filter === 'met' ? 'selected' : ''}>만난 아티스트</option>
            <option value="new" ${state.filter === 'new' ? 'selected' : ''}>아직 못 만난 아티스트</option>
            <option value="pic" ${state.filter === 'pic' ? 'selected' : ''}>그림 있는 아티스트</option>
          </select>
          <input id="codex-search" class="hud-btn" style="flex:1;min-width:160px;padding:6px 10px" placeholder="이름 · 작품 검색" value="${esc(state.q)}" />
          <span style="align-self:center;font-size:12px;color:#a9a294">표시 ${list.length}</span>
        </div>
        <div class="codex-grid">
          ${list.map((a) => {
            const src = artSrc(a.id); const m = game.artistMet[a.id];
            return `<div class="codex-card ${m ? 'met' : ''}" data-id="${a.id}" title="${esc(a.name)}">
              ${m ? '<span class="ok">✓</span>' : ''}
              <div class="pic">${src ? `<img loading="lazy" src="${esc(src)}" alt="">` : `<span class="ph">${a.kind === '팀' ? '👥' : '♪'}</span>`}</div>
              <div class="nm">${esc(a.name)}</div>
              <div class="cd">${esc(window.PlayerText ? window.PlayerText.chapter(a.chapter) : a.chapter)}</div>
            </div>`;
          }).join('') || '<p style="color:#cfc6b4;grid-column:1/-1">조건에 맞는 아티스트가 없어요.</p>'}
        </div>
        <div class="codex-detail" id="codex-detail"></div>`;

      root.querySelectorAll('.codex-city').forEach((b) => b.addEventListener('click', () => { state.chapter = b.dataset.ch; state.sel = null; renderArtists(); }));
      root.querySelector('#codex-filter').addEventListener('change', (e) => { state.filter = e.target.value; renderArtists(); });
      const search = root.querySelector('#codex-search');
      search.addEventListener('input', (e) => {
        state.q = e.target.value.trim().toLowerCase();
        const pos = e.target.selectionStart;
        renderArtists();
        const s2 = root.querySelector('#codex-search');
        s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (err) { /* 무시 */ }
      });
      root.querySelectorAll('.codex-card').forEach((c) => c.addEventListener('click', () => { state.sel = c.dataset.id; showDetail(); }));
      root.querySelectorAll('.codex-card img').forEach((im) => im.addEventListener('error', () => { im.replaceWith(Object.assign(document.createElement('span'), { className: 'ph', textContent: '♪' })); }));
      showDetail();
    }

    function showDetail() {
      const box = modal.querySelector('#codex-detail');
      if (!box) return;
      const a = artists.find((x) => x.id === state.sel);
      if (!a) { box.classList.remove('show'); return; }
      const pick = game.artistMet[a.id];
      const src = artSrc(a.id);
      const where = window.PlayerText ? window.PlayerText.chapterCity(a.chapter) : cityName(a.chapter);
      box.innerHTML = `
        ${src ? `<img src="${esc(src)}" alt="" style="${pick ? '' : 'filter:brightness(0) opacity(.45)'}">` : ''}
        <div>
          <h3>${esc(a.name)} ${pick ? '<span style="font-size:12px;color:#ffd98e">✓ 만남</span>' : '<span style="font-size:12px;color:#a9a294">아직 못 만났어요</span>'}</h3>
          <p><span class="k">만나는 곳</span>${esc(where)}${a.era ? ` · ${esc(a.era)}` : ''}</p>
          <p><span class="k">작품</span>${esc(a.work)}</p>
          <p><span class="k">특징</span>${esc(a.trait)}</p>
          ${pick && (pick === 'A' || pick === 'B') ? `<p><span class="k">내 선택</span>${esc(pick === 'A' ? a.choiceA : a.choiceB)} → ${esc(pick === 'A' ? a.resultA : a.resultB)}</p>` : ''}
          ${pick ? `<p><span class="k">한마디</span>"${esc(a.line)}"${a.lineAuthored ? ' ✎' : ''}</p>` : ''}
        </div>`;
      box.classList.add('show');
    }

    function renderCameo() {
      const root = modal.querySelector('#codex-cameo');
      const found = game.foundCameos || new Set();
      const jokesById = window.EQHYUN_JOKES_BY_ID || {};
      const n = cameos.filter((c) => found.has(c.cameo.id)).length;
      root.innerHTML = `
        <div class="codex-total">
          <span>수집한 이큐현 한마디 <b>${n} / ${cameos.length}</b></span>
          <div class="codex-bar"><i style="width:${pct(n, cameos.length)}%"></i></div>
          <span>${n === cameos.length ? '전부 모았어요! 어디서 들어본 노래들이 겹치지 않나요… ✦' : '길에서 스치듯 발견해 말을 걸면 한마디가 자동으로 수집됩니다.'}</span>
        </div>
        <div class="cameo-list">
          ${cameos.map((c, i) => {
            const ok = found.has(c.cameo.id);
            const j = jokesById[c.cameo.id];
            if (!ok) {
              return `<div class="cameo-item">
                <div class="hd"><span class="bx"></span><span class="tt">#${String(i + 1).padStart(2, '0')} · ???</span></div>
                <div style="color:#bdb3dc">아직 길에서 못 들은 한마디예요.</div>
                ${c.hint ? `<button class="hint-btn" data-i="${i}">장소 힌트</button><div class="hint" data-hint="${i}" style="display:none;margin-top:6px">${esc(c.name)} · ${esc(c.hint)}</div>` : ''}
              </div>`;
            }
            return `<div class="cameo-item found" data-cameo-card="${i}" style="cursor:pointer">
              <div class="hd"><span class="bx">✓</span><span class="tt">${esc(c.name)}</span><span style="margin-left:auto;font-size:11px;color:#f6dc9c;font-weight:600" data-toggle-lbl="${i}">펼치기 ▾</span></div>
              <div style="margin-top:5px;color:#ffffff;font-weight:600;line-height:1.6">“${esc(j ? j.line : (c.cameo.note || ''))}”</div>
              ${j ? `<div data-cameo-detail="${i}" style="display:none;margin-top:9px;padding-top:9px;border-top:1px dashed rgba(232,224,255,.24);font-size:12.5px;line-height:1.65;color:#eae4fc">
                <div><b style="color:#f6dc9c">들은 곳</b> · ${esc(j.city)} (${esc(j.spot)})</div>
                <div><b style="color:#f6dc9c">연결된 곡</b> · 〈${esc(j.songTitle)}〉 — ${esc(j.artist)}</div>
                <div style="margin-top:7px;padding:9px 11px;border-radius:10px;background:rgba(16,14,34,.45);border:1px solid rgba(232,224,255,.18);color:#f3effe"><b style="color:#f6dc9c">겹치는 포인트</b><br/>${esc(j.overlap)}</div>
              </div>` : ''}
            </div>`;
          }).join('')}
        </div>`;
      root.querySelectorAll('.hint-btn').forEach((b) => b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const h = root.querySelector(`[data-hint="${b.dataset.i}"]`);
        if (h) { h.style.display = 'block'; b.remove(); }
      }));
      root.querySelectorAll('[data-cameo-card]').forEach((card) => card.addEventListener('click', () => {
        const idx = card.dataset.cameoCard;
        const det = root.querySelector(`[data-cameo-detail="${idx}"]`);
        const lbl = root.querySelector(`[data-toggle-lbl="${idx}"]`);
        if (!det) return;
        const open = det.style.display === 'none';
        det.style.display = open ? 'block' : 'none';
        if (lbl) lbl.textContent = open ? '접기 ▴' : '펼치기 ▾';
      }));
    }

    function setTab(tab) {
      state.tab = tab;
      modal.querySelectorAll('.codex-tab').forEach((t) => t.classList.toggle('on', t.dataset.tab === tab));
      modal.querySelector('#codex-artists').style.display = tab === 'artists' ? '' : 'none';
      modal.querySelector('#codex-cameo').style.display = tab === 'cameo' ? '' : 'none';
      if (tab === 'artists') renderArtists(); else renderCameo();
    }
    modal.querySelectorAll('.codex-tab').forEach((t) => t.addEventListener('click', () => setTab(t.dataset.tab)));

    const close = () => modal.classList.remove('open');
    modal.querySelector('#btn-close-codex').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });
    modal.addEventListener('keyup', (e) => e.stopPropagation());

    game.openCodex = function (tab) {
      syncMetArtistsFromProgress();
      // 지금 있는 도시를 먼저 보여 줌
      const code = Object.keys(towns).find((c) => towns[c].sceneId === (this.currentScene && this.currentScene.id));
      state.chapter = code && byChapter[code] ? code : '';
      state.sel = null;
      const foundCount = (this.foundCameos && this.foundCameos.size) || 0;
      const cameoTabBtn = modal.querySelector('#codex-tab-cameo');
      if (cameoTabBtn) cameoTabBtn.style.display = foundCount > 0 ? '' : 'none';
      // 이동 키가 눌린 채로 남지 않게
      Object.keys(this.keys || {}).forEach((k) => { this.keys[k] = false; });
      const nextTab = (tab === 'cameo' && foundCount === 0) ? 'artists' : (tab || (state.tab === 'cameo' && foundCount === 0 ? 'artists' : state.tab));
      setTab(nextTab);
      modal.classList.add('open');
    };

    // 메뉴 버튼
    const drawer = document.getElementById('rpg-menu-drawer');
    if (drawer) {
      const btn = document.createElement('button');
      btn.id = 'btn-codex';
      btn.className = 'drawer-item';
      btn.textContent = '📖 아티스트 도감 (C)';
      btn.addEventListener('click', () => { drawer.classList.remove('open'); game.openCodex(); });
      drawer.insertBefore(btn, drawer.firstChild);
    }

    // 도감이 열려 있는 동안 게임 쪽 키(이동·E)가 먹지 않게, Esc·C 로 닫기
    window.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open') || modal.contains(e.target)) return;
      e.stopImmediatePropagation();
      const k = e.key.toLowerCase();
      if (k === 'escape' || (k === 'c' && !e.repeat)) close();
    }, true);

    // 키보드 C
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'c' || e.repeat || e.metaKey || e.ctrlKey) return;
      const title = document.getElementById('title-screen');
      if (title && title.style.display !== 'none') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (modal.classList.contains('open')) { close(); return; }
      if (game.dialogueState || game.synthOpen || document.querySelector('.modal-backdrop.open')) return;
      game.openCodex();
    });
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 0));
  else setTimeout(install, 0);
})();
