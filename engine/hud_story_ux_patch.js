// 《우리 주인 데뷔시키기》 프롤로그 홀 루프 수정 · 전 챕터 도로/출구 안전 보정 · HUD BGM/지도 · 알기 쉬운 수첩 & 현재 목표
(function attachPrologueFixAndHudUX() {
  function pointInPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi)) inside = !inside;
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

  function snapToNearestRoad(sc, x, y) {
    if (!sc || !sc._roadPolygons || !sc._roadPolygons.length) return { x, y };
    if (isOnRoad(sc, x, y)) return { x: Math.round(x), y: Math.round(y) };
    let best = sc.spawn ? { x: sc.spawn.x, y: sc.spawn.y } : { x, y };
    let bestD = Infinity;
    sc._roadPolygons.forEach((poly) => {
      // 폴리곤 무게중심과 변 위 샘플 중 도로 내부이면서 가장 가까운 지점 탐색
      let cx = 0, cy = 0;
      poly.forEach(([px, py]) => { cx += px; cy += py; });
      cx /= poly.length; cy /= poly.length;
      const cands = [[cx, cy]];
      for (let i = 0; i < poly.length; i++) {
        const [x1, y1] = poly[i];
        const [x2, y2] = poly[(i + 1) % poly.length];
        for (let t = 0.2; t <= 0.8; t += 0.3) {
          const ex = x1 + (x2 - x1) * t;
          const ey = y1 + (y2 - y1) * t;
          // 안쪽으로 18% 당겨 확실히 도로 안쪽에 배치
          cands.push([ex + (cx - ex) * 0.18, ey + (cy - ey) * 0.18]);
        }
      }
      cands.forEach(([qx, qy]) => {
        if (!isOnRoad(sc, qx, qy)) return;
        const d = Math.hypot(qx - x, qy - y);
        if (d < bestD) { bestD = d; best = { x: Math.round(qx), y: Math.round(qy) }; }
      });
    });
    return best;
  }

  function injectUxStyles() {
    if (document.getElementById('hud-ux-styles')) return;
    const st = document.createElement('style');
    st.id = 'hud-ux-styles';
    st.textContent = `
      .rpg-bgm-pill {
        margin-top: 6px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px 4px 7px;
        border-radius: 999px;
        background: rgba(255, 250, 245, 0.92);
        border: 1.5px solid rgba(154, 136, 198, 0.48);
        box-shadow: 0 4px 14px rgba(34, 24, 58, 0.18);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        pointer-events: auto;
      }
      .hud-bgm-mute-btn {
        border: none;
        background: transparent;
        font-size: 15px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 3px;
        border-radius: 999px;
        transition: transform 0.12s ease;
      }
      .hud-bgm-mute-btn:hover { transform: scale(1.12); }
      #hud-bgm-vol {
        width: 72px;
        height: 4px;
        accent-color: #7c67b8;
        cursor: pointer;
      }
      .nb-goal-card {
        padding: 14px 16px;
        margin-bottom: 14px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(124, 103, 184, 0.14), rgba(244, 196, 112, 0.18));
        border: 1.5px solid rgba(124, 103, 184, 0.35);
      }
      .nb-goal-kicker {
        font-size: 11.5px;
        font-weight: 700;
        color: #6b54a8;
        margin-bottom: 4px;
        letter-spacing: 0.02em;
      }
      .nb-goal-text {
        font-size: 15px;
        font-weight: 700;
        color: #2b233d;
        line-height: 1.45;
      }
      .nb-section-ttl {
        font-size: 12.5px;
        font-weight: 700;
        color: #7c718f;
        margin: 12px 2px 8px;
      }
      .nb-clean-item {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        padding: 11px 14px;
        border-radius: 12px;
        background: #ffffff;
        border: 1px solid rgba(154, 136, 198, 0.22);
        margin-bottom: 8px;
        color: #2f2840;
        font-size: 13.5px;
        line-height: 1.55;
      }
      .nb-tag {
        flex-shrink: 0;
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(124, 103, 184, 0.12);
        color: #5d4799;
        margin-top: 1px;
      }
      .nb-tag.bar { background: rgba(240, 178, 72, 0.22); color: #8c5a0a; }
      .nb-tag.diary { background: rgba(232, 136, 152, 0.2); color: #9c384b; }
      .nb-tag.cameo { background: rgba(94, 175, 134, 0.2); color: #246646; }
      .nb-tabs { display: flex; gap: 8px; margin-bottom: 12px; }
      .nb-tab-btn {
        flex: 1; padding: 8px 12px; border-radius: 10px;
        border: 1px solid rgba(130, 108, 175, 0.28);
        background: rgba(255, 252, 246, 0.65); color: #5b4d78;
        font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
        transition: background .15s, border-color .15s, color .15s;
      }
      .nb-tab-btn.on {
        background: linear-gradient(135deg, rgba(114, 88, 176, 0.16), rgba(214, 165, 92, 0.18));
        border-color: rgba(114, 88, 176, 0.52); color: #362756;
      }
      .nb-joke-summary {
        font-size: 12.5px; color: #5e5078; margin-bottom: 10px;
        display: flex; justify-content: space-between; align-items: center;
      }
      .nb-joke-card {
        border: 1px solid rgba(130, 108, 175, 0.22);
        background: rgba(255, 253, 248, 0.86);
        border-radius: 12px; padding: 11px 13px; margin-bottom: 8px;
        cursor: pointer; transition: border-color .15s, box-shadow .15s;
      }
      .nb-joke-card:hover { border-color: rgba(114, 88, 176, 0.48); box-shadow: 0 3px 10px rgba(70, 52, 110, 0.08); }
      .nb-joke-card.locked {
        cursor: default; opacity: 0.62;
        background: rgba(242, 238, 230, 0.55);
      }
      .nb-joke-card.locked:hover { border-color: rgba(130, 108, 175, 0.22); box-shadow: none; }
      .nb-joke-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
      .nb-joke-quote { font-size: 13.5px; line-height: 1.55; color: #2d2240; font-weight: 600; }
      .nb-joke-toggle { font-size: 11.5px; color: #7a68a6; white-space: nowrap; margin-top: 2px; }
      .nb-joke-detail {
        display: none; margin-top: 10px; padding-top: 9px;
        border-top: 1px dashed rgba(130, 108, 175, 0.28);
        font-size: 12.5px; line-height: 1.6; color: #46395f;
      }
      .nb-joke-card.open .nb-joke-detail { display: block; }
      .nb-joke-meta { margin-bottom: 4px; }
      .nb-joke-meta b { color: #362756; margin-right: 6px; }
      .nb-joke-overlap {
        margin-top: 6px; padding: 8px 10px; border-radius: 8px;
        background: rgba(236, 214, 174, 0.24); color: #3e3054;
      }
      .nb-study-group-ttl {
        font-size: 12px; font-weight: 800; color: #6b54a8;
        margin: 14px 2px 7px; letter-spacing: 0.02em;
      }
      .nb-study-card {
        border: 1px solid rgba(124, 103, 184, 0.26);
        background: #ffffff; border-radius: 13px; padding: 12px 14px; margin-bottom: 8px;
        cursor: pointer; transition: border-color .15s, box-shadow .15s;
      }
      .nb-study-card:hover { border-color: rgba(114, 88, 176, 0.52); box-shadow: 0 3px 12px rgba(70, 52, 110, 0.08); }
      .nb-study-card.locked { cursor: default; opacity: 0.6; background: rgba(242, 238, 230, 0.55); }
      .nb-study-card.locked:hover { border-color: rgba(124, 103, 184, 0.26); box-shadow: none; }
      .nb-study-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
      .nb-study-title { font-size: 14px; font-weight: 700; color: #2b233d; line-height: 1.4; }
      .nb-study-sub { font-size: 12px; color: #6f628a; margin-top: 3px; line-height: 1.45; }
      .nb-study-body {
        display: none; margin-top: 11px; padding-top: 10px;
        border-top: 1px dashed rgba(124, 103, 184, 0.28);
      }
      .nb-study-card.open .nb-study-body { display: block; }
      .nb-study-sec { margin-bottom: 10px; }
      .nb-study-sec-q { font-size: 12.5px; font-weight: 700; color: #4e3b82; margin-bottom: 3px; }
      .nb-study-sec-a { font-size: 13px; color: #362e49; line-height: 1.62; }
      .nb-study-terms { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 8px; }
      .nb-study-term {
        font-size: 11.5px; line-height: 1.45; padding: 5px 9px; border-radius: 9px;
        background: rgba(124, 103, 184, 0.1); color: #3d2f66;
      }
      .nb-study-next {
        margin-top: 8px; padding: 8px 10px; border-radius: 9px;
        background: rgba(244, 196, 112, 0.2); color: #5c4010; font-size: 12px; line-height: 1.5;
      }
      .nb-study-play {
        margin-top: 9px; display: inline-flex; align-items: center; gap: 6px;
        padding: 6px 12px; border-radius: 999px; border: 1.5px solid #d97706;
        background: #fef3c7; color: #78350f; font-size: 12px; font-weight: 700; cursor: pointer;
      }
      .nb-study-play:hover { background: #fde68a; }
      .nb-archive-box {
        margin-top: 10px; padding: 10px 11px; border-radius: 11px;
        background: rgba(248, 243, 232, 0.88); border: 1px solid rgba(182, 152, 108, 0.38);
      }
      .nb-archive-kicker {
        font-size: 11px; font-weight: 800; color: #7e5a28; margin-bottom: 8px; letter-spacing: 0.02em;
      }
      .nb-archive-strip {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px;
      }
      .nb-archive-card {
        display: flex; flex-direction: column; border-radius: 9px; overflow: hidden;
        background: #ffffff; border: 1px solid rgba(176, 152, 118, 0.35); text-decoration: none; color: inherit;
        transition: transform .14s ease, border-color .14s ease;
      }
      .nb-archive-card:hover { transform: translateY(-1px); border-color: rgba(154, 116, 62, 0.68); }
      .nb-archive-thumb {
        width: 100%; height: 88px; object-fit: cover; display: block; background: #261f33;
      }
      .nb-archive-meta { padding: 7px 8px; }
      .nb-archive-ttl { font-size: 11.5px; font-weight: 700; color: #2b233d; line-height: 1.35; }
      .nb-archive-credit { font-size: 10px; color: #74668c; margin-top: 3px; line-height: 1.35; }
      .dlg-nav-controls {
        position: absolute; top: 10px; right: 14px; z-index: 6;
        display: flex; align-items: center; gap: 6px;
      }
      .dlg-nav-btn {
        height: 26px; padding: 0 10px; border-radius: 999px;
        border: 1px solid rgba(154, 136, 198, 0.45);
        background: rgba(255, 252, 248, 0.9); color: #5b4d78;
        font: 600 12px/1 'Pretendard', sans-serif; cursor: pointer;
        display: inline-flex; align-items: center; gap: 3px;
        transition: background .14s ease, color .14s ease, opacity .14s ease;
      }
      .dlg-nav-btn:hover { background: #f2ecff; color: #362756; }
      .dlg-nav-btn:disabled { opacity: 0.32; cursor: default; pointer-events: none; }
    `;
    document.head.appendChild(st);
  }

  function patchPrologueHallLoop() {
    const ST = window.STORY;
    const D = window.GAME_DIALOGUES;
    const S = window.GAME_SCENES;
    if (D) {
      D.p6_reggie_street_record = [
        { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '레코드 잘 챙겼어요? 세리가 냄새를 맡아 보고 싶어 하는 것 같아요!' }
      ];
      D.p6_reggie_street_done = [
        { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '저기 반짝이는 문이 열렸네요! 오늘 정말 고마웠어요. 잘 가요!' }
      ];
    }
    if (ST && ST.route) {
      ST.route.p4_reggie = (f) => {
        if (f.p_doorOpen) return 'p6_reggie_street_done';
        if (f.p_gotRecord || f.p_jammed) return 'p6_reggie_street_record';
        if (f.p_gotEnvelope && !f.p_toHall) return 'p5_return';
        if (f.p_toHall) return 'p5_return_wait';
        if (f.p_chase) return 'p4_reggie_wait';
        return 'p4_reggie';
      };
    }
    if (S && S.p_london_1967) {
      const lists = [S.p_london_1967.interactables, S.p_london_1967._allInteractables].filter(Boolean);
      lists.forEach((list) => {
        list.forEach((it) => {
          if (it.id === 'p6_hall') it.hideIf = 'p_jammed';
        });
      });
    }
  }

  // 전 챕터 미매핑 상호작용(5~10장 출구, 애프터 아워즈 입구 등) + 실내 퇴장 좌표 도로 자동 보정
  function patchAllScenesRoadSafety() {
    const S = window.GAME_SCENES;
    if (!S) return;

    // 1. 야외 마을 내 도로 밖 상호작용(챕터 이동 문, 애프터 아워즈 문, 퀘스트 지점) 전부 도로 안쪽으로 스냅
    Object.values(S).forEach((sc) => {
      if (!sc || !sc._roadPolygons || !sc._roadPolygons.length) return;
      const lists = [sc.interactables, sc._allInteractables].filter(Boolean);
      const seen = new Set();
      lists.forEach((list) => {
        list.forEach((it) => {
          if (!it || seen.has(it) || typeof it.x !== 'number') return;
          seen.add(it);
          if (!isOnRoad(sc, it.x, it.y)) {
            const snapped = snapToNearestRoad(sc, it.x, it.y);
            it.x = snapped.x;
            it.y = snapped.y;
          }
        });
      });
      // 세리 대기 지점(leavePoint)도 실제 챕터 출구 위치에 맞춤
      const exitDoor = (sc._allInteractables || sc.interactables || []).find((it) => /_to_|epilogue/.test(it.id || ''));
      if (exitDoor && sc.leavePoint) {
        sc.leavePoint = { x: exitDoor.x, y: exitDoor.y };
      }
    });

    // 2. 실내 씬에서 야외 마을로 나가는 출구(targetSpawn)가 도로 밖이면 해당 입구 문 앞 도로로 보정
    Object.values(S).forEach((indoor) => {
      if (!indoor) return;
      const lists = [indoor.interactables, indoor._allInteractables].filter(Boolean);
      const seen = new Set();
      lists.forEach((list) => {
        list.forEach((it) => {
          if (!it || seen.has(it) || it.action !== 'transition' || !it.targetScene) return;
          seen.add(it);
          const targetSc = S[it.targetScene];
          if (!targetSc || !targetSc._roadPolygons || !targetSc._roadPolygons.length) return;
          // 야외에서 이 실내로 들어오는 문을 찾아 그 위치로 맞춤
          const matchingDoor = (targetSc._allInteractables || targetSc.interactables || []).find(
            (d) => d.action === 'transition' && d.targetScene === indoor.id
          );
          if (matchingDoor) {
            const safe = snapToNearestRoad(targetSc, matchingDoor.x, matchingDoor.y + 42);
            it.targetSpawn = { x: safe.x, y: safe.y };
          } else if (it.targetSpawn && !isOnRoad(targetSc, it.targetSpawn.x, it.targetSpawn.y)) {
            const safe = snapToNearestRoad(targetSc, it.targetSpawn.x, it.targetSpawn.y);
            it.targetSpawn = { x: safe.x, y: safe.y };
          }
        });
      });
    });
  }

  function isMobileTouchEnv() {
    return window.innerWidth <= 760 || window.innerHeight <= 520 || (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  }

  function cleanMobilePrompt(str) {
    const s = String(str || '');
    if (!isMobileTouchEnv()) return s;
    return s
      .replace(/\(WASD로[^)]*\)/gi, '')
      .replace(/\(WASD\)/gi, '')
      .replace(/\bWASD\s*로\s*/gi, '화면을 터치해 ')
      .replace(/\bWASD\b/gi, '')
      .replace(/\[E\]\s*를\s*눌러\s*보세요/g, '터치해 보세요')
      .replace(/\[E\]\s*/g, '')
      .replace(/\s*·\s*N으로\s*보기/gi, '')
      .replace(/\s*\(N\)/gi, '')
      .replace(/\s*\(C\)/gi, '')
      .replace(/\s*\(M\)/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function getCurrentObjective(sc, f) {
    if (!sc) return '세리와 함께 음악 여행을 시작해 보세요.';
    const id = sc.id;
    if (id === 'studio_d00') {
      if (!f.p_asleep) return isMobileTouchEnv() ? '작업실 책상 앞 노트북을 터치해 보세요.' : '작업실 책상 앞 노트북으로 다가가 [E]를 눌러 보세요.';
      if (!f.p_played) return isMobileTouchEnv() ? '화면을 터치해 세리를 움직여 잠든 주인을 깨우고, 책상 위로 올라가 보세요.' : '세리를 움직여(WASD) 잠든 주인을 깨우고, 책상 위로 올라가 보세요.';
      return '열린 문 너머로 나가 보세요.';
    }
    if (id === 'p_studio_1967') return '오른쪽 열린 현관문으로 나가 비 오는 1967년 런던 거리를 살펴보세요.';
    if (id === 'p_london_1967') {
      if (!f.p_chase) return '비 오는 거리에서 악보 가방을 든 안경 쓴 청년에게 말을 걸어 보세요.';
      if (!f.p_gotEnvelope) return '봉투를 물고 달아난 세리를 따라가 봉투를 되찾아 보세요.';
      if (!f.p_toHall) return '되찾은 봉투를 거리의 청년에게 돌려주세요.';
      if (!f.p_jammed) return '오른쪽 위 불 켜진 작은 홀로 들어가 보세요. (화살표 안내를 따라가면 쉬워요!)';
      if (!f.p_doorOpen) return '작은 홀 앞에서 세리에게 레코드를 보여 주세요.';
      return '작은 홀 앞 해방된 빛의 문(🌀)으로 향해 1장 「뿌리의 교차로」로 떠나 보세요!';
    }
    if (id === 'p6_london_hall') {
      if (!f.p_jammed) return '안쪽 업라이트 피아노 곁에서 청년과 함께 멜로디를 붙여 보세요.';
      return '아래쪽 출구로 나가 세리에게 레코드를 보여 주세요.';
    }
    if (id === 'roots_d01' || id === 'c1_recording_tent' || id === 'c1_small_church' || id === 'c1_club_backstage') {
      if (!f.c1_bessie_step1) return '천막 녹음실로 들어가 베시 스미스에게 블루스가 왜 태어났는지 들어 보세요.';
      if (!f.c1_bessie1) return '베시 스미스와 한 번 더 대화해 블루스의 주고받기(콜 앤 리스폰스)를 배워 보세요.';
      if (!f.bar_c1) return '베시 스미스와 함께 합주해 「안녕, 파랑」 첫 번째 소절을 완성해 보세요.';
      if (!f.c1_ros_done) return '작은 교회의 시스터 로제타 사프를 만나 가스펠과 일렉트릭 기타 이야기를 들어 보세요.';
      if (!f.c1_bigmama1) return '클럽 뒤편의 빅 마마 손턴을 만나 R&B와 로큰롤의 뿌리 이야기를 들어 보세요.';
      return '1장 완결! 해방된 동쪽 기차역(🚂)에서 기차를 타고 2장 「푸른 항구」로 떠나 보세요.';
    }
    if (id === 'harbor_d02' || id === 'c2_pier_club' || id === 'c2_ellington_hall' || id === 'c2_listening_bar') {
      if (!f.c2_lil_step1) return '선착장 재즈 클럽으로 들어가 피아노 앞 릴 하딘에게 재즈의 탄생 이야기를 들어 보세요.';
      if (!f.c2_memo) return '릴 하딘과 한 번 더 대화해 루이 암스트롱의 솔로 혁명과 메모를 받아 보세요.';
      if (!f.c2_ell_step1) return '엘링턴 악단 연습실에 릴의 메모를 전하고 스윙·빅밴드 이야기를 들어 보세요.';
      if (!f.c2_named) return '듀크 엘링턴·빌리 스트레이혼과 합주해 악보에 내 이름을 적어 보세요.';
      if (!f.c2_listened) return '리스닝 바에 들러 빌리 홀리데이와 엘라 피츠제럴드의 보컬 이야기를 들어 보세요.';
      return '2장 완결! 해방된 여객선 부두(⛴️)에서 배를 타고 3장 「즉흥의 정원」으로 떠나 보세요.';
    }
    if (id === 'ny_street_1959' || id === 'ny_rehearsal_d03' || id === 'c3_club_jim_hall') {
      if (!f.c3_metSonny) return '다리 위에서 색소폰을 불고 있는 소니 롤린스에게 비밥과 모던 재즈 이야기를 들어 보세요.';
      if (!f.c3_metJim) return '거리 건너 반지하 클럽의 짐 홀에게 소니의 메모를 전해 주세요.';
      if (!f.bar_c3) return '합주실로 들어가 마일스 데이비스와 빌 에반스의 모달 재즈 세션을 만나 보세요.';
      return '3장 완결! 해방된 뉴욕 장거리 버스 정류장(🚌)에서 4장 「레코드 시장」으로 떠나 보세요.';
    }
    if (id === 'market_c4') {
      if (!f.c4_gotErrand) return '광장 위쪽 스튜디오에서 마빈 게이에게 테이프를 전해 주고 소울·모타운 이야기를 들어 보세요.';
      if (!f.c4_metOtis) return '멤피스 스택스 부스의 오티스 레딩을 만나 이야기를 들어 보세요.';
      if (!f.c4_stevie_step1) return '분수대 광장의 스티비 원더에게 창작 자유를 따낸 이야기를 들어 보세요.';
      if (!f.c4_metStevie) return '스티비 원더와 한 번 더 대화해 〈Superstition〉 건반 편곡을 체험해 보세요.';
      if (!f.bar_c4) return '마빈 게이에게 돌아가 함께 후렴을 녹음해 보세요.';
      return '4장 완결! 해방된 교외 완행 기차역(🚂)에서 5장 「바람언덕」으로 떠나 보세요.';
    }
    if (id === 'wind_c5') {
      if (!f.c5_metCarole) return '캐럴 킹을 만나 싱어송라이터 시대의 고민을 들어 보세요.';
      if (!f.c5_metWoody || !f.c5_metJoni) return '언덕 벤치의 우디 거스리와 창가의 조니 미첼 이야기를 들어 보세요.';
      if (!f.bar_c5) return '캐럴 킹에게 돌아가 내 첫 가사 한 줄을 적어 보세요.';
      return '5장 완결! 해방된 대서양 횡단 공항(✈️)에서 6장 「전깃불거리」로 떠나 보세요.';
    }
    if (id === 'electric_c6') {
      if (!f.c6_failed) return '지하 공연장 무대에서 지미 헨드릭스 다음 차례로 올라가 보세요.';
      if (!f.c6_metBeatles || !f.c6_metLennon) return '골목 안쪽 비틀스 스튜디오와 존 레논의 방에 들러 숨을 골라 보세요.';
      if (!f.bar_c6) return '다시 지미 헨드릭스에게 돌아가 끝까지 합주를 마쳐 보세요.';
      return '6장 완결! 해방된 런던 항구 부두(⛴️)에서 7장 「리듬 교역항」으로 떠나 보세요.';
    }
    if (id === 'global_c7') {
      if (!f.c7_metTubby) return '킹 터비의 스튜디오에 들러 덥(Dub) 믹싱을 체험해 보세요.';
      if (!f.c7_metFela || !f.c7_metMarley) return '펠라 쿠티의 아프로비트와 부두 끝 밥 말리의 레게 이야기를 들어 보세요.';
      if (!f.bar_c7) return '킹 터비에게 돌아가 함께 쉼표와 드롭 소절을 완성해 보세요.';
      return '7장 완결! 해방된 국제공항 탑승구(✈️)에서 8장 「빛의 공방」으로 떠나 보세요.';
    }
    if (id === 'light_c8') {
      if (!f.c8_metDelia || !f.c8_metWendy) return '델리아 더비셔와 웬디 카를로스의 공방을 둘러보세요.';
      if (!f.bar_c8) return '야간 데크에서 도나 서머를 만나 함께 소절을 완성해 보세요.';
      return '8장 완결! 해방된 브롱크스 지하철역(🚇)에서 9장 「비트 야드」로 떠나 보세요.';
    }
    if (id === 'hiphop_c9') {
      if (!f.c9_metHerc) return 'DJ 쿨 허크에게 LP를 전해 주고 힙합의 탄생 이야기를 들어 보세요.';
      if (!f.c9_metDilla || !f.c9_metSylvia) return '제이 딜라와 1979년 녹음실의 실비아 로빈슨을 만나 보세요.';
      if (!f.bar_c9) return 'DJ 쿨 허크에게 돌아가 함께 브레이크 루프를 완성해 보세요.';
      return '9장 완결! 해방된 LA행 대륙횡단 공항(✈️)에서 10장 「별빛 방송도시」로 떠나 보세요.';
    }
    if (id === 'pop_c10') {
      if (!f.c10_metPrince) return '옥상 무대에서 프린스를 만나 이야기를 나눠 보세요.';
      if (!f.bar_c10) return '마이클 잭슨과 퀸시 존스를 만나 마지막 소절을 완성해 보세요.';
      return '10장 완결! 해방된 현실 귀환의 문(🌀)으로 들어가 첫 데뷔 무대를 향해 떠나 보세요!';
    }
    if (id === 'echo_x1') {
      if (!f.x1_studied) return '라비 샹카르와 라타 망게슈카르를 만나 인도 라가와 발리우드 음악 이야기를 들어 보세요.';
      return '수첩의 [🎓 음악사 공부] 탭에서 인도 음악 정리 카드를 복습해 보세요.';
    }
    if (id === 'eastasia_x2') {
      if (!f.x2_studied) return '사카모토 류이치(YMO)와 한국 대중음악 레코드 가게를 둘러보세요.';
      return '수첩의 [🎓 음악사 공부] 탭에서 동아시아·K-POP 정리 카드를 복습해 보세요.';
    }
    return `${sc.title}의 건물과 사람들을 둘러보며 새로운 음악 영감을 찾아보세요.`;
  }

  function cleanNoteItem(raw) {
    let text = String(raw || '').trim();
    let tag = '여정 기록';
    let cls = 'journey';
    if (text.includes('「안녕, 파랑」 소절')) { tag = '선율 소절'; cls = 'bar'; }
    else if (text.startsWith('[세리 일기]')) { tag = '세리의 일기'; cls = 'diary'; text = text.replace(/^\[세리 일기\]\s*/, ''); }
    else if (text.startsWith('[숨은 만남')) { tag = '숨은 만남'; cls = 'cameo'; text = text.replace(/^\[숨은 만남[^\]]*\]\s*/, ''); }
    else if (text.startsWith('[단서]')) { tag = '발견한 단서'; cls = 'clue'; text = text.replace(/^\[단서\]\s*/, ''); }

    text = text
      .replace(/^D\d+\s*:\s*/i, '')
      .replace(/^P\d+\s+[^:]+:\s*/i, '')
      .replace(/^프롤로그(\s*끝)?\s*:\s*/i, '')
      .replace(/^\d+장\s*[^:]*:\s*/i, '')
      .replace(/\[\s*🎺\s*역사\s*사료\s*\]\s*/g, '역사 사료 · ')
      .replace(/\[\s*🏛️?\s*역사\s*사료\s*\]\s*/g, '역사 사료 · ')
      .replace(/\(\s*실제\s*기록[^)]*\)\.?/g, '')
      .replace(/대화\s*장면은\s*✎?\s*창작\.?/g, '')
      .replace(/장면은\s*✎?\s*창작\.?/g, '')
      .replace(/\(\s*✎\s*([^)]+)\)/g, '($1)')
      .replace(/[✎🎺🏛️🎯📖📘🔒🔗🎧✨🎄🔍🎵🐾🚗]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    return { tag, cls, text };
  }

  function wireHudAndNotebook() {
    const game = window.gameInstance;
    if (!game || game._hudUxInstalled) return;
    game._hudUxInstalled = true;
    injectUxStyles();
    patchPrologueHallLoop();
    patchAllScenesRoadSafety();

    // 1. 밖으로 꺼낸 마을 지도 아이콘 + M 단축키
    const hudMapBtn = document.getElementById('btn-hud-worldmap');
    if (hudMapBtn) {
      hudMapBtn.addEventListener('click', () => {
        const d = document.getElementById('rpg-menu-drawer');
        if (d) d.classList.remove('open');
        game.openTownMapModal();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'm' || e.repeat || e.metaKey || e.ctrlKey) return;
      const title = document.getElementById('title-screen');
      if (title && title.style.display !== 'none') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const modal = document.getElementById('worldmap-modal');
      if (modal && modal.classList.contains('open')) { modal.classList.remove('open'); return; }
      if (game.dialogueState || game.synthOpen) return;
      game.openTownMapModal();
    });

    // 2. MENU 내부 사운드 설정 (배경음악 BGM 켜기/끄기+음량, 효과음 켜기/끄기 분리 연동)
    const muteBtn = document.getElementById('hud-bgm-mute');
    const volSlider = document.getElementById('hud-bgm-vol');
    const sfxBtn = document.getElementById('hud-sfx-toggle');
    const bgm = window.gameBgm;

    function syncBgmUI() {
      if (!bgm) return;
      const muted = bgm.isMuted || bgm.baseVolume <= 0;
      if (muteBtn) {
        muteBtn.textContent = muted ? '꺼짐' : '켜짐';
        muteBtn.classList.toggle('on', !muted);
      }
      if (volSlider) {
        volSlider.value = String(Math.round((bgm.isMuted ? 0 : bgm.baseVolume) * 100));
      }
    }

    function syncSfxUI() {
      const isOn = window.gameSfx ? window.gameSfx.isEnabled() : (localStorage.getItem('wjds_typing_sound') !== 'off');
      if (sfxBtn) {
        sfxBtn.textContent = isOn ? '켜짐' : '꺼짐';
        sfxBtn.classList.toggle('on', isOn);
      }
      const tsType = document.getElementById('ts-opt-type');
      if (tsType) {
        tsType.textContent = isOn ? '켜짐' : '꺼짐';
        tsType.classList.toggle('on', isOn);
      }
    }

    if (muteBtn && bgm) {
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        bgm.toggleMute();
        syncBgmUI();
      });
    }
    if (volSlider && bgm) {
      volSlider.addEventListener('input', (e) => {
        e.stopPropagation();
        bgm.setVolume(Number(e.target.value) / 100);
        syncBgmUI();
      });
    }
    if (sfxBtn) {
      sfxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.gameSfx) window.gameSfx.toggle();
        syncSfxUI();
      });
      setTimeout(syncSfxUI, 120);
    }
    const tsTypeBtn = document.getElementById('ts-opt-type');
    if (tsTypeBtn) {
      tsTypeBtn.addEventListener('click', () => {
        if (window.gameSfx) window.gameSfx.toggle();
        syncSfxUI();
      });
    }
    if (bgm) {
      const prevOnChange = bgm.onChange;
      bgm.onChange = (track, playing, msg) => {
        if (prevOnChange) prevOnChange(track, playing, msg);
        syncBgmUI();
      };
      syncBgmUI();
    }

    // 3. 알기 쉬운 음악 수첩 + 현재 목표(지금 할 일) + 씬 전환 도로 스폰 안전장치
    function syncQuestBar() {
      const qTxt = document.getElementById('hud-quest-text');
      if (qTxt && game.currentScene) {
        qTxt.textContent = getCurrentObjective(game.currentScene, game.flags || {});
      }
    }

    const escNb = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    let activeNbTab = 'story';

    function renderNotebookContent(g) {
      const list = document.getElementById('notebook-list');
      if (!list) return;
      const f = g.flags || {};
      const jokes = Array.isArray(window.EQHYUN_JOKES) ? window.EQHYUN_JOKES : [];
      const foundSet = g.foundCameos || new Set();
      const collectedCount = jokes.filter((j) => foundSet.has(j.id)).length;
      const studyCards = Array.isArray(window.MUSIC_STUDY_CARDS) ? window.MUSIC_STUDY_CARDS : [];
      const unlockedStudyCount = studyCards.filter((c) => c.unlockFlag && f[c.unlockFlag]).length;

      if (activeNbTab === 'jokes' && collectedCount === 0) activeNbTab = 'story';

      const tabsHtml = `
        <div class="nb-tabs">
          <button type="button" class="nb-tab-btn ${activeNbTab === 'story' ? 'on' : ''}" data-nb-tab="story">여정 일기</button>
          <button type="button" class="nb-tab-btn ${activeNbTab === 'study' ? 'on' : ''}" data-nb-tab="study">음악사 노트 (${unlockedStudyCount}/${studyCards.length})</button>
          ${collectedCount > 0 ? `<button type="button" class="nb-tab-btn ${activeNbTab === 'jokes' ? 'on' : ''}" data-nb-tab="jokes">숨은 말 (${collectedCount}/${jokes.length || 12})</button>` : ''}
        </div>
      `;

      let bodyHtml = '';
      if (activeNbTab === 'study') {
        const grouped = [];
        const map = new Map();
        const archivePool = Array.isArray(window.HISTORY_ARCHIVE) ? window.HISTORY_ARCHIVE : [];
        const wmThumb = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=480`;
        const wmPage = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
        const pickStudyArchives = (card) => {
          const m = String(card.id || '').match(/^study_([cx]\d+)/i);
          const chCode = m ? m[1].toUpperCase() : '';
          const hay = `${card.title || ''} ${card.artist || ''} ${card.summary || ''}`.toLowerCase();
          const scored = archivePool
            .filter((it) => it && it.wikiFile && (!chCode || it.chapter === chCode))
            .map((it) => {
              let score = 0;
              (it.keywords || []).forEach((kw) => {
                if (kw && hay.includes(String(kw).toLowerCase())) score += 3;
              });
              if (it.title && hay.includes(it.title.split(' ')[0].toLowerCase())) score += 1;
              return { it, score };
            })
            .sort((a, b) => b.score - a.score);
          const hits = scored.filter((x) => x.score > 0).slice(0, 2).map((x) => x.it);
          return hits.length ? hits : scored.slice(0, 2).map((x) => x.it);
        };
        studyCards.forEach((c) => {
          const key = c.chapterTitle ? `${c.chapter} · ${c.chapterTitle}` : c.chapter;
          if (!map.has(key)) { map.set(key, []); grouped.push([key, map.get(key)]); }
          map.get(key).push(c);
        });
        const groupsHtml = grouped.map(([grpTitle, cards]) => {
          const items = cards.map((c) => {
            const unlocked = !!(c.unlockFlag && f[c.unlockFlag]);
            const metaLine = c.era || c.artist || '';
            if (!unlocked) {
              return `
                <div class="nb-study-card locked">
                  <div class="nb-study-head">
                    <div class="nb-study-lead">
                      <span class="nb-node hollow" aria-hidden="true">◇</span>
                      <div>
                        <div class="nb-study-title">${escNb(c.title)}</div>
                        <div class="nb-study-sub">${escNb(metaLine)} · 해당 아티스트와의 인연을 마치면 기록이 열립니다</div>
                      </div>
                    </div>
                    <span class="nb-joke-toggle">미해금</span>
                  </div>
                </div>
              `;
            }
            const secsHtml = (c.sections || []).map((s) => `
              <div class="nb-study-sec">
                <div class="nb-study-sec-q">${escNb(s.q || s.heading || '')}</div>
                <div class="nb-study-sec-a">${escNb(s.a || s.body || '')}</div>
              </div>
            `).join('');
            const termsHtml = (c.terms || []).length ? `<div class="nb-study-terms">${c.terms.map((t) => `<span class="nb-study-term"><b>${escNb(t.term || t.name || '')}</b> · ${escNb(t.plain || t.easy || '')}</span>`).join('')}</div>` : '';
            const nextHtml = c.nextLink ? `<div class="nb-study-next"><b>다음 시대로의 연결</b> — ${escNb(c.nextLink)}</div>` : '';
            const rec = c.recordId && Array.isArray(window.GAME_RECORDS) ? window.GAME_RECORDS.find((r) => r.id === c.recordId) : null;
            const playHtml = rec ? `<button type="button" class="nb-study-play" data-study-play="${escNb(rec.id)}">▶ 원곡 감상 · ${escNb(rec.title)}</button>` : '';
            const archiveCards = [];
            if (rec && rec.youtubeId) {
              archiveCards.push(`
                <a class="nb-archive-card" href="https://music.youtube.com/watch?v=${encodeURIComponent(rec.youtubeId)}" target="_blank" rel="noopener" data-stop-card="1">
                  <img class="nb-archive-thumb" src="https://i.ytimg.com/vi/${encodeURIComponent(rec.youtubeId)}/hqdefault.jpg" alt="${escNb(rec.title)} 공식 커버" loading="lazy" referrerpolicy="no-referrer">
                  <div class="nb-archive-meta">
                    <div class="nb-archive-ttl">💿 ${escNb(rec.title)} (${escNb(rec.year)})</div>
                    <div class="nb-archive-credit">출처: YouTube Music 공식 아트워크 ↗</div>
                  </div>
                </a>
              `);
            }
            pickStudyArchives(c).forEach((it) => {
              archiveCards.push(`
                <a class="nb-archive-card" href="${wmPage(it.wikiFile)}" target="_blank" rel="noopener" data-stop-card="1">
                  <img class="nb-archive-thumb" src="${wmThumb(it.wikiFile)}" alt="${escNb(it.title)}" loading="lazy" referrerpolicy="no-referrer">
                  <div class="nb-archive-meta">
                    <div class="nb-archive-ttl">📷 ${escNb(it.title)}</div>
                    <div class="nb-archive-credit">${escNb(it.imageCredit || 'Wikimedia Commons')} ↗</div>
                  </div>
                </a>
              `);
            });
            const archiveHtml = archiveCards.length ? `
              <div class="nb-archive-box">
                <div class="nb-archive-kicker">🏛️ 실제 음악사 아카이브 자료 (클릭해 원본 출처 보기)</div>
                <div class="nb-archive-strip">${archiveCards.join('')}</div>
              </div>
            ` : '';
            return `
              <div class="nb-study-card" data-study-card="${escNb(c.id)}">
                <div class="nb-study-head">
                  <div class="nb-study-lead">
                    <span class="nb-node" aria-hidden="true">✦</span>
                    <div>
                      <div class="nb-study-title">${escNb(c.title)}</div>
                      <div class="nb-study-sub">${escNb(metaLine)} · ${escNb(c.summary)}</div>
                    </div>
                  </div>
                  <span class="nb-joke-toggle">펼치기 ▾</span>
                </div>
                <div class="nb-study-body">
                  ${secsHtml}
                  ${termsHtml}
                  ${archiveHtml}
                  ${nextHtml}
                  ${playHtml}
                </div>
              </div>
            `;
          }).join('');
          return `<div class="nb-study-group-ttl">✦ ${escNb(grpTitle)}</div>${items}`;
        }).join('');

        bodyHtml = `
          <div class="nb-joke-summary">
            <span>시대의 거장들과 나눈 이야기를 통해 대중음악사의 흐름이 기록됩니다.</span>
            <b>${unlockedStudyCount} / ${studyCards.length}</b>
          </div>
          ${groupsHtml || '<div class="nb-empty-line">아직 기록된 음악사 노트가 없습니다.</div>'}
        `;
      } else if (activeNbTab === 'jokes') {
        const cardsHtml = jokes.map((j, idx) => {
          const unlocked = foundSet.has(j.id);
          const num = String(idx + 1).padStart(2, '0');
          if (!unlocked) {
            return `
              <div class="nb-joke-card locked">
                <div class="nb-joke-head">
                  <div class="nb-joke-quote"><span class="nb-node hollow" aria-hidden="true">◇</span> #${num} · 아직 스치지 못한 말</div>
                  <span class="nb-joke-toggle">미수집</span>
                </div>
              </div>
            `;
          }
          return `
            <div class="nb-joke-card" data-joke-card="${escNb(j.id)}">
              <div class="nb-joke-head">
                <div class="nb-joke-quote"><span class="nb-qmark">“</span>${escNb(j.line)}<span class="nb-qmark">”</span></div>
                <span class="nb-joke-toggle">펼치기 ▾</span>
              </div>
              <div class="nb-joke-detail">
                <div class="nb-joke-meta"><b>들은 곳</b>${escNb(j.city)} · ${escNb(j.spot)}</div>
                <div class="nb-joke-meta"><b>연결된 곡</b>〈${escNb(j.songTitle)}〉 — ${escNb(j.artist)}</div>
                <div class="nb-joke-overlap"><b>겹치는 포인트</b><br/>${escNb(j.overlap)}</div>
              </div>
            </div>
          `;
        }).join('');

        const aff = typeof window.getEqhyunAffinity === 'function'
          ? window.getEqhyunAffinity()
          : { count: collectedCount, required: 5, total: jokes.length || 12, unlocked: collectedCount >= 5, remaining: Math.max(0, 5 - collectedCount), levelTitle: collectedCount >= 5 ? '겨울밤 합주 메이트' : '스쳐 지나가는 안면' };
        const affCardHtml = aff.unlocked ? `
          <div class="nb-goal-card">
            <div class="nb-goal-kicker">✦ HIDDEN INVITATION · 겨울밤의 비밀 악보</div>
            <div class="nb-goal-text">이큐현 대표님과의 특별한 합주 초대장 《The Christmas Song》이 열렸습니다. (${aff.count} / ${aff.total})</div>
            <div style="margin-top:8px;">
              <button type="button" class="nb-study-play" id="nb-open-xmas-btn">▶ 겨울밤의 비밀 악보 열기</button>
            </div>
          </div>
        ` : '';

        bodyHtml = `
          ${affCardHtml}
          <div class="nb-joke-summary">
            <span>길에서 스치듯 들은 대표님의 한마디가 별자리처럼 모입니다.</span>
            <b>${collectedCount} / ${jokes.length || 12}</b>
          </div>
          ${cardsHtml || '<div class="nb-empty-line">아직 수집된 한마디가 없습니다.</div>'}
        `;
      } else {
        const goal = getCurrentObjective(g.currentScene, g.flags || {});
        const cleaned = (g.notes || []).map(cleanNoteItem).filter((x) => x.text);
        const itemsHtml = cleaned.map((item) => `
          <div class="nb-clean-item kind-${item.cls}">
            <span class="nb-timeline-dot" aria-hidden="true"></span>
            <div class="nb-entry-body">
              <div class="nb-entry-meta">${escNb(item.tag)}</div>
              <div class="nb-entry-text">${escNb(item.text)}</div>
            </div>
          </div>
        `).join('');
        bodyHtml = `
          <div class="nb-goal-card">
            <div class="nb-goal-kicker">✦ CURRENT OBJECTIVE</div>
            <div class="nb-goal-text">${escNb(goal)}</div>
          </div>
          <div class="nb-section-ttl">CHRONICLE · 지금까지의 발자취</div>
          <div class="nb-timeline">
            ${itemsHtml || '<div class="nb-empty-line">아직 기록된 발자취가 없습니다.</div>'}
          </div>
        `;
      }

      list.innerHTML = tabsHtml + bodyHtml;

      const xmasNbBtn = list.querySelector('#nb-open-xmas-btn');
      if (xmasNbBtn) {
        xmasNbBtn.addEventListener('click', () => {
          const nbModal = document.getElementById('notebook-modal');
          if (nbModal) nbModal.classList.remove('open');
          if (typeof window.openChristmasBonus === 'function') window.openChristmasBonus(false);
        });
      }

      list.querySelectorAll('[data-nb-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeNbTab = btn.dataset.nbTab;
          renderNotebookContent(g);
        });
      });
      list.querySelectorAll('[data-joke-card]').forEach((card) => {
        card.addEventListener('click', () => {
          const open = card.classList.toggle('open');
          const tg = card.querySelector('.nb-joke-toggle');
          if (tg) tg.textContent = open ? '접기 ▴' : '펼치기 ▾';
        });
      });
      list.querySelectorAll('[data-study-card]').forEach((card) => {
        card.addEventListener('click', () => {
          const open = card.classList.toggle('open');
          const tg = card.querySelector('.nb-joke-toggle');
          if (tg) tg.textContent = open ? '접기 ▴' : '펼치기 ▾';
        });
      });
      list.querySelectorAll('[data-stop-card="1"]').forEach((link) => {
        link.addEventListener('click', (e) => e.stopPropagation());
      });
      list.querySelectorAll('.nb-archive-thumb').forEach((img) => {
        img.addEventListener('error', () => {
          img.style.display = 'none';
        });
      });
      list.querySelectorAll('[data-study-play]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const recId = btn.dataset.studyPlay;
          const rec = Array.isArray(window.GAME_RECORDS) ? window.GAME_RECORDS.find((r) => r.id === recId) : null;
          if (!rec) return;
          const modal = document.getElementById('records-modal');
          if (modal) modal.classList.add('open');
          if (window.gameTurntable && typeof window.gameTurntable.playRecord === 'function') {
            window.gameTurntable.playRecord(rec, 0);
          }
        });
      });
    }

    game.openNotebookModal = function (tab) {
      if (tab === 'story' || tab === 'study' || tab === 'jokes') activeNbTab = tab;
      renderNotebookContent(this);
      document.getElementById('notebook-modal').classList.add('open');
    };

    const origAddNote = game.addNote.bind(game);
    game.addNote = function (text) {
      origAddNote(text);
      syncQuestBar();
    };
    const origLoad2 = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      const targetSc = window.GAME_SCENES && window.GAME_SCENES[sceneId];
      let safeSpawn = customSpawn;
      if (targetSc && targetSc._roadPolygons && targetSc._roadPolygons.length) {
        const sp = customSpawn || targetSc.spawn;
        if (sp && !isOnRoad(targetSc, sp.x, sp.y)) {
          safeSpawn = snapToNearestRoad(targetSc, sp.x, sp.y);
        }
      }
      origLoad2(sceneId, safeSpawn, withFade);
      setTimeout(() => {
        syncQuestBar();
        const f = game.flags || {};
        if (sceneId === 'p_london_1967' && (f.p_gotRecord || f.p_jammed) && !f.p_doorOpen && !game.dialogueState) {
          f.p_gotRecord = true;
          game.openDialogue('p7_record');
        }
      }, withFade ? 560 : 120);
    };
    const origAdv = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      origAdv();
      syncQuestBar();
    };

    // 4. 화자/장면별 대화창 폰트 톤 자동 전환 (세리 = 오뮤 다예쁨체, 독백/지문/이큐현 = 리디바탕, 일반 = 넥슨 Lv2)
    function syncDialogueTone() {
      const panel = document.getElementById('dialogue-panel');
      const spEl = document.getElementById('dialogue-speaker');
      const txEl = document.getElementById('dialogue-text');
      if (!panel || !spEl || !txEl) return;
      const sp = (spEl.textContent || '').trim();
      const tx = (txEl.textContent || '').trim();
      const isSeri = sp.includes('세리');
      const isPoetic = !isSeri && (tx.startsWith('(') || sp.includes('이큐현') || sp.includes('이규현'));
      panel.classList.toggle('tone-seri', isSeri);
      panel.classList.toggle('tone-poetic', isPoetic);
    }
    const dlgSpeakerEl = document.getElementById('dialogue-speaker');
    const dlgTextEl = document.getElementById('dialogue-text');
    if (dlgSpeakerEl && dlgTextEl && typeof MutationObserver !== 'undefined') {
      const toneObs = new MutationObserver(syncDialogueTone);
      toneObs.observe(dlgSpeakerEl, { childList: true, characterData: true, subtree: true });
      toneObs.observe(dlgTextEl, { childList: true, characterData: true, subtree: true });
      syncDialogueTone();
    }

    // 5. 세리 3종 교감 바 (쓰다듬기 · 안아주기 · 간식주기)
    const CARE_ACTIONS = {
      pet: {
        lines: ['으헤헤… 거기 좋다 멍!', '꼬리가 저절로 흔들려!', '주인 손이 세상에서 제일 따뜻해 ♪']
      },
      hug: {
        lines: ['와아! 주인 안아 줘!', '꼬옥— 나도 주인 제일 좋아!', '심장 소리 들려? 두근두근해 멍!']
      },
      treat: {
        lines: ['냠냠! 이거 진짜 맛있어!', '눈이 반짝반짝… 한 개만 더 주면 안 돼?', '간식 최고야 주인! 멍♪']
      }
    };
    const careIdx = { pet: 0, hug: 0, treat: 0 };

    let careBar = document.getElementById('seri-care-bar');
    if (!careBar) {
      careBar = document.createElement('div');
      careBar.id = 'seri-care-bar';
      careBar.setAttribute('role', 'toolbar');
      careBar.setAttribute('aria-label', '세리 교감');
      careBar.innerHTML = `
        <span class="seri-care-title">🐾 세리 교감</span>
        <button type="button" class="seri-care-btn" data-care="pet"><span class="sc-ico">🖐</span>쓰다듬기</button>
        <button type="button" class="seri-care-btn" data-care="hug"><span class="sc-ico">🤗</span>안아주기</button>
        <button type="button" class="seri-care-btn" data-care="treat"><span class="sc-ico">🦴</span>간식주기</button>
        <button type="button" class="seri-care-close" aria-label="닫기">✕</button>
      `;
      const container = document.getElementById('game-container') || document.body;
      container.appendChild(careBar);
    }

    function closeCareBar() {
      if (careBar) careBar.classList.remove('open');
    }

    function doSeriCare(kind) {
      const cfg = CARE_ACTIONS[kind];
      if (!cfg) return;
      closeCareBar();
      if (window.gameSynth && window.gameSynth.playSeriPawNote) {
        try { window.gameSynth.playSeriPawNote(); } catch (e) {}
      }
      const line = cfg.lines[careIdx[kind] % cfg.lines.length];
      careIdx[kind] += 1;
      game.seri.emote = kind;
      game.seri.emoteUntil = performance.now() / 1000 + 2.8;
      game.seri.wagBoost = 2.8;
      if (typeof game.setSeriBubble === 'function') game.setSeriBubble(line, 2.8);
      if (typeof game._triggerSeriEmoteFx === 'function') game._triggerSeriEmoteFx(kind);
    }

    careBar.querySelectorAll('[data-care]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        doSeriCare(btn.dataset.care);
      });
    });
    const careClose = careBar.querySelector('.seri-care-close');
    if (careClose) careClose.addEventListener('click', (e) => { e.stopPropagation(); closeCareBar(); });

    const careHintBtn = document.getElementById('btn-seri-care-hint');
    if (careHintBtn) {
      careHintBtn.style.cursor = 'pointer';
      careHintBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (game.dialogueState || game.synthOpen) return;
        careBar.classList.toggle('open');
      });
    }

    game.triggerSeriPawTrick = function () {
      if (this.dialogueState || this.synthOpen) return;
      careBar.classList.toggle('open');
    };

    window.addEventListener('keydown', (e) => {
      if (!careBar.classList.contains('open')) return;
      if (e.key === '1') { e.preventDefault(); doSeriCare('pet'); }
      else if (e.key === '2') { e.preventDefault(); doSeriCare('hug'); }
      else if (e.key === '3') { e.preventDefault(); doSeriCare('treat'); }
      else if (e.key === 'Escape' || ['w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
        closeCareBar();
      }
    });

    // 6. 대화창 이전 대사(← / Backspace) & 닫기(✕ / ESC) 버튼
    const dlgPanel = document.getElementById('dialogue-panel');
    const dlgBox = document.getElementById('dialogue-box');
    if (dlgPanel && !document.getElementById('dlg-nav-controls')) {
      const nav = document.createElement('div');
      nav.id = 'dlg-nav-controls';
      nav.className = 'dlg-nav-controls';
      nav.innerHTML = `
        <button type="button" id="btn-dlg-prev" class="dlg-nav-btn" title="이전 대사 (← / Backspace)">‹ 이전</button>
        <button type="button" id="btn-dlg-close" class="dlg-nav-btn" title="대화 닫기 (ESC)">✕</button>
      `;
      dlgPanel.appendChild(nav);
      const prevBtn = document.getElementById('btn-dlg-prev');
      const closeBtn = document.getElementById('btn-dlg-close');

      const updateDlgNav = () => {
        const ds = game.dialogueState;
        if (prevBtn) prevBtn.disabled = !ds || ds.index <= 0;
      };

      const goPrevLine = () => {
        const ds = game.dialogueState;
        if (!ds || ds.index <= 0) return;
        ds.index -= 1;
        game.renderDialogueLine();
        updateDlgNav();
        if (window.gameSfx && window.gameSfx.isEnabled()) window.gameSfx.blip(520, 0.14, 0.045);
      };

      const closeDialogueSafely = () => {
        if (!game.dialogueState) return;
        game.dialogueState = null;
        game._motionTalker = null;
        game._motionArtist = null;
        if (dlgBox) dlgBox.classList.remove('open', 'polish-typing', 'polish-pop');
        const p2Cg = document.getElementById('p2-cg-overlay');
        if (p2Cg) p2Cg.classList.remove('show');
        const storyCg = document.getElementById('story-cg-stage');
        if (storyCg) storyCg.classList.remove('show');
        if (game.currentScene) game.camera.targetZoom = game.getBaseZoom(game.currentScene);
        if (window.gameSfx && window.gameSfx.isEnabled()) window.gameSfx.blip(420, 0.12, 0.04);
      };

      if (prevBtn) {
        prevBtn.addEventListener('click', (e) => { e.stopPropagation(); goPrevLine(); });
      }
      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeDialogueSafely(); });
      }

      // iOS Safari 대화창 터치 넘기기 보완 (미세한 손가락 흔들림/스크롤 영역에서도 안정적으로 다음 대사 진행)
      let dlgTapId = null;
      let dlgTapX = 0;
      let dlgTapY = 0;
      let lastTouchAdvanceAt = 0;
      const isDlgInteractive = (target) => !!(target && target.closest && target.closest('button, a, input, select, textarea, #story-ref-card, .dlg-nav-controls, .choice-btn, .story-media-btn'));

      dlgPanel.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' || isDlgInteractive(e.target)) return;
        dlgTapId = e.pointerId;
        dlgTapX = e.clientX;
        dlgTapY = e.clientY;
      }, { passive: true });

      dlgPanel.addEventListener('pointerup', (e) => {
        if (dlgTapId === null || e.pointerId !== dlgTapId) return;
        dlgTapId = null;
        if (e.pointerType === 'mouse' || isDlgInteractive(e.target)) return;
        if (Math.hypot(e.clientX - dlgTapX, e.clientY - dlgTapY) <= 14 && game.dialogueState) {
          lastTouchAdvanceAt = performance.now();
          game.advanceDialogue();
        }
      }, { passive: true });

      dlgPanel.addEventListener('pointercancel', (e) => {
        if (e.pointerId === dlgTapId) dlgTapId = null;
      }, { passive: true });

      dlgPanel.addEventListener('click', (e) => {
        if (!isDlgInteractive(e.target) && (performance.now() - lastTouchAdvanceAt) < 350) {
          e.stopPropagation();
          e.preventDefault();
        }
      }, true);

      const origRenderNav = game.renderDialogueLine.bind(game);
      game.renderDialogueLine = function () {
        origRenderNav();
        updateDlgNav();
      };

      window.addEventListener('keydown', (e) => {
        if (!game.dialogueState) return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
          e.preventDefault();
          e.stopPropagation();
          goPrevLine();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeDialogueSafely();
        }
      }, true);
    }

    // 7. 모바일 네이티브 터치 이동 (1탭 이동 · 2탭/버튼 상호작용 · 핀치 줌 · 자동이동)
    if (!document.getElementById('mobile-touch-pad')) {
      const pad = document.createElement('div');
      pad.id = 'mobile-touch-pad';
      pad.innerHTML = `
        <div class="mtp-hint" id="mtp-hint">👆 터치로 이동 · 두 번 터치나 [대화·입장]으로 상호작용</div>
        <div class="mtp-actions">
          <button type="button" class="mtp-act-btn auto" id="mtp-btn-auto">자동이동</button>
          <button type="button" class="mtp-act-btn primary" id="mtp-btn-e">대화·입장</button>
        </div>
      `;
      (document.getElementById('game-container') || document.body).appendChild(pad);

      const hintEl = document.getElementById('mtp-hint');
      const btnAuto = document.getElementById('mtp-btn-auto');
      const btnE = document.getElementById('mtp-btn-e');
      let hintDismissed = false;
      const dismissHint = () => {
        if (hintDismissed) return;
        hintDismissed = true;
        if (hintEl) hintEl.classList.add('hidden');
      };
      setTimeout(dismissHint, 7000);

      const syncPadTitleVis = () => {
        const title = document.getElementById('title-screen');
        const onTitle = title && title.style.display !== 'none';
        pad.style.visibility = onTitle ? 'hidden' : 'visible';
      };
      syncPadTitleVis();
      setInterval(syncPadTitleVis, 400);

      // ── 캔버스 직접 탭/드래그 이동 · 2탭 상호작용 · 핀치 줌 · 자동이동 ──
      const canvas = document.getElementById('game-canvas');
      let touchGoal = null; // { x, y, interactTarget, autoInteract, isAutoMove, lastX, lastY, stuckTimer }
      let draggingId = null;
      let dragStartClientX = 0;
      let dragStartClientY = 0;
      let isDragging = false;
      let selectedTarget = null;
      let lastTapTarget = null;
      let lastTapTime = 0;
      let lastSeriTapTime = 0;
      const activePointers = new Map();
      let pinchStartDist = 0;
      let pinchStartZoom = 1.0;
      let isPinching = false;
      const ripples = []; // { x, y, t0, kind: 'move' | 'interact' }

      function syncAutoBtn() {
        if (!btnAuto) return;
        const on = !!(touchGoal && touchGoal.isAutoMove);
        btnAuto.classList.toggle('active', on);
        btnAuto.textContent = on ? '자동이동 중' : '자동이동';
      }

      function addRipple(wx, wy, kind) {
        ripples.push({ x: wx, y: wy, t0: performance.now() / 1000, kind: kind || 'move' });
        if (ripples.length > 8) ripples.shift();
      }

      function clientToWorld(clientX, clientY) {
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        const vw = game.viewWidth || rect.width;
        const vh = game.viewHeight || rect.height;
        const zoom = (game.camera && game.camera.zoom) || 1;
        const sx = (clientX - rect.left) * (vw / rect.width);
        const sy = (clientY - rect.top) * (vh / rect.height);
        return {
          x: (game.camera ? game.camera.x : 0) + sx / zoom,
          y: (game.camera ? game.camera.y : 0) + sy / zoom
        };
      }

      function canTouchWalk() {
        const title = document.getElementById('title-screen');
        if (title && title.style.display !== 'none') return false;
        if (game.dialogueState || game.synthOpen || game._diaryOpen) return false;
        if (document.querySelector('.modal-backdrop.open')) return false;
        return !!game.currentScene;
      }

      function findAutoMoveTarget(sc) {
        if (!sc) return null;
        const f = game.flags || {};
        const list = (sc.interactables || []).filter((it) => it && typeof it.x === 'number');
        const byId = (id) => list.find((it) => it.id === id);

        if (sc.id === 'studio_d00') {
          if (!f.p_asleep) return byId('p1_laptop') || byId('d00_laptop') || list[0];
          if (!f.p_played) return (!f.p_wokeTried && byId('p2_owner')) || byId('p2_keyboard') || byId('p2_owner') || list[0];
          return byId('p3_door') || list.find((it) => it.action === 'transition') || list[0];
        }
        if (sc.id === 'p_studio_1967') {
          return list.find((it) => it.action === 'transition') || list[0];
        }
        if (sc.id === 'p6_london_hall') {
          if (!f.p_jammed) return list.find((it) => it.action === 'dialogue' || it.action === 'synth') || list[0];
          return list.find((it) => it.action === 'transition') || list[0];
        }
        if (typeof game.resolveNavTarget === 'function' && sc.mode === 'wide-roam') {
          const navTgt = game.resolveNavTarget(sc);
          if (navTgt) return navTgt;
        }
        const nonSynth = list.find((it) => it.action !== 'synth' && it.id !== 'd00_piano');
        return nonSynth || list[0] || null;
      }

      function startAutoMove() {
        if (!canTouchWalk()) return;
        if (touchGoal && touchGoal.isAutoMove) {
          touchGoal = null;
          syncAutoBtn();
          game.showToast('자동 이동을 멈췄어요.');
          return;
        }
        const sc = game.currentScene;
        const tgt = findAutoMoveTarget(sc);
        if (!tgt) {
          game.showToast('이동할 목표가 없어요.');
          return;
        }
        dismissHint();
        const actor = game.seriMode ? game.seri : game.player;
        addRipple(tgt.x, tgt.y, 'interact');
        selectedTarget = tgt;
        if (game.activeInteractable === tgt || game.activeClue === tgt || Math.hypot(tgt.x - actor.x, tgt.y - actor.y) <= Math.max(44, (tgt.radius || 72) - 10)) {
          touchGoal = null;
          syncAutoBtn();
          game.tryInteract();
          return;
        }
        touchGoal = {
          x: tgt.x,
          y: tgt.y,
          interactTarget: tgt,
          autoInteract: true,
          isAutoMove: true,
          lastX: actor.x,
          lastY: actor.y,
          stuckTimer: 0
        };
        syncAutoBtn();
      }
      game.startAutoMove = startAutoMove;

      if (btnAuto) {
        btnAuto.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          startAutoMove();
        });
      }
      if (btnE) {
        btnE.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          touchGoal = null;
          selectedTarget = null;
          syncAutoBtn();
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }));
        });
      }


      // 모바일에서 좌상단 퀘스트 문구를 터치하면 바로 자동이동
      const qBarEl = document.getElementById('btn-quest-bar');
      if (qBarEl) {
        qBarEl.addEventListener('click', (ev) => {
          if (!isMobileTouchEnv()) return;
          if (ev.target && ev.target.closest('#wc-mobile-quest-toggle, .wc-qs-item, .wc-qs-open-nb, .wc-qs-head')) return;
          ev.preventDefault();
          ev.stopImmediatePropagation();
          startAutoMove();
        }, true);
      }

      function findTappedInteractable(sc, wx, wy) {
        let best = null;
        let bestD = Infinity;

        const list = sc.interactables || [];
        for (let i = 0; i < list.length; i++) {
          const it = list[i];
          if (!it || typeof it.x !== 'number') continue;
          const hitR = Math.max(it.radius || 68, 76);
          const dBase = Math.hypot(wx - it.x, wy - it.y);
          const dBody = Math.hypot(wx - it.x, wy - (it.y - 42));
          const d = Math.min(dBase, dBody);
          if (d <= hitR && d < bestD) { bestD = d; best = it; }
        }

        const clues = sc.clues || [];
        for (let i = 0; i < clues.length; i++) {
          const c = clues[i];
          if (!c || (game.collectedClues && game.collectedClues.has(c.id))) continue;
          const d = Math.hypot(wx - c.x, wy - c.y);
          if (d <= 78 && d < bestD) { bestD = d; best = c; }
        }

        if (!best) {
          const npcs = [];
          if (Array.isArray(sc.npcs)) npcs.push(...sc.npcs);
          if (game.cameoState && typeof game.cameoState.x === 'number') npcs.push(game.cameoState);
          for (let i = 0; i < npcs.length; i++) {
            const n = npcs[i];
            if (!n || typeof n.x !== 'number') continue;
            const d = Math.hypot(wx - n.x, wy - (n.y - 54));
            if (d <= 68) {
              let nearIt = null;
              let nearD = 150;
              for (let j = 0; j < list.length; j++) {
                const it = list[j];
                const idist = Math.hypot(it.x - n.x, it.y - n.y);
                if (idist < nearD) { nearD = idist; nearIt = it; }
              }
              if (nearIt) { best = nearIt; break; }
            }
          }
        }
        return best;
      }

      if (canvas) {
        const blockSafariGesture = (e) => { e.preventDefault(); };
        canvas.addEventListener('gesturestart', blockSafariGesture, { passive: false });
        canvas.addEventListener('gesturechange', blockSafariGesture, { passive: false });

        canvas.addEventListener('pointerdown', (e) => {
          const isTouchLike = e.pointerType === 'touch' || e.pointerType === 'pen';
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          if (isTouchLike) {
            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          }

          // 두 손가락이 닿는 즉시 이동 취소하고 핀치 줌 모드 전환
          if (isTouchLike && activePointers.size >= 2) {
            isPinching = true;
            touchGoal = null;
            draggingId = null;
            isDragging = false;
            syncAutoBtn();
            const pts = Array.from(activePointers.values());
            pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
            pinchStartZoom = game.userZoom || 1.0;
            return;
          }

          if (careBar && careBar.classList.contains('open')) {
            closeCareBar();
            return;
          }
          if (!canTouchWalk()) return;
          const world = clientToWorld(e.clientX, e.clientY);
          if (!world) return;
          dismissHint();

          const nowMs = performance.now();
          const sc = game.currentScene;
          const actor = game.seriMode ? game.seri : game.player;
          const tappedIt = findTappedInteractable(sc, world.x, world.y);

          // 세리를 직접 터치하면 바로 세리 교감 바 열기
          if (!tappedIt && !game.seriMode && game.seri) {
            const dSeri = Math.hypot(world.x - game.seri.x, world.y - (game.seri.y - 28));
            if (dSeri <= 58) {
              addRipple(game.seri.x, game.seri.y, 'interact');
              touchGoal = null;
              syncAutoBtn();
              if (typeof game.triggerSeriPawTrick === 'function') game.triggerSeriPawTrick();
              return;
            }
          }

          draggingId = e.pointerId;
          dragStartClientX = e.clientX;
          dragStartClientY = e.clientY;
          isDragging = false;

          if (tappedIt) {
            const isDoubleTap = (lastTapTarget === tappedIt && (nowMs - lastTapTime) < 440);
            const isSecondSelectNear = (selectedTarget === tappedIt) && (
              game.activeInteractable === tappedIt ||
              game.activeClue === tappedIt ||
              Math.hypot(tappedIt.x - actor.x, tappedIt.y - actor.y) <= Math.max(52, (tappedIt.radius || 72) + 8)
            );
            lastTapTarget = tappedIt;
            lastTapTime = nowMs;
            selectedTarget = tappedIt;

            if (isDoubleTap || isSecondSelectNear) {
              addRipple(tappedIt.x, tappedIt.y, 'interact');
              if (game.activeInteractable === tappedIt || game.activeClue === tappedIt) {
                touchGoal = null;
                selectedTarget = null;
                syncAutoBtn();
                game.tryInteract();
                return;
              }
              touchGoal = {
                x: tappedIt.x,
                y: tappedIt.y,
                interactTarget: tappedIt,
                autoInteract: true,
                isAutoMove: false,
                lastX: actor.x,
                lastY: actor.y,
                stuckTimer: 0
              };
            } else {
              // 1회 터치: 가까이 걸어가기만 하고 절대 자동 실행하지 않음 (오터치 방지)
              addRipple(tappedIt.x, tappedIt.y, 'move');
              touchGoal = {
                x: tappedIt.x,
                y: tappedIt.y,
                interactTarget: tappedIt,
                autoInteract: false,
                isAutoMove: false,
                lastX: actor.x,
                lastY: actor.y,
                stuckTimer: 0
              };
            }
            syncAutoBtn();
          } else {
            selectedTarget = null;
            lastTapTarget = null;
            const dest = (sc._roadPolygons && sc._roadPolygons.length)
              ? snapToNearestRoad(sc, world.x, world.y)
              : world;
            addRipple(dest.x, dest.y, 'move');
            touchGoal = {
              x: dest.x,
              y: dest.y,
              interactTarget: null,
              autoInteract: false,
              isAutoMove: false,
              lastX: actor.x,
              lastY: actor.y,
              stuckTimer: 0
            };
            syncAutoBtn();
          }
        }, { passive: true });

        canvas.addEventListener('pointermove', (e) => {
          if (activePointers.has(e.pointerId)) {
            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          }
          if (isPinching && activePointers.size >= 2 && pinchStartDist > 0) {
            const pts = Array.from(activePointers.values());
            const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            const next = pinchStartZoom * (dist / pinchStartDist);
            if (typeof game.applyUserZoom === 'function') game.applyUserZoom(next, true);
            return;
          }
          if (window.__wcFloatJoyActive) { draggingId = null; isDragging = false; touchGoal = null; syncAutoBtn(); return; }
          if (draggingId === null || e.pointerId !== draggingId) return;
          if (!canTouchWalk()) { draggingId = null; isDragging = false; touchGoal = null; syncAutoBtn(); return; }
          if (!isDragging && Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY) > 14) {
            isDragging = true;
            selectedTarget = null;
          }
          if (!isDragging) return;
          const world = clientToWorld(e.clientX, e.clientY);
          if (!world) return;
          const sc = game.currentScene;
          const actor = game.seriMode ? game.seri : game.player;
          const dest = (sc._roadPolygons && sc._roadPolygons.length)
            ? snapToNearestRoad(sc, world.x, world.y)
            : world;
          touchGoal = {
            x: dest.x,
            y: dest.y,
            interactTarget: null,
            autoInteract: false,
            isAutoMove: false,
            lastX: actor.x,
            lastY: actor.y,
            stuckTimer: 0
          };
          syncAutoBtn();
        }, { passive: true });

        const endDrag = (e) => {
          activePointers.delete(e.pointerId);
          if (activePointers.size < 2) {
            isPinching = false;
            pinchStartDist = 0;
          }
          if (draggingId !== null && e.pointerId === draggingId) {
            draggingId = null;
            isDragging = false;
          }
        };
        window.addEventListener('pointerup', endDrag, { passive: true });
        window.addEventListener('pointercancel', endDrag, { passive: true });
      }

      // 키보드 직접 입력·장면 전환·대화 시작 시 터치 목적지 자동 해제
      window.addEventListener('keydown', (e) => {
        const k = (e.key || '').toLowerCase();
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
          touchGoal = null;
          syncAutoBtn();
        }
      });
      const origLoadTouch = game.loadScene.bind(game);
      game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
        touchGoal = null;
        selectedTarget = null;
        lastTapTarget = null;
        isDragging = false;
        draggingId = null;
        isPinching = false;
        activePointers.clear();
        ripples.length = 0;
        syncAutoBtn();
        origLoadTouch(sceneId, customSpawn, withFade);
      };

      // 매 프레임 터치 목적지 / 자동이동 구동 (가상 WASD 주입 → 기존 충돌/도로/세리모드 100% 호환)
      const origUpdateTouch = game.update.bind(game);
      game.update = function (dt) {
        const injected = [];
        let triggerAfter = false;

        if (touchGoal && canTouchWalk()) {
          const actor = this.seriMode ? this.seri : this.player;
          const dx = touchGoal.x - actor.x;
          const dy = touchGoal.y - actor.y;
          const dist = Math.hypot(dx, dy);
          const tgt = touchGoal.interactTarget;
          const arrivedTgt = tgt && (this.activeInteractable === tgt || this.activeClue === tgt || dist <= Math.max(42, (tgt.radius || 72) - 12));

          if (arrivedTgt) {
            const shouldInteract = !!touchGoal.autoInteract;
            touchGoal = null;
            syncAutoBtn();
            if (shouldInteract) triggerAfter = true;
          } else if (!tgt && !isDragging && dist <= 16) {
            touchGoal = null;
            syncAutoBtn();
          } else {
            const dead = 10;
            if (dx > dead && !this.keys.d) { this.keys.d = true; injected.push('d'); }
            else if (dx < -dead && !this.keys.a) { this.keys.a = true; injected.push('a'); }
            if (dy > dead && !this.keys.s) { this.keys.s = true; injected.push('s'); }
            else if (dy < -dead && !this.keys.w) { this.keys.w = true; injected.push('w'); }
          }
        } else if (touchGoal && !canTouchWalk()) {
          touchGoal = null;
          syncAutoBtn();
        }

        origUpdateTouch(dt);

        for (let i = 0; i < injected.length; i++) {
          this.keys[injected[i]] = false;
        }

        if (triggerAfter) {
          this.tryInteract();
        } else if (touchGoal && !isDragging) {
          const actor = this.seriMode ? this.seri : this.player;
          touchGoal.stuckTimer += dt;
          if (touchGoal.stuckTimer >= 0.32) {
            const moved = Math.hypot(actor.x - touchGoal.lastX, actor.y - touchGoal.lastY);
            touchGoal.lastX = actor.x;
            touchGoal.lastY = actor.y;
            touchGoal.stuckTimer = 0;
            if (moved < 4) {
              touchGoal = null;
              syncAutoBtn();
            }
          }
        }

        // 모바일 액션 버튼에 상호작용 가능 시 핑크 하이라이트
        if (btnE) {
          const ready = !!(this.activeInteractable || this.activeClue);
          btnE.classList.toggle('ready', ready);
        }
      };

      // 월드 좌표 터치 물결·목적지 포인트 렌더링
      if (typeof game.renderAtmosphericLighting === 'function') {
        const origLight = game.renderAtmosphericLighting.bind(game);
        game.renderAtmosphericLighting = function (ctx, sc) {
          origLight(ctx, sc);
          if (!ripples.length && !touchGoal) return;
          const zoom = (this.camera && this.camera.zoom) || 1;
          const camX = (this.camera && this.camera.x) || 0;
          const camY = (this.camera && this.camera.y) || 0;
          const tNow = performance.now() / 1000;

          ctx.save();
          // 목적지 점 표시 (이동 중)
          if (touchGoal && canTouchWalk()) {
            const gx = (touchGoal.x - camX) * zoom;
            const gy = (touchGoal.y - camY) * zoom;
            const pulse = 0.65 + Math.sin(tNow * 7) * 0.25;
            ctx.beginPath();
            ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = touchGoal.interactTarget
              ? `rgba(255, 222, 138, ${0.85 * pulse})`
              : `rgba(245, 232, 255, ${0.82 * pulse})`;
            ctx.fill();
            ctx.lineWidth = 1.6;
            ctx.strokeStyle = touchGoal.interactTarget
              ? 'rgba(255, 194, 88, 0.9)'
              : 'rgba(167, 150, 221, 0.9)';
            ctx.stroke();
          }

          // 퍼져나가는 물결 링
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            const age = tNow - rp.t0;
            const dur = 0.55;
            if (age >= dur) { ripples.splice(i, 1); continue; }
            const p = age / dur;
            const ease = 1 - Math.pow(1 - p, 3);
            const sx = (rp.x - camX) * zoom;
            const sy = (rp.y - camY) * zoom;
            const r = 8 + ease * 26;
            const alpha = (1 - p) * 0.85;
            ctx.beginPath();
            ctx.ellipse(sx, sy, r, r * 0.55, 0, 0, Math.PI * 2);
            ctx.lineWidth = rp.kind === 'interact' ? 2.4 : 2.0;
            ctx.strokeStyle = rp.kind === 'interact'
              ? `rgba(255, 218, 128, ${alpha})`
              : `rgba(248, 240, 255, ${alpha})`;
            ctx.stroke();
          }
          ctx.restore();
        };
      }
    }

    // 8. 모바일 상단 HUD 슬림화 (좌측 상단 프로필+작은 현재위치 배지 / 우측 상단 아이콘 메뉴 통합)
    const regionHeader = document.querySelector('#hud-top-left .region-header');
    const locTitleEl = document.getElementById('hud-loc-title');
    if (regionHeader && locTitleEl && !document.getElementById('mobile-profile-pill')) {
      const avatarBtn = document.createElement('button');
      avatarBtn.type = 'button';
      avatarBtn.id = 'mobile-profile-pill';
      avatarBtn.className = 'mobile-profile-avatar-btn';
      avatarBtn.title = '내 프로필 · 「안녕, 파랑」 작업 노트';
      avatarBtn.innerHTML = '<img src="assets/cg_heroine_selfie.webp" alt="프로필" />';
      avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof game.openBarsNote === 'function') game.openBarsNote();
        else if (typeof game.openNotebookModal === 'function') game.openNotebookModal();
      });

      const nameEl = document.createElement('div');
      nameEl.id = 'mobile-player-name';
      nameEl.className = 'mobile-player-name';
      nameEl.textContent = game.playerName || '다현';

      const locStack = document.createElement('div');
      locStack.className = 'mobile-loc-stack';
      regionHeader.insertBefore(avatarBtn, regionHeader.firstChild);
      regionHeader.insertBefore(locStack, locTitleEl);
      locStack.appendChild(nameEl);
      locStack.appendChild(locTitleEl);

      const syncPlayerName = () => {
        nameEl.textContent = game.playerName || '다현';
      };
      const startBtn = document.getElementById('start-game-btn');
      if (startBtn) startBtn.addEventListener('click', () => setTimeout(syncPlayerName, 60));
      const origLoadProfile = game.loadScene.bind(game);
      game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
        syncPlayerName();
        origLoadProfile(sceneId, customSpawn, withFade);
      };
      setTimeout(syncPlayerName, 300);
    }

    const menuDrawer = document.getElementById('rpg-menu-drawer');
    const worldMapDrawerBtn = document.getElementById('btn-worldmap');
    if (menuDrawer && !document.getElementById('btn-drawer-notebook-mobile')) {
      const closeDrawer = () => menuDrawer.classList.remove('open');
      const mobileItems = [
        { id: 'btn-drawer-notebook-mobile', label: '📓 음악 수첩', onClick: () => game.openNotebookModal() },
        { id: 'btn-drawer-wardrobe-mobile', label: '👗 옷장 · 헤어', onClick: () => game.openWardrobeModal() },
        { id: 'btn-drawer-bars-mobile', label: '🎼 작업 노트', onClick: () => (typeof game.openBarsNote === 'function' ? game.openBarsNote() : game.openNotebookModal()) }
      ];
      mobileItems.forEach((it) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.id = it.id;
        b.className = 'drawer-item mobile-only-drawer-item';
        b.textContent = it.label;
        b.addEventListener('click', () => {
          closeDrawer();
          it.onClick();
        });
        if (worldMapDrawerBtn && worldMapDrawerBtn.parentNode === menuDrawer) {
          menuDrawer.insertBefore(b, worldMapDrawerBtn);
        } else {
          menuDrawer.prepend(b);
        }
      });

      // 모바일 화면에서는 메뉴 항목 텍스트도 한눈에 들어오게 간략화 (PC 텍스트는 유지)
      const SHORT_LABELS = [
        [/12개 음악 마을 지도/, '🗺️ 마을 지도'],
        [/대중음악사 음반장/, '💿 음반장 (LP)'],
        [/합성음 피아노 건반/, '🎹 피아노 건반'],
        [/아티스트 도감/, '📖 아티스트 도감'],
        [/408 아티스트 명부/, '🎙️ 아티스트 명부'],
        [/지금 저장/, '💾 저장'],
        [/저장 지우고 처음부터/, '🗑️ 초기화']
      ];
      const syncMenuLabels = () => {
        const compact = window.innerWidth <= 760 || window.innerHeight <= 520;
        menuDrawer.querySelectorAll('.drawer-item:not(.mobile-only-drawer-item)').forEach((btn) => {
          if (!btn.dataset.fullLabel) btn.dataset.fullLabel = btn.textContent.trim();
          if (!compact) {
            btn.textContent = btn.dataset.fullLabel;
            return;
          }
          const hit = SHORT_LABELS.find(([rx]) => rx.test(btn.dataset.fullLabel));
          if (hit) btn.textContent = hit[1];
        });
      };
      setTimeout(syncMenuLabels, 260);
      window.addEventListener('resize', syncMenuLabels);
      window.addEventListener('orientationchange', () => setTimeout(syncMenuLabels, 200));

      // 모바일 메뉴 안에 컴팩트 화면 확대/축소 컨트롤 추가
      const soundBox = menuDrawer.querySelector('.drawer-sound-box');
      if (soundBox && !document.getElementById('drawer-zoom-row')) {
        const zRow = document.createElement('div');
        zRow.id = 'drawer-zoom-row';
        zRow.className = 'drawer-zoom-row';
        zRow.innerHTML = '<span>🔍 화면 크기</span><span class="drawer-zoom-btns"><button type="button" id="btn-drawer-zoom-out" aria-label="축소">−</button><span class="dz-pct" id="drawer-zoom-pct">100%</span><button type="button" id="btn-drawer-zoom-in" aria-label="확대">+</button></span>';
        soundBox.parentNode.insertBefore(zRow, soundBox);
        const stepZoom = (delta) => {
          if (typeof game.applyUserZoom === 'function') game.applyUserZoom((game.userZoom || 1.0) + delta);
        };
        document.getElementById('btn-drawer-zoom-out').addEventListener('click', (e) => { e.stopPropagation(); stepZoom(-0.15); });
        document.getElementById('btn-drawer-zoom-in').addEventListener('click', (e) => { e.stopPropagation(); stepZoom(0.15); });
        document.getElementById('drawer-zoom-pct').addEventListener('click', (e) => { e.stopPropagation(); if (typeof game.applyUserZoom === 'function') game.applyUserZoom(1.0); });
      }
    }

    // 9. 모바일 환경에서는 토스트·말풍선 프롬프트의 키보드 안내([E], WASD, N) 자동 제거
    if (typeof game.showToast === 'function' && !game._mobileToastWrapped) {
      game._mobileToastWrapped = true;
      const origToast = game.showToast.bind(game);
      game.showToast = function (msg, ms) {
        return origToast(cleanMobilePrompt(msg), ms);
      };
    }
    if (typeof game.drawSpeechPill === 'function' && !game._mobilePillWrapped) {
      game._mobilePillWrapped = true;
      const origSpeech = game.drawSpeechPill.bind(game);
      game.drawSpeechPill = function (ctx, x, y, text, bg, fg) {
        const raw = String(text || '');
        if (isMobileTouchEnv() && raw.includes('[E]')) {
          const cleaned = cleanMobilePrompt(raw);
          ctx.save();
          ctx.font = '700 13.5px "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
          const w = ctx.measureText(cleaned).width + 22;
          ctx.fillStyle = bg || 'rgba(22, 28, 46, 0.92)';
          ctx.strokeStyle = 'rgba(255, 228, 160, 0.78)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(x - w / 2, y - 15, w, 28, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = fg || '#fff8e6';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cleaned, x, y - 1);
          ctx.restore();
          return;
        }
        return origSpeech(ctx, x, y, cleanMobilePrompt(raw), bg, fg);
      };
    }

    setTimeout(syncQuestBar, 150);
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(wireHudAndNotebook, 95));
  else setTimeout(wireHudAndNotebook, 95);
})();
