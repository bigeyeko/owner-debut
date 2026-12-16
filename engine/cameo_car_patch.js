// 《우리 주인 데뷔시키기》 CAM001(이큐현) 8종 차량 스프라이트 + 주행 퇴장 연출 + 부릉 효과음 드롭인 패치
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

  // 인물·건물 비율에 맞춘 자연스러운 차량 크기 (기존보다 ~1.55배 확대)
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

    const origUpdate = game.update.bind(game);
    game.update = function (dt) {
      const cs = this.cameoState;
      const car = cs && cs.spec && cs.spec.car;
      if (car && !car._route) {
        car._route = (car.path || []).concat([{ x: car._exitX0 != null ? car._exitX0 : car.exitX, y: car._exitY0 != null ? car._exitY0 : car.exitY }]);
        car._exitX0 = car._route[car._route.length - 1].x;
        car._exitY0 = car._route[car._route.length - 1].y;
      }
      if (cs && car && cs.phase === 'patrol') {
        cs._leg = 0;
        cs._vroomPlayed = false;
      }
      const prevPhase = cs ? cs.phase : null;
      if (cs && car && cs.phase === 'driving') {
        const leg = car._route[cs._leg || 0];
        car.exitX = leg.x;
        car.exitY = leg.y;
        const dx = leg.x - cs.carX;
        const dy = leg.y - cs.carY;
        car.flip = dx >= 0;
        const moveAng = Math.atan2(dy, Math.abs(dx) + 0.001);
        const baseAng = 0.42;
        car._pitch = Math.max(-0.32, Math.min(0.32, (moveAng - baseAng) * 0.65));
      }
      origUpdate(dt);
      if (cs && prevPhase !== 'driving' && cs.phase === 'driving' && !cs._vroomPlayed) {
        cs._vroomPlayed = true;
        playCarVroom();
      }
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
      const w = (sprite.width || 1024) * (carSpec.scale || 0.40);
      const h = (sprite.height || 1024) * (carSpec.scale || 0.40);
      const engineBounce = isDriving ? Math.sin(performance.now() * 0.05) * 1.8 : 0;

      let alpha = 1;
      if (isDriving && carSpec._route && (cs._leg || 0) === carSpec._route.length - 1) {
        alpha = Math.max(0, Math.min(1, Math.hypot(carSpec._exitX0 - x, carSpec._exitY0 - y) / 300));
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y + engineBounce);

      ctx.fillStyle = 'rgba(18, 22, 32, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, h * 0.14, w * 0.40, h * 0.14, 0, 0, Math.PI * 2);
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
      if (isDriving && carSpec._pitch) ctx.rotate(carSpec._pitch);
      ctx.drawImage(sprite, -w / 2, -h * 0.62, w, h);
      ctx.restore();
    };
  }

  if (document.readyState === 'complete') setTimeout(install, 60);
  else window.addEventListener('load', () => setTimeout(install, 60));
})();
