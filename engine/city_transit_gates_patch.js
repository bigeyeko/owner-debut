// 《우리 주인 데뷔시키기》 도시 간 고정 이동 승강장 · 이전/다음 도시 양방향 게이트 · 인월드 정거장 표식 패치
// - 모든 야외 도시(1967 런던, C1~C10, X1~X2)의 실제 보행 도로 위에 '이전 도시 승강장(←)' 및 누락된 '다음/보너스 도시 승강장(→)' 고정 배치
// - 승강장에 다가가 [E]를 누르면 바로 이전/다음 도시로 떠나거나, 셀레나리아 전체 노선표(World Map)를 열어 원하는 도시로 자유 이동 가능
// - 바닥 승강장 패드 + 이정표 아치 랜턴을 캔버스에 직접 그려, 맵 위에서 고정 문/이동수단이 한눈에 보이도록 시각화

(function attachCityTransitGatesPatch() {
  if (window._cityTransitGatesLoaded) return;
  window._cityTransitGatesLoaded = true;

  // 도시 연결 체인 (이전 도시 ← 현재 도시 → 다음 도시) 및 도로 검증 좌표(정규화 비율 [rx, ry])
  const CITY_TRANSIT_SPEC = {
    p_london_1967: {
      back: {
        rx: 0.14, ry: 0.54,
        transitKind: 'portal',
        label: '작업실로 돌아가기',
        shortLabel: '← 작업실',
        prompt: '🚪 [E] 작업실로 돌아가기 · 이동 정거장',
        targetScene: 'p_studio_1967',
        targetName: '작업실 · 문 너머',
        targetCode: 'D00',
        targetSpawn: { x: 1320, y: 660 }
      },
      nextQuick: { targetScene: 'roots_d01', targetName: '뿌리의 교차로', targetCode: 'C1', transitKind: 'portal' }
    },
    roots_d01: {
      back: {
        rx: 0.10, ry: 0.49,
        transitKind: 'portal',
        label: '1967 런던 거리행',
        shortLabel: '← 1967 런던',
        prompt: '🌀 [E] 이전 도시 · 1967 런던 (이동 정거장)',
        targetScene: 'p_london_1967',
        targetName: '1967 · 런던 거리',
        targetCode: 'P0',
        targetSpawn: { x: 3680, y: 960 }
      },
      nextQuick: { targetScene: 'harbor_d02', targetName: '푸른 항구', targetCode: 'C2', transitKind: 'train' }
    },
    harbor_d02: {
      back: {
        rx: 0.12, ry: 0.76,
        transitKind: 'train',
        label: 'C1 뿌리의 교차로행 기차역',
        shortLabel: '← C1 뿌리의 교차로',
        prompt: '🚂 [E] 이전 도시 · C1 뿌리의 교차로 (기차역)',
        targetScene: 'roots_d01',
        targetName: '뿌리의 교차로',
        targetCode: 'C1',
        targetSpawn: { x: 3320, y: 1050 }
      },
      nextQuick: { targetScene: 'ny_street_1959', targetName: '즉흥의 정원', targetCode: 'C3', transitKind: 'ferry' }
    },
    ny_street_1959: {
      back: {
        rx: 0.80, ry: 0.46,
        transitKind: 'ferry',
        label: 'C2 푸른 항구행 여객선 부두',
        shortLabel: '← C2 푸른 항구',
        prompt: '⛴️ [E] 이전 도시 · C2 푸른 항구 (여객선 부두)',
        targetScene: 'harbor_d02',
        targetName: '푸른 항구',
        targetCode: 'C2',
        targetSpawn: { x: 3120, y: 1020 }
      },
      nextQuick: { targetScene: 'market_c4', targetName: '레코드 시장', targetCode: 'C4', transitKind: 'bus' }
    },
    market_c4: {
      back: {
        rx: 0.14, ry: 0.86,
        transitKind: 'bus',
        label: 'C3 즉흥의 정원행 버스 정류장',
        shortLabel: '← C3 즉흥의 정원',
        prompt: '🚌 [E] 이전 도시 · C3 즉흥의 정원 (버스 정류장)',
        targetScene: 'ny_street_1959',
        targetName: '즉흥의 정원 (1959 뉴욕)',
        targetCode: 'C3',
        targetSpawn: { x: 2680, y: 1760 }
      },
      nextQuick: { targetScene: 'wind_c5', targetName: '바람언덕', targetCode: 'C5', transitKind: 'train' }
    },
    wind_c5: {
      back: {
        rx: 0.16, ry: 0.86,
        transitKind: 'train',
        label: 'C4 레코드 시장행 완행 기차역',
        shortLabel: '← C4 레코드 시장',
        prompt: '🚂 [E] 이전 도시 · C4 레코드 시장 (완행 기차역)',
        targetScene: 'market_c4',
        targetName: '레코드 시장',
        targetCode: 'C4',
        targetSpawn: { x: 2050, y: 2140 }
      },
      nextQuick: { targetScene: 'electric_c6', targetName: '전깃불거리', targetCode: 'C6', transitKind: 'airport' }
    },
    electric_c6: {
      back: {
        rx: 0.52, ry: 0.28,
        transitKind: 'airport',
        label: 'C5 바람언덕행 공항 탑승구',
        shortLabel: '← C5 바람언덕',
        prompt: '✈️ [E] 이전 도시 · C5 바람언덕 (공항 탑승구)',
        targetScene: 'wind_c5',
        targetName: '바람언덕',
        targetCode: 'C5',
        targetSpawn: { x: 2780, y: 1960 }
      },
      nextQuick: { targetScene: 'global_c7', targetName: '리듬 교역항', targetCode: 'C7', transitKind: 'ferry' }
    },
    global_c7: {
      back: {
        rx: 0.26, ry: 0.68,
        transitKind: 'ferry',
        label: 'C6 전깃불거리행 여객선 부두',
        shortLabel: '← C6 전깃불거리',
        prompt: '⛴️ [E] 이전 도시 · C6 전깃불거리 (여객선 부두)',
        targetScene: 'electric_c6',
        targetName: '전깃불거리',
        targetCode: 'C6',
        targetSpawn: { x: 1997, y: 1480 }
      },
      nextQuick: { targetScene: 'light_c8', targetName: '빛의 공방', targetCode: 'C8', transitKind: 'airport' }
    },
    light_c8: {
      back: {
        rx: 0.24, ry: 0.72,
        transitKind: 'airport',
        label: 'C7 리듬 교역항행 국제공항',
        shortLabel: '← C7 리듬 교역항',
        prompt: '✈️ [E] 이전 도시 · C7 리듬 교역항 (국제공항)',
        targetScene: 'global_c7',
        targetName: '리듬 교역항',
        targetCode: 'C7',
        targetSpawn: { x: 1840, y: 1980 }
      },
      nextQuick: { targetScene: 'hiphop_c9', targetName: '비트 야드', targetCode: 'C9', transitKind: 'subway' }
    },
    hiphop_c9: {
      back: {
        rx: 0.22, ry: 0.66,
        transitKind: 'subway',
        label: 'C8 빛의 공방행 지하철역',
        shortLabel: '← C8 빛의 공방',
        prompt: '🚇 [E] 이전 도시 · C8 빛의 공방 (지하철역)',
        targetScene: 'light_c8',
        targetName: '빛의 공방',
        targetCode: 'C8',
        targetSpawn: { x: 1920, y: 2050 }
      },
      nextQuick: { targetScene: 'pop_c10', targetName: '별빛 방송도시', targetCode: 'C10', transitKind: 'airport' }
    },
    pop_c10: {
      back: {
        rx: 0.18, ry: 0.72,
        transitKind: 'airport',
        label: 'C9 비트 야드행 공항 게이트',
        shortLabel: '← C9 비트 야드',
        prompt: '✈️ [E] 이전 도시 · C9 비트 야드 (공항 게이트)',
        targetScene: 'hiphop_c9',
        targetName: '비트 야드',
        targetCode: 'C9',
        targetSpawn: { x: 1920, y: 2080 }
      },
      next: {
        rx: 0.83, ry: 0.72,
        transitKind: 'train',
        label: 'X1 메아리역행 특별 열차',
        shortLabel: '→ X1 메아리역',
        prompt: '🚂 [E] 보너스 노선 · X1 메아리역 (특별 열차)',
        targetScene: 'echo_x1',
        targetName: '메아리역',
        targetCode: 'X1',
        targetSpawn: { x: 1840, y: 1480 }
      },
      nextQuick: { targetScene: 'echo_x1', targetName: '메아리역', targetCode: 'X1', transitKind: 'train' }
    },
    echo_x1: {
      back: {
        rx: 0.42, ry: 0.82,
        transitKind: 'train',
        label: 'C10 별빛 방송도시행 승강장',
        shortLabel: '← C10 별빛 방송도시',
        prompt: '🚂 [E] 이전 도시 · C10 별빛 방송도시 (승강장)',
        targetScene: 'pop_c10',
        targetName: '별빛 방송도시',
        targetCode: 'C10',
        targetSpawn: { x: 2980, y: 1820 }
      },
      next: {
        rx: 0.82, ry: 0.60,
        transitKind: 'train',
        label: 'X2 동아시아 레코드 거리행 열차',
        shortLabel: '→ X2 동아시아 거리',
        prompt: '🚂 [E] 다음 도시 · X2 동아시아 레코드 거리 (열차)',
        targetScene: 'eastasia_x2',
        targetName: '동아시아 레코드 거리',
        targetCode: 'X2',
        targetSpawn: { x: 1840, y: 1480 }
      },
      nextQuick: { targetScene: 'eastasia_x2', targetName: '동아시아 레코드 거리', targetCode: 'X2', transitKind: 'train' }
    },
    eastasia_x2: {
      back: {
        rx: 0.12, ry: 0.52,
        transitKind: 'train',
        label: 'X1 메아리역행 레코드 열차',
        shortLabel: '← X1 메아리역',
        prompt: '🚂 [E] 이전 도시 · X1 메아리역 (레코드 열차)',
        targetScene: 'echo_x1',
        targetName: '메아리역',
        targetCode: 'X1',
        targetSpawn: { x: 2940, y: 1960 }
      },
      next: {
        rx: 0.84, ry: 0.86,
        transitKind: 'portal',
        label: 'C1 뿌리의 교차로행 순환 열차',
        shortLabel: '→ C1 순환 노선',
        prompt: '🌀 [E] 순환 노선 · C1 뿌리의 교차로 (이동 정거장)',
        targetScene: 'roots_d01',
        targetName: '뿌리의 교차로',
        targetCode: 'C1',
        targetSpawn: { x: 1880, y: 1520 }
      },
      nextQuick: { targetScene: 'roots_d01', targetName: '뿌리의 교차로', targetCode: 'C1', transitKind: 'portal' }
    }
  };

  const KIND_EMOJI = {
    train: '🚂',
    ferry: '⛴️',
    bus: '🚌',
    airport: '✈️',
    subway: '🚇',
    portal: '🌀'
  };

  const KIND_KO = {
    train: '기차 승강장',
    ferry: '여객선 선착장',
    bus: '장거리 버스 정류장',
    airport: '공항 탑승구',
    subway: '지하철 승강장',
    portal: '셀레나리아 이동 문'
  };

  function pointInPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function isOnRoad(sc, x, y) {
    const polys = sc && sc._roadPolygons;
    if (!polys || !polys.length) return true;
    for (let i = 0; i < polys.length; i++) {
      if (pointInPoly(x, y, polys[i])) return true;
    }
    return false;
  }

  function snapToRoad(sc, x, y) {
    if (isOnRoad(sc, x, y)) return { x: Math.round(x), y: Math.round(y) };
    // 주변 나선 탐색으로 가장 가까운 도로 위 좌표 확보
    for (let r = 24; r <= 420; r += 24) {
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const tx = x + Math.cos(ang) * r;
        const ty = y + Math.sin(ang) * r;
        if (isOnRoad(sc, tx, ty)) return { x: Math.round(tx), y: Math.round(ty) };
      }
    }
    return { x: Math.round(x), y: Math.round(y) };
  }

  function injectTransitGatesIntoScenes() {
    const scenes = window.GAME_SCENES;
    if (!scenes) return;

    Object.keys(CITY_TRANSIT_SPEC).forEach((sceneId) => {
      const sc = scenes[sceneId];
      const spec = CITY_TRANSIT_SPEC[sceneId];
      if (!sc || !spec) return;

      const W = sc.worldWidth || 3840;
      const H = sc.worldHeight || 2560;

      const addGate = (gateId, cfg, dir) => {
        if (!cfg) return;
        const lists = [sc.interactables, sc._allInteractables].filter(Boolean);
        const already = lists.some((list) => list.some((it) => it && it.id === gateId));
        if (already) return;

        const pt = snapToRoad(sc, cfg.rx * W, cfg.ry * H);
        const gateObj = {
          id: gateId,
          type: 'door',
          action: 'city_transit_hub',
          transitKind: cfg.transitKind || 'portal',
          transitDir: dir,
          transitShortLabel: cfg.shortLabel || cfg.label,
          transitTargetScene: cfg.targetScene,
          transitTargetName: cfg.targetName,
          transitTargetCode: cfg.targetCode,
          transitTargetSpawn: cfg.targetSpawn || null,
          transitFromScene: sceneId,
          x: pt.x,
          y: pt.y,
          radius: 145,
          prompt: cfg.prompt,
          highlightColor: dir === 'back' ? '#a8d8ff' : '#ffe49e'
        };

        if (sc._allInteractables) sc._allInteractables.push(gateObj);
        if (sc.interactables && !sc.interactables.includes(gateObj)) sc.interactables.push(gateObj);
      };

      addGate(`back_gate_${sceneId}`, spec.back, 'back');
      if (spec.next) addGate(`next_gate_${sceneId}`, spec.next, 'next');
    });
  }

  function injectModalStyles() {
    if (document.getElementById('city-transit-gate-styles')) return;
    const style = document.createElement('style');
    style.id = 'city-transit-gate-styles';
    style.textContent = `
      #city-transit-modal {
        position: fixed;
        inset: 0;
        z-index: 9500;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(24, 19, 36, 0.52);
        backdrop-filter: blur(7px);
        -webkit-backdrop-filter: blur(7px);
      }
      #city-transit-modal.open {
        display: flex;
        animation: ctModalFade 0.18s ease-out;
      }
      @keyframes ctModalFade {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .ct-gate-card {
        width: min(440px, 94vw);
        background: linear-gradient(165deg, rgba(255, 251, 246, 0.98) 0%, rgba(246, 240, 252, 0.98) 100%);
        border: 1.5px solid rgba(162, 140, 206, 0.45);
        border-radius: 22px;
        padding: 20px 20px 18px;
        color: #352b4a;
        box-shadow: 0 18px 46px rgba(24, 16, 44, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.85);
        font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .ct-gate-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .ct-gate-kicker {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        font-weight: 700;
        color: #6d58a2;
        background: rgba(132, 108, 194, 0.12);
        border-radius: 999px;
        padding: 4px 10px;
      }
      .ct-gate-close {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 1px solid rgba(150, 132, 190, 0.32);
        background: rgba(255, 255, 255, 0.8);
        color: #5b4d78;
        font-size: 14px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ct-gate-close:hover {
        background: rgba(236, 228, 255, 0.95);
      }
      .ct-gate-title {
        margin: 2px 0 4px;
        font-family: 'Gowun Batang', serif;
        font-size: 20px;
        font-weight: 700;
        color: #2f2445;
      }
      .ct-gate-sub {
        margin: 0 0 16px;
        font-size: 12.5px;
        line-height: 1.45;
        color: #695c84;
      }
      .ct-gate-actions {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ct-gate-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1.5px solid rgba(150, 130, 194, 0.34);
        background: rgba(255, 255, 255, 0.86);
        color: #34294a;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        text-align: left;
        transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .ct-gate-btn:hover {
        transform: translateY(-1px);
        background: rgba(244, 238, 255, 0.98);
        border-color: rgba(124, 98, 188, 0.62);
        box-shadow: 0 6px 16px rgba(68, 48, 118, 0.12);
      }
      .ct-gate-btn.primary {
        background: linear-gradient(135deg, #6d5aa6 0%, #8b74c4 100%);
        border-color: rgba(94, 74, 152, 0.72);
        color: #ffffff;
        box-shadow: 0 8px 20px rgba(96, 74, 158, 0.28);
      }
      .ct-gate-btn.primary:hover {
        background: linear-gradient(135deg, #5e4b98 0%, #7c64b8 100%);
      }
      .ct-gate-btn .ct-btn-left {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
      }
      .ct-gate-btn .ct-btn-ico {
        font-size: 18px;
        line-height: 1;
        flex-shrink: 0;
      }
      .ct-gate-btn .ct-btn-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .ct-gate-btn .ct-btn-main {
        font-size: 13.5px;
        font-weight: 700;
      }
      .ct-gate-btn .ct-btn-meta {
        font-size: 11px;
        font-weight: 500;
        opacity: 0.78;
      }
      .ct-gate-btn .ct-btn-arrow {
        font-size: 14px;
        opacity: 0.82;
        flex-shrink: 0;
      }
      .ct-gate-tip {
        margin-top: 12px;
        text-align: center;
        font-size: 11px;
        color: #84779e;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    let modal = document.getElementById('city-transit-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'city-transit-modal';
    modal.innerHTML = `<div class="ct-gate-card" role="dialog" aria-modal="true" aria-label="셀레나리아 이동 승강장"></div>`;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeTransitModal();
    });
    document.body.appendChild(modal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        e.preventDefault();
        closeTransitModal();
      }
    });
    return modal;
  }

  function closeTransitModal() {
    const modal = document.getElementById('city-transit-modal');
    if (modal) modal.classList.remove('open');
  }

  function openTransitModal(game, gate) {
    injectModalStyles();
    const modal = ensureModal();
    const card = modal.querySelector('.ct-gate-card');
    if (!card) return;

    const sc = game.currentScene;
    const spec = sc && CITY_TRANSIT_SPEC[sc.id];
    const ico = KIND_EMOJI[gate.transitKind] || '🌀';
    const kindName = KIND_KO[gate.transitKind] || '이동 승강장';
    const curTitle = (sc && sc.title) || '현재 도시';
    const isBack = gate.transitDir === 'back';

    const primaryLabel = isBack
      ? `${gate.transitTargetCode ? gate.transitTargetCode + ' · ' : ''}${gate.transitTargetName}로 돌아가기`
      : `${gate.transitTargetCode ? gate.transitTargetCode + ' · ' : ''}${gate.transitTargetName}로 출발하기`;

    const nextQuick = spec && spec.nextQuick;
    const showSecondaryNext = isBack && nextQuick && nextQuick.targetScene !== gate.transitTargetScene;
    const nextIco = nextQuick ? (KIND_EMOJI[nextQuick.transitKind] || '🚂') : '🚂';

    card.innerHTML = `
      <div class="ct-gate-head">
        <span class="ct-gate-kicker">${ico} ${kindName}</span>
        <button type="button" class="ct-gate-close" id="ct-gate-close-btn" aria-label="닫기">✕</button>
      </div>
      <h3 class="ct-gate-title">${curTitle} · 고정 승강장</h3>
      <p class="ct-gate-sub">어느 도시로 이동할까요? 이전·다음 도시로 바로 이동하거나, 전체 노선표에서 셀레나리아의 모든 도시를 고를 수 있어요.</p>
      <div class="ct-gate-actions">
        <button type="button" class="ct-gate-btn primary" id="ct-btn-primary">
          <span class="ct-btn-left">
            <span class="ct-btn-ico">${ico}</span>
            <span class="ct-btn-text">
              <span class="ct-btn-main">${primaryLabel}</span>
              <span class="ct-btn-meta">${isBack ? '바로 이전 도시로 되돌아가기' : '연결된 다음 노선으로 출발'}</span>
            </span>
          </span>
          <span class="ct-btn-arrow">${isBack ? '←' : '→'}</span>
        </button>
        ${showSecondaryNext ? `
        <button type="button" class="ct-gate-btn" id="ct-btn-next">
          <span class="ct-btn-left">
            <span class="ct-btn-ico">${nextIco}</span>
            <span class="ct-btn-text">
              <span class="ct-btn-main">${nextQuick.targetCode} · ${nextQuick.targetName}로 이동</span>
              <span class="ct-btn-meta">다음 도시로 자유 이동</span>
            </span>
          </span>
          <span class="ct-btn-arrow">→</span>
        </button>` : ''}
        <button type="button" class="ct-gate-btn" id="ct-btn-worldmap">
          <span class="ct-btn-left">
            <span class="ct-btn-ico">🗺️</span>
            <span class="ct-btn-text">
              <span class="ct-btn-main">셀레나리아 전체 노선표 열기</span>
              <span class="ct-btn-meta">12개 음악 도시 어디로든 바로 이동 (단축키 M)</span>
            </span>
          </span>
          <span class="ct-btn-arrow">↗</span>
        </button>
      </div>
      <div class="ct-gate-tip">ESC 키나 바깥 영역을 누르면 닫힙니다</div>
    `;

    card.querySelector('#ct-gate-close-btn').addEventListener('click', closeTransitModal);

    card.querySelector('#ct-btn-primary').addEventListener('click', () => {
      closeTransitModal();
      if (gate.transitTargetScene && window.GAME_SCENES && window.GAME_SCENES[gate.transitTargetScene]) {
        game.loadScene(gate.transitTargetScene, gate.transitTargetSpawn || null, true);
      }
    });

    const nextBtn = card.querySelector('#ct-btn-next');
    if (nextBtn && nextQuick) {
      nextBtn.addEventListener('click', () => {
        closeTransitModal();
        if (window.GAME_SCENES && window.GAME_SCENES[nextQuick.targetScene]) {
          game.loadScene(nextQuick.targetScene, null, true);
        }
      });
    }

    card.querySelector('#ct-btn-worldmap').addEventListener('click', () => {
      closeTransitModal();
      if (typeof game.openTownMapModal === 'function') {
        game.openTownMapModal();
      } else {
        const wmBtn = document.getElementById('btn-hud-worldmap') || document.getElementById('btn-worldmap');
        if (wmBtn) wmBtn.click();
      }
    });

    modal.classList.add('open');
  }

  // ── 이동수단 컨셉별 은은한 수채화 빛·입자 + 근접 수채화 미니 이정표 ──
  function deriveSignLabel(it, isLocked) {
    const ico = KIND_EMOJI[it.transitKind] || '🌀';
    if (it.transitShortLabel) return `${ico} ${it.transitShortLabel}`;
    const raw = String((isLocked ? it.lockedPrompt : it.openPrompt) || it.prompt || '')
      .replace(/^[🔒🌀🚂⛴️🚌✈️🚇🚪→←\s]+/g, '')
      .replace(/\[E\]\s*/g, '')
      .trim();
    if (!raw) return isLocked ? '🔒 잠긴 이동 길목' : `${ico} 이동 승강장`;
    const short = raw.length > 20 ? raw.slice(0, 19) + '…' : raw;
    return isLocked ? `🔒 ${short}` : `${ico} ${short}`;
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawTransitLandmarks(ctx, game, sc) {
    if (!sc || sc.mode !== 'wide-roam' || !sc.interactables) return;
    const t = performance.now() * 0.0022;
    const flags = game.flags || {};
    const actor = game.seriMode ? game.seri : game.player;

    ctx.save();
    ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
    ctx.scale(game.camera.zoom, game.camera.zoom);
    ctx.translate(-game.camera.x, -game.camera.y);

    sc.interactables.forEach((it) => {
      if (!it || !it.transitKind) return;
      const kind = it.transitKind;
      const isLocked = !!(it.unlockFlag && !flags[it.unlockFlag]);
      const isBack = it.transitDir === 'back';
      const x = it.x;
      const y = it.y;

      const dist = actor ? Math.hypot(actor.x - x, actor.y - y) : 999;
      const nearBoost = Math.max(0, 1 - dist / 460);
      const pulse = 0.5 + 0.5 * Math.sin(t + x * 0.008);

      // 컨셉별 부드러운 수채화 팔레트
      let rgb = isBack ? '176, 222, 255' : '255, 232, 170';
      let coreRgb = isBack ? '228, 246, 255' : '255, 249, 226';
      if (isLocked) {
        rgb = '216, 200, 178';
        coreRgb = '238, 226, 208';
      } else if (kind === 'ferry') {
        rgb = '156, 218, 242';
        coreRgb = '226, 248, 255';
      } else if (kind === 'train') {
        rgb = '252, 214, 146';
        coreRgb = '255, 244, 214';
      } else if (kind === 'subway') {
        rgb = '178, 198, 252';
        coreRgb = '232, 240, 255';
      } else if (kind === 'bus') {
        rgb = '248, 224, 168';
        coreRgb = '255, 248, 228';
      } else if (kind === 'airport') {
        rgb = '206, 230, 255';
        coreRgb = '255, 252, 238';
      }

      ctx.save();

      // 1) 바닥에 스며드는 부드러운 수채화 빛 번짐
      const glowRx = (kind === 'ferry' ? 52 : 44) + pulse * 5;
      const glowRy = (kind === 'ferry' ? 18 : 15) + pulse * 2;
      const groundAlpha = (isLocked ? 0.14 : 0.22) + pulse * 0.07 + nearBoost * 0.12;
      const groundGrad = ctx.createRadialGradient(x, y + 4, 2, x, y + 4, glowRx);
      groundGrad.addColorStop(0, `rgba(${coreRgb}, ${groundAlpha * 1.15})`);
      groundGrad.addColorStop(0.55, `rgba(${rgb}, ${groundAlpha * 0.52})`);
      groundGrad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = groundGrad;
      ctx.save();
      ctx.translate(x, y + 4);
      ctx.scale(1, glowRy / glowRx);
      ctx.beginPath();
      ctx.arc(0, 0, glowRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2) 이동수단 컨셉별 바닥 링 & 고유 입자
      const ringAlpha = (isLocked ? 0.22 : 0.36) + pulse * 0.14 + nearBoost * 0.18;
      ctx.strokeStyle = `rgba(${coreRgb}, ${ringAlpha})`;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 29 + pulse * 3.5, 10 + pulse * 1.3, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (!isLocked && kind === 'ferry') {
        // 선착장: 잔잔하게 겹쳐 퍼지는 이중 수면 물결
        for (let w = 0; w < 2; w++) {
          const rip = (t * 0.32 + w * 0.5 + (x % 53) * 0.01) % 1;
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - rip) * (0.34 + nearBoost * 0.16)})`;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.ellipse(x, y + 5, 22 + rip * 40, 7.5 + rip * 13.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (!isLocked && kind === 'train') {
        // 기차역: 따뜻한 호박색 랜턴 빛 + 아주 옅게 피어오르는 증기 입자
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.22 + k * 0.33 + (x % 29) * 0.02) % 1;
          const sx = x + Math.sin(t * 0.7 + k * 1.9) * (10 + p * 14);
          const sy = y - 10 - p * 68;
          const fade = Math.sin(p * Math.PI);
          ctx.fillStyle = `rgba(255, 248, 236, ${fade * (0.14 + nearBoost * 0.08)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 5 + p * 10, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (!isLocked) {
        // 포탈 · 버스 · 지하철 · 공항: 잔잔한 단일 파동 링
        const rip = (t * 0.34 + (x % 97) * 0.01) % 1;
        ctx.strokeStyle = `rgba(${rgb}, ${(1 - rip) * (0.26 + nearBoost * 0.15)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(x, y + 4, 24 + rip * 30, 8.5 + rip * 10.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3) 반투명 빛 커튼 (포탈은 조금 더 높이, 나머지 승강장은 바닥 위 은은하게)
      const isPortal = kind === 'portal';
      const veilH = isLocked ? 46 : (isPortal ? 88 : 58);
      const veilW = isLocked ? 20 : (isPortal ? 30 : 24);
      const veilAlpha = (isLocked ? 0.07 : (isPortal ? 0.17 : 0.11)) + pulse * 0.04 + nearBoost * 0.07;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const veilGrad = ctx.createLinearGradient(x, y + 4, x, y - veilH);
      veilGrad.addColorStop(0, `rgba(${coreRgb}, ${veilAlpha})`);
      veilGrad.addColorStop(0.55, `rgba(${rgb}, ${veilAlpha * 0.5})`);
      veilGrad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = veilGrad;
      ctx.beginPath();
      ctx.ellipse(x, y - veilH * 0.42, veilW, veilH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4) 천천히 피어오르는 별빛 / 물빛 입자
      const moteCount = isLocked ? 2 : (isPortal ? 4 : 3);
      for (let k = 0; k < moteCount; k++) {
        const p = (t * 0.26 + k * (1 / moteCount) + (x % 31) * 0.03) % 1;
        const mx = x + Math.sin(t * 1.1 + k * 2.3) * (14 + k * 3);
        const my = y - 4 - p * (isLocked ? 42 : (isPortal ? 80 : 56));
        const fade = Math.sin(p * Math.PI);
        const r = 1.3 + (k % 2) * 0.65;
        ctx.fillStyle = `rgba(${coreRgb}, ${fade * (isLocked ? 0.32 : 0.62)})`;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5) 가까이 다가갔을 때만(440px 이내) 은은하게 뜨는 수채화 미니 이정표
      if (dist < 440) {
        const tagAlpha = Math.max(0, Math.min(0.94, (1 - (dist - 190) / 250)));
        if (tagAlpha > 0.04) {
          const text = deriveSignLabel(it, isLocked);
          ctx.save();
          ctx.globalAlpha = tagAlpha;
          ctx.font = "600 12.5px 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif";
          const tw = ctx.measureText(text).width;
          const pw = tw + 20;
          const ph = 25;
          const px = x - pw / 2;
          const py = y - (isPortal ? 66 : 48) + Math.sin(t * 1.4) * 1.6;

          ctx.shadowColor = 'rgba(34, 24, 48, 0.22)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 2;
          ctx.fillStyle = isLocked ? 'rgba(246, 240, 230, 0.88)' : 'rgba(254, 250, 242, 0.90)';
          drawRoundedRectPath(ctx, px, py, pw, ph, 12.5);
          ctx.fill();

          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = isLocked
            ? 'rgba(164, 144, 118, 0.55)'
            : (kind === 'ferry' ? 'rgba(116, 174, 206, 0.65)' : 'rgba(184, 150, 102, 0.62)');
          ctx.lineWidth = 1.1;
          drawRoundedRectPath(ctx, px, py, pw, ph, 12.5);
          ctx.stroke();

          ctx.fillStyle = isLocked ? '#6b5c4d' : '#3a2e4c';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, x, py + ph / 2 + 0.5);
          ctx.restore();
        }
      }

      ctx.restore();
    });

    ctx.restore();
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._cityTransitGatesInstalled) return;
    game._cityTransitGatesInstalled = true;

    injectTransitGatesIntoScenes();

    // loadScene 후에도 누락 없이 보장 (다른 패치가 interactables를 재구성해도 유지)
    const origLoadScene = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      injectTransitGatesIntoScenes();
      return origLoadScene(sceneId, customSpawn, withFade);
    };

    // [E] 상호작용 훅: city_transit_hub 액션 처리
    const origTryInteract = game.tryInteract.bind(game);
    game.tryInteract = function () {
      const it = this.activeInteractable;
      if (!this.activeClue && it && it.action === 'city_transit_hub') {
        openTransitModal(this, it);
        return;
      }
      return origTryInteract();
    };

    // 캔버스 렌더링 훅: 야외 도시 고정 승강장 이정표 그리기
    const origRender = game.render.bind(game);
    game.render = function () {
      origRender();
      const sc = this.currentScene;
      if (sc && sc.mode === 'wide-roam') {
        drawTransitLandmarks(this.ctx, this, sc);
      }
    };
  }

  // road_nav_patch.js가 _roadPolygons를 적용한 뒤(40ms) 바로 설치되도록 90ms 지연
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(install, 90));
  } else {
    setTimeout(install, 90);
  }
})();
