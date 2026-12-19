// 《우리 주인 데뷔시키기》 12개 고화질 마을 맵 · 실제 도로 보행 판정 · 이큐현 차량 경로 · NPC 자유 산책 · 건물 명패 · 길찾기 & 미니맵 패치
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

  function sampleRoadPoints(sc, count, seedOffset) {
    const polys = sc && sc._roadPolygons;
    if (!polys || !polys.length) return [];
    const W = sc.worldWidth, H = sc.worldHeight;
    const pts = [];
    let seed = (seedOffset || 17) * 9301 + 49297;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    let tries = 0;
    while (pts.length < count && tries < count * 80) {
      tries++;
      const x = (0.10 + rand() * 0.80) * W;
      const y = (0.20 + rand() * 0.68) * H;
      if (isOnRoad(sc, x, y)) {
        const car = sc && sc.cameo && sc.cameo.car;
        if (car && Math.hypot(x - car.x, y - car.y) < 220) continue;
        pts.push({ x: Math.round(x), y: Math.round(y) });
      }
    }
    if (!pts.length && sc.spawn) pts.push({ x: sc.spawn.x, y: sc.spawn.y });
    return pts;
  }

  function nearestRoadPoint(sc, x, y, fallbackPts, idx) {
    if (isOnRoad(sc, x, y)) return { x: Math.round(x), y: Math.round(y) };
    if (fallbackPts && fallbackPts.length) {
      let best = fallbackPts[idx % fallbackPts.length];
      let bestD = Infinity;
      for (let i = 0; i < fallbackPts.length; i++) {
        const d = Math.hypot(fallbackPts[i].x - x, fallbackPts[i].y - y);
        if (d < bestD) { bestD = d; best = fallbackPts[i]; }
      }
      return { x: best.x, y: best.y };
    }
    return sc.spawn ? { x: sc.spawn.x, y: sc.spawn.y } : { x, y };
  }

  // ── 2. 12개 야외 마을 + 1967 런던 고화질 맵 · 도로 폴리곤 · 이큐현 차량 · 좌표 매핑 ─
  const HD_TOWNS = {
    p_london_1967: {
      spawn: [0.47, 0.70],
      polygons: [
        [[0.00, 0.29], [0.08, 0.34], [0.34, 0.59], [0.42, 0.65], [0.54, 0.66], [0.56, 0.78], [0.37, 0.82], [0.23, 0.69], [0.00, 0.45]],
        [[0.36, 0.72], [0.57, 0.65], [0.76, 0.90], [0.84, 0.98], [0.56, 0.98], [0.46, 0.90], [0.35, 0.80]],
        [[0.40, 0.65], [0.54, 0.56], [0.68, 0.49], [0.83, 0.39], [0.99, 0.29], [0.99, 0.47], [0.83, 0.57], [0.60, 0.72], [0.46, 0.78]],
        [[0.52, 0.49], [0.56, 0.45], [0.63, 0.51], [0.57, 0.56]],
        [[0.75, 0.58], [0.84, 0.53], [0.90, 0.59], [0.99, 0.67], [0.99, 0.98], [0.79, 0.98], [0.71, 0.89], [0.65, 0.79], [0.70, 0.67]]
      ],
      interactables: {
        p6_hall:   [0.835, 0.405],
        p7_record: [0.790, 0.445],
        p7_door:   [0.930, 0.400]
      },
      npcs: {
        npc_p0_reggie: [0.490, 0.640]
      }
    },
    roots_d01: {
      bgBust: 'assets/cities/roots.webp?v=hd2',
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
        // 야외 무대·피아노 앞 (투어·블루스 연주자)
        npc_c1_bessie:  [0.26, 0.78],
        npc_n321:       [0.18, 0.80],
        npc_n329:       [0.35, 0.79],
        // 작은 교회·여관 포치 앞 (어쿠스틱·델타·가스펠)
        npc_c1_rosetta: [0.35, 0.43],
        npc_c1_stroll:  [0.39, 0.37],
        npc_n326:       [0.29, 0.44],
        npc_n338:       [0.23, 0.46],
        npc_n322:       [0.17, 0.47],
        // 벽돌 일렉트릭 클럽 정문·벤치·골목 앞 (일렉트릭 블루스·초기 로큰롤)
        npc_c1_bigmama: [0.71, 0.43],
        npc_n214:       [0.65, 0.39],
        npc_n323:       [0.60, 0.36],
        npc_n320:       [0.76, 0.45],
        npc_n327:       [0.82, 0.43],
        npc_n328:       [0.87, 0.39]
      },
      cameo: [0.83, 0.54],
      car: [0.80, 0.50],
      carPath: [[0.54, 0.60]],
      carExit: [0.50, 1.06]
    },

    harbor_d02: {
      bgBust: 'assets/cities/jazz.webp?v=hd2',
      spawn: [0.44, 0.60],
      polygons: [
        [[0.01, 0.70], [0.68, 0.42], [0.76, 0.54], [0.04, 0.90]],
        [[0.05, 0.46], [0.39, 0.39], [0.43, 0.59], [0.05, 0.75]],
        [[0.34, 0.34], [0.64, 0.34], [0.66, 0.49], [0.36, 0.54]],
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
        // 중앙 팔각 밴드스탠드 계단 앞
        npc_c2_ellington: [0.49, 0.42],
        npc_n276:         [0.43, 0.40],
        npc_g489:         [0.56, 0.41],
        // 왼쪽 2층 뉴올리언스 살롱·클럽 아치 앞
        npc_c2_billie:    [0.24, 0.50],
        npc_g488:         [0.15, 0.52],
        npc_g495:         [0.21, 0.50],
        npc_g497:         [0.31, 0.47],
        // 강변 선착장(피어) & 아치 다리 입구
        npc_c2_lil:       [0.32, 0.80],
        npc_g496:         [0.42, 0.68],
        npc_g487:         [0.69, 0.45]
      },
      cameo: [0.23, 0.69],
      car: [0.18, 0.72],
      carPath: [[0.34, 0.65]],
      carExit: [-0.06, 0.84]
    },

    ny_street_1959: {
      bgBust: 'assets/cities/modernjazz.webp?v=hd2',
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
        c3_brazil_pavilion:[0.57, 0.80],
        c3_to_c4:          [0.74, 0.86],
        q_c3_memo:         [0.76, 0.52]
      },
      npcs: {
        // 중앙 NY 리허설 스튜디오 정면 보도 (세션·하드밥·포스트밥)
        npc_g499:         [0.39, 0.45],
        npc_g466:         [0.44, 0.45],
        npc_g476:         [0.49, 0.45],
        npc_g473:         [0.54, 0.45],
        npc_g472:         [0.59, 0.45],
        npc_g501:         [0.63, 0.44],
        // 왼쪽 52번가 브라운스톤 & 빨간 차양 반지하 클럽 앞 보도
        npc_g505:         [0.22, 0.39],
        npc_g504:         [0.20, 0.48],
        npc_g500:         [0.26, 0.49],
        npc_g492:         [0.16, 0.61],
        npc_g494:         [0.15, 0.72],
        npc_g478:         [0.14, 0.83],
        npc_g477:         [0.13, 0.91],
        // 오른쪽 윌리엄스버그 철제 다리 입구 & 강변 산책로
        npc_sonny_bridge: [0.84, 0.50],
        npc_n213:         [0.76, 0.47],
        npc_g467:         [0.72, 0.54],
        npc_g475:         [0.79, 0.55],
        npc_g474:         [0.80, 0.72],
        npc_g503:         [0.84, 0.84],
        npc_g465:         [0.68, 0.38],
        // 중앙 분수대 광장 벤치 & 파라솔 테이블 옆
        npc_joao_static:  [0.57, 0.80],
        npc_g468:         [0.42, 0.66],
        npc_g502:         [0.57, 0.66],
        npc_g461:         [0.41, 0.82],
        npc_g479:         [0.48, 0.93]
      },
      cameo: [0.32, 0.62],
      car: [0.29, 0.58],
      carPath: [[0.23, 0.80]],
      carExit: [0.16, 1.06]
    },

    market_c4: {
      bgBust: 'assets/cities/motown.webp?v=hd2',
      spawn: [0.42, 0.56],
      polygons: [
        [[0.01, 0.78], [0.68, 0.02], [0.84, 0.02], [0.14, 0.98], [0.01, 0.98]],
        [[0.36, 0.42], [0.76, 0.36], [0.92, 0.60], [0.64, 0.96], [0.34, 0.78]],
        [[0.20, 0.34], [0.42, 0.24], [0.46, 0.36], [0.24, 0.46]],
        [[0.66, 0.36], [0.86, 0.44], [0.80, 0.56], [0.60, 0.46]]
      ],
      interactables: {
        c4_marvin:       [0.29, 0.38],
        c4_otis_cropper: [0.76, 0.46],
        c4_stevie:       [0.44, 0.70],
        c4_to_c5:        [0.56, 0.88],
        q_c4_45rpm:      [0.44, 0.50],
        q_c4_compare:    [0.72, 0.48]
      },
      npcs: {
        npc_c4_marvin: [0.29, 0.38],
        npc_c4_stevie: [0.44, 0.70]
      },
      cameo: [0.25, 0.74],
      car: [0.22, 0.70],
      carPath: [[0.10, 0.83]],
      carExit: [-0.05, 0.98]
    },

    wind_c5: {
      bgBust: 'assets/cities/soul.webp?v=hd2',
      spawn: [0.50, 0.58],
      polygons: [
        [[0.22, 0.42], [0.76, 0.38], [0.82, 0.58], [0.68, 0.76], [0.26, 0.72]],
        [[0.18, 0.32], [0.42, 0.32], [0.44, 0.48], [0.20, 0.50]],
        [[0.60, 0.28], [0.88, 0.28], [0.88, 0.48], [0.62, 0.48]],
        [[0.12, 0.66], [0.40, 0.62], [0.42, 0.86], [0.14, 0.88]],
        [[0.58, 0.62], [0.88, 0.64], [0.90, 0.88], [0.62, 0.88]]
      ],
      interactables: {
        c5_carole:    [0.77, 0.36],
        c5_woody:     [0.76, 0.76],
        c5_cabin:     [0.29, 0.42],
        c5_to_c6:     [0.52, 0.82],
        q_c5_bowl:    [0.46, 0.66],
        q_c5_observe: [0.70, 0.72]
      },
      npcs: {
        // 오른쪽 위 야외 포크 공연장 무대 & 객석 벤치
        npc_c5_carole: [0.77, 0.36],
        npc_n289:      [0.64, 0.36],
        npc_n290:      [0.71, 0.38],
        npc_n293:      [0.84, 0.36],
        npc_g344:      [0.66, 0.44],
        npc_g345:      [0.78, 0.46],
        // 왼쪽 위 통나무 오두막(창가의 작은 집) 현관 & 돌담 앞
        npc_n236:      [0.27, 0.44],
        npc_n300:      [0.33, 0.42],
        npc_g343:      [0.38, 0.45],
        npc_n301:      [0.21, 0.47],
        // 오른쪽 아래 언덕 전망대 돌마당 벤치 주변
        npc_g339:      [0.65, 0.74],
        npc_g340:      [0.72, 0.83],
        npc_g341:      [0.84, 0.79],
        npc_n295:      [0.78, 0.68],
        npc_n296:      [0.87, 0.71],
        // 중앙 돌우물 & 개울 나무다리 옆
        npc_n297:      [0.55, 0.58],
        npc_n298:      [0.34, 0.70]
      },
      cameo: [0.37, 0.72],
      car: [0.34, 0.68],
      carPath: [[0.18, 0.78]],
      carExit: [-0.05, 0.92]
    },

    electric_c6: {
      bgBust: 'assets/cities/rock.webp?v=hd2',
      spawn: [0.52, 0.56],
      polygons: [
        [[0.20, 0.44], [0.82, 0.34], [0.86, 0.64], [0.22, 0.72]],
        [[0.42, 0.18], [0.58, 0.18], [0.60, 0.48], [0.42, 0.48]],
        [[0.20, 0.38], [0.44, 0.36], [0.46, 0.54], [0.22, 0.56]],
        [[0.62, 0.28], [0.88, 0.28], [0.88, 0.48], [0.62, 0.48]],
        [[0.16, 0.64], [0.44, 0.62], [0.46, 0.88], [0.16, 0.88]],
        [[0.58, 0.60], [0.88, 0.62], [0.88, 0.88], [0.60, 0.88]]
      ],
      interactables: {
        c6_beatles:   [0.32, 0.48],
        c6_lennon:    [0.74, 0.38],
        c6_basement:  [0.27, 0.76],
        c6_to_c7:     [0.50, 0.82],
        q_c6_reel:    [0.64, 0.66],
        q_c6_deliver: [0.36, 0.50]
      },
      npcs: {
        // 왼쪽 벽돌 스튜디오 현관 계단 & 옆 보도
        npc_c6_beatles: [0.32, 0.48],
        npc_n483:       [0.39, 0.45],
        // 오른쪽 기타·앰프 악기점 쇼윈도 앞
        npc_n485:       [0.72, 0.38]
      },
      cameo: [0.62, 0.68],
      car: [0.66, 0.64],
      carPath: [[0.84, 0.74]],
      carExit: [1.05, 0.84]
    },

    global_c7: {
      bgBust: 'assets/cities/global.webp?v=hd2',
      spawn: [0.52, 0.54],
      polygons: [
        [[0.18, 0.38], [0.84, 0.36], [0.88, 0.62], [0.16, 0.64]],
        [[0.18, 0.32], [0.44, 0.32], [0.44, 0.50], [0.18, 0.50]],
        [[0.60, 0.30], [0.86, 0.30], [0.86, 0.50], [0.60, 0.50]],
        [[0.22, 0.60], [0.78, 0.60], [0.82, 0.84], [0.24, 0.84]]
      ],
      interactables: {
        c7_tubby:       [0.31, 0.44],
        c7_fela:        [0.73, 0.42],
        c7_brazil_dock: [0.56, 0.74],
        c7_to_c8:       [0.48, 0.80],
        q_c7_spring:    [0.42, 0.72],
        q_c7_deliver:   [0.35, 0.46]
      },
      npcs: {
        // 왼쪽 카리브 믹싱 하우스 스피커·포치 앞
        npc_c7_tubby: [0.31, 0.44],
        npc_g459:     [0.24, 0.47],
        npc_g441:     [0.37, 0.43],
        npc_g442:     [0.43, 0.45],
        // 오른쪽 야외 라틴/아프로 무대 & 아치 회랑 카페 앞
        npc_g451:     [0.64, 0.44],
        npc_g452:     [0.70, 0.46],
        npc_g453:     [0.77, 0.45],
        npc_g458:     [0.84, 0.47],
        npc_g447:     [0.58, 0.39],
        npc_g448:     [0.88, 0.44],
        npc_g449:     [0.53, 0.36],
        // 중앙 음반 가판대(천막) 앞
        npc_g443:     [0.31, 0.56],
        npc_g444:     [0.38, 0.61],
        npc_g445:     [0.48, 0.50],
        npc_g446:     [0.57, 0.54],
        // 아래쪽 항구 부두(독) & 나무 상자 옆
        npc_g436:     [0.28, 0.72],
        npc_g454:     [0.36, 0.74],
        npc_g455:     [0.50, 0.71],
        npc_g456:     [0.61, 0.74]
      },
      cameo: [0.67, 0.59],
      car: [0.64, 0.55],
      carPath: [[0.32, 0.66]],
      carExit: [-0.05, 0.78]
    },

    light_c8: {
      bgBust: 'assets/cities/electronic.webp?v=hd2',
      spawn: [0.50, 0.55],
      polygons: [
        [[0.24, 0.38], [0.76, 0.38], [0.82, 0.62], [0.18, 0.62]],
        [[0.22, 0.34], [0.44, 0.34], [0.44, 0.48], [0.22, 0.48]],
        [[0.56, 0.34], [0.78, 0.34], [0.78, 0.50], [0.56, 0.50]],
        [[0.18, 0.60], [0.84, 0.60], [0.84, 0.86], [0.18, 0.86]]
      ],
      interactables: {
        c8_delia:     [0.32, 0.42],
        c8_wendy:     [0.66, 0.44],
        c8_donna:     [0.50, 0.79],
        c8_to_c9:     [0.50, 0.84],
        q_c8_tape:    [0.36, 0.46],
        q_c8_deliver: [0.62, 0.47]
      },
      npcs: {
        // 왼쪽 위 테이프·아날로그 공방 건물 앞 테라스
        npc_g413:     [0.24, 0.44],
        npc_g414:     [0.29, 0.43],
        npc_g396:     [0.34, 0.42],
        npc_g415:     [0.40, 0.40],
        npc_g398:     [0.18, 0.48],
        npc_g416:     [0.26, 0.49],
        // 오른쪽 위 유리돔 신시사이저 연구소 계단 앞
        npc_g422:     [0.58, 0.43],
        npc_g412:     [0.63, 0.45],
        npc_g419:     [0.68, 0.47],
        npc_g420:     [0.74, 0.49],
        npc_g421:     [0.79, 0.51],
        npc_g424:     [0.65, 0.52],
        // 중앙 광장 벤치 & 난간 가장자리
        npc_n249:     [0.50, 0.47],
        npc_g399:     [0.33, 0.54],
        npc_g400:     [0.68, 0.55],
        npc_g401:     [0.38, 0.61],
        npc_g402:     [0.62, 0.61],
        npc_g417:     [0.44, 0.63],
        npc_g418:     [0.56, 0.63],
        // 아래쪽 수변 야간 데크 (디스코·하우스·테크노 DJ 부스 앞)
        npc_c8_donna: [0.50, 0.80],
        npc_g409:     [0.24, 0.77],
        npc_g403:     [0.34, 0.78],
        npc_g406:     [0.40, 0.80],
        npc_g407:     [0.60, 0.80],
        npc_g408:     [0.66, 0.78],
        npc_g423:     [0.76, 0.77]
      },
      cameo: [0.66, 0.69],
      car: [0.70, 0.65],
      carPath: [[0.86, 0.75]],
      carExit: [1.05, 0.85]
    },

    hiphop_c9: {
      bgBust: 'assets/cities/future.webp?v=hd2',
      spawn: [0.48, 0.58],
      polygons: [
        [[0.20, 0.40], [0.78, 0.40], [0.84, 0.78], [0.18, 0.78]],
        [[0.20, 0.36], [0.46, 0.36], [0.46, 0.54], [0.20, 0.54]],
        [[0.52, 0.36], [0.78, 0.36], [0.78, 0.54], [0.52, 0.54]],
        [[0.12, 0.72], [0.88, 0.72], [0.88, 0.90], [0.12, 0.90]]
      ],
      interactables: {
        c9_herc:      [0.34, 0.50],
        c9_dilla:     [0.64, 0.49],
        c9_wall:      [0.66, 0.72],
        c9_to_c10:    [0.50, 0.86],
        q_c9_crayon:  [0.40, 0.52],
        q_c9_deliver: [0.60, 0.76]
      },
      npcs: {
        // 줄무늬 천막 턴테이블 무대 앞
        npc_c9_herc: [0.34, 0.50],
        // 벽돌 비트 작업실 건물 입구 앞
        npc_g379:    [0.64, 0.50],
        // 그래피티 벽화 & 조명 계단 앞
        npc_n340:    [0.66, 0.72]
      },
      cameo: [0.25, 0.82],
      car: [0.22, 0.78],
      carPath: [[0.09, 0.85]],
      carExit: [-0.05, 0.93]
    },

    pop_c10: {
      bgBust: 'assets/cities/pop.webp?v=hd2',
      spawn: [0.54, 0.64],
      polygons: [
        [[0.18, 0.46], [0.86, 0.44], [0.90, 0.82], [0.14, 0.84]],
        [[0.24, 0.40], [0.48, 0.40], [0.48, 0.58], [0.24, 0.58]],
        [[0.64, 0.38], [0.88, 0.38], [0.88, 0.58], [0.64, 0.58]]
      ],
      interactables: {
        c10_mj_quincy:   [0.76, 0.50],
        c10_prince:      [0.36, 0.50],
        c10_to_epilogue: [0.50, 0.80],
        q_c10_cuesheet:  [0.64, 0.62],
        q_c10_deliver:   [0.41, 0.53]
      },
      npcs: {
        // 오른쪽 야외 원형 콘서트 셸 무대 앞
        npc_c10_mj: [0.76, 0.50],
        npc_g389:   [0.70, 0.51],
        npc_g390:   [0.82, 0.52],
        // 왼쪽 방송국 정문 & 옆 테라스 앞
        npc_g391:   [0.36, 0.51],
        npc_g392:   [0.43, 0.49],
        // 중앙 뒤편 프로듀서 스튜디오 앞
        npc_g393:   [0.55, 0.45]
      },
      cameo: [0.27, 0.78],
      car: [0.24, 0.74],
      carPath: [[0.10, 0.82]],
      carExit: [-0.05, 0.90]
    },

    echo_x1: {
      bgBust: 'assets/cities/crossroads.webp?v=hd2',
      spawn: [0.48, 0.58],
      polygons: [
        [[0.16, 0.40], [0.86, 0.38], [0.88, 0.72], [0.16, 0.74]],
        [[0.18, 0.34], [0.44, 0.34], [0.44, 0.52], [0.18, 0.52]],
        [[0.62, 0.34], [0.88, 0.34], [0.88, 0.52], [0.62, 0.52]],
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
      cameo: [0.65, 0.62],
      car: [0.62, 0.58],
      carPath: [[0.32, 0.72]],
      carExit: [-0.05, 0.88]
    },

    eastasia_x2: {
      bgBust: 'assets/cities/eastasia.webp?v=hd2',
      spawn: [0.50, 0.62],
      polygons: [
        [[0.12, 0.48], [0.88, 0.46], [0.90, 0.74], [0.12, 0.76]],
        [[0.50, 0.40], [0.82, 0.40], [0.82, 0.60], [0.50, 0.60]],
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
      cameo: [0.60, 0.66],
      car: [0.64, 0.62],
      carPath: [[0.84, 0.72]],
      carExit: [1.05, 0.82]
    }
  };

  // NPC가 적은 마을(C4 · X1 · X2)에도 자유 산책 주민/음악가 보강
  const EXTRA_ROAM_NPCS = {
    market_c4: [
      { id: 'npc_roam_c4_1', name: '디트로이트 코러스 가수', color: '#c98a3c', bubble: '♪', dialogueId: 'roam_c4_1' },
      { id: 'npc_roam_c4_2', name: '음반 상자 나르는 청년', color: '#5da271', bubble: '♫', dialogueId: 'roam_c4_2' },
      { id: 'npc_roam_c4_3', name: '멤피스 혼 섹션 연주자', color: '#8f5d47', bubble: '🎺', dialogueId: 'roam_c4_3' }
    ],
    echo_x1: [
      { id: 'npc_roam_x1_1', name: '승강장 여행객', color: '#b56576', bubble: '♪', dialogueId: 'roam_x1_1' },
      { id: 'npc_roam_x1_2', name: '타블라 연습생', color: '#c98a3c', bubble: '♫', dialogueId: 'roam_x1_2' },
      { id: 'npc_roam_x1_3', name: '극장 악보 배달원', color: '#5b7fa6', bubble: '♬', dialogueId: 'roam_x1_3' }
    ],
    eastasia_x2: [
      { id: 'npc_roam_x2_1', name: '바이닐 수집가', color: '#e07a9a', bubble: '♪', dialogueId: 'roam_x2_1' },
      { id: 'npc_roam_x2_2', name: '신스팝 팬 청년', color: '#5b7fa6', bubble: '♫', dialogueId: 'roam_x2_2' },
      { id: 'npc_roam_x2_3', name: '인디 밴드 베이시스트', color: '#6f8f5a', bubble: '🎸', dialogueId: 'roam_x2_3' }
    ]
  };

  const EXTRA_ROAM_DIALOGUES = {
    roam_c4_1: [
      { speaker: '디트로이트 코러스 가수', portrait: 'npc', text: '오늘은 화음이 유독 맑게 울리네요! 세리도 박자 맞추고 있는 건가요?' },
      { speaker: '세리', portrait: 'seri', text: '(꼬리를 두 번 탁탁 흔들며 귀를 쫑긋 세운다.)' }
    ],
    roam_c4_2: [
      { speaker: '음반 상자 나르는 청년', portrait: 'npc', text: '방금 찍어 나온 45회전 싱글들이에요. 디트로이트 쪽이랑 멤피스 쪽 소리가 완전히 다르답니다.' }
    ],
    roam_c4_3: [
      { speaker: '멤피스 혼 섹션 연주자', portrait: 'npc', text: '한 번에 쭉 녹음할 때 나오는 뜨거움이 있거든요. 광장 끝 스튜디오 쪽에서 관악기 소리 들려요!' }
    ],
    roam_x1_1: [
      { speaker: '승강장 여행객', portrait: 'npc', text: '이 역은 카이로에서 온 선율도, 뭄바이에서 온 노래도 다 한 플랫폼에서 만나요.' }
    ],
    roam_x1_2: [
      { speaker: '타블라 연습생', portrait: 'npc', text: '타-게-나-틴… 리듬 주기가 길어서 처음엔 헷갈리는데, 몸에 익으면 춤추듯 편해요!' },
      { speaker: '세리', portrait: 'seri', text: '(앞발로 바닥을 톡톡 두드려 본다.)' }
    ],
    roam_x1_3: [
      { speaker: '극장 악보 배달원', portrait: 'npc', text: '소극장 쪽에서 곧 녹음이 시작된대요. 목소리가 정말 맑게 울리는 곳이에요.' }
    ],
    roam_x2_1: [
      { speaker: '바이닐 수집가', portrait: 'npc', text: '벚꽃 잎 날리는 이 거리에선 수입 음반 찾는 재미가 쏠쏠해요. 1970~80년대 명반이 가득하거든요.' }
    ],
    roam_x2_2: [
      { speaker: '신스팝 팬 청년', portrait: 'npc', text: '도쿄 스튜디오 쪽에서 시퀀서 소리가 들려요! 세리도 전자음 소리가 신기한가 보네요.' }
    ],
    roam_x2_3: [
      { speaker: '인디 밴드 베이시스트', portrait: 'npc', text: '한국 음악사 무대 쪽도 꼭 들러 보세요. 우리말 억양이 리듬이랑 붙을 때 진짜 멋있거든요.' }
    ]
  };

  // ── 3. 건물 명패 · 길찾기 라벨 정리 유틸 ──────────────────────────────
  function stripLeadingEmoji(str) {
    return String(str || '').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\s→]+/u, '').trim();
  }

  function cleanLabel(it) {
    if (!it) return '';
    if (it.eraTag && it.type === 'era_door') {
      const raw = stripLeadingEmoji(it.prompt || '')
        .replace(/\[E\]\s*/g, '')
        .replace(/\[사이드\]\s*/g, '')
        .replace(/\s*\([^)]*\)\s*/g, ' ')
        .trim();
      const short = raw.length > 18 ? raw.slice(0, 17) + '…' : raw;
      return short || it.eraTag;
    }
    let s = stripLeadingEmoji(it.prompt || it.eraTag || it.id || '')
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

  const TRANSIT_ICONS = {
    train: '🚂',
    ferry: '⛴️',
    bus: '🚌',
    airport: '✈️',
    subway: '🚇',
    portal: '🌀'
  };

  function getBuildingIcon(it, flags) {
    if (!it) return '📍';
    const f = flags || (window.gameInstance && window.gameInstance.flags) || {};
    if (it.unlockFlag) {
      if (!f[it.unlockFlag]) return '🔒';
      return TRANSIT_ICONS[it.transitKind] || '🌀';
    }
    if (it.transitKind && TRANSIT_ICONS[it.transitKind]) return TRANSIT_ICONS[it.transitKind];
    const hay = `${it.id || ''} ${it.prompt || ''} ${it.eraTag || ''} ${it.targetScene || ''}`;
    if (/기차역|승강장|완행|역\s*개찰/.test(hay)) return '🚂';
    if (/공항|탑승구|탑승\s*게이트|비행/.test(hay)) return '✈️';
    if (/여객선|부두|선착장|페리|항구\s*부두/.test(hay)) return '⛴️';
    if (/버스|정류장/.test(hay)) return '🚌';
    if (/지하철|전철|브롱크스.*역/.test(hay)) return '🚇';
    if (/포탈|빛의\s*문|귀환의\s*문|현실로/.test(hay)) return '🌀';
    if (/식당|레스토랑|국밥|분식|다이닝|음식점/.test(hay)) return '🍽️';
    if (/카페|찻집|다방|커피/.test(hay)) return '☕';
    if (/리스닝\s*바|\b바\b|펍|살롱|주크|라운지/.test(hay)) return '🍸';
    if (/수리점|장비점|장비\s*가게|수리/.test(hay)) return '🔧';
    if (/공방|믹싱|데크|턴테이블|시퀀서|사운드\s*시스템/.test(hay)) return '🎛️';
    if (/악기점|피아노|건반|업라이트/.test(hay)) return '🎹';
    if (/기타|시타르|앰프/.test(hay)) return '🎸';
    if (/축음기|라디오|스피커/.test(hay)) return '📻';
    if (/교회|예배당|채플|성당/.test(hay)) return '⛪';
    if (/재즈\s*클럽|반지하\s*클럽|클럽|백스테이지/.test(hay)) return '🎷';
    if (/녹음실|천막\s*녹음|스튜디오|합주실|연습실|부스/.test(hay)) return '🎙️';
    if (/방송국|방송\s*무대|그린룸|TV|전광판/.test(hay)) return '📡';
    if (/연주홀|공연장|소극장|작은\s*홀|홀\b|극장/.test(hay)) return '🎭';
    if (/무대|밴드스탠드|오픈\s*마이크|파티/.test(hay)) return '🎤';
    if (/레코드|음반|아티스트\s*명부|바이닐|LP|가게|시장/.test(hay)) return '💿';
    if (/여관|오두막|창가|작업실|집|복도|\b방\b/.test(hay)) return '🏠';
    if (/다리|브리지/.test(hay)) return '🌉';
    if (/언덕|정자|벤치|공원|정원/.test(hay)) return '🌳';
    if (/출구|나가기|거리로|현관|문\s*밖/.test(hay)) return '🚪';
    if (it.type === 'era_door') return '💿';
    if (it.type === 'object') return '✨';
    return '📍';
  }
  window.getBuildingIcon = getBuildingIcon;
  function iconFor(it) { return getBuildingIcon(it); }

  function isStoryPriority(it) {
    if (!it) return false;
    if (it.showIf && !/^sq_/.test(it.id || '')) return true;
    if (it.id && /^p\d_|^c\d+_to_/.test(it.id)) return true;
    return false;
  }

  // ── 4. 씬 적용 (도로 폴리곤 · 이큐현 차량 · 자유 산책 NPC) ────────────
  function applyTownDefs() {
    const scenes = window.GAME_SCENES;
    const dlgs = window.GAME_DIALOGUES || (window.GAME_DIALOGUES = {});
    Object.assign(dlgs, EXTRA_ROAM_DIALOGUES);
    if (!scenes) return;

    const townIds = Object.keys(HD_TOWNS);
    townIds.forEach((id, townIdx) => {
      const cfg = HD_TOWNS[id];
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

      sc.npcs = sc.npcs || [];
      // 그림 없는 막대기 더미 주민(EXTRA_ROAM_NPCS) 자동 추가 비활성화

      const roadPool = sampleRoadPoints(sc, 48, townIdx + 5);

      // artist_gate_* 명부 입구가 다른 건물/NPC 상호작용과 겹치지 않도록 260px 이상 자동 이격
      const allItLists = [sc.interactables, sc._allInteractables].filter(Boolean);
      const uniqueIts = [];
      const seenIt = new Set();
      allItLists.forEach((list) => list.forEach((it) => { if (it && !seenIt.has(it)) { seenIt.add(it); uniqueIts.push(it); } }));
      uniqueIts.forEach((it) => {
        if (!it || !/^artist_gate_/.test(it.id || '')) return;
        const others = uniqueIts.filter((o) => o && o !== it && typeof o.x === 'number');
        const minDist = (px, py) => others.reduce((m, o) => Math.min(m, Math.hypot(o.x - px, o.y - py)), Infinity);
        if (minDist(it.x, it.y) < 260 && roadPool.length) {
          let bestPt = null;
          let bestScore = -1;
          roadPool.forEach((pt) => {
            const md = minDist(pt.x, pt.y);
            if (md > bestScore) { bestScore = md; bestPt = pt; }
          });
          if (bestPt && bestScore > minDist(it.x, it.y)) {
            it.x = bestPt.x;
            it.y = bestPt.y;
          }
        }
      });

      sc.npcs.forEach((n, idx) => {
        const pinnedPt = cfg.npcs && cfg.npcs[n.id];
        if (pinnedPt) {
          n.x = Math.round(pinnedPt[0] * W);
          n.y = Math.round(pinnedPt[1] * H);
        } else {
          const startPt = nearestRoadPoint(sc, n.x, n.y, roadPool, idx * 3 + 1);
          n.x = startPt.x;
          n.y = startPt.y;
        }
        n.waypoints = [{ x: n.x, y: n.y }];
        n.speed = 0;
        n._isStroller = false;
      });

      if (cfg.cameo && sc.cameo) {
        const cx = Math.round(cfg.cameo[0] * W);
        const cy = Math.round(cfg.cameo[1] * H);
        sc.cameo.x = cx;
        sc.cameo.y = cy;
        if (sc.cameo.patrol) sc.cameo.patrol = [{ x: cx, y: cy }];
        if (sc.cameo.car) {
          const carPt = cfg.car || [cfg.cameo[0] + 0.04, cfg.cameo[1] + 0.01];
          const carX = Math.round(carPt[0] * W);
          const carY = Math.round(carPt[1] * H);
          sc.cameo.car.x = carX;
          sc.cameo.car.y = carY;
          if (cfg.carPath) {
            sc.cameo.car.path = cfg.carPath.map(([px, py]) => ({ x: Math.round(px * W), y: Math.round(py * H) }));
          }
          if (cfg.carExit) {
            const ex = Math.round(cfg.carExit[0] * W);
            const ey = Math.round(cfg.carExit[1] * H);
            sc.cameo.car.exitX = ex;
            sc.cameo.car.exitY = ey;
            sc.cameo.car._exitX0 = ex;
            sc.cameo.car._exitY0 = ey;
            const firstX = (cfg.carPath && cfg.carPath[0]) ? Math.round(cfg.carPath[0][0] * W) : ex;
            sc.cameo.car.flip = firstX > carX;
          }
          sc.cameo.car._route = null;
        }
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
        width: 236px;
        background: rgba(255, 250, 246, 0.82);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(155, 138, 196, 0.36);
        border-radius: 12px;
        padding: 6px 9px;
        color: #3a314c;
        box-shadow: 0 6px 18px rgba(38, 28, 62, 0.16);
        pointer-events: auto;
      }
      #nav-landmark-box .nav-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font: 700 11.5px/1.3 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
        color: #463a64;
        margin-bottom: 5px;
        cursor: pointer;
        user-select: none;
      }
      #nav-landmark-box .nav-hdr-title {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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
        padding: 5px 8px;
        border-radius: 8px;
        border: 1px solid rgba(145, 128, 188, 0.22);
        background: rgba(255, 255, 255, 0.62);
        color: #3f3554;
        font: 600 11.5px/1.25 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
        text-align: left;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      #nav-landmark-box .nav-item:hover {
        background: rgba(240, 232, 255, 0.9);
        border-color: rgba(132, 110, 190, 0.5);
      }
      #nav-landmark-box .nav-item.active {
        background: rgba(236, 226, 255, 0.95);
        border-color: rgba(126, 102, 188, 0.72);
        color: #302450;
      }
      #nav-landmark-box .nav-item .nav-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      #nav-landmark-box .nav-item .nav-dist {
        font-size: 10.5px;
        color: #7c67b0;
        font-weight: 700;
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

    Object.keys(HD_TOWNS).forEach((id) => {
      const sc = window.GAME_SCENES && window.GAME_SCENES[id];
      if (!sc || !sc.bgImage) return;
      const im = new Image();
      im.onload = () => { game.sceneImages[id] = im; };
      im.src = sc.bgImage;
    });

    game._pinnedNavId = null;
    let lastNavSignature = '';

    const mouseWorld = { x: -99999, y: -99999, active: false };
    if (game.canvas && !game._navMouseBound) {
      game._navMouseBound = true;
      game.canvas.addEventListener('mousemove', (e) => {
        const r = game.canvas.getBoundingClientRect();
        const sx = e.clientX - r.left;
        const sy = e.clientY - r.top;
        mouseWorld.x = game.camera.x + sx / (game.camera.zoom || 1);
        mouseWorld.y = game.camera.y + sy / (game.camera.zoom || 1);
        mouseWorld.active = true;
      });
      game.canvas.addEventListener('mouseleave', () => { mouseWorld.active = false; });
    }

    const minimapWrap = document.getElementById('minimap-wrap');
    let navBox = document.getElementById('nav-landmark-box');
    if (minimapWrap && !navBox) {
      navBox = document.createElement('div');
      navBox.id = 'nav-landmark-box';
      navBox.className = 'collapsed';
      navBox.innerHTML = `
        <div class="nav-hdr" id="nav-landmark-toggle">
          <span class="nav-hdr-title" id="nav-hdr-summary">🧭 길찾기</span>
          <span id="nav-toggle-caret">▸</span>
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
      const f = game.flags || {};
      const isLockedGate = (it) => !!(it && it.unlockFlag && !f[it.unlockFlag]);
      if (game._pinnedNavId) {
        const pinned = list.find((it) => it.id === game._pinnedNavId);
        if (pinned) return pinned;
        game._pinnedNavId = null;
      }
      if (sc.id === 'p_london_1967') {
        if (f.p_chase && !f.p_gotEnvelope) {
          return { id: 'seri_chase', x: game.seri.x, y: game.seri.y, prompt: '🐾 세리 쫓아가기', type: 'npc' };
        }
        if (!f.p_toHall) {
          const reg = (sc.npcs || []).find((n) => n.id === 'npc_p0_reggie');
          if (reg) return { id: 'npc_p0_reggie', x: reg.x, y: reg.y, prompt: f.p_gotEnvelope ? '레지널드 드와이트에게 봉투 돌려주기' : '레지널드 드와이트', type: 'npc' };
        }
        const wantId = !f.p_jammed ? 'p6_hall' : (!f.p_doorOpen ? 'p7_record' : 'p7_door');
        const hit = list.find((it) => it.id === wantId);
        if (hit) return hit;
      }
      if (!list.length) return null;
      if (sc.id === 'roots_d01') {
        const wantId = !f.bar_c1 ? 'c1_wagon_stage' : (!f.c1_ros_done ? 'c1_chapel_inn' : (!f.c1_bigmama1 ? 'c1_electric_club' : (f.c1_doorOpen ? 'c1_to_c2' : null)));
        if (wantId) { const hit = list.find((it) => it.id === wantId); if (hit) return hit; }
      }
      if (sc.id === 'harbor_d02') {
        const wantId = !f.c2_memo ? 'c2_piano_pier' : (!f.c2_named ? 'c2_bandstand' : (!f.c2_listened ? 'c2_small_stage' : (f.c2_doorOpen ? 'c2_to_c3' : null)));
        if (wantId) { const hit = list.find((it) => it.id === wantId); if (hit) return hit; }
      }
      const unlocked = list.filter((it) => !isLockedGate(it));
      const pool = unlocked.length ? unlocked : list;
      const qEl = document.getElementById('hud-quest-text');
      const qText = qEl ? qEl.textContent : '';
      if (qText) {
        const words = qText.replace(/[^가-힣A-Za-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 2 && !/들어가|가서|찾기|대화|이동|하기|눌러|보세요|으로|에서/.test(w));
        let best = null; let bestScore = 0;
        pool.forEach((it) => {
          const hay = (it.prompt || '') + ' ' + (it.eraTag || '') + ' ' + cleanLabel(it);
          let score = 0;
          words.forEach((w) => { if (hay.includes(w)) score += w.length; });
          if (score > bestScore) { bestScore = score; best = it; }
        });
        if (best && bestScore >= 2) return best;
      }
      const storyHit = pool.find((it) => isStoryPriority(it));
      if (storyHit) return storyHit;
      const doorHit = pool.find((it) => it.type === 'door' || it.type === 'era_door');
      if (doorHit) return doorHit;
      return pool[0];
    }
    game.resolveNavTarget = resolveNavTarget;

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
      const sumEl = navBox.querySelector('#nav-hdr-summary');
      if (sumEl && target) {
        const dm = Math.max(1, Math.round(Math.hypot(target.x - game.player.x, target.y - game.player.y) / 38));
        sumEl.textContent = `◈ ${cleanLabel(target)} · ${dm}m`;
      }
      const sig = sc.id + '|' + (target ? target.id : '') + '|' + list.map((it) => it.id + ':' + cleanLabel(it)).join(',');
      const listEl = navBox.querySelector('#nav-landmark-list');
      if (!listEl) return;

      if (sig !== lastNavSignature) {
        lastNavSignature = sig;
        listEl.innerHTML = list.map((it) => {
          const isAct = target && target.id === it.id;
          const distM = Math.max(1, Math.round(Math.hypot(it.x - game.player.x, it.y - game.player.y) / 38));
          const mark = isAct ? '✦ ' : '· ';
          return `
            <button type="button" class="nav-item ${isAct ? 'active' : ''}" data-nav-id="${it.id}">
              <span class="nav-name">${mark}${cleanLabel(it)}</span>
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
        list.forEach((it) => {
          const el = listEl.querySelector(`[data-dist-id="${it.id}"]`);
          if (el) {
            const distM = Math.max(1, Math.round(Math.hypot(it.x - game.player.x, it.y - game.player.y) / 38));
            el.textContent = `${distM}m`;
          }
        });
      }
    }

    const origLoad = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      this._pinnedNavId = null;
      lastNavSignature = '';
      origLoad(sceneId, customSpawn, withFade);
    };

    const origUpdate = game.update.bind(game);
    const REACT_BUBBLES = ['♪', '👋', '🐾?', '♫', '✨'];
    game.update = function (dt) {
      const sc = this.currentScene;
      const prevX = this.player.x;
      const prevY = this.player.y;

      if (sc && sc.npcs && !this.dialogueState && !this.synthOpen) {
        sc.npcs.forEach((npc, idx) => {
          const d = Math.hypot(npc.x - this.player.x, npc.y - this.player.y);
          if (d < 155) {
            npc._facing = this.player.x >= npc.x ? 1 : -1;
            if (npc._isStroller) npc._pauseTimer = Math.max(npc._pauseTimer || 0, 0.45);
            if (!npc._reactedNear) {
              npc._reactedNear = true;
              npc._origBubble = npc._origBubble != null ? npc._origBubble : npc.bubble;
              npc.bubble = REACT_BUBBLES[idx % REACT_BUBBLES.length];
            }
          } else if (d > 210 && npc._reactedNear) {
            npc._reactedNear = false;
            if (npc._origBubble != null) npc.bubble = npc._origBubble;
          }
        });
      }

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
        } else if (distToRoadCenter(sc, nx, ny) > distToRoadCenter(sc, prevX, prevY)) {
          this.player.x = prevX;
          this.player.y = prevY;
        }
      }
    };

    function drawWorldNameplatesAndBeacon(ctx, sc, target) {
      if (!sc || sc.mode !== 'wide-roam') return;
      const list = getNavCandidates(sc);
      const t = performance.now() * 0.004;

      ctx.save();
      ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
      ctx.scale(game.camera.zoom, game.camera.zoom);
      ctx.translate(-game.camera.x, -game.camera.y);

      list.forEach((it) => {
        const isTarget = target && target.id === it.id;
        if (isTarget) {
          const r1 = 36 + (Math.sin(t * 1.4) * 0.5 + 0.5) * 14;
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 224, 130, 0.88)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(it.x, it.y + 8, r1, r1 * 0.36, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (!game.dialogueState && game.activeInteractable && game.activeInteractable.id === it.id) return;

        const playerD = Math.hypot(it.x - game.player.x, it.y - game.player.y);
        const hoverD = mouseWorld.active ? Math.hypot(it.x - mouseWorld.x, (it.y - 24) - mouseWorld.y) : Infinity;
        if (playerD > 235 && hoverD > 85) return;

        const ico = getBuildingIcon(it, game.flags);
        const label = `${isTarget ? '★ ' : ''}${ico} ${cleanLabel(it)}`;
        const floatY = it.y - 42 + (isTarget ? Math.sin(t * 1.2) * 3 : 0);

        ctx.save();
        ctx.font = isTarget
          ? '700 13.5px Pretendard, -apple-system, BlinkMacSystemFont, sans-serif'
          : '600 12.5px Pretendard, -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(26, 20, 38, 0.78)';
        ctx.strokeText(label, it.x, floatY);
        ctx.fillStyle = isTarget ? '#fff4c2' : '#ffffff';
        ctx.fillText(label, it.x, floatY);
        ctx.restore();
      });

      if (!game.dialogueState && sc.npcs) {
        sc.npcs.forEach((npc) => {
          if (!npc.name) return;
          const d = Math.hypot(npc.x - game.player.x, npc.y - game.player.y);
          const hoverD = mouseWorld.active ? Math.hypot(npc.x - mouseWorld.x, (npc.y - 60) - mouseWorld.y) : Infinity;
          if (d > 200 && hoverD > 75) return;
          if (game.activeInteractable && game.activeInteractable.id === npc.id) return;
          ctx.save();
          ctx.font = '600 12px Pretendard, -apple-system, BlinkMacSystemFont, sans-serif';
          const ny = npc.y + 18;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = 'rgba(22, 18, 34, 0.78)';
          ctx.strokeText(npc.name, npc.x, ny);
          ctx.fillStyle = '#f5f1ff';
          ctx.fillText(npc.name, npc.x, ny);
          ctx.restore();
        });
      }

      ctx.restore();
    }

    function drawOffscreenWayfinder(ctx, sc, target) {
      if (!sc || sc.mode !== 'wide-roam' || !target || game.dialogueState || game.synthOpen) return;
      const sx = (target.x - game.camera.x) * game.camera.zoom;
      const sy = (target.y - game.camera.y) * game.camera.zoom;
      const vw = game.viewWidth;
      const vh = game.viewHeight;
      const isMobileVw = vw <= 768;
      const marginX = isMobileVw ? 24 : 92;
      const marginY = isMobileVw ? 114 : 76;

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
      const label = `✦ ${cleanLabel(target)} · ${distM}m`;

      ctx.save();
      ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);

      // 1) 묵직한 검은 원 대신 은은하게 빛나는 반투명 방향 쉐브론
      const pulse = 1 + Math.sin(performance.now() * 0.0055) * 0.06;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(pulse, pulse);

      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      glow.addColorStop(0, 'rgba(255, 228, 154, 0.34)');
      glow.addColorStop(0.55, 'rgba(24, 16, 38, 0.30)');
      glow.addColorStop(1, 'rgba(24, 16, 38, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(angle);
      ctx.shadowColor = 'rgba(255, 226, 148, 0.85)';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = 'rgba(255, 240, 194, 0.96)';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.lineTo(7, 0);
      ctx.lineTo(-4, 8);
      ctx.stroke();

      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(-7, 0, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2) 투박한 검정 알약 대신 반투명 페이드 그라데이션 + 섬세한 골드 밑줄
      ctx.font = isMobileVw
        ? '700 11.5px "NEXON Lv2 Gothic", Pretendard, -apple-system, sans-serif'
        : '600 13px "NEXON Lv2 Gothic", Pretendard, -apple-system, BlinkMacSystemFont, sans-serif';
      const tw = ctx.measureText(label).width;
      const pw = Math.min(vw - 24, tw + (isMobileVw ? 28 : 40));
      const ph = isMobileVw ? 25 : 28;
      let lx = isMobileVw ? (vw / 2) : (ax - cos * (pw / 2 + 24));
      let ly = isMobileVw ? (vh - 96) : (ay - sin * 24);
      lx = Math.max(pw / 2 + 12, Math.min(vw - pw / 2 - 12, lx));
      ly = Math.max(26, Math.min(vh - 26, ly));

      const leftX = lx - pw / 2;
      const rightX = lx + pw / 2;
      const bgGrad = ctx.createLinearGradient(leftX, ly, rightX, ly);
      bgGrad.addColorStop(0, 'rgba(18, 13, 28, 0)');
      bgGrad.addColorStop(0.16, 'rgba(18, 13, 28, 0.62)');
      bgGrad.addColorStop(0.84, 'rgba(18, 13, 28, 0.62)');
      bgGrad.addColorStop(1, 'rgba(18, 13, 28, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(leftX, ly - ph / 2, pw, ph);

      const lineGrad = ctx.createLinearGradient(leftX + 10, ly, rightX - 10, ly);
      lineGrad.addColorStop(0, 'rgba(255, 226, 150, 0)');
      lineGrad.addColorStop(0.25, 'rgba(255, 226, 150, 0.78)');
      lineGrad.addColorStop(0.5, 'rgba(255, 242, 198, 0.96)');
      lineGrad.addColorStop(0.75, 'rgba(255, 226, 150, 0.78)');
      lineGrad.addColorStop(1, 'rgba(255, 226, 150, 0)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(leftX + 10, ly + ph / 2 - 2);
      ctx.lineTo(rightX - 10, ly + ph / 2 - 2);
      ctx.stroke();

      ctx.shadowColor = 'rgba(10, 6, 20, 0.95)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 1;
      ctx.fillStyle = '#fff9eb';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx, ly - 0.5);
      ctx.restore();
    }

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
