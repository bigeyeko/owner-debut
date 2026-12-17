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

  // Web Audio 시동 + "부릉~" 가속 퇴장 효과음
  function playCarVroom() {
    try {
      const synth = window.gameSynth;
      if (synth && typeof synth.ensureContext === 'function') synth.ensureContext();
      const ctx = (synth && synth.ctx) || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(0.24, now + 0.14);
      master.gain.setValueAtTime(0.24, now + 0.65);
      master.gain.exponentialRampToValueAtTime(0.001, now + 2.15);
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(640, now + 0.55);
      filter.frequency.exponentialRampToValueAtTime(340, now + 1.15);
      filter.frequency.exponentialRampToValueAtTime(780, now + 1.65);
      filter.frequency.exponentialRampToValueAtTime(160, now + 2.15);
      filter.Q.setValueAtTime(2.6, now);
      filter.connect(master);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(48, now);
      osc1.frequency.exponentialRampToValueAtTime(112, now + 0.48);
      osc1.frequency.exponentialRampToValueAtTime(74, now + 0.88);
      osc1.frequency.exponentialRampToValueAtTime(142, now + 1.62);
      osc1.frequency.exponentialRampToValueAtTime(92, now + 2.15);

      osc2.frequency.setValueAtTime(96, now);
      osc2.frequency.exponentialRampToValueAtTime(224, now + 0.48);
      osc2.frequency.exponentialRampToValueAtTime(148, now + 0.88);
      osc2.frequency.exponentialRampToValueAtTime(284, now + 1.62);
      osc2.frequency.exponentialRampToValueAtTime(184, now + 2.15);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.45, now);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.2);
      osc2.stop(now + 2.2);

      const sr = ctx.sampleRate;
      const len = Math.floor(sr * 2.1);
      const buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.22;
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = buf;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      nSrc.connect(nGain);
      nGain.connect(filter);
      nSrc.start(now);
      nSrc.stop(now + 2.1);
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
      x: cs.carX + doorSide * w * 0.14,
      y: cs.carY + h * 0.13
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

    if (window.GAME_SCENES) {
      Object.entries(CITY_CAR_CONFIG).forEach(([sceneId, cfg]) => {
        const sc = window.GAME_SCENES[sceneId];
        if (!sc || !sc.cameo || !sc.cameo.car) return;
        const car = sc.cameo.car;
        car.spriteKey = cfg.carKey;
        car.scale = cfg.scale;
        const firstTarget = (car.path && car.path[0]) ? car.path[0] : { x: car.exitX != null ? car.exitX : car.x };
        car.flip = firstTarget.x > car.x;
      });
    }

    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      const cs = this.cameoState;
      const car = cs && cs.spec && cs.spec.car;

      if (car && !car._route) {
        car._route = (car.path || []).concat([{
          x: car._exitX0 != null ? car._exitX0 : car.exitX,
          y: car._exitY0 != null ? car._exitY0 : car.exitY
        }]);
        car._exitX0 = car._route[car._route.length - 1].x;
        car._exitY0 = car._route[car._route.length - 1].y;
        // 정차 시에도 출발 첫 구간 방향과 정확히 일치하도록 맞춤
        car.flip = car._route[0].x > car.x;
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
          const walkSpeed = 96;
          cs.x += (cdx / dist) * walkSpeed * dt;
          cs.y += (cdy / dist) * walkSpeed * dt;
          cs.facing = cdx >= 0 ? 1 : -1;
          cs.walkPhase += dt * 8.5;
        }
      } else if (cs && car && cs.phase === 'boarding') {
        // 4) 문 열고 차에 타서 시동 거는 0.55초 연출
        cs._boardTimer = (cs._boardTimer || 0) + dt;
        if (cs._dipTimer > 0) cs._dipTimer = Math.max(0, cs._dipTimer - dt);
        if (cs._boardTimer >= 0.26 && !cs._vroomPlayed) {
          cs._vroomPlayed = true;
          playCarVroom();
        }
        if (cs._boardTimer >= 0.56) {
          cs.phase = 'driving_smooth';
          cs._driveSpeed = 30;
          cs._leg = 0;
        }
      } else if (cs && car && cs.phase === 'driving_smooth') {
        // 5) 정방향(↙ 또는 ↘)으로 부드럽게 가속하며 도로를 따라 화면 밖으로 퇴장
        if (cs._dipTimer > 0) cs._dipTimer = Math.max(0, cs._dipTimer - dt);
        const leg = car._route[cs._leg || 0];
        const dx = leg.x - cs.carX;
        const dy = leg.y - cs.carY;
        const dist = Math.hypot(dx, dy);

        // 차 머리가 진행 좌우 방향과 항상 일치
        if (Math.abs(dx) > 12) car.flip = dx > 0;

        // 부드러운 가속 (정지 → 최대 240px/s)
        cs._driveSpeed = Math.min(240, (cs._driveSpeed || 30) + 210 * dt);

        if (dist < 18) {
          if ((cs._leg || 0) < car._route.length - 1) {
            cs._leg = (cs._leg || 0) + 1;
          } else {
            cs.phase = 'gone';
          }
        } else {
          cs.carX += (dx / dist) * cs._driveSpeed * dt;
          cs.carY += (dy / dist) * cs._driveSpeed * dt;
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
        const p = Math.min(1, (cs._boardTimer || 0) / 0.28);
        if (p >= 1) return; // 문 안으로 완전히 탑승 완료
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.translate(x, y);
        const s = 1 - p * 0.22;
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
        ctx.ellipse(hx + dir * w * 0.20, hy + h * 0.10, w * 0.44, h * 0.20, dir * 0.36, 0, Math.PI * 2);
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
