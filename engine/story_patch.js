// 《우리 주인 데뷔시키기》 본편 이야기 진행 드롭인 패치 (12-14 Claude)
// 사용법: index.html 맨 끝(polish.js 다음)에 <script src="engine/story_patch.js"></script>
//         데이터는 data/story_main.js (indoors.js 다음, game.js 앞)
//
// 하는 일
//  ① 상호작용 지점 보이기/숨기기: showIf / hideIf (flags 이름), seriOnly (세리 조작 중에만)
//  ② 대화 길 바꾸기: STORY.route[대화 id](flags) → 다른 대화 id
//  ③ 대화 끝난 뒤 이어지는 일: STORY.onEnd[대화 id] (세리 조작, 장면 이동, 추격전, 일기)
//  ④ 선택지에 setFlag('이름' 또는 '이름=값')·sound, 줄에 munan(흐릿한 '무난…' 글씨)·onShow 소리
//  ⑤ 세리 조작 모드(P-2): WASD가 세리를 움직이고, 주인은 책상에 엎드린 그림
//  ⑥ 추격전(P-5): 세리가 봉투를 물고 장면의 chase 지점을 차례로 달림
//  ⑦ 장면별 인물 크기(spriteScale), 주인 특수 자세 그림(storyPose: 엎드려 잠·깨어나기 8칸)
//  ⑧ 「안녕, 파랑」 소절 노트(🎼 버튼 · N 키), 세리 산책 일기 카드
(function attachStoryPatch() {
  const ST = window.STORY;
  if (!ST) return;
  const now = () => performance.now() / 1000;

  function install() {
    const game = window.gameInstance;
    if (!game || game._storyPatchInstalled) return;
    game._storyPatchInstalled = true;
    const F = () => game.flags;

    // ── 스타일 ──────────────────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = `
      #story-munan { position: fixed; right: 6vw; top: 22vh; z-index: 60; pointer-events: none;
        font: 600 30px/1.2 'Nanum Myeongjo', 'Noto Serif KR', serif; letter-spacing: 0.3em;
        color: rgba(235, 228, 214, 0); filter: blur(1.2px); transition: color 0.9s ease, transform 2.4s ease; }
      #story-munan.show { color: rgba(235, 228, 214, 0.42); transform: translateY(-8px); }
      #story-diary { position: fixed; inset: 0; z-index: 80; display: none; align-items: center; justify-content: center;
        background: rgba(18, 14, 12, 0.55); }
      #story-diary.open { display: flex; animation: storyFade 0.5s ease; }
      #story-diary .paper { width: min(520px, 86vw); padding: 34px 38px 26px; border-radius: 6px;
        background: #f6eedc; color: #4a3a2c; box-shadow: 0 18px 50px rgba(0,0,0,0.45);
        background-image: repeating-linear-gradient(#f6eedc 0 31px, #e4d6bb 31px 32px); transform: rotate(-1.2deg); }
      #story-diary .ttl { font: 700 15px/1.4 sans-serif; color: #a0603a; margin-bottom: 14px; }
      #story-diary .txt { font: 400 21px/32px 'Nanum Pen Script', 'Gaegu', cursive, sans-serif; white-space: pre-line; }
      #story-diary .paw { text-align: right; font-size: 26px; margin-top: 10px; }
      #story-diary .hint { text-align: center; font: 12px sans-serif; color: #8a7a66; margin-top: 12px; }
      #story-bars { position: fixed; inset: 0; z-index: 75; display: none; align-items: center; justify-content: center;
        background: rgba(38, 30, 58, 0.42); backdrop-filter: blur(6px); }
      #story-bars.open { display: flex; animation: storyFade 0.22s ease; }
      #story-bars .box { width: min(740px, 92vw); max-height: 86vh; overflow: auto; padding: 26px 28px 24px; border-radius: 24px;
        background: linear-gradient(180deg, #fffdf9 0%, #f8f3ff 100%); color: #352c4a;
        border: 1.5px solid #dcd1f2; box-shadow: 0 24px 60px rgba(45, 32, 82, 0.24);
        font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif; }
      #story-bars h3 { margin: 0 0 4px; font: 700 20px/1.3 'Gowun Batang', 'Pretendard', serif; color: #352c4a; letter-spacing: -0.02em; }
      #story-bars .sub { font-size: 13px; color: #746a8c; margin-bottom: 14px; }
      #story-bars .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
      #story-bars .bar { padding: 12px 13px; border-radius: 14px; background: rgba(255, 255, 255, 0.78);
        border: 1.5px dashed #d8cee8; min-height: 68px; transition: transform 0.15s ease; }
      #story-bars .bar.got { background: linear-gradient(135deg, #fff9ee 0%, #fff0f6 100%);
        border: 1.5px solid #c2a8ec; box-shadow: 0 4px 14px rgba(138, 108, 206, 0.12); }
      #story-bars .bar .c { font-size: 11px; font-weight: 600; color: #8c81a6; }
      #story-bars .bar.got .c { color: #8d68cf; }
      #story-bars .bar .n { font-size: 13.5px; font-weight: 700; color: #352c4a; margin: 3px 0 2px; }
      #story-bars .bar .v { font-size: 12px; font-weight: 600; color: #b56584; }
      #story-bars .close { margin-top: 18px; float: right; padding: 9px 24px; border-radius: 999px; border: none;
        background: linear-gradient(135deg, #9880e4, #7d64cc); color: #ffffff; font: 700 13.5px/1 'Pretendard', sans-serif;
        cursor: pointer; box-shadow: 0 6px 16px rgba(125, 100, 204, 0.28); transition: transform 0.14s ease, filter 0.14s ease; }
      #story-bars .close:hover { transform: translateY(-1px); filter: brightness(1.06); }
      #story-media-bar { display: none; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px; }
      #story-media-bar.show { display: flex; }
      .story-media-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 13px; border-radius: 999px;
        border: 1.5px solid #d97706; background: #fef3c7; color: #78350f;
        font-size: 12.5px; font-weight: 700; cursor: pointer; transition: background 0.18s ease, transform 0.12s ease, box-shadow 0.18s ease;
        box-shadow: 0 2px 6px rgba(120, 53, 15, 0.10); }
      .story-media-btn:hover { background: #fde68a; border-color: #b45309; transform: translateY(-1px); }
      .story-media-btn.secondary { border-color: #3b82f6; background: #e0f2fe; color: #1e3a8a;
        box-shadow: 0 2px 6px rgba(30, 58, 138, 0.10); }
      .story-media-btn.secondary:hover { background: #bae6fd; border-color: #2563eb; }
      #story-ref-card { display: none; margin-top: 10px; padding: 12px 14px; border-radius: 12px;
        background: #faf6ee; border: 1.5px solid #d6c3a5; color: #2b2338; font-size: 12.5px; line-height: 1.55;
        box-shadow: 0 4px 12px rgba(43, 35, 56, 0.08); }
      #story-ref-card.open { display: block; animation: storyFade 0.2s ease; }
      #story-ref-card .ref-layout { display: flex; gap: 12px; align-items: flex-start; }
      #story-ref-card .ref-cover-wrap { width: 72px; height: 72px; flex: 0 0 72px; border-radius: 9px; overflow: hidden;
        background: #231b30; border: 1px solid #cdb894; display: flex; align-items: center; justify-content: center; }
      #story-ref-card .ref-cover-img { width: 100%; height: 100%; object-fit: cover; display: block; }
      #story-ref-card .ref-body { flex: 1; min-width: 0; }
      #story-ref-card .ref-meta { font-size: 11px; font-weight: 700; color: #9a5b13; margin-bottom: 4px; }
      #story-ref-card .ref-title { font-size: 14px; font-weight: 800; color: #1f172a; margin-bottom: 6px; }
      #story-ref-card .ref-point { color: #3f364a; margin-bottom: 8px; }
      #story-ref-card .ref-credit { font-size: 10.5px; color: #7a6b88; margin-top: 6px; }
      #story-ref-card .ref-links { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      #story-ref-card .ref-link { display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 8px;
        background: #ffffff; color: #3b2d54; text-decoration: none; font-size: 12px; font-weight: 600;
        border: 1px solid #cfc2e0; cursor: pointer; transition: background 0.15s ease; }
      #story-ref-card .ref-link:hover { background: #f3ecff; border-color: #9b7fd1; }
      /* 주인공 초상화는 styles_v2.css .portrait-frame 액자에 맞춤 */
      #portrait-frame img[src*="portrait_heroine"] {
        border-radius: 0; object-fit: cover; object-position: center 18%;
        border: 0; box-shadow: none;
      }
      /* 시네마틱 CG 일러스트 오버레이 */
      #story-cg-stage { position: fixed; left: 50%; bottom: 248px; transform: translateX(-50%) scale(0.97);
        z-index: 48; pointer-events: none; opacity: 0; transition: opacity 0.45s ease, transform 0.55s ease;
        max-width: min(84vw, 760px); max-height: min(48vh, 430px); display: flex; flex-direction: column; align-items: center; }
      #story-cg-stage.show { opacity: 1; transform: translateX(-50%) scale(1); }
      #story-cg-stage .cg-frame { position: relative; border-radius: 16px; overflow: hidden;
        border: 2px solid rgba(255, 226, 164, 0.72); box-shadow: 0 22px 54px rgba(10, 12, 24, 0.62);
        background: rgba(14, 18, 30, 0.85); }
      #story-cg-stage img { display: block; max-width: min(82vw, 740px); max-height: min(44vh, 395px);
        width: auto; height: auto; object-fit: contain; }
      #story-cg-stage .cg-cap { margin-top: 8px; padding: 4px 14px; border-radius: 999px;
        background: rgba(18, 22, 38, 0.82); border: 1px solid rgba(255, 224, 158, 0.45);
        color: #ffe8b8; font: 600 12px/1.4 'Pretendard', sans-serif; letter-spacing: 0.02em; }
      /* 「안녕, 파랑」 작업 노트 프로필 & 일러스트 앨범 */
      #story-bars .profile-row { display: flex; align-items: center; gap: 14px; margin-bottom: 16px;
        padding: 12px 15px; border-radius: 18px; background: linear-gradient(135deg, #f5efff 0%, #fff2f7 100%);
        border: 1px solid #e3d7f6; }
      #story-bars .profile-avatar { width: 58px; height: 58px; border-radius: 16px; object-fit: cover; object-position: center 22%;
        border: 2.5px solid #ffffff; box-shadow: 0 4px 12px rgba(125, 100, 204, 0.22); cursor: pointer; flex-shrink: 0; }
      #story-bars .cg-gallery-ttl { margin: 20px 0 10px; font: 700 14.5px/1.4 'Pretendard', sans-serif; color: #352c4a; }
      #story-bars .cg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 10px; }
      #story-bars .cg-card { border-radius: 14px; overflow: hidden; background: #ffffff;
        border: 1.5px solid #e4dcf2; cursor: pointer; transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease; }
      #story-bars .cg-card.unlocked:hover { transform: translateY(-2px); border-color: #a98ee6; box-shadow: 0 8px 18px rgba(125, 100, 204, 0.16); }
      #story-bars .cg-card.locked { cursor: default; opacity: 0.78; }
      #story-bars .cg-thumb { width: 100%; height: 88px; object-fit: cover; display: block; background: #ece6f7; }
      #story-bars .cg-card.locked .cg-thumb { filter: blur(6px) brightness(0.72); }
      #story-bars .cg-label { padding: 7px 8px; font-size: 12px; font-weight: 600; color: #4a3f66; text-align: center; }
      #story-bars .cg-card.locked .cg-label { color: #8c81a6; }
      #story-cg-lightbox { position: fixed; inset: 0; z-index: 95; display: none; align-items: center; justify-content: center;
        flex-direction: column; gap: 12px; background: rgba(8, 10, 18, 0.88); cursor: pointer; padding: 24px; }
      #story-cg-lightbox.open { display: flex; animation: storyFade 0.22s ease; }
      #story-cg-lightbox img { max-width: min(92vw, 1080px); max-height: 80vh; border-radius: 14px;
        border: 2px solid rgba(255, 224, 158, 0.6); box-shadow: 0 24px 60px rgba(0,0,0,0.7); }
      #story-cg-lightbox .lb-cap { color: #ffe8b8; font: 600 14px/1.4 sans-serif; }
      @keyframes storyFade { from { opacity: 0; } to { opacity: 1; } }
    `;
    document.head.appendChild(style);

    // ── 흐릿한 '무난…' 글씨 (소리 없음, 말하는 사람 없음) ─────────────────
    const munanEl = document.createElement('div');
    munanEl.id = 'story-munan';
    munanEl.textContent = '무난…';
    document.body.appendChild(munanEl);
    let munanTimer = null;
    game.showMunan = function () {
      clearTimeout(munanTimer);
      munanEl.style.right = `${4 + Math.random() * 6}vw`;
      munanEl.style.top = `${16 + Math.random() * 14}vh`;
      munanEl.classList.add('show');
      munanTimer = setTimeout(() => munanEl.classList.remove('show'), 1900);
    };

    // ── 소리 (임시 선율) ────────────────────────────────────────────────
    game.playStorySound = function (name) {
      const s = ST.sounds && ST.sounds[name];
      const synth = window.gameSynth;
      if (!s || !synth) return;
      if (synth.ensureContext) synth.ensureContext();
      const beat = 60 / (s.bpm || 90);
      let t = 0;
      if (window.gameBgm && window.gameBgm.duckTemporarily) window.gameBgm.duckTemporarily((s.notes.reduce((a, n) => a + n[1], 0) * beat + 0.8) * 1000);
      s.notes.forEach(([midi, beats], i) => {
        const last = i === s.notes.length - 1;
        if (midi > 0) {
          const dur = last && s.cut ? beats * beat * 0.5 : beats * beat * 0.95;
          setTimeout(() => synth.playPiano(synth.midiToFreq(midi), dur, last && s.cut ? 0.22 : 0.26), t * 1000);
        }
        t += beats * beat;
      });
    };

    // ── 플래그 · 보이기 규칙 ────────────────────────────────────────────
    function setFlagExpr(expr) {
      if (!expr) return;
      const i = expr.indexOf('=');
      if (i < 0) F()[expr] = true;
      else F()[expr.slice(0, i)] = expr.slice(i + 1);
    }
    function visible(it) {
      const f = F();
      if (it.showIf && !f[it.showIf]) return false;
      if (it.hideIf && f[it.hideIf]) return false;
      if (game.seriMode) return !!it.seriOnly;
      if (it.seriOnly) return false;
      return true;
    }
    function poseActive(p) {
      if (!p) return false;
      const f = F();
      if (p.showIf && !f[p.showIf]) return false;
      if (p.hideIf && f[p.hideIf]) return false;
      return true;
    }

    // ── 시네마틱 CG 일러스트 & 앨범 갤러리 ──────────────────────────────
    const STORY_CG_CATALOG = [
      { id: 'piano_sunlight', src: 'assets/cg_piano_sunlight.webp', title: '햇살 속의 피아노' },
      { id: 'studio_night',   src: 'assets/cg_studio_night.webp',   title: '유리 너머의 밤' },
      { id: 'studio_warm',    src: 'assets/cg_studio_warm.webp',    title: '따뜻한 테이크' },
      { id: 'debut_album',    src: 'assets/cg_debut_album.webp',    title: '황금빛 녹음실과 동행' }
    ];
    const CG_BY_ID = Object.fromEntries(STORY_CG_CATALOG.map((c) => [c.id, c]));
    const STORY_CG_BEATS = {
      c2_jam_done:      [{ from: 0, to: 5, id: 'piano_sunlight' }],
      c5_jam_done:      [{ from: 0, to: 4, id: 'piano_sunlight' }],
      c10_jam_done:     [{ from: 10, to: 19, id: 'studio_warm' }],
      d13_cafe_kyuhyun: [
        { from: 6,  to: 11, id: 'studio_night' },
        { from: 12, to: 15, id: 'studio_warm' },
        { from: 16, to: 18, id: 'debut_album' }
      ]
    };
    const cgStageEl = document.createElement('div');
    cgStageEl.id = 'story-cg-stage';
    cgStageEl.innerHTML = '<div class="cg-frame"><img alt=""></div><div class="cg-cap"></div>';
    document.body.appendChild(cgStageEl);
    const cgStageImg = cgStageEl.querySelector('img');
    const cgStageCap = cgStageEl.querySelector('.cg-cap');
    let activeCgId = null;
    function hideStoryCG() {
      activeCgId = null;
      cgStageEl.classList.remove('show');
    }
    function updateStoryCG(ds) {
      if (!ds) { hideStoryCG(); return; }
      const line = ds.lines && ds.lines[ds.index];
      let cgId = line && line.cgId;
      if (!cgId) {
        const beats = STORY_CG_BEATS[ds.id];
        if (beats) {
          const hit = beats.find((b) => ds.index >= b.from && ds.index <= b.to);
          if (hit) cgId = hit.id;
        }
      }
      const cg = cgId && CG_BY_ID[cgId];
      if (!cg) { hideStoryCG(); return; }
      F()['cg_' + cg.id] = true;
      if (activeCgId !== cg.id) {
        activeCgId = cg.id;
        cgStageImg.src = cg.src;
        cgStageImg.alt = cg.title;
        cgStageCap.textContent = `🖼️ ${cg.title}`;
      }
      cgStageEl.classList.add('show');
    }

    const lightboxEl = document.createElement('div');
    lightboxEl.id = 'story-cg-lightbox';
    lightboxEl.innerHTML = '<img alt=""><div class="lb-cap"></div>';
    document.body.appendChild(lightboxEl);
    const lbImg = lightboxEl.querySelector('img');
    const lbCap = lightboxEl.querySelector('.lb-cap');
    function openLightbox(src, title) {
      lbImg.src = src;
      lbImg.alt = title;
      lbCap.textContent = `${title} · 눌러서 닫기`;
      lightboxEl.classList.add('open');
    }
    lightboxEl.addEventListener('click', () => lightboxEl.classList.remove('open'));

    // ── 「안녕, 파랑」 소절 노트 ──────────────────────────────────────────────
    const barsEl = document.createElement('div');
    barsEl.id = 'story-bars';
    document.body.appendChild(barsEl);
    function barsCount() { return ST.bars.filter((b) => F()['bar_' + b.id]).length; }
    game.openBarsNote = function () {
      const f = F();
      const cells = ST.bars.map((b) => {
        const v = f['bar_' + b.id];
        return `<div class="bar ${v ? 'got' : ''}"><div class="c">${b.chapter}</div><div class="n">${v ? b.name : '· · ·'}</div><div class="v">${v ? (typeof v === 'string' ? v : '얻음') : ''}</div></div>`;
      }).join('');
      const cgCards = STORY_CG_CATALOG.map((c) => {
        const unlocked = !!f['cg_' + c.id];
        return `<div class="cg-card ${unlocked ? 'unlocked' : 'locked'}" data-cg="${c.id}"><img class="cg-thumb" src="${c.src}" alt="${unlocked ? c.title : '잠긴 장면'}"><div class="cg-label">${unlocked ? c.title : '🔒 이야기에서 열림'}</div></div>`;
      }).join('');
      const unlockedCount = STORY_CG_CATALOG.filter((c) => f['cg_' + c.id]).length;
      barsEl.innerHTML = `<div class="box">
        <div class="profile-row">
          <img class="profile-avatar" src="assets/cg_heroine_selfie.webp" alt="${game.playerName}" title="눌러서 크게 보기">
          <div>
            <h3>🎼 ${game.playerName}의 「안녕, 파랑」 작업 노트</h3>
            <div class="sub" style="margin-bottom:0">마을마다 한 소절씩. 열한 소절이 모이면 한 곡이 돼요. (${barsCount()}/${ST.bars.length})</div>
          </div>
        </div>
        <div class="grid">${cells}</div>
        <div class="cg-gallery-ttl">🖼️ 기록 앨범 (${unlockedCount}/${STORY_CG_CATALOG.length})</div>
        <div class="cg-grid">${cgCards}</div>
        <button class="hud-btn close">닫기</button>
      </div>`;
      barsEl.classList.add('open');
      barsEl.querySelector('.close').addEventListener('click', () => barsEl.classList.remove('open'));
      barsEl.querySelector('.profile-avatar').addEventListener('click', () => openLightbox('assets/cg_heroine_selfie.webp', `${game.playerName}의 프로필`));
      barsEl.querySelectorAll('.cg-card.unlocked').forEach((card) => {
        card.addEventListener('click', () => {
          const c = CG_BY_ID[card.dataset.cg];
          if (c) openLightbox(c.src, c.title);
        });
      });
    };
    barsEl.addEventListener('click', (e) => { if (e.target === barsEl) barsEl.classList.remove('open'); });
    const medalRow = document.querySelector('#hud-top-right .medal-row');
    if (medalRow) {
      const b = document.createElement('button');
      b.id = 'btn-bars';
      b.className = 'rpg-medal-btn';
      b.title = '작곡 수첩 · 「안녕, 파랑」 (N)';
      b.setAttribute('data-tooltip', '작곡 수첩 (N)');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.5V6.5l10-2v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/></svg>';
      b.addEventListener('click', () => game.openBarsNote());
      medalRow.insertBefore(b, document.getElementById('btn-menu-toggle'));
    }
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'n' || e.repeat || e.metaKey || e.ctrlKey) return;
      const title = document.getElementById('title-screen');
      if (title && title.style.display !== 'none') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (barsEl.classList.contains('open')) { barsEl.classList.remove('open'); return; }
      if (game.dialogueState || game.synthOpen) return;
      game.openBarsNote();
    });

    // ── 세리 산책 일기 카드 ─────────────────────────────────────────────
    const diaryEl = document.createElement('div');
    diaryEl.id = 'story-diary';
    document.body.appendChild(diaryEl);
    let diaryCb = null;
    game.showDiary = function (key, cb) {
      const d = ST.diary[key];
      if (!d) { if (cb) cb(); return; }
      diaryEl.innerHTML = `<div class="paper"><div class="ttl">🐾 ${d.title}</div><div class="txt">${d.text}</div><div class="paw">🐾</div><div class="hint">눌러서 닫기</div></div>`;
      diaryEl.classList.add('open');
      diaryCb = cb || null;
      game._diaryOpen = true;
      F()['diary_' + key] = true;
      game.addNote(`[세리 일기] ${d.text.replace(/\n/g, ' ')}`);
    };
    function closeDiary() {
      if (!diaryEl.classList.contains('open')) return;
      diaryEl.classList.remove('open');
      game._diaryOpen = false;
      const cb = diaryCb; diaryCb = null;
      if (cb) cb();
    }
    diaryEl.addEventListener('click', closeDiary);
    window.addEventListener('keydown', (e) => {
      if (!diaryEl.classList.contains('open')) return;
      const k = e.key.toLowerCase();
      if (k === 'e' || k === 'enter' || k === ' ' || k === 'escape') { e.stopImmediatePropagation(); e.preventDefault(); closeDiary(); }
    }, true);

    // ── 이어지는 일 ─────────────────────────────────────────────────────
    const ACTIONS = {
      startSeriMode() { startSeriMode(); },
      clearLeash() {
        F().p2_hasLeash = false;
        F().p2_leashDone = true;
      },
      gotoStudio1967() {
        stopSeriMode();
        game.loadScene('p_studio_1967', null, true);
      },
      startChase() { startChase(); },
      chaseDone() { game.openDialogue('p5_got'); },
      checkC1Complete() {
        const f = F();
        if (f.bar_c1 && f.c1_ros_done && f.c1_bigmama1 && !f.c1_doorOpen) {
          game.openDialogue('c1_cornet');
        }
      },
      checkC2Complete() {
        const f = F();
        if (f.c2_named && f.c2_listened && !f.c2_doorOpen) {
          game.openDialogue('c2_unlock_c3');
        }
      }
    };
    function runAction(name) {
      if (!name) return;
      if (name.startsWith('diary:')) { game.showDiary(name.slice(6)); return; }
      if (name.startsWith('dlg:')) { game.openDialogue(name.slice(4)); return; }
      if (name.startsWith('toast:')) { game.showToast(name.slice(6)); return; }
      if (name.startsWith('goScene:')) {
        const [scene, xy] = name.slice(8).split('|');
        const [x, y] = (xy || '').split(',').map(Number);
        game.loadScene(scene, isFinite(x) ? { x, y } : null, true);
        return;
      }
      if (name.startsWith('diaryGo:')) {
        // diaryGo:일기키|장면|x,y  — 일기를 처음 볼 때만 보여 주고 다음 장면으로
        const [key, scene, xy] = name.slice(8).split('|');
        const [x, y] = (xy || '').split(',').map(Number);
        const go = () => game.loadScene(scene, isFinite(x) ? { x, y } : null, true);
        if (F()['diary_' + key]) go(); else game.showDiary(key, go);
        return;
      }
      if (name === 'seriToLeave') {
        const sc = game.currentScene;
        if (sc && sc.leavePoint) seriHold = { x: sc.leavePoint.x, y: sc.leavePoint.y };
        return;
      }
      if (ACTIONS[name]) ACTIONS[name]();
    }

    // 세리 조작 모드
    game.seriMode = false;
    let seriCtrl = null;
    function startSeriMode() {
      game.seriMode = true;
      if (game.currentScene && game.currentScene.id === 'studio_d00') { game.seri.x = 800; game.seri.y = 610; }
      seriCtrl = { x: game.seri.x, y: game.seri.y };
      game._seriCtrl = seriCtrl;
      game.setSeriBubble('🐾 !', 2.0);
      game.showToast('🐾 세리 차례! 주인을 깨워 산책을 가자. (WASD로 세리 움직이기 · [E])');
    }
    function stopSeriMode() { game.seriMode = false; seriCtrl = null; }

    // 추격전
    let chase = null;
    function startChase() {
      const sc = game.currentScene;
      if (!sc || !sc.chase) return;
      chase = { i: 0, pts: sc.chase, arrived: false };
      game.setSeriBubble('🐾 (봉투 물고 후다닥!)', 2.6);
      game.showToast('세리를 쫓아가자! 가까이 가면 또 달아나요.');
    }

    // 세리가 문 앞에서 기다리기
    let seriHold = null;

    // 깨어나기 그림 (8칸)
    const poseImg = new Image();
    let poseReady = false;
    poseImg.onload = () => { poseReady = true; };
    poseImg.src = 'assets/story/owner_wake_desk_8.png';
    let wakeAnim = null; // { t0 }

    // ── 장면 들어갈 때 ──────────────────────────────────────────────────
    function onEnter(sc) {
      const f = F();
      chase = null; seriHold = null; wakeAnim = null;
      if (!sc) return;
      if (!sc._allInteractables) sc._allInteractables = sc.interactables.slice();
      if (sc.id === 'studio_d00') {
        if (f.p_asleep && !f.p_played) startSeriMode(); else stopSeriMode();
      } else {
        stopSeriMode();
      }
      if (sc.id === 'p_studio_1967') {
        seriHold = f.p_outside ? null : { x: 1390, y: 640 };
        if (!f.p_woke) {
          if (sc.storyPose) {
            f.p_inWake = true;
            wakeAnim = { t0: now() + 0.6 };
          } else {
            f.p_woke = true;
            setTimeout(() => {
              if (game.currentScene && game.currentScene.id === 'p_studio_1967' && !game.dialogueState) {
                game.openDialogue('p3_wake');
              }
            }, 650);
          }
        }
      }
      if (sc.arrive && !f[sc.arrive.flag]) {
        f[sc.arrive.flag] = true;
        if (sc.arrive.seriTo) seriHold = { x: sc.arrive.seriTo.x, y: sc.arrive.seriTo.y, keep: true };
        setTimeout(() => game.openDialogue(sc.arrive.dialogueId), 1300);
      } else if (sc.leavePoint && sc.interactables && (sc._allInteractables || []).some((it) => it.showIf && f[it.showIf] && it.dialogueId && /leave/.test(it.dialogueId))) {
        seriHold = { x: sc.leavePoint.x, y: sc.leavePoint.y };
      }
      if (sc.id === 'p_london_1967') {
        f.p_outside = true;
        if (f.p_chase && !f.p_gotEnvelope) setTimeout(startChase, 900);
      }
    }

    const origLoad = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      origLoad(sceneId, customSpawn, withFade);
      const sc = window.GAME_SCENES[sceneId];
      if (!sc) return;
      if (!sc._allInteractables) sc._allInteractables = sc.interactables.slice();
      setTimeout(() => onEnter(sc), withFade ? 380 : 0);
    };

    // ── 대화 ────────────────────────────────────────────────────────────
    const origOpen = game.openDialogue.bind(game);
    game.openDialogue = function (id) {
      const r = ST.route && ST.route[id];
      let target = id;
      if (r) {
        const to = r(F());
        if (to) target = to;
      }
      origOpen(target);
    };

    // ── 대화 중 실제 음원 듣기 · 음악사 자료 카드 ───────────────────────
    const dlgPanel = document.getElementById('dialogue-panel');
    const dlgChoices = document.getElementById('dialogue-choices');
    const mediaBar = document.createElement('div');
    mediaBar.id = 'story-media-bar';
    const refCard = document.createElement('div');
    refCard.id = 'story-ref-card';
    if (dlgPanel && dlgChoices) {
      dlgPanel.insertBefore(mediaBar, dlgChoices);
      dlgPanel.insertBefore(refCard, dlgChoices);
    }
    refCard.addEventListener('click', (e) => e.stopPropagation());

    const AUTO_RECORD_KEYWORDS = [
      ['st_louis_blues', /St\.?\s*Louis\s*Blues|세인트\s*루이스\s*블루스/i],
      ['down_by_the_riverside', /Down\s*by\s*the\s*Riverside|강가로\s*내려가|로제타\s*사프/i],
      ['hound_dog', /Hound\s*Dog|하운드\s*독|빅\s*마마\s*손턴/i],
      ['ball_and_chain', /Ball\s*(and|&)\s*Chain|볼\s*앤\s*체인/i],
      ['struttin_with_some_barbecue', /Struttin|바비큐|릴\s*하딘/i],
      ['take_the_a_train', /Take\s*the\s*['"“”]?A['"“”]?\s*Train|A\s*트레인|스트레이혼|엘링턴/i],
      ['st_thomas', /St\.?\s*Thomas/i],
      ['so_what', /So\s*What|Kind\s*of\s*Blue/i],
      ['without_a_song', /Without\s*a\s*Song|The\s*Bridge/i],
      ['whats_going_on', /What'?s\s*Going\s*On/i],
      ['dock_of_the_bay', /Dock\s*of\s*the\s*Bay/i],
      ['superstition', /Superstition|슈퍼스티션|스티비\s*원더/i],
      ['its_too_late', /It'?s\s*Too\s*Late|Tapestry/i],
      ['a_case_of_you', /A\s*Case\s*of\s*You/i],
      ['purple_haze', /Purple\s*Haze/i],
      ['get_back', /Get\s*Back/i],
      ['king_tubby_rockers', /King\s*Tubby|Rockers\s*Uptown/i],
      ['water_no_get_enemy', /Water\s*No\s*Get\s*Enemy/i],
      ['i_feel_love', /I\s*Feel\s*Love/i],
      ['doctor_who_theme', /Doctor\s*Who|닥터\s*후/i],
      ['behind_the_mask', /Behind\s*the\s*Mask|Solid\s*State\s*Survivor/i],
      ['rappers_delight', /Rapper'?s\s*Delight/i],
      ['dont_cry', /Don'?t\s*Cry|Donuts/i],
      ['billie_jean', /Billie\s*Jean|Thriller/i],
      ['when_doves_cry', /When\s*Doves\s*Cry/i],
      ['lag_ja_gale', /Lag\s*Ja\s*Gale|라타\s*망게슈카르/i],
      ['raga_yaman', /Raga\s*Yaman|라비\s*샹카르/i],
      ['miin', /〈미인〉|신중현/i],
      ['i_know', /〈난\s*알아요〉|서태지/i]
    ];

    function findRecordForLine(line) {
      const recs = window.GAME_RECORDS;
      if (!recs || !line) return null;
      if (line.recordId) {
        const hit = recs.find((r) => r.id === line.recordId);
        if (hit) return hit;
      }
      const hay = `${line.text || ''} ${line.addNote || ''}`;
      for (let i = 0; i < AUTO_RECORD_KEYWORDS.length; i++) {
        const [recId, rx] = AUTO_RECORD_KEYWORDS[i];
        if (rx.test(hay)) {
          const hit = recs.find((r) => r.id === recId);
          if (hit) return hit;
        }
      }
      return null;
    }

    function openRecordFromDialogue(rec, startSec) {
      const modal = document.getElementById('records-modal');
      if (modal) modal.classList.add('open');
      if (window.gameTurntable && typeof window.gameTurntable.playRecord === 'function') {
        window.gameTurntable.playRecord(rec, startSec || 0);
      }
    }

    function renderMediaAttachments(line) {
      mediaBar.innerHTML = '';
      mediaBar.classList.remove('show');
      refCard.innerHTML = '';
      refCard.classList.remove('open');
      const rec = findRecordForLine(line);
      if (!rec) return;

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'story-media-btn';
      playBtn.textContent = `🎧 원곡 듣기 · ${rec.title}`;
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openRecordFromDialogue(rec, 0);
      });

      const refBtn = document.createElement('button');
      refBtn.type = 'button';
      refBtn.className = 'story-media-btn secondary';
      refBtn.textContent = '📖 실제 음악사 자료';
      refBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        refCard.classList.toggle('open');
      });

      mediaBar.appendChild(playBtn);
      mediaBar.appendChild(refBtn);
      mediaBar.classList.add('show');

      const cuesHtml = (rec.cues || []).map((c, idx) =>
        `<button type="button" class="ref-link" data-cue-idx="${idx}">⏭ ${c.label}</button>`
      ).join('');
      const ytMusicUrl = `https://music.youtube.com/watch?v=${encodeURIComponent(rec.youtubeId)}`;
      const thumbUrl = rec.youtubeId ? `https://i.ytimg.com/vi/${encodeURIComponent(rec.youtubeId)}/hqdefault.jpg` : '';
      refCard.innerHTML = `
        <div class="ref-layout">
          <div class="ref-cover-wrap">
            ${thumbUrl
              ? `<img class="ref-cover-img" src="${thumbUrl}" alt="${rec.title} 공식 커버" loading="lazy" referrerpolicy="no-referrer">`
              : '<span style="font-size:24px">💿</span>'}
          </div>
          <div class="ref-body">
            <div class="ref-meta">${rec.townCode} · ${rec.townName} · ${rec.year}</div>
            <div class="ref-title">${rec.artist} — ${rec.title}</div>
            <div class="ref-point">💡 <b>청취 포인트:</b> ${rec.point}</div>
            <div class="ref-links">
              ${cuesHtml}
              <a class="ref-link" href="${ytMusicUrl}" target="_blank" rel="noopener">🎵 YouTube Music 열기</a>
            </div>
            <div class="ref-credit">출처: YouTube Music 공식 아트워크 · 실제 발매 음원</div>
          </div>
        </div>
      `;
      const refImg = refCard.querySelector('.ref-cover-img');
      if (refImg) {
        refImg.addEventListener('error', () => {
          refImg.replaceWith(Object.assign(document.createElement('span'), { style: 'font-size:24px', textContent: '💿' }));
        });
      }
      refCard.querySelectorAll('[data-cue-idx]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const c = rec.cues[Number(btn.dataset.cueIdx)];
          openRecordFromDialogue(rec, c ? c.sec : 0);
        });
      });
    }

    const origRender = game.renderDialogueLine.bind(game);
    game.renderDialogueLine = function () {
      origRender();
      const ds = this.dialogueState;
      const line = ds && ds.lines[ds.index];
      if (!line) {
        mediaBar.classList.remove('show');
        refCard.classList.remove('open');
        hideStoryCG();
        return;
      }
      updateStoryCG(ds);
      renderMediaAttachments(line);
      if (line.munan) setTimeout(() => game.showMunan(), 500);
      // ✎ 표시 처음 볼 때 한 번만 설명
      if (/✎/.test(line.speaker || '') && !F().seen_pen) {
        F().seen_pen = true;
        setTimeout(() => game.showToast('✎ 표시는 실제 기록에 상상을 더한 게임 속 장면이에요.'), 600);
      }
      if (line.onShow === 'playSanchaek4') setTimeout(() => game.playStorySound('sanchaek4'), 250);
      if (line.onShow === 'playStLouis') setTimeout(() => game.playStorySound('stlouis'), 250);
      if (typeof line.onShow === 'string' && line.onShow.startsWith('sound:')) setTimeout(() => game.playStorySound(line.onShow.slice(6)), 250);
      if (typeof line.onShow === 'string' && line.onShow.startsWith('barGained:')) {
        const b = ST.bars.find((x) => x.id === line.onShow.slice(10));
        if (b) setTimeout(() => game.showToast(`🎼 「안녕, 파랑」에 소절이 생겼어요 — ${b.chapter} · ${b.name} (${barsCount()}/${ST.bars.length}) · N으로 보기`), 400);
      }
      if (typeof line.onShow === 'string' && line.onShow.startsWith('toast:')) {
        setTimeout(() => game.showToast(line.onShow.slice(6)), 350);
      }
      if (typeof line.onShow === 'string' && line.onShow.startsWith('studyUnlocked:')) {
        const sid = line.onShow.slice(14);
        if (sid && !F()['toast_study_' + sid]) {
          F()['toast_study_' + sid] = true;
          const card = Array.isArray(window.MUSIC_STUDY_CARDS) ? window.MUSIC_STUDY_CARDS.find((c) => c.id === sid) : null;
          const title = card ? `「${card.title}」` : '새 정리 카드';
          setTimeout(() => game.showToast(`🎓 음악사 공부 수첩에 ${title}가 쌓였어요! (수첩 → 🎓 음악사 공부)`), 450);
        }
      }
      if (line.choices) {
        const btns = document.querySelectorAll('#dialogue-choices .choice-btn');
        line.choices.forEach((ch, i) => {
          const btn = btns[i];
          if (!btn || (!ch.setFlag && !ch.sound)) return;
          btn.addEventListener('click', () => {
            if (ch.setFlag) setFlagExpr(ch.setFlag);
            if (ch.sound) game.playStorySound(ch.sound);
          }, { capture: true });
        });
      }
    };

    const origAdvance = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      const id = this.dialogueState && this.dialogueState.id;
      origAdvance();
      if (!this.dialogueState) hideStoryCG();
      if (id && !this.dialogueState && ST.onEnd && ST.onEnd[id]) {
        const act = ST.onEnd[id];
        setTimeout(() => runAction(act), 120);
      }
    };

    // E 키·탭 막기: 일기 카드가 열려 있을 때
    const origTry = game.tryInteract.bind(game);
    game.tryInteract = function () {
      if (this._diaryOpen) return;
      origTry();
    };

    // ── 매 프레임 ───────────────────────────────────────────────────────
    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      const sc = this.currentScene;
      if (!sc) return origUpdate(dt);
      if (!sc._allInteractables) sc._allInteractables = sc.interactables.slice();
      sc.interactables = sc._allInteractables.filter(visible);
      const fl = F();
      sc.interactables.forEach((it) => {
        if (it && it.unlockFlag) {
          const opened = !!fl[it.unlockFlag];
          if (opened && it.openPrompt) it.prompt = it.openPrompt;
          else if (!opened && it.lockedPrompt) it.prompt = it.lockedPrompt;
        }
        if (it && it.id === 'p2_owner') {
          it.prompt = fl.p2_hasLeash ? '🐾 [E] 빨간 리드줄 주인에게 가져다 주기' : '🐾 [E] 주인 깨우기';
        }
      });

      // 깨어나는 중엔 움직이지 않음
      const freeze = !!wakeAnim || this._diaryOpen;
      const keysBackup = freeze ? this.keys : null;
      if (freeze) this.keys = {};

      let deskPos = null;
      if (this.seriMode && seriCtrl) {
        deskPos = { x: this.player.x, y: this.player.y, f: this.player.facing };
        this.player.x = seriCtrl.x; this.player.y = seriCtrl.y;
      }
      const seriBefore = { x: this.seri.x, y: this.seri.y };

      origUpdate(dt);

      if (freeze) this.keys = keysBackup;

      if (this.seriMode && seriCtrl) {
        // 움직인 '주인' 자리 = 세리 자리
        const mx = this.player.x - seriCtrl.x; const my = this.player.y - seriCtrl.y;
        seriCtrl.x = this.player.x; seriCtrl.y = this.player.y;
        this.seri.x = seriCtrl.x; this.seri.y = seriCtrl.y;
        if (Math.abs(mx) > 0.01) this.seri.facing = mx > 0 ? 1 : -1;
        if (Math.hypot(mx, my) > 0.01) this.seri.walkPhase += dt * 11;
        this.seri.comfortMode = false;
        this.player.x = deskPos.x; this.player.y = deskPos.y; this.player.facing = deskPos.f;
        this.player.idleTime = 0;
      } else if (chase) {
        const p = chase.pts[chase.i];
        const dx = p.x - seriBefore.x; const dy = p.y - seriBefore.y; const d = Math.hypot(dx, dy);
        const sp = 330 * dt;
        if (d > 6) {
          this.seri.x = seriBefore.x + (dx / d) * Math.min(d, sp);
          this.seri.y = seriBefore.y + (dy / d) * Math.min(d, sp);
          this.seri.facing = dx >= 0 ? 1 : -1;
          this.seri.walkPhase += dt * 16;
        } else {
          this.seri.x = p.x; this.seri.y = p.y;
          if (Math.hypot(this.player.x - p.x, this.player.y - p.y) < 190 && !this.dialogueState) {
            chase.i += 1;
            if (chase.i >= chase.pts.length) {
              chase = null;
              runAction('chaseDone');
            } else {
              const lines = ['🐾 (빗물 웅덩이 첨벙!)', '🐾 (전화 부스 뒤로 쏙!)', '🐾 (계단 아래까지 후다닥!)'];
              this.setSeriBubble(lines[(chase.i - 1) % lines.length], 2.2);
            }
          } else if (this.seri.bubbleTimer <= 0) {
            this.setSeriBubble('🐾 (봉투 물고 꼬리 붕붕)', 1.6);
          }
        }
      } else if (seriHold) {
        const hx = seriHold.x - seriBefore.x; const hy = seriHold.y - seriBefore.y; const hd = Math.hypot(hx, hy);
        if (hd > 4) {
          const step = Math.min(hd, 380 * dt);
          this.seri.x = seriBefore.x + (hx / hd) * step;
          this.seri.y = seriBefore.y + (hy / hd) * step;
          this.seri.facing = hx >= 0 ? 1 : -1;
          this.seri.walkPhase += dt * 15;
        } else {
          this.seri.x = seriHold.x; this.seri.y = seriHold.y;
        }
        if (!this.dialogueState && Math.hypot(this.player.x - seriHold.x, this.player.y - seriHold.y) < 170) seriHold = null;
      }

      // 깨어나기 8칸 → 끝나면 일어서서 대화
      if (wakeAnim && now() - wakeAnim.t0 > 2.6) {
        wakeAnim = null;
        F().p_inWake = false;
        F().p_woke = true;
        setTimeout(() => game.openDialogue('p3_wake'), 250);
      }
    };

    // ── 그리기: 장면별 크기 · 특수 자세 ─────────────────────────────────
    const origDraw = game.drawCharacterSprite.bind(game);
    game.drawCharacterSprite = function (ctx, x, y, facing, phase, type, color, label, cameoOutfit) {
      const sc = this.currentScene;
      if (type === 'heroine' && sc && sc.storyPose && (poseActive(sc.storyPose) || (this.seriMode && sc.id === 'studio_d00')) && poseReady) {
        const p = sc.storyPose;
        let fr = typeof p.frame === 'number' ? p.frame : 0;
        if (p.frame === 'anim') {
          const k = wakeAnim ? Math.max(0, now() - wakeAnim.t0) / 2.4 : 1;
          fr = Math.max(0, Math.min(7, Math.floor(k * 8)));
        }
        const fw = poseImg.width / 8; const fh = poseImg.height;
        const h = p.h; const w = h * (fw / fh);
        const breathe = 1 + Math.sin(now() * 1.6) * 0.012;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(1, breathe);
        ctx.drawImage(poseImg, fr * fw, 0, fw, fh, -w / 2, -h, w, h);
        ctx.restore();
        if (sc.id === 'studio_d00' && this.seriMode) this.drawSpeechPill(ctx, p.x + 40, p.y - h - 6, 'z z z', 'rgba(28,24,40,0.7)', '#d9d4ff');
        return;
      }
      let k = (sc && sc.spriteScale) || 1;
      // 원근: 화면 앞(아래)으로 올수록 크게. depth = { horizon, refY, refH, baseH } (월드 좌표, 사람 키 px)
      const dp = sc && sc.depth;
      if (dp) k *= Math.min(2.6, Math.max(0.4, (dp.refH * (y - dp.horizon)) / ((dp.refY - dp.horizon) * (dp.baseH || 135))));
      if (dp && type === 'seri') k *= dp.seri || 0.78; // 진돗개 머리끝 ≈ 사람 키의 40%
      if (k && k !== 1) {
        ctx.save();
        ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
        origDraw(ctx, x, y, facing, phase, type, color, label, cameoOutfit);
        ctx.restore();
        return;
      }
      return origDraw(ctx, x, y, facing, phase, type, color, label, cameoOutfit);
    };

    // 처음 들어온 장면에도 규칙 적용
    if (game.currentScene) onEnter(game.currentScene);
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 0));
  else setTimeout(install, 0);
})();
