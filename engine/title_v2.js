// 타이틀 화면 (12-14 새 디자인) 동작
// - assets/title_bg.(webp|png|jpg) 가 있으면 전체 배경으로 쓰고, 없으면 CSS 밤하늘 + 주인·세리 그림
// - '새로운 여정'을 처음 누르면 이름 칸이 열리고, 한 번 더 누르면 시작 (game.js 시작 처리는 그대로)
// - 설정: 배경음악·타이핑 소리 켜고 끄기, 조작 안내
(function () {
  function install() {
    const title = document.getElementById('title-screen');
    if (!title || title._v2) return;
    title._v2 = true;

    // ── 배경 그림 찾기 ───────────────────────────────────────────
    const art = title.querySelector('.ts-art');
    const tries = ['assets/title_bg.webp', 'assets/title_bg.png', 'assets/title_bg.jpg', 'assets/title_bg.jpeg'];
    (function next(i) {
      if (i >= tries.length) return;
      const im = new Image();
      im.onload = () => { art.style.backgroundImage = `url("${tries[i]}")`; title.classList.add('has-art'); };
      im.onerror = () => next(i + 1);
      im.src = tries[i];
    })(0);

    // ── 꽃잎 ─────────────────────────────────────────────────────
    const petals = title.querySelector('.ts-petals');
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('i');
      const size = 7 + Math.random() * 9;
      p.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size * 0.78}px;animation-duration:${9 + Math.random() * 9}s,${3 + Math.random() * 3}s;animation-delay:${-Math.random() * 18}s,${-Math.random() * 3}s;opacity:${0.55 + Math.random() * 0.4}`;
      petals.appendChild(p);
    }

    // ── 이름 단계 ────────────────────────────────────────────────
    const start = document.getElementById('start-game-btn');
    const nameGroup = document.getElementById('ts-name-group');
    const input = document.getElementById('player-name-input');
    const startLabel = start.innerHTML;
    // 조상(title)에서 capture 로 먼저 받아, 이름 칸이 닫혀 있으면 열기만 함
    title.addEventListener('click', (e) => {
      if (!start.contains(e.target)) return;
      if (!nameGroup.classList.contains('open')) {
        e.stopPropagation(); e.preventDefault();
        nameGroup.classList.add('open');
        title.classList.add('naming');
        start.innerHTML = '<span class="ts-play">▶</span> 이 이름으로 시작';
        setTimeout(() => { input.focus(); input.select(); }, 60);
      }
    }, true);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') start.click(); if (e.key === 'Escape') closeName(); });
    function closeName() {
      nameGroup.classList.remove('open'); title.classList.remove('naming'); start.innerHTML = startLabel;
    }

    // ── 설정 ─────────────────────────────────────────────────────
    const panel = document.getElementById('ts-settings');
    const open = () => { panel.classList.add('open'); syncOpts(); };
    const close = () => panel.classList.remove('open');
    document.getElementById('ts-settings-btn').addEventListener('click', open);
    document.getElementById('ts-settings-open').addEventListener('click', open);
    document.getElementById('ts-settings-close').addEventListener('click', close);
    panel.addEventListener('click', (e) => { if (e.target === panel) close(); });

    const bgmBtn = () => document.getElementById('bgm-toggle-btn');
    const bgmPlaying = () => { const b = bgmBtn(); return !!(b && /⏸|❚❚|일시/.test(b.textContent)); };
    const typeBtn = () => Array.from(document.querySelectorAll('button')).find((b) => /타이핑 소리/.test(b.textContent) && !b.closest('#title-screen'));
    function syncOpts() {
      document.getElementById('ts-opt-bgm').textContent = bgmPlaying() ? '켜짐' : '꺼짐';
      document.getElementById('ts-opt-bgm').classList.toggle('on', bgmPlaying());
      const tb = typeBtn();
      const typeOn = !tb || /켜짐/.test(tb.textContent);
      document.getElementById('ts-opt-type').textContent = typeOn ? '켜짐' : '꺼짐';
      document.getElementById('ts-opt-type').classList.toggle('on', typeOn);
      document.getElementById('ts-bgm-btn').classList.toggle('on', bgmPlaying());
    }
    const toggleBgm = () => { const b = bgmBtn(); if (b) b.click(); setTimeout(syncOpts, 120); };
    document.getElementById('ts-opt-bgm').addEventListener('click', toggleBgm);
    document.getElementById('ts-bgm-btn').addEventListener('click', toggleBgm);
    document.getElementById('ts-opt-type').addEventListener('click', () => { const tb = typeBtn(); if (tb) tb.click(); setTimeout(syncOpts, 60); });

    // 타이틀에서 누른 키가 게임으로 새지 않게
    title.addEventListener('keydown', (e) => e.stopPropagation());
    setTimeout(syncOpts, 300);
  }
  // HUD 의 장소·퀘스트 글에서 제작 코드(C1 ·, D00:, X2 · 등) 걷기
  function cleanHud() {
    const strip = (el) => {
      if (!el) return;
      const fix = () => {
        const t = el.textContent;
        const n = t.replace(/^\s*(?:C\d{1,2}|X\d|D\d{2}|P\d)\s*[·:]\s*/, '');
        if (n !== t) el.textContent = n;
      };
      fix();
      new MutationObserver(fix).observe(el, { childList: true, characterData: true, subtree: true });
    };
    ['hud-loc-title', 'hud-loc-sub', 'hud-quest-text'].forEach((id) => strip(document.getElementById(id)));
  }
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => { install(); cleanHud(); }, 0));
})();
