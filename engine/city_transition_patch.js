// 《우리 주인 데뷔시키기》 도시 이동 로딩 애니메이션 & 도착 오프닝 배너 패치
// - 다른 도시(C1~C10, X1~X2, 1967 런던 등)로 이동할 때만 부드러운 이동 애니메이션을 재생
// - 같은 도시 안 실내/야외 출입은 빠른 기본 페이드 그대로 유지
// - 도착 직후 도시 이름 · 시대 · 한 줄 소개글이 담긴 JRPG 오프닝 배너 표시

(function attachCityTransitionPatch() {
  const CITY_INTROS = {
    p_london_1967: {
      code: 'PROLOGUE',
      name: '1967년 런던 거리',
      era: '1967 · 비 오는 골목과 작은 홀',
      tagline: '빗방울 소리 너머, 아직 이름을 얻기 전의 멜로디가 골목을 적시고 있다.',
      theme: '#6e7fa8'
    },
    roots_d01: {
      code: 'C1',
      name: '뿌리의 교차로',
      era: '1920s~50s · 블루스 · 가스펠 · 로큰롤',
      tagline: '남부의 한숨과 교회의 손뼉 소리가 전기 기타를 만나 첫 뿌리를 내린 교차로.',
      theme: '#d98a4e'
    },
    harbor_d02: {
      code: 'C2',
      name: '푸른 항구',
      era: '1920s~50s · 뉴올리언스 · 스윙 · 빅밴드',
      tagline: '바닷바람을 타고 나팔 소리와 스윙 리듬이 번져 가는 항구 도시.',
      theme: '#3e92cc'
    },
    ny_street_1959: {
      code: 'C3',
      name: '즉흥의 정원',
      era: '1945~65 · 뉴욕 모던 재즈 · 브라질 광장',
      tagline: '다리 위 강바람과 반지하 클럽의 쉼표 사이에서 즉흥이 꽃피는 1959년 뉴욕.',
      theme: '#c98a3c'
    },
    market_c4: {
      code: 'C4',
      name: '레코드 시장',
      era: '1954~70s · 디트로이트 모타운 · 멤피스 스택스',
      tagline: '진심 어린 소울과 단단한 그루브가 45 RPM 판에 새겨지는 시장 거리.',
      theme: '#5da271'
    },
    wind_c5: {
      code: 'C5',
      name: '바람언덕',
      era: '1940~71 · 포크 · 싱어송라이터',
      tagline: '남의 노래 대신 내 일기장을 펼쳐 첫 가사를 적게 되는 잔잔한 언덕.',
      theme: '#6ea87a'
    },
    electric_c6: {
      code: 'C6',
      name: '전깃불거리',
      era: '1963~77 · 록 · 스튜디오 실험 · 지하 공연장',
      tagline: '앰프의 거친 울림마저 소리의 우주로 바뀌는 뜨거운 밤의 거리.',
      theme: '#e06d53'
    },
    global_c7: {
      code: 'C7',
      name: '리듬 교역항',
      era: '1950s~90s · 킹스턴 · 라고스 · 아바나 · 바이아',
      tagline: '바다를 건너온 엇박과 에코가 콘솔 위에서 새로운 리듬이 되는 항구.',
      theme: '#e89f3c'
    },
    light_c8: {
      code: 'C8',
      name: '빛의 공방',
      era: '1963~90s · 전자음악 · 신시사이저 · 디스코',
      tagline: '테이프 가위질에서 출발한 전자음이 춤추는 빛의 물결이 되는 공방.',
      theme: '#7b6fd6'
    },
    hiphop_c9: {
      code: 'C9',
      name: '비트 야드',
      era: '1973~2000 · 브롱크스 힙합 · 네오소울',
      tagline: '두 대의 턴테이블이 멈추지 않는 브레이크비트를 돌려 내는 거리의 광장.',
      theme: '#d65a31'
    },
    pop_c10: {
      code: 'C10',
      name: '별빛 방송도시',
      era: '1982~2019 · LA · 팝 프로덕션',
      tagline: '수많은 시대의 소리가 하나로 모여 첫 정식 무대의 불을 밝히는 도시.',
      theme: '#5688e8'
    },
    echo_x1: {
      code: 'X1',
      name: '메아리역',
      era: '1950s~90s · 카이로 · 베이루트 · 인도 · 파키스탄',
      tagline: '피아노 열두 음 바깥의 미세한 울림과 선율이 플랫폼에 번지는 역.',
      theme: '#b56576'
    },
    eastasia_x2: {
      code: 'X2',
      name: '동아시아 레코드 거리',
      era: '1961~2017 · 도쿄 · 서울 음악사',
      tagline: '동아시아의 밤거리 감수성과 우리말의 리듬이 세계로 뻗어 가는 골목.',
      theme: '#e07a9a'
    }
  };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function getCityMeta(sceneId) {
    const sc = window.GAME_SCENES && window.GAME_SCENES[sceneId];
    if (!sc) return null;
    if (CITY_INTROS[sceneId]) return CITY_INTROS[sceneId];
    const cat = (window.GAME_TOWNS_CATALOG || []).find((t) => t.sceneId === sceneId);
    if (!cat) return null;
    return {
      code: cat.code,
      name: cat.name,
      era: cat.era,
      tagline: (cat.summary || '').split('·')[0].trim(),
      theme: cat.theme || '#b8925a'
    };
  }

  function getOriginLabel(prevSceneId) {
    if (!prevSceneId) return { code: 'START', name: '출발' };
    if (prevSceneId === 'studio_d00') return { code: 'D00', name: '작업실' };
    if (prevSceneId === 'p_studio_1967') return { code: '1967', name: '런던 작업실' };
    if (CITY_INTROS[prevSceneId]) return { code: CITY_INTROS[prevSceneId].code, name: CITY_INTROS[prevSceneId].name };
    const sc = window.GAME_SCENES && window.GAME_SCENES[prevSceneId];
    if (sc && sc.townId) {
      const cat = (window.GAME_TOWNS_CATALOG || []).find((t) => t.id === sc.townId);
      if (cat) return { code: cat.code, name: cat.name };
    }
    return { code: 'PLAY', name: '이전 장소' };
  }

  function injectStyles() {
    if (document.getElementById('city-transition-styles')) return;
    const st = document.createElement('style');
    st.id = 'city-transition-styles';
    st.textContent = `
      #city-travel-overlay {
        position: fixed;
        inset: 0;
        z-index: 120;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        pointer-events: none;
        background:
          radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--ct-theme, #8e78c8) 28%, #1d172c) 0%, #141020 68%, #0c0914 100%);
        transition: opacity 0.36s ease;
        font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      #city-travel-overlay.open {
        opacity: 1;
        pointer-events: auto;
      }
      .ct-card {
        width: min(460px, 88vw);
        padding: 34px 28px 28px;
        border-radius: 22px;
        text-align: center;
        background: rgba(255, 251, 244, 0.06);
        border: 1px solid rgba(255, 232, 186, 0.24);
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: #fff9ee;
        transform: translateY(10px) scale(0.97);
        transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #city-travel-overlay.open .ct-card {
        transform: translateY(0) scale(1);
      }
      .ct-vinyl-wrap {
        position: relative;
        width: 78px;
        height: 78px;
        margin: 0 auto 18px;
      }
      .ct-vinyl {
        width: 78px;
        height: 78px;
        border-radius: 50%;
        background:
          radial-gradient(circle, var(--ct-theme, #d98a4e) 0 19%, #fff8eb 19.5% 23%, #1b1724 23.5% 100%);
        box-shadow: 0 0 0 2px rgba(255, 228, 168, 0.35), 0 10px 26px rgba(0, 0, 0, 0.42);
        animation: ctSpin 2.4s linear infinite;
        position: relative;
      }
      .ct-vinyl::before {
        content: '';
        position: absolute;
        inset: 10px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.12);
      }
      .ct-vinyl::after {
        content: '♪';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 16px;
        font-weight: 700;
        color: #1c1526;
      }
      @keyframes ctSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .ct-kicker {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.18em;
        color: rgba(255, 224, 158, 0.88);
        text-transform: uppercase;
        margin-bottom: 10px;
      }
      .ct-route {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        margin-bottom: 16px;
      }
      .ct-node {
        min-width: 78px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .ct-node-code {
        font-family: 'Cormorant Garamond', Georgia, serif;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.08em;
        color: rgba(255, 226, 168, 0.82);
      }
      .ct-node-name {
        font-size: 12px;
        font-weight: 600;
        color: rgba(255, 248, 236, 0.78);
        white-space: nowrap;
      }
      .ct-node.dest .ct-node-name {
        color: #ffffff;
        font-weight: 700;
      }
      .ct-track {
        position: relative;
        flex: 1;
        max-width: 140px;
        height: 2px;
        background: rgba(255, 232, 186, 0.24);
        border-radius: 99px;
        overflow: visible;
      }
      .ct-track-fill {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        width: 0%;
        border-radius: 99px;
        background: linear-gradient(90deg, rgba(255, 224, 158, 0.55), var(--ct-theme, #f0c272));
        transition: width 1.15s cubic-bezier(0.32, 0.72, 0.25, 1);
      }
      .ct-traveler {
        position: absolute;
        top: 50%;
        left: 0%;
        transform: translate(-50%, -50%);
        font-size: 13px;
        color: #fff6dc;
        text-shadow: 0 0 10px var(--ct-theme, #f0c272);
        transition: left 1.15s cubic-bezier(0.32, 0.72, 0.25, 1);
      }
      #city-travel-overlay.moving .ct-track-fill { width: 100%; }
      #city-travel-overlay.moving .ct-traveler { left: 100%; }
      .ct-dest-title {
        font-family: 'Gowun Batang', 'Noto Serif KR', serif;
        font-size: clamp(24px, 5vw, 31px);
        font-weight: 700;
        letter-spacing: 0.04em;
        color: #fffdf8;
        margin: 0 0 6px;
        text-shadow: 0 2px 16px rgba(0, 0, 0, 0.35);
      }
      .ct-dest-era {
        font-size: 12.5px;
        color: rgba(240, 226, 206, 0.85);
        margin-bottom: 18px;
      }
      .ct-bar {
        width: 100%;
        height: 3px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
      }
      .ct-bar > i {
        display: block;
        height: 100%;
        width: 0%;
        border-radius: 99px;
        background: linear-gradient(90deg, rgba(255, 232, 180, 0.8), var(--ct-theme, #e6b25c));
        transition: width 1.15s cubic-bezier(0.3, 0.75, 0.3, 1);
      }
      #city-travel-overlay.moving .ct-bar > i { width: 100%; }
      .ct-skip-hint {
        margin-top: 12px;
        font-size: 11px;
        color: rgba(255, 240, 214, 0.48);
      }

      /* 도착 오프닝 배너 */
      #city-arrival-banner {
        position: fixed;
        top: min(21vh, 155px);
        left: 50%;
        transform: translateX(-50%) translateY(14px);
        z-index: 90;
        width: min(560px, 90vw);
        padding: 18px 28px 19px;
        text-align: center;
        pointer-events: none;
        opacity: 0;
        border-radius: 16px;
        background: linear-gradient(180deg, rgba(22, 17, 36, 0.72) 0%, rgba(28, 22, 46, 0.62) 100%);
        border-top: 1px solid rgba(244, 214, 156, 0.62);
        border-bottom: 1px solid rgba(244, 214, 156, 0.62);
        box-shadow: 0 18px 46px rgba(10, 7, 20, 0.38);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        transition: opacity 0.48s ease, transform 0.56s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #city-arrival-banner.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #city-arrival-banner.hide {
        opacity: 0;
        transform: translateX(-50%) translateY(-10px);
      }
      .ca-kicker {
        font-family: 'Cormorant Garamond', 'Pretendard', serif;
        font-size: 12.5px;
        font-weight: 600;
        letter-spacing: 0.14em;
        color: #f6d591;
        margin-bottom: 4px;
      }
      .ca-title {
        font-family: 'Gowun Batang', 'Noto Serif KR', serif;
        font-size: clamp(26px, 5.4vw, 36px);
        font-weight: 700;
        letter-spacing: 0.06em;
        color: #fffdf8;
        margin: 0 0 8px;
        text-shadow: 0 2px 14px rgba(0, 0, 0, 0.42);
      }
      .ca-line {
        width: 58px;
        height: 1px;
        margin: 0 auto 10px;
        background: linear-gradient(90deg, transparent, var(--ca-theme, #f2cf88), transparent);
      }
      .ca-tagline {
        font-family: 'Gowun Batang', 'Pretendard', serif;
        font-size: clamp(13px, 2.5vw, 15px);
        line-height: 1.55;
        color: rgba(255, 248, 236, 0.94);
        word-break: keep-all;
      }
      @media (max-width: 600px) {
        .ct-card { padding: 26px 18px 22px; }
        .ct-node { min-width: 62px; }
        #city-arrival-banner { top: 18vh; padding: 14px 18px 15px; }
      }
    `;
    document.head.appendChild(st);
  }

  function ensureOverlays() {
    let travel = document.getElementById('city-travel-overlay');
    if (!travel) {
      travel = document.createElement('div');
      travel.id = 'city-travel-overlay';
      travel.setAttribute('aria-live', 'polite');
      document.body.appendChild(travel);
    }
    let arrival = document.getElementById('city-arrival-banner');
    if (!arrival) {
      arrival = document.createElement('div');
      arrival.id = 'city-arrival-banner';
      arrival.setAttribute('aria-live', 'polite');
      document.body.appendChild(arrival);
    }
    return { travel, arrival };
  }

  function playArrivalChime() {
    try {
      const bgm = window.gameBgm;
      if (bgm && bgm.isMuted) return;
      const synth = window.gameSynth;
      if (!synth || typeof synth.playPiano !== 'function') return;
      if (typeof synth.ensureContext === 'function') synth.ensureContext();
      const freqs = [261.63, 329.63, 392.0, 493.88, 587.33];
      freqs.forEach((f, idx) => {
        setTimeout(() => {
          try { synth.playPiano(f, 0.9, 0.08); } catch (e) {}
        }, idx * 85);
      });
    } catch (e) {}
  }

  function waitForSceneImage(game, sceneId, timeoutMs = 1500) {
    return new Promise((resolve) => {
      const sc = window.GAME_SCENES && window.GAME_SCENES[sceneId];
      if (!sc || !sc.bgImage) return resolve();
      const existing = game.sceneImages && game.sceneImages[sceneId];
      if (existing && existing.complete && existing.naturalWidth > 0) return resolve();
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      const timer = setTimeout(finish, timeoutMs);
      const img = new Image();
      img.onload = () => {
        clearTimeout(timer);
        if (game.sceneImages) game.sceneImages[sceneId] = img;
        finish();
      };
      img.onerror = () => { clearTimeout(timer); finish(); };
      img.src = sc.bgImage;
    });
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._cityTransitionInstalled) return;
    game._cityTransitionInstalled = true;
    injectStyles();
    const { travel, arrival } = ensureOverlays();

    let arrivalHideTimer = null;
    let arrivalClearTimer = null;
    let travelActive = false;

    function showArrivalBanner(meta) {
      if (!meta) return;
      clearTimeout(arrivalHideTimer);
      clearTimeout(arrivalClearTimer);
      arrival.style.setProperty('--ca-theme', meta.theme || '#f2cf88');
      arrival.innerHTML = `
        <div class="ca-kicker">✦ ${esc(meta.code)} · ${esc(meta.era)}</div>
        <h2 class="ca-title">${esc(meta.name)}</h2>
        <div class="ca-line"></div>
        <div class="ca-tagline">${esc(meta.tagline)}</div>
      `;
      arrival.classList.remove('hide', 'show');
      void arrival.offsetWidth;
      arrival.classList.add('show');
      playArrivalChime();

      arrivalHideTimer = setTimeout(() => {
        arrival.classList.remove('show');
        arrival.classList.add('hide');
        arrivalClearTimer = setTimeout(() => arrival.classList.remove('hide'), 520);
      }, 3000);
    }

    function runTravelTransition(fromSceneId, toSceneId, customSpawn, origLoad) {
      const meta = getCityMeta(toSceneId);
      const origin = getOriginLabel(fromSceneId);
      if (!meta) {
        origLoad(toSceneId, customSpawn, true);
        return;
      }

      travelActive = true;
      travel.style.setProperty('--ct-theme', meta.theme || '#b8925a');
      travel.innerHTML = `
        <div class="ct-card">
          <div class="ct-vinyl-wrap">
            <div class="ct-vinyl"></div>
          </div>
          <div class="ct-kicker">Traveling Through Music History</div>
          <div class="ct-route">
            <div class="ct-node">
              <span class="ct-node-code">${esc(origin.code)}</span>
              <span class="ct-node-name">${esc(origin.name)}</span>
            </div>
            <div class="ct-track">
              <div class="ct-track-fill"></div>
              <span class="ct-traveler" aria-hidden="true">♪</span>
            </div>
            <div class="ct-node dest">
              <span class="ct-node-code">${esc(meta.code)}</span>
              <span class="ct-node-name">${esc(meta.name)}</span>
            </div>
          </div>
          <h2 class="ct-dest-title">${esc(meta.name)}</h2>
          <div class="ct-dest-era">${esc(meta.era)}</div>
          <div class="ct-bar"><i></i></div>
          <div class="ct-skip-hint">화면을 눌러 바로 도착할 수 있어요</div>
        </div>
      `;

      travel.classList.remove('moving');
      travel.classList.add('open');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => travel.classList.add('moving'));
      });

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        travel.removeEventListener('click', onSkip);
        origLoad(toSceneId, customSpawn, false);
        setTimeout(() => {
          travel.classList.remove('open', 'moving');
          travelActive = false;
          showArrivalBanner(meta);
        }, 120);
      };

      const onSkip = () => finish();
      travel.addEventListener('click', onSkip);

      const minAnim = new Promise((res) => setTimeout(res, 1280));
      const imgWait = waitForSceneImage(game, toSceneId, 1600);
      Promise.all([minAnim, imgWait]).then(finish);
    }

    const origLoad = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      const prevSc = this.currentScene;
      const prevId = prevSc && prevSc.id;
      const prevTown = prevSc && prevSc.townId;
      const nextSc = window.GAME_SCENES && window.GAME_SCENES[sceneId];
      const nextTown = nextSc && nextSc.townId;
      const isCityDestination = !!getCityMeta(sceneId);
      const isDifferentTown = !prevId || (prevId !== sceneId && (prevTown !== nextTown || sceneId === 'p_london_1967'));

      if (withFade !== false && isCityDestination && isDifferentTown && !travelActive) {
        Object.keys(this.keys || {}).forEach((k) => { this.keys[k] = false; });
        runTravelTransition(prevId, sceneId, customSpawn, origLoad);
        return;
      }
      return origLoad(sceneId, customSpawn, withFade);
    };

    game.showCityArrivalBanner = function (sceneId) {
      const meta = getCityMeta(sceneId || (this.currentScene && this.currentScene.id));
      if (meta) showArrivalBanner(meta);
    };
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 140));
  else setTimeout(install, 140);
})();
