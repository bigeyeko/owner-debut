// 《우리 주인 데뷔시키기》 CAM001(이큐현) 8종 차량 스프라이트 + 자연스러운 탑승·주행 퇴장 연출 + 부릉 효과음 드롭인 패치
// index.html 에서 engine/game.js 아래에 로드됨

(function attachCameoCarPatch() {
  const CAR_ASSET_FILES = {
    tiburon: 'assets/cars/car_tiburon.png',
    benz_w211: 'assets/cars/car_benz_w211.png',
    jaguar: 'assets/cars/car_jaguar.png',
    mini: 'assets/cars/car_mini.png',
    porsche: 'assets/cars/car_porsche.png',
    bmw: 'assets/cars/car_bmw.png',
    landcruiser: 'assets/cars/car_landcruiser.png',
    jeep_tj: 'assets/cars/car_jeep_tj.png'
  };

  // 인물·건물 비율에 맞춘 자연스러운 차량 크기
  // 모든 차량 스프라이트 원본은 좌하단(↙)을 바라보며, flip=true 시 우하단(↘)을 바라봄
  const CITY_CAR_CONFIG = {
    roots_d01:      { carKey: 'mini',        scale: 0.37 },
    harbor_d02:     { carKey: 'jaguar',      scale: 0.42 },
    ny_street_1959: { carKey: 'bmw',         scale: 0.40 },
    market_c4:      { carKey: 'benz_w211',   scale: 0.42 },
    wind_c5:        { carKey: 'landcruiser', scale: 0.43 },
    electric_c6:    { carKey: 'mini',        scale: 0.37 },
    global_c7:      { carKey: 'jeep_tj',     scale: 0.40 },
    light_c8:       { carKey: 'porsche',     scale: 0.39 },
    hiphop_c9:      { carKey: 'bmw',         scale: 0.40 },
    pop_c10:        { carKey: 'jaguar',      scale: 0.42 },
    echo_x1:        { carKey: 'landcruiser', scale: 0.43 },
    eastasia_x2:    { carKey: 'tiburon',     scale: 0.40 }
  };

  // 차종별 8가지 엔진 사운드 프로파일 (배기음·회전수·터보·팝콘 배기음 특징 반영)
  const CAR_SOUND_PROFILES = {
    // 포르쉐: 수평대향 6기통 특유의 날카롭고 쫀득한 고회전 하울링 + 짧은 변속 팡!
    porsche: {
      dur: 1.38, gain: 0.25, wave1: 'sawtooth', wave2: 'sawtooth', wave3: 'triangle',
      h2: 1.5, g2: 0.55, h3: 3.0, g3: 0.28,
      f0: 86, f1: 285, fShift: 220, f2: 345, fEnd: 175,
      t1: 0.44, tShift: 0.52, t2: 0.94,
      lp0: 420, lpPeak: 2450, lpEnd: 380, q: 4.2,
      noise: 0.14, pops: [0.49]
    },
    // 미니 쿠퍼: 경쾌하고 통통 튀는 터보 4기통 + 특유의 팝콘 배기음(팦팦!)
    mini: {
      dur: 1.32, gain: 0.24, wave1: 'sawtooth', wave2: 'triangle', wave3: 'sine',
      h2: 2.0, g2: 0.48, h3: 1.5, g3: 0.18,
      f0: 78, f1: 240, fShift: 185, f2: 278, fEnd: 145,
      t1: 0.42, tShift: 0.50, t2: 0.88,
      lp0: 360, lpPeak: 1750, lpEnd: 300, q: 3.2,
      noise: 0.12, turbo: [980, 2250, 0.045], pops: [0.48, 0.56]
    },
    // 지프 랭글러 TJ: 굵고 거친 4.0L 직렬 6기통 오프로더 그르렁 저음 + 거친 배기 입자
    jeep_tj: {
      dur: 1.48, gain: 0.27, wave1: 'sawtooth', wave2: 'square', wave3: 'triangle',
      h2: 0.5, g2: 0.46, h3: 1.5, g3: 0.26,
      f0: 42, f1: 104, fShift: 84, f2: 126, fEnd: 68,
      t1: 0.52, tShift: 0.62, t2: 1.05,
      lp0: 190, lpPeak: 720, lpEnd: 160, q: 2.4,
      noise: 0.30
    },
    // 랜드크루저: 육중한 대형 SUV의 묵직한 초저음 토크 + 은은한 디젤 터보 휘슬
    landcruiser: {
      dur: 1.52, gain: 0.27, wave1: 'sawtooth', wave2: 'triangle', wave3: 'sine',
      h2: 0.5, g2: 0.58, h3: 2.0, g3: 0.20,
      f0: 35, f1: 86, fShift: 70, f2: 108, fEnd: 56,
      t1: 0.54, tShift: 0.64, t2: 1.08,
      lp0: 170, lpPeak: 540, lpEnd: 140, q: 2.0,
      noise: 0.24, turbo: [660, 1380, 0.038]
    },
    // BMW: 매끄럽고 탄력 있게 치고 올라가는 실키 식스(직렬 6기통) 스포츠 세단
    bmw: {
      dur: 1.38, gain: 0.25, wave1: 'sawtooth', wave2: 'triangle', wave3: 'sine',
      h2: 1.5, g2: 0.52, h3: 2.0, g3: 0.32,
      f0: 60, f1: 188, fShift: 146, f2: 228, fEnd: 118,
      t1: 0.46, tShift: 0.54, t2: 0.95,
      lp0: 280, lpPeak: 1420, lpEnd: 240, q: 3.0,
      noise: 0.14
    },
    // 벤츠 W211: 품격 있고 묵직하게 정제된 저음, 조용히 미끄러지는 럭셔리 세단
    benz_w211: {
      dur: 1.42, gain: 0.22, wave1: 'triangle', wave2: 'sine', wave3: 'sawtooth',
      h2: 0.5, g2: 0.55, h3: 1.5, g3: 0.22,
      f0: 46, f1: 124, fShift: 98, f2: 150, fEnd: 78,
      t1: 0.50, tShift: 0.58, t2: 0.98,
      lp0: 180, lpPeak: 660, lpEnd: 150, q: 1.6,
      noise: 0.07
    },
    // 재규어: 영국 V8 그랜드 투어러 특유의 걸걸하고 섹시한 중저음 으르렁거림
    jaguar: {
      dur: 1.44, gain: 0.26, wave1: 'sawtooth', wave2: 'sawtooth', wave3: 'triangle',
      h2: 1.5, g2: 0.44, h3: 0.5, g3: 0.38,
      f0: 52, f1: 164, fShift: 126, f2: 202, fEnd: 102,
      t1: 0.48, tShift: 0.56, t2: 0.98,
      lp0: 240, lpPeak: 1260, lpEnd: 210, q: 3.5,
      noise: 0.20, pops: [0.54]
    },
    // 티뷰론: 90~2000년대 국산 스포츠 쿠페 특유의 카랑카랑하고 경쾌한 4기통 배기음
    tiburon: {
      dur: 1.35, gain: 0.24, wave1: 'sawtooth', wave2: 'sawtooth', wave3: 'triangle',
      h2: 2.0, g2: 0.42, h3: 2.5, g3: 0.18,
      f0: 70, f1: 224, fShift: 170, f2: 262, fEnd: 132,
      t1: 0.44, tShift: 0.52, t2: 0.90,
      lp0: 340, lpPeak: 1850, lpEnd: 280, q: 3.8,
      noise: 0.16
    }
  };

  // Web Audio 차종별 맞춤 급가속 퇴장 효과음
  function playCarVroom(carKey) {
    try {
      const p = CAR_SOUND_PROFILES[carKey] || CAR_SOUND_PROFILES.bmw;
      const synth = window.gameSynth;
      if (synth && typeof synth.ensureContext === 'function') synth.ensureContext();
      const ctx = (synth && synth.ctx) || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const dur = p.dur;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(p.gain, now + 0.08);
      master.gain.setValueAtTime(p.gain * 0.94, now + p.t2 * 0.88);
      master.gain.exponentialRampToValueAtTime(0.001, now + dur);
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(p.lp0, now);
      filter.frequency.exponentialRampToValueAtTime(p.lpPeak * 0.86, now + p.t1);
      filter.frequency.exponentialRampToValueAtTime(p.lpPeak * 0.62, now + p.tShift);
      filter.frequency.exponentialRampToValueAtTime(p.lpPeak, now + p.t2);
      filter.frequency.exponentialRampToValueAtTime(p.lpEnd, now + dur);
      filter.Q.setValueAtTime(p.q, now);
      filter.connect(master);

      function makeRevOsc(type, mult, vol) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        g.gain.setValueAtTime(vol, now);
        osc.frequency.setValueAtTime(p.f0 * mult, now);
        osc.frequency.exponentialRampToValueAtTime(p.f1 * mult, now + p.t1);
        osc.frequency.exponentialRampToValueAtTime(p.fShift * mult, now + p.tShift);
        osc.frequency.exponentialRampToValueAtTime(p.f2 * mult, now + p.t2);
        osc.frequency.exponentialRampToValueAtTime(p.fEnd * mult, now + dur);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      }

      makeRevOsc(p.wave1, 1.0, 1.0);
      makeRevOsc(p.wave2, p.h2, p.g2);
      if (p.h3 && p.g3) makeRevOsc(p.wave3 || 'triangle', p.h3, p.g3);

      // 배기/노면 질감 노이즈
      const sr = ctx.sampleRate;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.22;
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = buf;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(p.noise, now);
      nSrc.connect(nGain);
      nGain.connect(filter);
      nSrc.start(now);
      nSrc.stop(now + dur);

      // 미니·랜드크루저 터보 휘슬 레이어
      if (p.turbo) {
        const tOsc = ctx.createOscillator();
        const tGain = ctx.createGain();
        tOsc.type = 'sine';
        tOsc.frequency.setValueAtTime(p.turbo[0], now);
        tOsc.frequency.exponentialRampToValueAtTime(p.turbo[1], now + p.t2);
        tOsc.frequency.exponentialRampToValueAtTime(p.turbo[0] * 1.15, now + dur);
        tGain.gain.setValueAtTime(0.001, now);
        tGain.gain.linearRampToValueAtTime(p.turbo[2], now + p.t1 * 0.8);
        tGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        tOsc.connect(tGain);
        tGain.connect(master);
        tOsc.start(now);
        tOsc.stop(now + dur + 0.04);
      }

      // 포르쉐·미니·재규어 변속 팝콘 배기음(pop/burble)
      if (Array.isArray(p.pops)) {
        p.pops.forEach((pt) => {
          const popLen = Math.floor(sr * 0.055);
          const popBuf = ctx.createBuffer(1, popLen, sr);
          const pd = popBuf.getChannelData(0);
          for (let i = 0; i < popLen; i++) {
            const env = Math.pow(1 - i / popLen, 2.2);
            pd[i] = (Math.random() * 2 - 1) * env;
          }
          const pSrc = ctx.createBufferSource();
          pSrc.buffer = popBuf;
          const pBp = ctx.createBiquadFilter();
          pBp.type = 'bandpass';
          pBp.frequency.setValueAtTime(carKey === 'porsche' ? 520 : 340, now + pt);
          pBp.Q.setValueAtTime(1.8, now + pt);
          const pGain = ctx.createGain();
          pGain.gain.setValueAtTime(0.32, now + pt);
          pSrc.connect(pBp);
          pBp.connect(pGain);
          pGain.connect(master);
          pSrc.start(now + pt);
        });
      }
    } catch (e) { /* 오디오 실패 시 조용히 통과 */ }
  }

  // 운전석 문 앞 탑승 위치 계산 (원본 ↙ 방향은 우측 앞문, flip ↘ 방향은 좌측 앞문)
  function getDriverDoorPoint(game, cs) {
    const car = cs && cs.spec && cs.spec.car;
    if (!car) return { x: cs.carX, y: cs.carY + 20 };
    const sprite = car.spriteKey && game.carSprites ? game.carSprites[car.spriteKey] : null;
    const w = (sprite ? sprite.width : 1024) * (car.scale || 0.40);
    const h = (sprite ? sprite.height : 1024) * (car.scale || 0.40);
    const doorSide = car.flip ? -1 : 1;
    return {
      x: cs.carX + doorSide * w * 0.06,
      y: cs.carY + h * 0.11
    };
  }

  function install() {
    const game = window.gameInstance;
    if (!game || game._cameoCarPatchInstalled) return;
    game._cameoCarPatchInstalled = true;
    game.carSprites = {};

    Object.entries(CAR_ASSET_FILES).forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => {
        const cleaned = typeof game.stripWhiteBg === 'function' ? game.stripWhiteBg(img) : { canvas: img };
        game.carSprites[key] = cleaned.canvas || img;
      };
      img.src = src;
    });

    // 모든 차량 스프라이트는 30° 쿼터뷰(원본 ↙, flip ↘)이므로
    // 바퀴·차체 정면 방향 그대로 30° 직선 퇴장해야 게처럼 옆으로 미끄러지지 않음
    const ISO_COS = Math.cos(Math.PI / 6); // ≈ 0.8660
    const ISO_SIN = Math.sin(Math.PI / 6); // = 0.5000

    function computeFastestExit(sc, car) {
      const w = (sc && sc.worldWidth) || 3600;
      const h = (sc && sc.worldHeight) || 2160;
      const pad = 260;

      // 좌하단(↙) 방향 퇴장 거리
      const dLeft = (car.x + pad) / ISO_COS;
      const dBot = (h + pad - car.y) / ISO_SIN;
      const distSW = Math.min(dLeft, dBot);

      // 우하단(↘) 방향 퇴장 거리
      const dRight = (w + pad - car.x) / ISO_COS;
      const distSE = Math.min(dRight, dBot);

      const goRight = distSE < distSW;
      const dist = (goRight ? distSE : distSW) + 80;
      const dirX = goRight ? ISO_COS : -ISO_COS;
      const dirY = ISO_SIN;

      return {
        x: Math.round(car.x + dirX * dist),
        y: Math.round(car.y + dirY * dist),
        flip: goRight
      };
    }

    function buildRoadRoute(sc, car) {
      const pts = [];
      if (Array.isArray(car.path)) {
        car.path.forEach((p) => {
          if (p && typeof p.x === 'number' && typeof p.y === 'number') pts.push({ x: p.x, y: p.y });
        });
      }
      if (typeof car.exitX === 'number' && typeof car.exitY === 'number') {
        pts.push({ x: car.exitX, y: car.exitY });
      }
      if (!pts.length) {
        const fastExit = computeFastestExit(sc, car);
        return { route: [{ x: fastExit.x, y: fastExit.y }], flip: fastExit.flip };
      }
      const firstDx = pts[0].x - car.x;
      return { route: pts, flip: firstDx > 10 };
    }

    // 12개 도시별 이스터에그 랜덤 숨은 스폰 지점 (외곽 구석 도로·이동 가능 구역 검증 완료)
    // 각 도시에 진입할 때마다 3~4개 구석 중 한 곳을 무작위로 선택 (직전 위치 연속 중복 방지)
    const CITY_RANDOM_SPOTS = {
      roots_d01: [
        { x: 0.100, y: 0.500, carX: 0.045, carY: 0.535 },
        { x: 0.910, y: 0.320, carX: 0.855, carY: 0.355 },
        { x: 0.090, y: 0.860, carX: 0.145, carY: 0.830 },
        { x: 0.610, y: 0.900, carX: 0.555, carY: 0.935 }
      ],
      harbor_d02: [
        { x: 0.105, y: 0.785, carX: 0.052, carY: 0.825 },
        { x: 0.070, y: 0.460, carX: 0.125, carY: 0.495 },
        { x: 0.930, y: 0.360, carX: 0.875, carY: 0.395 }
      ],
      ny_street_1959: [
        { x: 0.160, y: 0.900, carX: 0.115, carY: 0.945 },
        { x: 0.350, y: 0.200, carX: 0.405, carY: 0.235 },
        { x: 0.910, y: 0.900, carX: 0.855, carY: 0.935 }
      ],
      market_c4: [
        { x: 0.110, y: 0.850, carX: 0.055, carY: 0.890 },
        { x: 0.210, y: 0.340, carX: 0.265, carY: 0.375 },
        { x: 0.910, y: 0.600, carX: 0.855, carY: 0.635 },
        { x: 0.690, y: 0.880, carX: 0.635, carY: 0.915 }
      ],
      wind_c5: [
        { x: 0.140, y: 0.890, carX: 0.075, carY: 0.920 },
        { x: 0.230, y: 0.360, carX: 0.285, carY: 0.395 },
        { x: 0.890, y: 0.340, carX: 0.835, carY: 0.375 },
        { x: 0.870, y: 0.800, carX: 0.815, carY: 0.835 }
      ],
      electric_c6: [
        { x: 0.810, y: 0.810, carX: 0.860, carY: 0.850 },
        { x: 0.210, y: 0.380, carX: 0.265, carY: 0.415 },
        { x: 0.870, y: 0.280, carX: 0.815, carY: 0.315 },
        { x: 0.170, y: 0.860, carX: 0.225, carY: 0.830 }
      ],
      global_c7: [
        { x: 0.210, y: 0.570, carX: 0.155, carY: 0.610 },
        { x: 0.730, y: 0.820, carX: 0.785, carY: 0.790 },
        { x: 0.850, y: 0.540, carX: 0.795, carY: 0.575 }
      ],
      light_c8: [
        { x: 0.780, y: 0.800, carX: 0.830, carY: 0.840 },
        { x: 0.190, y: 0.600, carX: 0.245, carY: 0.635 },
        { x: 0.770, y: 0.340, carX: 0.715, carY: 0.375 }
      ],
      hiphop_c9: [
        { x: 0.180, y: 0.830, carX: 0.125, carY: 0.860 },
        { x: 0.210, y: 0.360, carX: 0.265, carY: 0.395 },
        { x: 0.790, y: 0.480, carX: 0.735, carY: 0.515 },
        { x: 0.870, y: 0.880, carX: 0.815, carY: 0.850 }
      ],
      pop_c10: [
        { x: 0.200, y: 0.780, carX: 0.145, carY: 0.810 },
        { x: 0.190, y: 0.460, carX: 0.245, carY: 0.495 },
        { x: 0.870, y: 0.380, carX: 0.815, carY: 0.415 },
        { x: 0.890, y: 0.820, carX: 0.835, carY: 0.790 }
      ],
      echo_x1: [
        { x: 0.810, y: 0.800, carX: 0.860, carY: 0.840 },
        { x: 0.170, y: 0.400, carX: 0.225, carY: 0.435 },
        { x: 0.870, y: 0.340, carX: 0.815, carY: 0.375 },
        { x: 0.190, y: 0.720, carX: 0.245, carY: 0.690 }
      ],
      eastasia_x2: [
        { x: 0.840, y: 0.870, carX: 0.900, carY: 0.910 },
        { x: 0.090, y: 0.340, carX: 0.145, carY: 0.375 },
        { x: 0.230, y: 0.600, carX: 0.175, carY: 0.570 }
      ]
    };

    function applyRandomCameoSpot(sc) {
      if (!sc || !sc.cameo || !sc.cameo.car) return;
      const spots = CITY_RANDOM_SPOTS[sc.id];
      if (!spots || !spots.length) return;

      const prevIdx = typeof sc.cameo._lastSpotIdx === 'number' ? sc.cameo._lastSpotIdx : -1;
      let idx = Math.floor(Math.random() * spots.length);
      if (spots.length > 1 && idx === prevIdx) {
        idx = (idx + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length;
      }
      sc.cameo._lastSpotIdx = idx;

      const spot = spots[idx];
      const w = sc.worldWidth || 3840;
      const h = sc.worldHeight || 2560;
      const cx = Math.round(spot.x * w);
      const cy = Math.round(spot.y * h);
      const carX = Math.round(spot.carX * w);
      const carY = Math.round(spot.carY * h);

      sc.cameo.x = cx;
      sc.cameo.y = cy;
      sc.cameo.patrol = [{ x: cx, y: cy }];

      const car = sc.cameo.car;
      car.x = carX;
      car.y = carY;
      car.path = [];
      delete car.exitX;
      delete car.exitY;
      delete car._route;

      const built = buildRoadRoute(sc, car);
      car._route = built.route;
      const lastPt = built.route[built.route.length - 1];
      car._exitX0 = lastPt.x;
      car._exitY0 = lastPt.y;
      car.flip = built.flip;
    }

    if (window.GAME_SCENES) {
      Object.entries(CITY_CAR_CONFIG).forEach(([sceneId, cfg]) => {
        const sc = window.GAME_SCENES[sceneId];
        if (!sc || !sc.cameo || !sc.cameo.car) return;
        const car = sc.cameo.car;
        car.spriteKey = cfg.carKey;
        car.scale = cfg.scale;
        const built = buildRoadRoute(sc, car);
        car.flip = built.flip;
      });
    }

    // 도시 진입 시마다 이큐현·차량을 외곽 숨은 스폰 후보지 중 한 곳으로 무작위 배치
    if (typeof game.loadScene === 'function' && !game._cameoRandomSpawnHooked) {
      game._cameoRandomSpawnHooked = true;
      const origLoadScene = game.loadScene.bind(game);
      game.loadScene = function (sceneId, ...args) {
        const sc = window.GAME_SCENES && window.GAME_SCENES[sceneId];
        if (sc && sc.cameo && sc.cameo.car) {
          applyRandomCameoSpot(sc);
        }
        return origLoadScene(sceneId, ...args);
      };
    }

    // 이미 도시 씬이 로드된 직후 패치가 붙은 경우에도 현재 씬에 랜덤 스폰 1회 반영
    if (game.currentScene && game.currentScene.cameo && game.cameoState && game.cameoState.phase === 'patrol') {
      applyRandomCameoSpot(game.currentScene);
      game.cameoState.x = game.currentScene.cameo.x;
      game.cameoState.y = game.currentScene.cameo.y;
      game.cameoState.carX = game.currentScene.cameo.car.x;
      game.cameoState.carY = game.currentScene.cameo.car.y;
    }

    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      const cs = this.cameoState;
      const car = cs && cs.spec && cs.spec.car;

      if (car && !car._route) {
        // 도시별 실제 도로 경로(car.path → exitX/exitY)를 따라 자연스럽게 퇴장
        const built = buildRoadRoute(this.currentScene, car);
        car._route = built.route;
        const lastPt = built.route[built.route.length - 1];
        car._exitX0 = lastPt.x;
        car._exitY0 = lastPt.y;
        car.flip = built.flip;
      }

      if (cs && car && cs.phase === 'patrol') {
        cs._leg = 0;
        cs._vroomPlayed = false;
        cs._boardTimer = 0;
        cs._driveSpeed = 0;
        cs._dipTimer = 0;
      }

      // 1) 대화가 열려 있는 동안 triggerCameoExit가 들어오면, 대화가 닫힌 직후에 차로 걸어가도록 대기
      if (cs && cs.phase === 'walking_to_car' && this.dialogueState) {
        cs._waitingDialogueClose = true;
        cs.phase = 'patrol';
      }
      if (cs && cs._waitingDialogueClose && !this.dialogueState) {
        cs._waitingDialogueClose = false;
        cs.phase = 'walking_to_car_door';
      }

      // 2) 대화가 이미 닫혀서 game.js가 walking_to_car로 바꾼 경우에도 운전석 문 로직으로 전환
      if (cs && cs.phase === 'walking_to_car') {
        cs.phase = 'walking_to_car_door';
      }

      // 3) 운전석 문으로 자연스럽게 걸어가기 (본네트/지붕 통과 방지)
      if (cs && car && cs.phase === 'walking_to_car_door') {
        const door = getDriverDoorPoint(this, cs);
        const cdx = door.x - cs.x;
        const cdy = door.y - cs.y;
        const dist = Math.hypot(cdx, cdy);
        if (dist < 10) {
          cs.x = door.x;
          cs.y = door.y;
          cs.facing = car.flip ? 1 : -1; // 차 문을 바라보며 탑승
          cs.phase = 'boarding';
          cs._boardTimer = 0;
          cs._dipTimer = 0.28;
        } else {
          const walkSpeed = 165;
          cs.x += (cdx / dist) * walkSpeed * dt;
          cs.y += (cdy / dist) * walkSpeed * dt;
          cs.facing = cdx >= 0 ? 1 : -1;
          cs.walkPhase += dt * 12.5;
        }
      } else if (cs && car && cs.phase === 'boarding') {
        // 4) 문 열고 자연스럽게 올라타 시동 거는 0.56초 연출
        cs._boardTimer = (cs._boardTimer || 0) + dt;
        if (cs._dipTimer > 0) cs._dipTimer = Math.max(0, cs._dipTimer - dt);
        if (cs._boardTimer >= 0.28 && !cs._vroomPlayed) {
          cs._vroomPlayed = true;
          cs._dipTimer = 0.26;
          playCarVroom(car.spriteKey);
        }
        if (cs._boardTimer >= 0.56) {
          cs.phase = 'driving_smooth';
          cs._driveSpeed = 85;
          cs._leg = 0;
        }
      } else if (cs && car && cs.phase === 'driving_smooth') {
        // 5) 도로 웨이포인트(path → exit)를 순서대로 따라 부드럽게 가속 퇴장
        if (cs._dipTimer > 0) cs._dipTimer = Math.max(0, cs._dipTimer - dt);
        const legIdx = cs._leg || 0;
        const leg = car._route[legIdx];
        if (!leg) {
          cs.phase = 'gone';
        } else {
          const dx = leg.x - cs.carX;
          const dy = leg.y - cs.carY;
          const dist = Math.hypot(dx, dy);

          if (Math.abs(dx) > 18) car.flip = dx > 0;

          // 부드러운 가속 (85 → 540px/s)
          cs._driveSpeed = Math.min(540, (cs._driveSpeed || 85) + 680 * dt);

          if (dist < 28) {
            if (legIdx + 1 < car._route.length) {
              cs._leg = legIdx + 1;
            } else {
              cs.phase = 'gone';
            }
          } else {
            cs.carX += (dx / dist) * cs._driveSpeed * dt;
            cs.carY += (dy / dist) * cs._driveSpeed * dt;
          }
        }
      }

      // 기본 game.js update 호출 (walking_to_car_door / boarding / driving_smooth는 위에서 직접 처리하므로 충돌 없음)
      origUpdate(dt);

      // 방금 대사 onShow='triggerCameoExit'로 walking_to_car가 켜졌다면 대화 종료 대기 상태로 전환
      if (cs && cs.phase === 'walking_to_car') {
        if (this.dialogueState) {
          cs._waitingDialogueClose = true;
          cs.phase = 'patrol';
        } else {
          cs.phase = 'walking_to_car_door';
        }
      }
    };

    // 탑승 중(walking_to_car_door / boarding)에도 대표님이 차량 문 앞에서 자연스럽게 보이도록 보강
    const origDrawChar = game.drawCharacterSprite.bind(game);
    game.drawCharacterSprite = function (ctx, x, y, facing, phase, type, color, label, cameoOutfit) {
      const cs = this.cameoState;
      const curPhase = cs ? (cs._realPhase || cs.phase) : null;
      if (type === 'cameo' && cs && curPhase === 'boarding') {
        const t = Math.max(0, (cs._boardTimer || 0) - 0.08);
        const p = Math.min(1, t / 0.32);
        if (p >= 1) return; // 운전석으로 완전히 탑승 완료
        const car = cs.spec && cs.spec.car;
        const slideX = (car && car.flip ? 1 : -1) * p * 18;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * p);
        ctx.translate(x + slideX, y - p * 8);
        const s = 1 - p * 0.16;
        ctx.scale(s, s);
        ctx.translate(-x, -y);
        origDrawChar(ctx, x, y, facing, phase, type, color, label, cameoOutfit);
        ctx.restore();
        return;
      }
      return origDrawChar(ctx, x, y, facing, phase, type, color, label, cameoOutfit);
    };

    // game.render에서 walking_to_car_door / boarding 단계의 대표님도 그려지도록 phase를 일시 매핑
    const origRender = game.render.bind(game);
    game.render = function () {
      const cs = this.cameoState;
      const realPhase = cs ? cs.phase : null;
      if (cs && (realPhase === 'walking_to_car_door' || realPhase === 'boarding')) {
        cs._realPhase = realPhase;
        cs.phase = 'walking_to_car';
      }
      try {
        origRender();
      } finally {
        if (cs && realPhase) {
          cs.phase = realPhase;
          cs._realPhase = null;
        }
      }
    };

    const origDrawCar = game.drawVintageCar.bind(game);
    game.drawVintageCar = function (ctx, x, y, color, label) {
      const cs = this.cameoState;
      const carSpec = cs && cs.spec && cs.spec.car;
      const sprite = carSpec && carSpec.spriteKey ? this.carSprites[carSpec.spriteKey] : null;

      if (!sprite) {
        return origDrawCar(ctx, x, y, color, label);
      }

      const phase = cs ? (cs._realPhase || cs.phase) : 'patrol';
      const isDriving = phase === 'driving' || phase === 'driving_smooth';
      const isBoarding = phase === 'boarding';
      const headlightsOn = isDriving || (isBoarding && (cs._boardTimer || 0) >= 0.24);

      const w = (sprite.width || 1024) * (carSpec.scale || 0.40);
      const h = (sprite.height || 1024) * (carSpec.scale || 0.40);

      // 탑승 시 차체가 살짝 눌렸다 올라오는 서스펜션 느낌 + 주행 시 미세한 엔진 진동
      const seatDip = (cs && cs._dipTimer > 0) ? Math.sin((cs._dipTimer / 0.28) * Math.PI) * 4.5 : 0;
      const engineBounce = isDriving ? Math.sin(performance.now() * 0.045) * 1.4 : 0;

      // 맵 밖 경계 근처에서만 자연스럽게 페이드아웃
      let alpha = 1;
      if (isDriving && carSpec._route && (cs._leg || 0) === carSpec._route.length - 1) {
        const sc = this.currentScene;
        const margin = 220;
        const distEdge = sc
          ? Math.min(x + margin, sc.worldWidth + margin - x, y + margin, sc.worldHeight + margin - y)
          : Math.hypot(carSpec._exitX0 - x, carSpec._exitY0 - y);
        alpha = Math.max(0, Math.min(1, distEdge / 260));
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y + engineBounce + seatDip);

      // 바닥 그림자
      ctx.fillStyle = 'rgba(18, 22, 32, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, h * 0.14 - seatDip * 0.5, w * 0.38, h * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();

      // 전조등 불빛: 차량 전면(↙ 또는 ↘) 헤드라이트 바로 앞쪽 바닥에 정확히 투사
      if (headlightsOn) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const dir = carSpec.flip ? 1 : -1;
        const hx = dir * w * 0.34;
        const hy = h * 0.10;
        const beam = ctx.createRadialGradient(hx, hy, 8, hx + dir * w * 0.24, hy + h * 0.11, w * 0.48);
        beam.addColorStop(0, 'rgba(255, 246, 198, 0.72)');
        beam.addColorStop(0.5, 'rgba(255, 232, 165, 0.26)');
        beam.addColorStop(1, 'rgba(255, 232, 165, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.ellipse(hx + dir * w * 0.22, hy + h * 0.13, w * 0.44, h * 0.20, dir * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 차량 본체 (쿼터뷰 원근 유지를 위해 기울임 회전 제거, 좌우 반전만 깔끔하게 적용)
      if (carSpec.flip) ctx.scale(-1, 1);
      ctx.drawImage(sprite, -w / 2, -h * 0.62, w, h);
      ctx.restore();
    };
  }

  if (document.readyState === 'complete') setTimeout(install, 60);
  else window.addEventListener('load', () => setTimeout(install, 60));
})();
