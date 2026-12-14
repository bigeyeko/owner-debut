// 《우리 주인 데뷔시키기》 CAM001(이큐현) 8종 차량 스프라이트 + 주행 퇴장 연출 드롭인 패치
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

  // 12개 도시별 국가 고증 차량 매핑 (CLAUDE.md 3-2 표 기준)
  // 주차·출차 좌표와 월드 크기는 data/towns.js 의 cameo.car 가 기준입니다 (이큐현 순찰 경로와 맞물림).
  // 여기서는 스프라이트 종류와 크기만 정합니다. 차 그림은 앞이 왼쪽 아래를 향하므로 오른쪽으로 나가면 자동 좌우 반전.
  const CITY_CAR_CONFIG = {
    roots_d01:      { carKey: 'mini',        scale: 0.24 },
    harbor_d02:     { carKey: 'jaguar',      scale: 0.28 },
    ny_street_1959: { carKey: 'bmw',         scale: 0.27 },
    market_c4:      { carKey: 'benz_w211',   scale: 0.28 },
    wind_c5:        { carKey: 'landcruiser', scale: 0.29 },
    electric_c6:    { carKey: 'mini',        scale: 0.24 },
    global_c7:      { carKey: 'jeep_tj',     scale: 0.27 },
    light_c8:       { carKey: 'porsche',     scale: 0.26 },
    hiphop_c9:      { carKey: 'bmw',         scale: 0.27 },
    pop_c10:        { carKey: 'jaguar',      scale: 0.28 },
    echo_x1:        { carKey: 'landcruiser', scale: 0.29 },
    eastasia_x2:    { carKey: 'tiburon',     scale: 0.27 }
  };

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
        car.flip = (car.exitX != null ? car.exitX : car.x) > car.x;
      });
    }

    // 출차 경로: car.path(경유점들) → (exitX, exitY). 엔진은 한 점으로만 달리므로 구간마다 목표를 바꿔 줌
    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      const cs = this.cameoState;
      const car = cs && cs.spec && cs.spec.car;
      if (car && !car._route) {
        car._route = (car.path || []).concat([{ x: car._exitX0 != null ? car._exitX0 : car.exitX, y: car._exitY0 != null ? car._exitY0 : car.exitY }]);
        car._exitX0 = car._route[car._route.length - 1].x;
        car._exitY0 = car._route[car._route.length - 1].y;
      }
      if (cs && car && cs.phase === 'patrol') cs._leg = 0;
      if (cs && car && cs.phase === 'driving') {
        const leg = car._route[cs._leg || 0];
        car.exitX = leg.x;
        car.exitY = leg.y;
        car.flip = leg.x > cs.carX;
      }
      origUpdate(dt);
      if (cs && car && cs.phase === 'gone' && (cs._leg || 0) < car._route.length - 1) {
        cs._leg = (cs._leg || 0) + 1;
        cs.phase = 'driving';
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

      const isDriving = cs && cs.phase === 'driving';
      const w = (sprite.width || 1024) * (carSpec.scale || 0.28);
      const h = (sprite.height || 1024) * (carSpec.scale || 0.28);
      const engineBounce = isDriving ? Math.sin(performance.now() * 0.045) * 1.8 : 0;

      // 마지막 구간 끝에서 서서히 사라짐 (맵 안에서 끝나는 경로도 자연스럽게)
      let alpha = 1;
      if (isDriving && carSpec._route && (cs._leg || 0) === carSpec._route.length - 1) {
        alpha = Math.max(0, Math.min(1, Math.hypot(carSpec._exitX0 - x, carSpec._exitY0 - y) / 320));
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y + engineBounce);

      ctx.fillStyle = 'rgba(18, 22, 32, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, h * 0.16, w * 0.42, h * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isDriving) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const dir = carSpec.flip ? 1 : -1;
        const beam = ctx.createRadialGradient(dir * w * 0.36, h * 0.08, 6, dir * w * 0.56, h * 0.18, w * 0.55);
        beam.addColorStop(0, 'rgba(255, 246, 198, 0.72)');
        beam.addColorStop(0.5, 'rgba(255, 232, 165, 0.24)');
        beam.addColorStop(1, 'rgba(255, 232, 165, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.ellipse(dir * w * 0.48, h * 0.16, w * 0.52, h * 0.26, dir * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (carSpec.flip) ctx.scale(-1, 1);
      ctx.drawImage(sprite, -w / 2, -h * 0.62, w, h);
      ctx.restore();
    };
  }

  if (document.readyState === 'complete') setTimeout(install, 60);
  else window.addEventListener('load', () => setTimeout(install, 60));
})();
