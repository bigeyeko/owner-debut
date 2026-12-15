// 《우리 주인 데뷔시키기》 12개 고화질 마을 맵 · 실제 도로 보행 판정 · 건물 명패 · 실시간 길찾기 & 미니맵 패치
(function attachRoadNavPatch() {
  // ── 1. 폴리곤 보행 판정 유틸 ──────────────────────────────────────────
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

  function distToRoadCenter(sc, x, y) {
    if (!sc || !sc.spawn) return 0;
    return Math.hypot(x - sc.spawn.x, y - sc.spawn.y);
  }

  // ── 2. 12개 야외 마을 고화질 맵 · 도로 폴리곤 · 좌표 정밀 매핑 ────────
  const HD_TOWNS = {
    roots_d01: {
      bgBust: 'assets/cities/roots.webp?v=hd1',
      spawn: [0.50, 0.54],
      polygons: [
        [[0.34, 0.02], [0.52, 0.02], [0.58, 0.42], [0.62, 0.98], [0.43, 0.98], [0.42, 0.56], [0.44, 0.36]],
        [[0.01, 0.44], [0.36, 0.44], [0.64, 0.46], [0.99, 0.32], [0.99, 0.48], [0.72, 0.60], [0.38, 0.62], [0.01, 0.56]],
        [[0.12, 0.68], [0.46, 0.60], [0.48, 0.88], [0.28, 0.96], [0.08, 0.86]],
        [[0.57, 0.33], [0.75, 0.48], [0.94, 0.36], [0.90, 0.28], [0.64, 0.26]],
        [[0.24, 0.42], [0.43, 0.32], [0.46, 0.45], [0.26, 0.50]]
      ],
      interactables: {
        c1_wagon_stage:  [0.26, 0.78],
        c1_chapel_inn:   [0.35, 0.42],
        c1_electric_club:[0.71, 0.42],
        c1_record_kiosk: [0.56, 0.66],
        c1_to_c2:        [0.91, 0.40]
      },
      npcs: {
        npc_c1_bessie:  [0.26, 0.78],
        npc_c1_rosetta: [0.35, 0.43],
        npc_c1_bigmama: [0.71, 0.43],
        npc_c1_stroll:  [0.48, 0.30]
      },
      cameo: [0.86, 0.36]
    },

    harbor_d02: {
      bgBust: 'assets/cities/jazz.webp?v=hd1',
      spawn: [0.44, 0.60],
      polygons: [
        [[0.01, 0.72], [0.68, 0.43], [0.76, 0.53], [0.04, 0.90]],
        [[0.06, 0.50], [0.37, 0.42], [0.40, 0.55], [0.08, 0.68]],
        [[0.34, 0.34], [0.64, 0.34], [0.66, 0.48], [0.36, 0.52]],
        [[0.66, 0.42], [0.86, 0.32], [0.98, 0.36], [0.96, 0.46], [0.74, 0.52]],
        [[0.04, 0.84], [0.58, 0.62], [0.62, 0.72], [0.12, 0.96]]
      ],
      interactables: {
        c2_bandstand:   [0.49, 0.42],
        c2_piano_pier:  [0.32, 0.80],
        c2_small_stage: [0.24, 0.50],
        c2_to_c3:       [0.87, 0.39]
      },
      npcs: {
        npc_c2_ellington: [0.49, 0.42],
        npc_c2_lil:       [0.32, 0.80],
        npc_c2_billie:    [0.24, 0.50]
      },
      cameo: [0.76, 0.45]
    },

    ny_street_1959: {
      bgBust: 'assets/cities/modernjazz.webp?v=hd1',
      spawn: [0.48, 0.50],
      polygons: [
        [[0.10, 0.98], [0.28, 0.44], [0.38, 0.04], [0.44, 0.04], [0.36, 0.52], [0.24, 0.98]],
        [[0.22, 0.44], [0.84, 0.44], [0.96, 0.48], [0.96, 0.56], [0.80, 0.56], [0.22, 0.55]],
        [[0.33, 0.55], [0.68, 0.55], [0.76, 0.96], [0.32, 0.96]],
        [[0.65, 0.54], [0.86, 0.54], [0.94, 0.96], [0.72, 0.96]]
      ],
      interactables: {
        door_to_rehearsal: [0.50, 0.46],
        door_to_jim_club:  [0.17, 0.82],
        c3_bridge_sonny:   [0.84, 0.50],
        c3_brazil_pavilion:[0.50, 0.78],
        c3_to_c4:          [0.74, 0.86],
        q_c3_memo:         [0.76, 0.52]
      },
      npcs: {
        npc_sonny_bridge: [0.84, 0.50],
        npc_joao_static:  [0.50, 0.78]
      },
      cameo: [0.26, 0.58]
    },

    market_c4: {
      bgBust: 'assets/cities/motown.webp?v=hd1',
      spawn: [0.42, 0.56],
      polygons: [
        [[0.01, 0.78], [0.68, 0.02], [0.84, 0.02], [0.14, 0.98], [0.01, 0.98]],
        [[0.36, 0.42], [0.76, 0.36], [0.92, 0.60], [0.64, 0.96], [0.34, 0.78]],
        [[0.20, 0.34], [0.42, 0.24], [0.46, 0.36], [0.24, 0.46]],
        [[0.66, 0.36], [0.86, 0.44], [0.80, 0.56], [0.60, 0.46]]
      ],
      interactables: {
        c4_marvin:       [0.32, 0.36],
        c4_otis_cropper: [0.76, 0.46],
        c4_stevie:       [0.58, 0.68],
        q_c4_45rpm:      [0.44, 0.50],
        q_c4_compare:    [0.72, 0.48]
      },
      npcs: {
        npc_c4_marvin: [0.32, 0.36],
        npc_c4_stevie: [0.58, 0.68]
      },
      cameo: [0.22, 0.66]
    },

    wind_c5: {
      bgBust: 'assets/cities/soul.webp?v=hd1',
      spawn: [0.50, 0.58],
      polygons: [
        // 중앙 흙길 광장 & 우물 주변
        [[0.22, 0.42], [0.76, 0.38], [0.82, 0.58], [0.68, 0.76], [0.26, 0.72]],
        // 좌상단 창가의 작은 집 진입로
        [[0.18, 0.32], [0.42, 0.32], [0.44, 0.48], [0.20, 0.50]],
        // 우상단 포크 야외 무대(작은 공연장) 앞마당
        [[0.60, 0.28], [0.88, 0.28], [0.88, 0.48], [0.62, 0.48]],
        // 좌하단 나무 다리 길
        [[0.12, 0.66], [0.40, 0.62], [0.42, 0.86], [0.14, 0.88]],
        // 우하단 언덕 전망대 & 정자 벤치 길
        [[0.58, 0.62], [0.88, 0.64], [0.90, 0.88], [0.62, 0.88]]
      ],
      interactables: {
        c5_carole:    [0.75, 0.38],
        c5_woody:     [0.76, 0.76],
        c5_cabin:     [0.29, 0.40],
        q_c5_bowl:    [0.46, 0.66],
        q_c5_observe: [0.70, 0.72]
      },
      npcs: {
        npc_c5_carole: [0.75, 0.39]
      },
      cameo: [0.24, 0.76]
    },

    electric_c6: {
      bgBust: 'assets/cities/rock.webp?v=hd1',
      spawn: [0.52, 0.56],
      polygons: [
        // 중앙 조약돌 사거리 & 메인 대로
        [[0.20, 0.44], [0.82, 0.34], [0.86, 0.64], [0.22, 0.72]],
        // 상단 중앙 공중전화 부스 골목
        [[0.42, 0.18], [0.58, 0.18], [0.60, 0.48], [0.42, 0.48]],
        // 좌상단 골목 녹음실 계단 앞
        [[0.20, 0.38], [0.44, 0.36], [0.46, 0.54], [0.22, 0.56]],
        // 우상단 앰프 골목 기타샵(피아노 부스) 앞
        [[0.62, 0.28], [0.88, 0.28], [0.88, 0.48], [0.62, 0.48]],
        // 좌하단 지하 공연장 계단 앞
        [[0.16, 0.64], [0.44, 0.62], [0.46, 0.88], [0.16, 0.88]],
        // 우하단 벽돌 안뜰 출입구
        [[0.58, 0.60], [0.88, 0.62], [0.88, 0.88], [0.60, 0.88]]
      ],
      interactables: {
        c6_beatles:   [0.31, 0.48],
        c6_lennon:    [0.74, 0.38],
        c6_basement:  [0.27, 0.76],
        q_c6_reel:    [0.64, 0.66],
        q_c6_deliver: [0.36, 0.50]
      },
      npcs: {
        npc_c6_beatles: [0.32, 0.49]
      },
      cameo: [0.74, 0.76]
    },

    global_c7: {
      bgBust: 'assets/cities/global.webp?v=hd1',
      spawn: [0.52, 0.54],
      polygons: [
        // 중앙 햇살 사암 산책로 광장
        [[0.18, 0.38], [0.84, 0.36], [0.88, 0.62], [0.16, 0.64]],
        // 좌상단 카리브 덥 스튜디오 & 스피커 데크 앞
        [[0.18, 0.32], [0.44, 0.32], [0.44, 0.50], [0.18, 0.50]],
        // 우상단 서아프리카·쿠바 안뜰 무대 앞
        [[0.60, 0.30], [0.86, 0.30], [0.86, 0.50], [0.60, 0.50]],
        // 하단 석조 항구 부두 (브라질 음반 부두 & 선착장)
        [[0.22, 0.60], [0.78, 0.60], [0.82, 0.84], [0.24, 0.84]]
      ],
      interactables: {
        c7_tubby:       [0.30, 0.43],
        c7_fela:        [0.73, 0.40],
        c7_brazil_dock: [0.56, 0.74],
        q_c7_spring:    [0.42, 0.72],
        q_c7_deliver:   [0.35, 0.46]
      },
      npcs: {
        npc_c7_tubby: [0.31, 0.44]
      },
      cameo: [0.70, 0.74]
    },

    light_c8: {
      bgBust: 'assets/cities/electronic.webp?v=hd1',
      spawn: [0.50, 0.55],
      polygons: [
        // 중앙 고지대 석조 안뜰 광장
        [[0.24, 0.38], [0.76, 0.38], [0.82, 0.62], [0.18, 0.62]],
        // 좌상단 테이프 절단실 입구 앞
        [[0.22, 0.34], [0.44, 0.34], [0.44, 0.48], [0.22, 0.48]],
        // 우상단 패치 케이블 신스 돔 앞
        [[0.56, 0.34], [0.78, 0.34], [0.78, 0.50], [0.56, 0.50]],
        // 하단 중앙 야간 데크 테라스 & 좌우 아치 다리
        [[0.18, 0.60], [0.84, 0.60], [0.84, 0.86], [0.18, 0.86]]
      ],
      interactables: {
        c8_delia:     [0.32, 0.42],
        c8_wendy:     [0.66, 0.44],
        c8_donna:     [0.50, 0.78],
        q_c8_tape:    [0.36, 0.46],
        q_c8_deliver: [0.62, 0.47]
      },
      npcs: {
        npc_c8_donna: [0.50, 0.79]
      },
      cameo: [0.76, 0.70]
    },

    hiphop_c9: {
      bgBust: 'assets/cities/future.webp?v=hd1',
      spawn: [0.48, 0.58],
      polygons: [
        // 중앙 햇살 콘크리트 블록 안뜰 광장
        [[0.20, 0.40], [0.78, 0.40], [0.84, 0.78], [0.18, 0.78]],
        // 좌상단 두 턴테이블 데크 천막 앞
        [[0.20, 0.36], [0.46, 0.36], [0.46, 0.54], [0.20, 0.54]],
        // 우상단 벽돌 비트 작업실 입구 앞
        [[0.52, 0.36], [0.78, 0.36], [0.78, 0.54], [0.52, 0.54]],
        // 하단 도로 & 이야기의 벽 앞 보도
        [[0.12, 0.72], [0.88, 0.72], [0.88, 0.90], [0.12, 0.90]]
      ],
      interactables: {
        c9_herc:      [0.33, 0.46],
        c9_dilla:     [0.64, 0.45],
        c9_wall:      [0.66, 0.74],
        q_c9_crayon:  [0.40, 0.52],
        q_c9_deliver: [0.60, 0.76]
      },
      npcs: {
        npc_c9_herc: [0.34, 0.47]
      },
      cameo: [0.22, 0.78]
    },

    pop_c10: {
      bgBust: 'assets/cities/pop.webp?v=hd1',
      spawn: [0.54, 0.64],
      polygons: [
        // 중앙 별빛 분수 광장 & 야자수 테라초 대로
        [[0.18, 0.46], [0.86, 0.44], [0.90, 0.82], [0.14, 0.84]],
        // 좌상단 아르데코 방송 스튜디오(옥상 무대) 입구
        [[0.24, 0.40], [0.48, 0.40], [0.48, 0.58], [0.24, 0.58]],
        // 우상단 야외 콘서트 무대 파빌리온 앞
        [[0.64, 0.38], [0.88, 0.38], [0.88, 0.58], [0.64, 0.58]]
      ],
      interactables: {
        c10_mj_quincy:  [0.76, 0.49],
        c10_prince:     [0.36, 0.50],
        q_c10_cuesheet: [0.64, 0.62],
        q_c10_deliver:  [0.41, 0.53]
      },
      npcs: {
        npc_c10_mj: [0.76, 0.50]
      },
      cameo: [0.24, 0.74]
    },

    echo_x1: {
      bgBust: 'assets/cities/crossroads.webp?v=hd1',
      spawn: [0.48, 0.58],
      polygons: [
        // 중앙 대각선 사암 중앙 홀 & 콘코스
        [[0.16, 0.40], [0.86, 0.38], [0.88, 0.72], [0.16, 0.74]],
        // 좌상단 기악 청취 파빌리온 홀 앞
        [[0.18, 0.34], [0.44, 0.34], [0.44, 0.52], [0.18, 0.52]],
        // 우상단 역 구내 소극장 아치 앞
        [[0.62, 0.34], [0.88, 0.34], [0.88, 0.52], [0.62, 0.52]],
        // 우하단 기차 승강장 플랫폼
        [[0.38, 0.68], [0.88, 0.68], [0.88, 0.88], [0.38, 0.88]]
      ],
      interactables: {
        x1_ravi:      [0.31, 0.44],
        x1_lata:      [0.75, 0.43],
        q_x1_film:    [0.56, 0.76],
        q_x1_deliver: [0.71, 0.47]
      },
      npcs: {
        npc_x1_ravi: [0.32, 0.45]
      },
      cameo: [0.74, 0.78]
    },

    eastasia_x2: {
      bgBust: 'assets/cities/eastasia.webp?v=hd1',
      spawn: [0.50, 0.62],
      polygons: [
        // 중앙 벚꽃 돌길 보행자 대로
        [[0.12, 0.48], [0.88, 0.46], [0.90, 0.74], [0.12, 0.76]],
        // 우상단 도쿄 스튜디오 & 수입 레코드점 앞
        [[0.50, 0.40], [0.82, 0.40], [0.82, 0.60], [0.50, 0.60]],
        // 좌하단 한국 인디 라이브 무대 & 바이닐 카페 앞
        [[0.14, 0.68], [0.48, 0.68], [0.48, 0.88], [0.14, 0.88]]
      ],
      interactables: {
        x2_ymo:       [0.64, 0.52],
        x2_korea:     [0.29, 0.78],
        q_x2_slip:    [0.58, 0.56],
        q_x2_deliver: [0.35, 0.76]
      },
      npcs: {
        npc_x2_ymo: [0.64, 0.53]
      },
      cameo: [0.78, 0.66]
    }
  };

  // ── 3. 건물 명패 · 길찾기 라벨 정리 유틸 ──────────────────────────────
  function cleanLabel(it) {
    if (!it) return '';
    if (it.eraTag && it.type === 'era_door') {
      // eraTag + 핵심 이름 조합
      const raw = (it.prompt || '')
        .replace(/^→\s*/, '')
        .replace(/\[E\]\s*/g, '')
        .replace(/\[사이드\]\s*/g, '')
        .replace(/\s*\([^)]*\)\s*/g, ' ')
        .trim();
      const short = raw.length > 18 ? raw.slice(0, 17) + '…' : raw;
      return short || it.eraTag;
    }
    let s = (it.prompt || it.eraTag || it.id || '')
      .replace(/^→\s*/, '')
      .replace(/\[E\]\s*/g, '')
      .replace(/\[사이드\]\s*/g, '')
      .replace(/\s*들어가기/g, '')
      .replace(/\s*열기/g, '')
      .replace(/\s*살펴보기/g, '')
      .replace(/\s*대화하기/g, '')
      .trim();
    if (s.length > 20) s = s.slice(0, 19) + '…';
    return s;
  }

  function iconFor(it) {
    if (!it) return '📍';
    if (it.action === 'transition' && it.targetScene && /_d0|_c\d|_x\d|ny_street|market_c4|wind_c5|electric_c6|global_c7|light_c8|hiphop_c9|pop_c10|echo_x1|eastasia_x2/.test(it.targetScene) && !/room|hall|club|rehearsal|studio/.test(it.targetScene)) {
      return '🧭';
    }
    if (it.type === 'door' || it.action === 'transition') return '🏛️';
    if (it.type === 'era_door') return '💿';
    if (it.type === 'object') return '✨';
    return '📍';
  }

  function isStoryPriority(it) {
    if (!it) return false;
    // 현재 스토리 플래그 조건으로 새로 열린 문/목표(예: 작은 홀 p6_hall 등)를 최우선으로!
    if (it.showIf && !/^sq_/.test(it.id || '')) return true;
    if (it.id && /^p\d_|^c\d+_to_/.test(it.id)) return true;
    return false;
  }

  // ── 4. 씬 적용 ────────────────────────────────────────────────────────
  function applyTownDefs() {
    const scenes = window.GAME_SCENES;
    if (!scenes) return;
    Object.entries(HD_TOWNS).forEach(([id, cfg]) => {
      const sc = scenes[id];
      if (!sc) return;
      const W = sc.worldWidth, H = sc.worldHeight;
      if (cfg.bgBust) sc.bgImage = cfg.bgBust;
      if (cfg.spawn) sc.spawn = { x: Math.round(cfg.spawn[0] * W), y: Math.round(cfg.spawn[1] * H) };
      if (cfg.polygons) {
        sc._roadPolygons = cfg.polygons.map((poly) => poly.map(([px, py]) => [px * W, py * H]));
        sc.obstacles = [];
      }
      if (cfg.interactables) {
        const lists = [sc.interactables, sc._allInteractables].filter(Boolean);
        const seen = new Set();
        lists.forEach((list) => {
          list.forEach((it) => {
            if (seen.has(it)) return;
            seen.add(it);
            const pt = cfg.interactables[it.id];
            if (pt) {
              it.x = Math.round(pt[0] * W);
              it.y = Math.round(pt[1] * H);
            }
          });
        });
      }
      if (cfg.npcs && sc.npcs) {
        sc.npcs.forEach((n) => {
          const pt = cfg.npcs[n.id];
          if (pt) {
            n.x = Math.round(pt[0] * W);
            n.y = Math.round(pt[1] * H);
            if (n.waypoints && n.waypoints.length) {
              n.waypoints = [
                { x: n.x, y: n.y },
                { x: n.x + 55, y: n.y + 30 }
              ];
            }
          }
        });
      }
      if (cfg.cameo && sc.cameo) {
        const cx = Math.round(cfg.cameo[0] * W);
        const cy = Math.round(cfg.cameo[1] * H);
        sc.cameo.x = cx;
        sc.cameo.y = cy;
        if (sc.cameo.patrol) sc.cameo.patrol = [{ x: cx, y: cy }, { x: cx + 45, y: cy + 20 }];
        if (sc.cameo.car) { sc.cameo.car.x = cx + 85; sc.cameo.car.y = cy + 26; }
      }
    });
  }

  // ── 5. 길찾기 UI (미니맵 하단 클릭형 건물 목록) ──────────────────────
  function injectNavStyles() {
    if (document.getElementById('road-nav-styles')) return;
    const style = document.createElement('style');
    style.id = 'road-nav-styles';
    style.textContent = `
      #nav-landmark-box {
        margin-top: 6px;
        width: 248px;
        background: rgba(18, 22, 36, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(255, 224, 158, 0.32);
        border-radius: 10px;
        padding: 7px 8px;
        color: #f5ebd6;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
        pointer-events: auto;
      }
      #nav-landmark-box .nav-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font: 700 11.5px/1.3 -apple-system, BlinkMacSystemFont, sans-serif;
        color: #ffe2a4;
        margin-bottom: 5px;
        cursor: pointer;
        user-select: none;
      }
      #nav-landmark-box.collapsed .nav-list { display: none; }
      #nav-landmark-box.collapsed .nav-hdr { margin-bottom: 0; }
      #nav-landmark-box .nav-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 168px;
        overflow-y: auto;
      }
      #nav-landmark-box .nav-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        width: 100%;
        padding: 5px 7px;
        border-radius: 7px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.06);
        color: #f3ead6;
        font: 600 11.5px/1.25 -apple-system, BlinkMacSystemFont, sans-serif;
        text-align: left;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      #nav-landmark-box .nav-item:hover {
        background: rgba(255, 224, 158, 0.16);
        border-color: rgba(255, 224, 158, 0.48);
      }
      #nav-landmark-box .nav-item.active {
        background: rgba(255, 214, 130, 0.22);
        border-color: rgba(255, 218, 135, 0.85);
        color: #fff6dc;
      }
      #nav-landmark-box .nav-item .nav-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      #nav-landmark-box .nav-item .nav-dist {
        font-size: 10.5px;
        color: #ffd98e;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._roadNavInstalled) return;
    game._roadNavInstalled = true;

    injectNavStyles();
    applyTownDefs();

    // 고화질 맵 이미지 프리로드 갱신
    Object.keys(HD_TOWNS).forEach((id) => {
      const sc = window.GAME_SCENES && window.GAME_SCENES[id];
      if (!sc || !sc.bgImage) return;
      const im = new Image();
      im.onload = () => { game.sceneImages[id] = im; };
      im.src = sc.bgImage;
    });

    // 길찾기 상태
    game._pinnedNavId = null;
    let lastNavSignature = '';

    // 미니맵 아래 건물 길찾기 박스 생성
    const minimapWrap = document.getElementById('minimap-wrap');
    let navBox = document.getElementById('nav-landmark-box');
    if (minimapWrap && !navBox) {
      navBox = document.createElement('div');
      navBox.id = 'nav-landmark-box';
      navBox.innerHTML = `
        <div class="nav-hdr" id="nav-landmark-toggle">
          <span>🧭 이 마을 건물 · 길찾기</span>
          <span id="nav-toggle-caret">▾</span>
        </div>
        <div class="nav-list" id="nav-landmark-list"></div>
      `;
      minimapWrap.appendChild(navBox);
      navBox.querySelector('#nav-landmark-toggle').addEventListener('click', () => {
        navBox.classList.toggle('collapsed');
        const c = navBox.querySelector('#nav-toggle-caret');
        if (c) c.textContent = navBox.classList.contains('collapsed') ? '▸' : '▾';
      });
    }

    function getNavCandidates(sc) {
      if (!sc || !sc.interactables) return [];
      return sc.interactables.filter((it) => it && typeof it.x === 'number' && typeof it.y === 'number');
    }

    function resolveNavTarget(sc) {
      const list = getNavCandidates(sc);
      if (!list.length) return null;
      if (game._pinnedNavId) {
        const pinned = list.find((it) => it.id === game._pinnedNavId);
        if (pinned) return pinned;
        game._pinnedNavId = null;
      }
      // 1순위: 현재 스토리 진행으로 열린 목표 (예: 작은 홀 등)
      const storyHit = list.find((it) => isStoryPriority(it));
      if (storyHit) return storyHit;
      // 2순위: 건물 문/입구
      const doorHit = list.find((it) => it.type === 'door' || it.type === 'era_door');
      if (doorHit) return doorHit;
      return list[0];
    }

    function refreshNavListUI(sc, target) {
      if (!navBox) return;
      if (!sc || sc.mode !== 'wide-roam') {
        navBox.style.display = 'none';
        return;
      }
      const list = getNavCandidates(sc);
      if (!list.length) {
        navBox.style.display = 'none';
        return;
      }
      navBox.style.display = 'block';
      const sig = sc.id + '|' + (target ? target.id : '') + '|' + list.map((it) => it.id + ':' + cleanLabel(it)).join(',');
      const listEl = navBox.querySelector('#nav-landmark-list');
      if (!listEl) return;

      if (sig !== lastNavSignature) {
        lastNavSignature = sig;
        listEl.innerHTML = list.map((it) => {
          const isAct = target && target.id === it.id;
          const distM = Math.max(1, Math.round(Math.hypot(it.x - game.player.x, it.y - game.player.y) / 38));
          const star = isAct ? '★ ' : '';
          return `
            <button type="button" class="nav-item ${isAct ? 'active' : ''}" data-nav-id="${it.id}">
              <span class="nav-name">${star}${iconFor(it)} ${cleanLabel(it)}</span>
              <span class="nav-dist" data-dist-id="${it.id}">${distM}m</span>
            </button>
          `;
        }).join('');
        listEl.querySelectorAll('[data-nav-id]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.navId;
            if (game._pinnedNavId === id) {
              game._pinnedNavId = null;
              game.showToast('🧭 길찾기 자동 목표로 전환했어요.');
            } else {
              game._pinnedNavId = id;
              const hit = list.find((x) => x.id === id);
              if (hit) game.showToast(`🧭 길찾기 안내: ${cleanLabel(hit)}`);
            }
            lastNavSignature = '';
          });
        });
      } else {
        // 거리 텍스트만 가볍게 갱신
        list.forEach((it) => {
          const el = listEl.querySelector(`[data-dist-id="${it.id}"]`);
          if (el) {
            const distM = Math.max(1, Math.round(Math.hypot(it.x - game.player.x, it.y - game.player.y) / 38));
            el.textContent = `${distM}m`;
          }
        });
      }
    }

    // 씬 전환 시 수동 핀 해제
    const origLoad = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      this._pinnedNavId = null;
      lastNavSignature = '';
      origLoad(sceneId, customSpawn, withFade);
    };

    // update() 래핑: 도로 폴리곤 보행 판정 + 부드러운 벽면 슬라이딩
    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      const sc = this.currentScene;
      const prevX = this.player.x;
      const prevY = this.player.y;
      origUpdate(dt);
      if (!sc || !sc._roadPolygons || this.seriMode) return;

      const nx = this.player.x;
      const ny = this.player.y;
      if (nx === prevX && ny === prevY) return;
      if (!isOnRoad(sc, nx, ny)) {
        if (isOnRoad(sc, nx, prevY)) {
          this.player.y = prevY;
        } else if (isOnRoad(sc, prevX, ny)) {
          this.player.x = prevX;
        } else if (isOnRoad(sc, prevX, prevY)) {
          this.player.x = prevX;
          this.player.y = prevY;
        } else {
          // 예전 세이브 등으로 도로 밖에 서 있는 경우: 스폰(도로 중앙) 쪽으로 나오는 이동은 허용
          if (distToRoadCenter(sc, nx, ny) > distToRoadCenter(sc, prevX, prevY)) {
            this.player.x = prevX;
            this.player.y = prevY;
          }
        }
      }
    };

    // ── 6. 건물 명패 · 목적지 비콘 · 화면 밖 나침반 화살표 렌더링 ──────
    function drawWorldNameplatesAndBeacon(ctx, sc, target) {
      if (!sc || sc.mode !== 'wide-roam') return;
      const list = getNavCandidates(sc);
      if (!list.length) return;

      const t = performance.now() * 0.004;
      ctx.save();
      ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
      ctx.scale(game.camera.zoom, game.camera.zoom);
      ctx.translate(-game.camera.x, -game.camera.y);

      list.forEach((it) => {
        const isTarget = target && target.id === it.id;
        // 목표 지점 바닥 펄스 비콘 링
        if (isTarget) {
          const r1 = 38 + (Math.sin(t * 1.4) * 0.5 + 0.5) * 18;
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 220, 120, 0.92)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(it.x, it.y + 8, r1, r1 * 0.38, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 이미 가까워서 [E] 프롬프트가 떠 있는 대상은 명패 중복 생략
        if (!game.dialogueState && game.activeInteractable && game.activeInteractable.id === it.id) return;

        const label = `${isTarget ? '★ ' : ''}${iconFor(it)} ${cleanLabel(it)}`;
        const floatY = it.y - (it.eraTag ? 58 : 42) + (isTarget ? Math.sin(t * 1.2) * 4 : 0);

        ctx.save();
        ctx.font = isTarget
          ? '700 14px -apple-system, BlinkMacSystemFont, sans-serif'
          : '600 13px -apple-system, BlinkMacSystemFont, sans-serif';
        const tw = ctx.measureText(label).width;
        const pw = tw + 22;
        const ph = 28;

        // 그림자 & 반투명 다크 네임플레이트
        ctx.fillStyle = isTarget ? 'rgba(34, 24, 12, 0.88)' : 'rgba(18, 22, 36, 0.78)';
        ctx.strokeStyle = isTarget ? 'rgba(255, 218, 122, 0.95)' : 'rgba(255, 232, 180, 0.45)';
        ctx.lineWidth = isTarget ? 2.0 : 1.3;
        ctx.beginPath();
        ctx.roundRect(it.x - pw / 2, floatY - ph / 2, pw, ph, 14);
        ctx.fill();
        ctx.stroke();

        // 아래쪽 작은 꼬리 삼각형
        ctx.fillStyle = isTarget ? 'rgba(255, 218, 122, 0.92)' : 'rgba(255, 232, 180, 0.45)';
        ctx.beginPath();
        ctx.moveTo(it.x - 5, floatY + ph / 2);
        ctx.lineTo(it.x + 5, floatY + ph / 2);
        ctx.lineTo(it.x, floatY + ph / 2 + 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = isTarget ? '#fff5cf' : '#f4ead4';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, it.x, floatY + 0.5);
        ctx.restore();
      });

      ctx.restore();
    }

    function drawOffscreenWayfinder(ctx, sc, target) {
      if (!sc || sc.mode !== 'wide-roam' || !target || game.dialogueState || game.synthOpen) return;
      const sx = (target.x - game.camera.x) * game.camera.zoom;
      const sy = (target.y - game.camera.y) * game.camera.zoom;
      const vw = game.viewWidth;
      const vh = game.viewHeight;
      const marginX = 92;
      const marginY = 76;

      // 이미 화면 안에 잘 보이면 생략
      if (sx >= marginX && sx <= vw - marginX && sy >= marginY && sy <= vh - marginY) return;

      const cx = vw / 2;
      const cy = vh / 2;
      const angle = Math.atan2(sy - cy, sx - cx);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const maxX = vw / 2 - marginX;
      const maxY = vh / 2 - marginY;
      let scale = Infinity;
      if (Math.abs(cos) > 1e-4) scale = Math.min(scale, maxX / Math.abs(cos));
      if (Math.abs(sin) > 1e-4) scale = Math.min(scale, maxY / Math.abs(sin));

      const ax = cx + cos * scale;
      const ay = cy + sin * scale;
      const distM = Math.max(1, Math.round(Math.hypot(target.x - game.player.x, target.y - game.player.y) / 38));
      const label = `${cleanLabel(target)} · ${distM}m`;

      ctx.save();
      ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);

      // 나침반 화살표 배지
      const pulse = 1 + Math.sin(performance.now() * 0.006) * 0.07;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(pulse, pulse);

      // 화살표 원형 베이스
      ctx.fillStyle = 'rgba(26, 20, 12, 0.88)';
      ctx.strokeStyle = '#ffd87a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 방향 삼각형
      ctx.rotate(angle);
      ctx.fillStyle = '#ffe394';
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, -7);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 화살표 옆 목적지 텍스트 알약
      ctx.font = '700 12.5px -apple-system, BlinkMacSystemFont, sans-serif';
      const tw = ctx.measureText(label).width;
      const pw = tw + 18;
      const ph = 24;
      let lx = ax - cos * (pw / 2 + 28);
      let ly = ay - sin * 28;
      lx = Math.max(pw / 2 + 12, Math.min(vw - pw / 2 - 12, lx));
      ly = Math.max(22, Math.min(vh - 22, ly));

      ctx.fillStyle = 'rgba(24, 19, 12, 0.88)';
      ctx.strokeStyle = 'rgba(255, 218, 122, 0.88)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(lx - pw / 2, ly - ph / 2, pw, ph, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff3cf';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx, ly + 0.5);
      ctx.restore();
    }

    // render() 래핑
    const origRender = game.render.bind(game);
    game.render = function () {
      origRender();
      const sc = this.currentScene;
      if (!sc || sc.mode !== 'wide-roam') {
        if (navBox) navBox.style.display = 'none';
        return;
      }
      const target = resolveNavTarget(sc);
      refreshNavListUI(sc, target);
      drawWorldNameplatesAndBeacon(this.ctx, sc, target);
      drawOffscreenWayfinder(this.ctx, sc, target);
    };

    // renderMinimap() 업그레이드: 건물 마커 + 목표 별표 + 점선 길안내
    const origMinimap = game.renderMinimap.bind(game);
    game.renderMinimap = function (sc) {
      origMinimap(sc);
      const mctx = this.minimapCtx;
      if (!mctx || !sc) return;
      const mw = this.minimapCanvas.width;
      const mh = this.minimapCanvas.height;
      const sx = mw / sc.worldWidth;
      const sy = mh / sc.worldHeight;
      const list = getNavCandidates(sc);
      const target = resolveNavTarget(sc);

      // 1. 플레이어 → 목표 점선 가이드
      if (target) {
        mctx.save();
        mctx.strokeStyle = 'rgba(255, 224, 120, 0.9)';
        mctx.lineWidth = 1.6;
        mctx.setLineDash([4, 3]);
        mctx.beginPath();
        mctx.moveTo(this.player.x * sx, this.player.y * sy);
        mctx.lineTo(target.x * sx, target.y * sy);
        mctx.stroke();
        mctx.setLineDash([]);
        mctx.restore();
      }

      // 2. 모든 건물/상호작용 마커 (금빛 마름모)
      list.forEach((it) => {
        const mx = it.x * sx;
        const my = it.y * sy;
        const isTarget = target && target.id === it.id;
        mctx.save();
        if (isTarget) {
          const pr = 5.5 + (Math.sin(performance.now() * 0.008) * 0.5 + 0.5) * 4;
          mctx.strokeStyle = 'rgba(255, 215, 90, 0.95)';
          mctx.lineWidth = 1.6;
          mctx.beginPath();
          mctx.arc(mx, my, pr, 0, Math.PI * 2);
          mctx.stroke();
        }
        mctx.translate(mx, my);
        mctx.rotate(Math.PI / 4);
        mctx.fillStyle = isTarget ? '#ffea75' : '#ffbe55';
        mctx.strokeStyle = '#1b150d';
        mctx.lineWidth = 1;
        const sz = isTarget ? 3.8 : 2.8;
        mctx.fillRect(-sz, -sz, sz * 2, sz * 2);
        mctx.strokeRect(-sz, -sz, sz * 2, sz * 2);
        mctx.restore();
      });

      // 3. 플레이어 위치 다시 최상단에 선명하게 표시
      mctx.save();
      mctx.fillStyle = '#ffffff';
      mctx.strokeStyle = '#1a1510';
      mctx.lineWidth = 1.4;
      mctx.beginPath();
      mctx.arc(this.player.x * sx, this.player.y * sy, 4.2, 0, Math.PI * 2);
      mctx.fill();
      mctx.stroke();
      mctx.restore();
    };
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(install, 40));
  else setTimeout(install, 40);
})();
