// 《우리 주인 데뷔시키기》 12개 도시 전체 마스터 데이터 (방안 A: 12개 실맵 2.5배 확대 카메라 추적 3840×2560)
// 기준: WORLD_MAP_BLUEPRINT.md · 3단계 도시별 만남과 사건.md · artist_npc_design_408.xlsx (도시배치 408 · 숨은이큐현 12)

window.GAME_TOWNS_CATALOG = [
  { id: 'roots', sceneId: 'roots_d01', code: 'C1', name: '뿌리의 교차로', era: '1920s~50s 블루스·가스펠·로큰롤', theme: '#d98a4e', status: 'playable', npcs: 28, summary: '가수의 여관·전기 클럽·여행 가방의 무대 · 베시/로제타/빅 마마 · 숨은 이큐현(미니)' },
  { id: 'harbor', sceneId: 'harbor_d02', code: 'C2', name: '푸른 항구', era: '1920s~50s 뉴올리언스·스윙', theme: '#3e92cc', status: 'playable', npcs: 15, summary: '강변 밴드스탠드·편곡가의 다리·선착장·댄스홀 · 릴/루이/엘링턴/빌리/엘라 · 숨은 이큐현(재규어)' },
  { id: 'modernjazz', sceneId: 'ny_street_1959', code: 'C3', name: '즉흥의 정원', era: '1945~65 뉴욕 모던 재즈 · 브라질 광장', theme: '#c98a3c', status: 'playable', npcs: 39, summary: '모티프의 가지길·열린 화성의 다리·트리오의 작은 섬 + 합주실·짐의 클럽 · 숨은 이큐현(BMW)' },
  { id: 'market', sceneId: 'market_c4', code: 'C4', name: '레코드 시장', era: '1954~70s 디트로이트·멤피스 소울', theme: '#5da271', status: 'playable', npcs: 90, summary: '디트로이트 음반점·멤피스 스택스 별도 문 · 마빈 게이 중심 · 가판대 뒤 이큐현(벤츠)' },
  { id: 'wind', sceneId: 'wind_c5', code: 'C5', name: '바람언덕', era: '1940~71 포크·싱어송라이터', theme: '#6ea87a', status: 'playable', npcs: 18, summary: '노랫말의 오솔길·창가의 작은 집·작은 공연장 · 캐럴 킹/우디/딜런/조니 · 언덕 벤치 이큐현(크루저)' },
  { id: 'electric', sceneId: 'electric_c6', code: 'C6', name: '전깃불거리', era: '1963~77 록·세션·애플 스튜디오', theme: '#e06d53', status: 'playable', npcs: 94, summary: '골목 녹음실·앰프 골목·지하 공연장 · 비틀스/헨드릭스/레논 분리 · 셔터 옆 이큐현(미니)' },
  { id: 'global', sceneId: 'global_c7', code: 'C7', name: '리듬 교역항', era: '1950s~90s 킹스턴·라고스·아바나·바이아', theme: '#e89f3c', status: 'playable', npcs: 34, summary: '브라질·서아프리카·카리브 믹싱 데크(터비 vs Black Ark 분리 · 펠라/토니 · 말리) · 담장 이큐현(TJ)' },
  { id: 'light', sceneId: 'light_c8', code: 'C8', name: '빛의 공방', era: '1963~90s 전자음악·신시사이저', theme: '#7b6fd6', status: 'playable', npcs: 26, summary: '테이프 절단실·패치 케이블의 방·야간 데크(1977 뮌헨 vs 1968 뉴욕 vs 1963 BBC) · 외벽 이큐현(포르쉐)' },
  { id: 'hiphop', sceneId: 'hiphop_c9', code: 'C9', name: '비트 야드', era: '1973~2000 브롱크스 힙합·네오소울', theme: '#d65a31', status: 'playable', npcs: 23, summary: '두 턴테이블 데크·패드의 계단·이야기의 벽(1973 파티 vs 1979 녹음 · 딜라/디앤젤로) · 담장 뒤 이큐현(BMW)' },
  { id: 'pop', sceneId: 'pop_c10', code: 'C10', name: '별빛 방송도시', era: '1982~2019 LA·팝 브로드캐스트', theme: '#5688e8', status: 'playable', npcs: 23, summary: '후렴의 리허설실·방송국·옥상 무대(MJ/퀸시/프린스) + 귀환 후 현실 무대·대학원 · 반입구 이큐현(재규어)' },
  { id: 'echo', sceneId: 'echo_x1', code: 'X1', name: '메아리역', era: '1950s~90s 카이로·베이루트·인도·파키스탄', theme: '#b56576', status: 'playable', npcs: 8, summary: '기악의 청취 객실·목소리의 플랫폼·소극장(1964 인도 영화·카이로·베이루트 분리) · 회랑 끝 이큐현(크루저)' },
  { id: 'eastasia', sceneId: 'eastasia_x2', code: 'X2', name: '동아시아 레코드 거리', era: '1961~2017 도쿄·한국 음악사', theme: '#e07a9a', status: 'playable', npcs: 8, summary: '도쿄 수입 음반점·스튜디오 골목(YMO/사카모토/호소노) + 한국 음악사 별도 문 · 통로 이큐현(티뷰론)' }
];

window.GAME_SCENES = {
  // =========================================================================
  // D00 · 현실 밤 작업실
  // =========================================================================
  studio_d00: {
    id: 'studio_d00',
    townId: 'prologue',
    title: 'D00 · 작업실',
    subtitle: '늦은 밤 · 따뜻한 호박색 스탠드 조명',
    mode: 'indoor-cinematic',
    cameraZoom: 1.18,
    worldWidth: 1376,
    worldHeight: 768,
    bgImage: 'assets/indoors/bg_studio_d00.webp',
    lighting: 'cozy-night',
    architecture: {
      style: 'cozy-studio-indoor',
      floorColor: '#4c382c',
      wallColor: '#2d2432',
      rug: { x: 560, y: 460, w: 380, h: 185, color: '#6b4739' },
      furniture: [
        { type: 'desk', x: 430, y: 390, w: 190, h: 115, label: '작업 책상 · 노트북' },
        { type: 'piano', x: 675, y: 375, w: 155, h: 85, label: '업라이트 피아노' },
        { type: 'door', x: 1085, y: 380, w: 72, h: 135, label: '뮤지션 월드의 문' }
      ]
    },
    spawn: { x: 860, y: 530 },
    seriSpawn: { x: 760, y: 555 },
    walkBounds: { minX: 430, maxX: 1120, minY: 420, maxY: 675 },
    obstacles: [{ x: 430, y: 420, w: 185, h: 105 }],
    interactables: [
      { id: 'laptop_d00', type: 'object', x: 560, y: 500, radius: 95, prompt: '[E] 노트북 & 세리 보기', action: 'dialogue', dialogueId: 'd00_laptop', highlightColor: '#ffd27d' },
      { id: 'piano_d00', type: 'instrument', x: 740, y: 445, radius: 95, prompt: '[E] 작업실 피아노 치기', action: 'synth', synthMode: 'free', highlightColor: '#ffd27d' },
      { id: 'door_to_c1', type: 'door', x: 1095, y: 475, radius: 95, prompt: '→ [E] 문 열기 (C1 · 뿌리의 교차로)', action: 'transition', targetScene: 'roots_d01', targetSpawn: { x: 1880, y: 1520 }, requiresFlag: 'portalOpened', lockedDialogueId: 'd00_door_locked', highlightColor: '#ffe8a3' }
    ],
    clues: [
      { id: 'clue_jo_msg', x: 645, y: 590, title: '조의 토요일 문자 메모', note: '보컬 친구 조: "토요일 한 곡 비었어. 오랜만에 우리 둘이 뭐 할까?"', found: false }
    ],
    npcs: []
  },

  // =========================================================================
  // C1 · 뿌리의 교차로 (assets/cities/roots.webp · 3840×2560 · 2.5배 줌 카메라)
  // =========================================================================
  roots_d01: {
    id: 'roots_d01',
    townId: 'roots',
    title: '뿌리의 교차로',
    subtitle: 'C1 · 1920s~50s 블루스 · 가스펠 · 로큰롤',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/roots.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 1880, y: 1520 },
    seriSpawn: { x: 1790, y: 1545 },
    walkBounds: { minX: 260, maxX: 3560, minY: 420, maxY: 2320 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C1',
      name: '이큐현',
      x: 520,
      y: 780,
      patrol: [{ x: 480, y: 780 }, { x: 680, y: 740 }],
      speed: 24,
      outfit: { coat: '#d8cfb8', tie: '#5c4b3c', shirt: '#f7f2e6', hat: true },
      car: { model: '미니', color: '#27593d', x: 1440, y: 720, path: [{ x: 1656, y: 504 }], exitX: 1680, exitY: 96 },
      dialogueId: 'cam001_c1',
      note: 'C1 세탁소·여관 뒤 골목에서 멜빵 셔츠와 챙모자 차림의 이큐현을 만났다. 담장 뒤 브리티시그린 미니를 타고 떠났다.'
    },
    interactables: [
      { id: 'c1_wagon_stage', type: 'npc', x: 820, y: 1460, radius: 140, prompt: '[E] 여행 가방의 무대 · 베시 스미스 (1923)', action: 'dialogue', dialogueId: 'd01_singer', highlightColor: '#ffd27d' },
      { id: 'c1_chapel_inn', type: 'era_door', eraTag: '가수의 여관 · 1930~40 가스펠 분리', x: 1020, y: 760, radius: 135, prompt: '[E] 시스터 로제타 사프 · 울리는 복도', action: 'dialogue', dialogueId: 'c1_rosetta', highlightColor: '#a8d5ff' },
      { id: 'c1_electric_club', type: 'era_door', eraTag: '전기 클럽 · 1953/60s', x: 2880, y: 960, radius: 145, prompt: '[E] 전기 클럽 사운드체크실 · 빅 마마 손턴', action: 'dialogue', dialogueId: 'c1_bigmama', highlightColor: '#f4a261' },
      { id: 'c1_record_kiosk', type: 'instrument', x: 2940, y: 1620, radius: 135, prompt: '[E] 교차로 축음기 & 피아노 쳐보기', action: 'synth', synthMode: 'free', highlightColor: '#ffe08a' },
      { id: 'c1_to_c2', type: 'door', x: 3440, y: 1420, radius: 130, prompt: '→ [E] C2 푸른 항구로 이동', action: 'transition', targetScene: 'harbor_d02', targetSpawn: { x: 1920, y: 1580 }, highlightColor: '#90dbf4' }
    ],
    clues: [
      { id: 'clue_bessie_memo', x: 1620, y: 1780, title: '뿌리의 교차로 가창 메모', note: '"마지막 말을 다 부르고 손 내리면 들어오기."', found: false }
    ],
    npcs: [
      { id: 'npc_c1_bessie', name: '베시 스미스', role: '블루스 보컬 (1923)', color: '#b55d4c', x: 820, y: 1460, speed: 0, waypoints: [{ x: 820, y: 1460 }], bubble: '♪', dialogueId: 'd01_singer' },
      { id: 'npc_c1_rosetta', name: '시스터 로제타 사프', role: '기타 · 보컬', color: '#5b7fa6', x: 1020, y: 780, speed: 0, waypoints: [{ x: 1020, y: 780 }], bubble: '🎸', dialogueId: 'c1_rosetta' },
      { id: 'npc_c1_bigmama', name: '빅 마마 손턴', role: '블루스 · 자작곡', color: '#8f4f5c', x: 2880, y: 980, speed: 0, waypoints: [{ x: 2880, y: 980 }], bubble: '...', dialogueId: 'c1_bigmama' },
      { id: 'npc_c1_stroll', name: '교차로 기타리스트', role: '주민', color: '#7a634b', x: 2050, y: 1180, speed: 46, waypoints: [{ x: 1750, y: 1120 }, { x: 2350, y: 1380 }, { x: 1750, y: 1120 }], pauseAt: 2.2, bubble: '♪', dialogueId: 'd01_singer' }
    ]
  },

  // =========================================================================
  // C2 · 푸른 항구 (assets/cities/jazz.webp · 3840×2560)
  // =========================================================================
  harbor_d02: {
    id: 'harbor_d02',
    townId: 'harbor',
    title: '푸른 항구',
    subtitle: 'C2 · 1920s~50s 뉴올리언스 · 스윙',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/jazz.webp',
    animeGrade: true,
    lighting: 'bright-day',
    spawn: { x: 1920, y: 1580 },
    seriSpawn: { x: 1830, y: 1605 },
    walkBounds: { minX: 260, maxX: 3580, minY: 360, maxY: 2360 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C2',
      name: '이큐현',
      x: 3120,
      y: 1220,
      patrol: [{ x: 3060, y: 1220 }, { x: 3220, y: 1270 }],
      speed: 24,
      outfit: { coat: '#334155', tie: '#8c4a4a', shirt: '#f2ece1' },
      car: { model: '재규어', color: '#27593d', x: 3000, y: 1104, path: [{ x: 2784, y: 600 }], exitX: 2620, exitY: 180 },
      dialogueId: 'cam001_c2',
      note: 'C2 공연장 옆 선착장 기둥 뒤에서 더블브레스트 재킷 차림의 이큐현을 만났다. 다크그린 재규어로 퇴장했다.'
    },
    interactables: [
      { id: 'c2_bandstand', type: 'npc', x: 3120, y: 620, radius: 150, prompt: '[E] 강변 밴드스탠드 · 듀크 엘링턴 & 빌리 스트레이혼', action: 'dialogue', dialogueId: 'c2_ellington', highlightColor: '#90dbf4' },
      { id: 'c2_piano_pier', type: 'instrument', x: 640, y: 1860, radius: 145, prompt: '[E] 목소리 선착장 피아노 · 릴 하딘 & 루이 암스트롱', action: 'dialogue', dialogueId: 'd02_band', highlightColor: '#ffd27d' },
      { id: 'c2_small_stage', type: 'era_door', eraTag: '1935/1938 작은 공연장', x: 3320, y: 1620, radius: 145, prompt: '[E] 빌리 홀리데이 & 엘라 피츠제럴드 (호흡과 응답)', action: 'dialogue', dialogueId: 'c2_billie_ella', highlightColor: '#f4a261' },
      { id: 'c2_to_c3', type: 'door', x: 1920, y: 2260, radius: 130, prompt: '→ [E] C3 즉흥의 정원으로 이동', action: 'transition', targetScene: 'ny_street_1959', targetSpawn: { x: 1920, y: 1820 }, highlightColor: '#ffe8a3' }
    ],
    clues: [
      { id: 'clue_harbor_cue', x: 1920, y: 1220, title: '편곡가의 다리 프로그램 이름표', note: '세리가 물어온 이름표: 작곡자 이름(릴 하딘·빌리 스트레이혼)을 지우지 말 것.', found: false }
    ],
    npcs: [
      { id: 'npc_c2_ellington', name: '듀크 엘링턴 & 스트레이혼', role: '악단 · 편곡 (1941)', color: '#3e92cc', x: 3120, y: 620, speed: 0, waypoints: [{ x: 3120, y: 620 }], bubble: '♪', dialogueId: 'c2_ellington' },
      { id: 'npc_c2_lil', name: '릴 하딘 & 루이 암스트롱', role: '피아노 · 트럼펫 (1925)', color: '#c98a3c', x: 680, y: 1860, speed: 0, waypoints: [{ x: 680, y: 1860 }], bubble: '🎺', dialogueId: 'd02_band' },
      { id: 'npc_c2_billie', name: '빌리 홀리데이 & 엘라', role: '보컬 (1935/38)', color: '#b56576', x: 3320, y: 1620, speed: 0, waypoints: [{ x: 3320, y: 1620 }], bubble: '...', dialogueId: 'c2_billie_ella' }
    ]
  },

  // =========================================================================
  // C3 · 즉흥의 정원 (1959 뉴욕 그리니치 빌리지·52번가·이스트리버 고증 16:9 애니 맵)
  // =========================================================================
  ny_street_1959: {
    id: 'ny_street_1959',
    townId: 'modernjazz',
    title: '즉흥의 정원',
    subtitle: 'C3 · 1959 뉴욕 그리니치 빌리지 · 이스트리버',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2160,
    bgImage: 'assets/cities/modernjazz.webp',
    animeGrade: false,
    lighting: 'golden-afternoon',
    spawn: { x: 1750, y: 1260 },
    seriSpawn: { x: 1650, y: 1295 },
    walkBounds: { minX: 260, maxX: 3580, minY: 420, maxY: 1980 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C3',
      name: '이큐현',
      x: 560,
      y: 1420,
      patrol: [{ x: 540, y: 1400 }, { x: 630, y: 1470 }],
      speed: 24,
      outfit: { coat: '#3c4352', tie: '#8c3b3b', shirt: '#f4eee2', holdsScore: true },
      car: { model: 'BMW', color: '#cfd6df', x: 1032, y: 1752, path: [{ x: 1440, y: 1656 }, { x: 1680, y: 1920 }], exitX: 1728, exitY: 2136 },
      dialogueId: 'cam001_c3_eqhyun',
      note: 'C3 합주실 옆 좁은 골목 외부 철제 계단 아래에서 악보로 얼굴을 가린 이큐현을 만났다. 실버 BMW로 퇴장했다.'
    },
    interactables: [
      { id: 'door_to_rehearsal', type: 'door', x: 1080, y: 1260, radius: 155, prompt: '[E] NY REHEARSAL STUDIO 들어가기 (마일스 · 빌 에반스 · 콜트레인)', action: 'transition', targetScene: 'ny_rehearsal_d03', targetSpawn: { x: 1060, y: 545 }, highlightColor: '#ffe08a' },
      { id: 'door_to_jim_club', type: 'door', x: 2450, y: 690, radius: 150, prompt: '[E] 반지하 재즈 클럽 · 짐의 연습방 (1959 vs 1962)', action: 'transition', targetScene: 'c3_club_jim_hall', targetSpawn: { x: 1040, y: 545 }, highlightColor: '#f4a261' },
      { id: 'c3_bridge_sonny', type: 'npc', x: 3250, y: 1180, radius: 155, prompt: '[E] 철제 트러스 다리 · 소니 롤린스 (1959)', action: 'dialogue', dialogueId: 'c3_sonny_bridge', highlightColor: '#ffd98e' },
      { id: 'c3_brazil_pavilion', type: 'era_door', eraTag: '이스트리버 나무 부두 · 브라질/뉴욕 만남', x: 2680, y: 1760, radius: 155, prompt: '[E] 주앙 지우베르투 & 조빙 (1958 리우 / 1963 뉴욕)', action: 'dialogue', dialogueId: 'c3_joao_jobim', highlightColor: '#8ecae6' },
      { id: 'c3_to_c4', type: 'door', x: 1860, y: 1920, radius: 135, prompt: '→ [E] C4 레코드 시장으로 이동', action: 'transition', targetScene: 'market_c4', targetSpawn: { x: 1920, y: 1760 }, highlightColor: '#c3f0ca' }
    ],
    clues: [
      { id: 'clue_1959_flyer', x: 2920, y: 680, title: '1959년 가을 뉴욕 공연 전단', note: '"1959년 다리 첫 연습" — 1962년 《The Bridge》 녹음 시대문과 구분!', found: false }
    ],
    npcs: [
      { id: 'npc_sonny_bridge', name: '소니 롤린스 (1959)', role: '테너 색소폰', color: '#c98a3c', x: 3250, y: 1180, speed: 0, waypoints: [{ x: 3250, y: 1180 }], bubble: '♪', dialogueId: 'c3_sonny_bridge' },
      { id: 'npc_joao_static', name: '주앙 지우베르투 & 조빙', role: '이스트리버 부두', color: '#4e8098', x: 2680, y: 1760, speed: 0, waypoints: [{ x: 2680, y: 1760 }], bubble: '♪', dialogueId: 'c3_joao_jobim' }
    ]
  },

  // C3 실내 1 · 뉴욕 합주실
  ny_rehearsal_d03: {
    id: 'ny_rehearsal_d03',
    townId: 'modernjazz',
    title: '뉴욕 합주실',
    subtitle: 'C3 실내 · 피아노 앞 & 조정실 (1958~59)',
    mode: 'indoor-cinematic',
    cameraZoom: 1.2,
    worldWidth: 1376,
    worldHeight: 768,
    bgImage: 'assets/indoors/bg_ny_rehearsal_d03.webp',
    lighting: 'golden-afternoon',
    architecture: {
      style: 'ny-rehearsal-indoor',
      floorColor: '#8d6240',
      wallColor: '#5c4334',
      rug: { x: 380, y: 455, w: 620, h: 190, color: '#7d3f32' },
      furniture: [
        { type: 'piano', x: 280, y: 400, w: 145, h: 95, label: '피아노 앞 (빌 에반스)' },
        { type: 'control_booth', x: 600, y: 310, w: 280, h: 105, label: '조정실 (콜트레인)' },
        { type: 'door', x: 1140, y: 410, w: 72, h: 140, label: '즉흥의 정원으로' }
      ]
    },
    spawn: { x: 1060, y: 545 },
    seriSpawn: { x: 975, y: 565 },
    walkBounds: { minX: 290, maxX: 1180, minY: 430, maxY: 690 },
    obstacles: [{ x: 290, y: 430, w: 130, h: 95 }],
    interactables: [
      { id: 'miles_evans_npc', type: 'npc', x: 560, y: 475, radius: 110, prompt: '[E] 마일스 데이비스 & 빌 에반스', action: 'dialogue', dialogueId: 'c3_miles_evans', highlightColor: '#ffe08a' },
      { id: 'coltrane_npc', type: 'npc', x: 760, y: 455, radius: 105, prompt: '[E] 존 콜트레인 (목표음 vs 동기 이동)', action: 'dialogue', dialogueId: 'c3_coltrane', highlightColor: '#a8dadc' },
      { id: 'sonny_npc', type: 'npc', x: 930, y: 475, radius: 105, prompt: '[E] 소니 롤린스 (솔-도-레-도)', action: 'dialogue', dialogueId: 'd03_sonny', highlightColor: '#ffd27d' },
      { id: 'piano_d03', type: 'instrument', x: 410, y: 525, radius: 105, prompt: '[E] 합주실 피아노 치기', action: 'synth', synthMode: 'jam_d03', highlightColor: '#ffd27d' },
      { id: 'door_to_street', type: 'door', x: 1155, y: 525, radius: 95, prompt: '→ [E] 즉흥의 정원으로 나가기', action: 'transition', targetScene: 'ny_street_1959', targetSpawn: { x: 1180, y: 1320 }, highlightColor: '#ffe8a3' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_miles_static', name: '마일스 & 빌 에반스', role: '1959 합주', color: '#465881', x: 560, y: 475, speed: 0, waypoints: [{ x: 560, y: 475 }], bubble: '♪', dialogueId: 'c3_miles_evans' },
      { id: 'npc_coltrane_static', name: '존 콜트레인', role: '테너 색소폰', color: '#52796f', x: 760, y: 455, speed: 0, waypoints: [{ x: 760, y: 455 }], bubble: '...', dialogueId: 'c3_coltrane' },
      { id: 'npc_sonny_static', name: '소니 롤린스', role: '테너 색소폰', color: '#c98a3c', x: 930, y: 475, speed: 0, waypoints: [{ x: 930, y: 475 }], bubble: '♪', dialogueId: 'd03_sonny' }
    ]
  },

  // C3 실내 2 · 거리 건너 클럽 (짐의 연습방 · 장비 통로)
  c3_club_jim_hall: {
    id: 'c3_club_jim_hall',
    townId: 'modernjazz',
    title: '거리 건너 클럽',
    subtitle: 'C3 실내 · 짐의 연습방 & [1962 The Bridge] 별도 문',
    mode: 'indoor-cinematic',
    cameraZoom: 1.2,
    worldWidth: 1376,
    worldHeight: 768,
    bgImage: 'assets/bg_c3_club_jim_hall.png',
    lighting: 'cozy-night',
    architecture: {
      style: 'jazz-club-backstage',
      floorColor: '#3f3038',
      wallColor: '#2a202c',
      rug: { x: 410, y: 465, w: 540, h: 175, color: '#5c3342' },
      furniture: [
        { type: 'amp_rack', x: 300, y: 390, w: 170, h: 95, label: '장비 통로 (기타 앰프·케이스)' },
        { type: 'era_portal', x: 640, y: 325, w: 140, h: 110, label: '[1962 The Bridge 문]' },
        { type: 'door', x: 1130, y: 410, w: 72, h: 140, label: '정원으로 나가기' }
      ]
    },
    spawn: { x: 1040, y: 545 },
    seriSpawn: { x: 955, y: 565 },
    walkBounds: { minX: 290, maxX: 1160, minY: 430, maxY: 685 },
    obstacles: [{ x: 300, y: 420, w: 165, h: 75 }],
    interactables: [
      { id: 'jim_hall_npc', type: 'npc', x: 560, y: 485, radius: 110, prompt: '[E] 짐 홀 (기타의 남는 울림)', action: 'dialogue', dialogueId: 'c3_jim_hall', highlightColor: '#f4a261' },
      { id: 'bridge_1962_door', type: 'era_door', eraTag: '1962 The Bridge', x: 710, y: 445, radius: 100, prompt: '[E] [1962 별도 문] 밥 크랜쇼 & 벤 라일리', action: 'dialogue', dialogueId: 'c3_1962_bridge_door', highlightColor: '#e9c46a' },
      { id: 'club_exit_door', type: 'door', x: 1140, y: 520, radius: 95, prompt: '→ [E] 즉흥의 정원으로 나가기', action: 'transition', targetScene: 'ny_street_1959', targetSpawn: { x: 980, y: 1760 }, highlightColor: '#ffe8a3' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_jim_hall_static', name: '짐 홀', role: '기타 · 연습방', color: '#a4644b', x: 560, y: 485, speed: 0, waypoints: [{ x: 560, y: 485 }], bubble: '♪', dialogueId: 'c3_jim_hall' }
    ]
  },

  // =========================================================================
  // C4 · 레코드 시장 (assets/cities/motown.webp · 3840×2560)
  // =========================================================================
  market_c4: {
    id: 'market_c4',
    townId: 'market',
    title: '레코드 시장',
    subtitle: 'C4 · 1954~70s 디트로이트 모타운 · 멤피스 스택스',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/motown.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 1920, y: 1760 },
    seriSpawn: { x: 1830, y: 1785 },
    walkBounds: { minX: 280, maxX: 3560, minY: 420, maxY: 2280 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C4',
      name: '이큐현',
      x: 1080,
      y: 1280,
      patrol: [{ x: 920, y: 1160 }, { x: 1240, y: 1380 }],
      speed: 24,
      outfit: { coat: '#3b4252', tie: '#2e3440', shirt: '#e5e9f0' },
      car: { model: '벤츠', color: '#cfd6df', x: 1104, y: 1584, exitX: 2256, exitY: 2256 },
      dialogueId: 'cam001_c4',
      note: 'C4 중고 음반 가판대 뒤쪽에서 가격표 없는 판을 뒤집어 보던 이큐현을 만났다. 실버 벤츠로 퇴장했다.'
    },
    interactables: [
      { id: 'c4_marvin', type: 'npc', x: 2480, y: 1280, radius: 150, prompt: '[E] 마빈 게이 (1971 디트로이트 · 남겨 둔 목소리)', action: 'dialogue', dialogueId: 'c4_marvin', highlightColor: '#ffe08a' },
      { id: 'c4_otis_cropper', type: 'era_door', eraTag: '1967 멤피스 스택스 별도 문', x: 3220, y: 920, radius: 145, prompt: '[E] 오티스 레딩 & 스티브 크로퍼 (공동 후렴)', action: 'dialogue', dialogueId: 'c4_otis', highlightColor: '#f4a261' },
      { id: 'c4_stevie', type: 'npc', x: 2320, y: 680, radius: 145, prompt: '[E] 제작자의 녹음실 · 스티비 원더', action: 'dialogue', dialogueId: 'c4_stevie', highlightColor: '#a8dadc' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_c4_marvin', name: '마빈 게이', role: '1971 디트로이트', color: '#8f5d47', x: 2480, y: 1280, speed: 0, waypoints: [{ x: 2480, y: 1280 }], bubble: '♪', dialogueId: 'c4_marvin' },
      { id: 'npc_c4_stevie', name: '스티비 원더', role: '제작자의 녹음실', color: '#5da271', x: 2320, y: 680, speed: 0, waypoints: [{ x: 2320, y: 680 }], bubble: '🎹', dialogueId: 'c4_stevie' }
    ]
  },

  // =========================================================================
  // C5 · 바람언덕 (assets/cities/soul.webp · 3840×2560)
  // =========================================================================
  wind_c5: {
    id: 'wind_c5',
    townId: 'wind',
    title: '바람언덕',
    subtitle: 'C5 · 1940~71 포크 · 첫 자기 가사 & 가창',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/soul.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 2040, y: 1580 },
    seriSpawn: { x: 1950, y: 1605 },
    walkBounds: { minX: 280, maxX: 3560, minY: 360, maxY: 2340 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C5',
      name: '이큐현',
      x: 560,
      y: 1780,
      patrol: [{ x: 520, y: 1780 }, { x: 680, y: 1840 }],
      speed: 22,
      outfit: { coat: '#7a5c43', tie: '#5c4433', shirt: '#f4ecd8' },
      car: { model: '크루저', color: '#4d5d42', x: 1224, y: 1800, path: [{ x: 2256, y: 1944 }], exitX: 2520, exitY: 2352 },
      dialogueId: 'cam001_c5',
      note: 'C5 작은 공연장 뒤 언덕 벤치 나무 그늘에서 코듀로이 재킷 차림의 이큐현을 만났다. 국방색 크루저로 퇴장했다.'
    },
    interactables: [
      { id: 'c5_carole', type: 'npc', x: 960, y: 1380, radius: 160, prompt: '[E] 작은 공연장 · 캐럴 킹 (첫 자기 가사)', action: 'dialogue', dialogueId: 'c5_carole', highlightColor: '#ffe08a' },
      { id: 'c5_woody', type: 'era_door', eraTag: '1940 뉴욕 관찰 문', x: 880, y: 540, radius: 150, prompt: '[E] 식탁 정자 · 우디 거스리 (세리 밥그릇과 사물 관찰)', action: 'dialogue', dialogueId: 'c5_woody', highlightColor: '#c3f0ca' },
      { id: 'c5_cabin', type: 'era_door', eraTag: '1965/1971 창가의 집', x: 2880, y: 660, radius: 155, prompt: '[E] 창가의 작은 집 · 밥 딜런 & 조니 미첼', action: 'dialogue', dialogueId: 'c5_dylan_joni', highlightColor: '#a8d5ff' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_c5_carole', name: '캐럴 킹', role: '1971 작은 공연장', color: '#6ea87a', x: 960, y: 1380, speed: 0, waypoints: [{ x: 960, y: 1380 }], bubble: '♪', dialogueId: 'c5_carole' }
    ]
  },

  // =========================================================================
  // C6 · 전깃불거리 (assets/cities/rock.webp · 3840×2560)
  // =========================================================================
  electric_c6: {
    id: 'electric_c6',
    townId: 'electric',
    title: '전깃불거리',
    subtitle: 'C6 · 1963~77 록 · 골목 녹음실 · 지하 공연장',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/rock.webp',
    animeGrade: true,
    lighting: 'cozy-night',
    spawn: { x: 1860, y: 1460 },
    seriSpawn: { x: 1770, y: 1485 },
    walkBounds: { minX: 280, maxX: 3560, minY: 620, maxY: 2340 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C6',
      name: '이큐현',
      x: 2480,
      y: 960,
      patrol: [{ x: 2400, y: 960 }, { x: 2580, y: 980 }],
      speed: 22,
      outfit: { coat: '#433a4f', tie: '#8c534b', shirt: '#f0e6d8' },
      car: { model: '미니', color: '#27593d', x: 2184, y: 1080, path: [{ x: 1968, y: 1584 }], exitX: 1656, exitY: 2496 },
      dialogueId: 'cam001_c6',
      note: 'C6 폐점한 악기점 셔터 옆에서 이큐현을 만났다. 영국 미니쿠퍼를 타고 조용히 떠났다.'
    },
    interactables: [
      { id: 'c6_beatles', type: 'era_door', eraTag: '1969 애플 스튜디오 문', x: 1620, y: 840, radius: 150, prompt: '[E] 골목 녹음실 · 비틀스 & 빌리 프레스턴', action: 'dialogue', dialogueId: 'c6_beatles', highlightColor: '#ffd27d' },
      { id: 'c6_lennon', type: 'era_door', eraTag: '1971 레논 솔로 분리 문', x: 640, y: 760, radius: 145, prompt: '[E] 피아노 부스 · 존 레논 (1971)', action: 'dialogue', dialogueId: 'c6_lennon', highlightColor: '#a8d5ff' },
      { id: 'c6_basement', type: 'npc', x: 680, y: 1780, radius: 150, prompt: '[E] 지하 공연장의 문 · 지미 헨드릭스 & 첫 클럽 무대', action: 'dialogue', dialogueId: 'c6_hendrix', highlightColor: '#e06d53' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_c6_beatles', name: '비틀스 & 빌리 프레스턴', role: '1969 합주', color: '#e06d53', x: 1620, y: 840, speed: 0, waypoints: [{ x: 1620, y: 840 }], bubble: '♪', dialogueId: 'c6_beatles' }
    ]
  },

  // =========================================================================
  // C7 · 리듬 교역항 (assets/cities/global.webp · 3840×2560)
  // =========================================================================
  global_c7: {
    id: 'global_c7',
    townId: 'global',
    title: '리듬 교역항',
    subtitle: 'C7 · 킹스턴(터비 vs Black Ark) · 라고스 · 아바나 · 바이아',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/global.webp',
    animeGrade: true,
    lighting: 'bright-day',
    spawn: { x: 1480, y: 1560 },
    seriSpawn: { x: 1390, y: 1585 },
    walkBounds: { minX: 280, maxX: 3560, minY: 420, maxY: 2340 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C7',
      name: '이큐현',
      x: 420,
      y: 1220,
      patrol: [{ x: 360, y: 1220 }, { x: 520, y: 1280 }],
      speed: 22,
      outfit: { coat: '#d9cbb4', tie: '#8b6f4e', shirt: '#fff9ed', hat: true },
      car: { model: 'TJ', color: '#4d5d42', x: 720, y: 1968, path: [{ x: 1248, y: 2160 }], exitX: 1536, exitY: 2304 },
      dialogueId: 'cam001_c7',
      note: 'C7 부두 창고 뒤 낮은 담장에서 린넨 셔츠 차림의 이큐현을 만났다. 국방색 TJ로 퇴장했다.'
    },
    interactables: [
      { id: 'c7_tubby', type: 'era_door', eraTag: '1970s 킹스턴 터비 믹스실', x: 3120, y: 1480, radius: 155, prompt: '[E] 카리브 믹싱 데크 · 킹 터비 & 어거스터스 파블로', action: 'dialogue', dialogueId: 'c7_tubby', highlightColor: '#e89f3c' },
      { id: 'c7_fela', type: 'era_door', eraTag: '1975 라고스 합주 문', x: 2480, y: 660, radius: 155, prompt: '[E] 서아프리카 기록 부두 · 펠라 쿠티 & 토니 앨런', action: 'dialogue', dialogueId: 'c7_fela', highlightColor: '#90dbf4' },
      { id: 'c7_brazil_dock', type: 'era_door', eraTag: '브라질 · 아바나 행선지', x: 1340, y: 660, radius: 150, prompt: '[E] 브라질 음반 부두 · 밥 말리 & 부에나 비스타', action: 'dialogue', dialogueId: 'c7_marley', highlightColor: '#ffd27d' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_c7_tubby', name: '킹 터비 & 파블로', role: '카리브 믹싱 데크', color: '#e89f3c', x: 3120, y: 1480, speed: 0, waypoints: [{ x: 3120, y: 1480 }], bubble: '♪', dialogueId: 'c7_tubby' }
    ]
  },

  // =========================================================================
  // C8 · 빛의 공방 (assets/cities/electronic.webp · 3840×2560)
  // =========================================================================
  light_c8: {
    id: 'light_c8',
    townId: 'light',
    title: '빛의 공방',
    subtitle: 'C8 · 1977 뮌헨 · 1968 뉴욕 · 1963 런던 BBC',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/electronic.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 1860, y: 1620 },
    seriSpawn: { x: 1770, y: 1645 },
    walkBounds: { minX: 280, maxX: 3560, minY: 360, maxY: 2340 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C8',
      name: '이큐현',
      x: 1180,
      y: 1760,
      patrol: [{ x: 1120, y: 1760 }, { x: 1320, y: 1780 }],
      speed: 22,
      outfit: { coat: '#4c566a', tie: '#81a1c1', shirt: '#eceff4' },
      car: { model: '포르쉐', color: '#cfd6df', x: 1584, y: 2040, path: [{ x: 624, y: 2112 }], exitX: 288, exitY: 2256 },
      dialogueId: 'cam001_c8',
      note: 'C8 공방 외벽 케이블 보관함 뒤에서 손가락으로 박자를 짚던 이큐현을 만났다. 실버 포르쉐로 퇴장했다.'
    },
    interactables: [
      { id: 'c8_donna', type: 'npc', x: 2940, y: 1240, radius: 155, prompt: '[E] 반복의 야간 데크 · 도나 서머 & 모로더 (1977 뮌헨)', action: 'dialogue', dialogueId: 'c8_donna', highlightColor: '#7b6fd6' },
      { id: 'c8_wendy', type: 'era_door', eraTag: '1968 뉴욕 회귀문', x: 2680, y: 580, radius: 155, prompt: '[E] 패치 케이블의 방 · 웬디 카를로스', action: 'dialogue', dialogueId: 'c8_wendy', highlightColor: '#a8d5ff' },
      { id: 'c8_delia', type: 'era_door', eraTag: '1963 런던 BBC 회귀문', x: 960, y: 580, radius: 155, prompt: '[E] 테이프 절단실 · 델리아 더비셔', action: 'dialogue', dialogueId: 'c8_delia', highlightColor: '#ffe08a' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_c8_donna', name: '도나 서머 & 모로더', role: '1977 뮌헨', color: '#7b6fd6', x: 2940, y: 1240, speed: 0, waypoints: [{ x: 2940, y: 1240 }], bubble: '♪', dialogueId: 'c8_donna' }
    ]
  },

  // =========================================================================
  // C9 · 비트 야드 (assets/cities/future.webp · 3840×2560)
  // =========================================================================
  hiphop_c9: {
    id: 'hiphop_c9',
    townId: 'hiphop',
    title: '비트 야드',
    subtitle: 'C9 · 1973 브롱크스 파티 vs 1979 녹음 · 딜라/디앤젤로',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/future.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 1920, y: 1460 },
    seriSpawn: { x: 1830, y: 1485 },
    walkBounds: { minX: 280, maxX: 3560, minY: 380, maxY: 2340 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C9',
      name: '이큐현',
      x: 520,
      y: 2120,
      patrol: [{ x: 460, y: 2120 }, { x: 640, y: 2160 }],
      speed: 24,
      outfit: { coat: '#3b4a5c', tie: '#d08770', shirt: '#f0f4f8' },
      car: { model: 'BMW', color: '#cfd6df', x: 1872, y: 1968, exitX: 2496, exitY: 2400 },
      dialogueId: 'cam001_c9',
      note: 'C9 농구장 바깥 담장 뒤 자판기 옆에서 트랙 재킷 차림의 이큐현을 만났다. 실버 BMW로 퇴장했다.'
    },
    interactables: [
      { id: 'c9_herc', type: 'npc', x: 1120, y: 580, radius: 155, prompt: '[E] 두 턴테이블의 데크 · DJ 쿨 허크 & 신디 캠벨 (1973)', action: 'dialogue', dialogueId: 'c9_herc', highlightColor: '#d65a31' },
      { id: 'c9_dilla', type: 'era_door', eraTag: '후대 교류 문 (1995~2000)', x: 2940, y: 660, radius: 150, prompt: '[E] 비트 작업실 · 그랜드마스터 플래시 & 제이 딜라', action: 'dialogue', dialogueId: 'c9_dilla', highlightColor: '#ffd27d' },
      { id: 'c9_wall', type: 'era_door', eraTag: '1979 녹음 분리 문', x: 3220, y: 2040, radius: 150, prompt: '[E] 이야기의 벽 · 실비아 로빈슨 & 슈거힐 갱 (1979)', action: 'dialogue', dialogueId: 'c9_1979', highlightColor: '#a8d5ff' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_c9_herc', name: 'DJ 쿨 허크 & 신디', role: '1973 브롱크스', color: '#d65a31', x: 1120, y: 580, speed: 0, waypoints: [{ x: 1120, y: 580 }], bubble: '♪', dialogueId: 'c9_herc' }
    ]
  },

  // =========================================================================
  // C10 · 별빛 방송도시 (assets/cities/pop.webp · 3840×2560)
  // =========================================================================
  pop_c10: {
    id: 'pop_c10',
    townId: 'pop',
    title: '별빛 방송도시',
    subtitle: 'C10 · 1982 LA · 1984 프린스 · 첫 정식 무대로',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/pop.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 1860, y: 1520 },
    seriSpawn: { x: 1770, y: 1545 },
    walkBounds: { minX: 280, maxX: 3560, minY: 380, maxY: 2340 },
    obstacles: [],
    cameo: {
      id: 'CAM001_C10',
      name: '이큐현',
      x: 2480,
      y: 440,
      patrol: [{ x: 2420, y: 440 }, { x: 2560, y: 480 }],
      speed: 22,
      outfit: { coat: '#3c4a6b', tie: '#88a0c4', shirt: '#f4f6fa' },
      car: { model: '재규어', color: '#27593d', x: 2184, y: 600, path: [{ x: 1440, y: 528 }], exitX: 288, exitY: 624 },
      dialogueId: 'cam001_c10',
      note: 'C10 방송국 장비 반입구 옆 자판기 뒤에서 봄버 재킷 차림의 이큐현을 만났다. 다크그린 재규어로 퇴장했다.'
    },
    interactables: [
      { id: 'c10_mj_quincy', type: 'npc', x: 3120, y: 1380, radius: 160, prompt: '[E] 야외 무대 · 마이클 잭슨 & 퀸시 존스 (1982 LA)', action: 'dialogue', dialogueId: 'c10_mj', highlightColor: '#5688e8' },
      { id: 'c10_prince', type: 'era_door', eraTag: '1984 미니애폴리스 문', x: 1280, y: 980, radius: 150, prompt: '[E] 옥상 무대 · 프린스 (저음 선택 실험)', action: 'dialogue', dialogueId: 'c10_prince', highlightColor: '#c084fc' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_c10_mj', name: '마이클 잭슨 & 퀸시', role: '1982 LA', color: '#5688e8', x: 3120, y: 1380, speed: 0, waypoints: [{ x: 3120, y: 1380 }], bubble: '♪', dialogueId: 'c10_mj' }
    ]
  },

  // =========================================================================
  // X1 · 메아리역 (assets/cities/crossroads.webp · 3840×2560)
  // =========================================================================
  echo_x1: {
    id: 'echo_x1',
    townId: 'echo',
    title: '메아리역',
    subtitle: 'X1 · 카이로 · 베이루트 · 인도 · 파키스탄',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/crossroads.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 1860, y: 1680 },
    seriSpawn: { x: 1770, y: 1705 },
    walkBounds: { minX: 280, maxX: 3560, minY: 420, maxY: 2240 },
    obstacles: [],
    cameo: {
      id: 'CAM001_X1',
      name: '이큐현',
      x: 520,
      y: 1620,
      patrol: [{ x: 460, y: 1620 }, { x: 640, y: 1640 }],
      speed: 22,
      outfit: { coat: '#383842', tie: '#5c5c6b', shirt: '#f2ece1' },
      car: { model: '크루저', color: '#4d5d42', x: 1104, y: 1718, exitX: 2592, exitY: 1608 },
      dialogueId: 'cam001_x1',
      note: 'X1 1960년대 카이로 문 안 공연장 바깥 회랑 끝 기둥 뒤에서 이큐현을 만났다. 국방색 크루저로 퇴장했다.'
    },
    interactables: [
      { id: 'x1_ravi', type: 'era_door', eraTag: '1950~60s 인도 연습실', x: 1320, y: 680, radius: 145, prompt: '[E] 기악의 청취 객실 · 라비 샹카르', action: 'dialogue', dialogueId: 'x1_ravi', highlightColor: '#b56576' },
      { id: 'x1_lata', type: 'era_door', eraTag: '1964 인도 영화 크레디트', x: 2760, y: 660, radius: 155, prompt: '[E] 역 구내 소극장 · 라타 망게슈카르 & 마단 모한', action: 'dialogue', dialogueId: 'x1_lata', highlightColor: '#ffd27d' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_x1_ravi', name: '라비 샹카르', role: '시타르', color: '#b56576', x: 1320, y: 680, speed: 0, waypoints: [{ x: 1320, y: 680 }], bubble: '♪', dialogueId: 'x1_ravi' }
    ]
  },

  // =========================================================================
  // X2 · 동아시아 레코드 거리 (assets/cities/eastasia.webp · 3840×2560)
  // =========================================================================
  eastasia_x2: {
    id: 'eastasia_x2',
    townId: 'eastasia',
    title: '동아시아 레코드 거리',
    subtitle: 'X2 · 1961~83 도쿄 스튜디오 · 한국 음악사 별도 문',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 3840,
    worldHeight: 2560,
    bgImage: 'assets/cities/eastasia.webp',
    animeGrade: true,
    lighting: 'golden-afternoon',
    spawn: { x: 1860, y: 1320 },
    seriSpawn: { x: 1770, y: 1345 },
    walkBounds: { minX: 280, maxX: 3560, minY: 380, maxY: 2340 },
    obstacles: [],
    cameo: {
      id: 'CAM001_X2',
      name: '이큐현',
      x: 2740,
      y: 1720,
      patrol: [{ x: 2680, y: 1720 }, { x: 2860, y: 1780 }],
      speed: 22,
      outfit: { coat: '#4a5568', tie: '#718096', shirt: '#f7fafc' },
      car: { model: '티뷰론', color: '#1f232b', x: 2376, y: 2064, exitX: 2616, exitY: 2424 },
      dialogueId: 'cam001_x2',
      note: 'X2 1980년대 도쿄 문 안 레코드점 옆 통로에서 니트 조끼와 얇은 안경 차림의 이큐현을 만났다. 블랙 1세대 티뷰론으로 퇴장했다.'
    },
    interactables: [
      { id: 'x2_ymo', type: 'era_door', eraTag: '1978~79 도쿄 스튜디오', x: 3080, y: 520, radius: 155, prompt: '[E] 도쿄 스튜디오 · 사카모토 류이치 & YMO', action: 'dialogue', dialogueId: 'x2_ymo', highlightColor: '#e07a9a' },
      { id: 'x2_korea', type: 'era_door', eraTag: '한국 음악사 별도 문 (1974/1992/2017)', x: 640, y: 1780, radius: 155, prompt: '[E] 한국 음악사 별도 무대 · 신중현 · 서태지 · BTS', action: 'dialogue', dialogueId: 'x2_korea', highlightColor: '#90dbf4' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_x2_ymo', name: '사카모토 류이치 & YMO', role: '도쿄 스튜디오', color: '#e07a9a', x: 3080, y: 520, speed: 0, waypoints: [{ x: 3080, y: 520 }], bubble: '♪', dialogueId: 'x2_ymo' }
    ]
  }
};
