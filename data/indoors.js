// 《우리 주인 데뷔시키기》 실내 씬: 12개 도시 〈애프터 아워즈〉 아지트 + D13 현실 에필로그
// data/towns.js 다음, engine/game.js 전에 로드 (배경 이미지 미리 불러오기 때문)
//
// - 도시마다 야외 [E] 입구 → 실내, 실내 화면 아래 가운데 [E] 출구 → 야외 입구 앞 (양방향)
// - C3 〈애프터 아워즈〉 = 기존 'c3_club_jim_hall'(1959 반지하 재즈 클럽)에 배경만 연결 (중복 씬 만들지 않음)
// - 실내: 둘러보기(분위기 지문) · 번외 대화(그 도시 아티스트 명부) · 애프터 아워즈 잼(건반)
// - 에필로그: C10 별빛 방송도시 '현실로 돌아가는 문' (flags.epilogueUnlocked 필요) → D13-1 작은 공연장 → 복도 → D13-2 서울시립대학교 학생회관 카페
//   에필로그 해금(flags.epilogueUnlocked) 및 본 대사는 story_chapters_3_10.js에서 확정 반영됨
//   이큐현 규칙: 대기실(C10 방송국) 내부 미등장 — 여기 실내 씬에는 cameo 를 두지 않음

(function registerIndoorScenes() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES || (window.GAME_DIALOGUES = {});
  if (!S) return;

  // 공통 실내 틀 (1376×768 눈높이 배경, 바닥 띠 안에서만 이동)
  const ROOM = {
    worldWidth: 1376,
    worldHeight: 768,
    walkBounds: { minX: 260, maxX: 1180, minY: 455, maxY: 700 },
    spawn: { x: 560, y: 630 },
    exitDoor: { x: 690, y: 705 } // 화면 아래 가운데 = 방 밖으로 (눈높이 배경 공통)
  };

  // 〈애프터 아워즈〉: 코드 · 야외 씬 · 야외 입구 좌표(지도 위 건물 문) · 배경 · 이름 · 분위기
  const AFTER_HOURS = [
    { code: 'C1', city: 'roots_d01', door: { x: 3278, y: 792 }, img: 'bg_afterhours_c1_juke.webp', name: '미시시피 주크조인트', sub: '판자 벽 · 주크박스 · 낡은 업라이트', light: 'cozy-night', color: '#d98a4e',
      look: '(삐걱이는 나무 바닥과 주크박스 불빛. 가게 문을 닫은 뒤에야 진짜 연주가 시작되는 곳이다.)', seri: '🐾 (세리가 주크박스 앞에 앉아 꼬리로 박자를 친다)' },
    { code: 'C2', city: 'harbor_d02', door: { x: 792, y: 648 }, img: 'bg_afterhours_c2_salon.webp', name: '뉴올리언스 살롱', sub: '아치 창 · 샹들리에 · 응접 피아노', light: 'cozy-night', color: '#3e92cc',
      look: '(밴드스탠드의 소음이 잦아든 뒤, 연주자들이 겉옷을 벗고 모이는 응접실.)', seri: '🐾 (세리가 피아노 의자 밑으로 쏙 들어가 눕는다)' },
    { code: 'C4', city: 'market_c4', door: { x: 3500, y: 1000 }, img: 'bg_afterhours_c4_motown.webp', name: '히츠빌 스튜디오 A', sub: '좁은 녹음실 · 드럼 부스 · 마이크 스탠드', light: 'cozy-night', color: '#5da271',
      look: '(낮의 녹음이 끝난 스튜디오. 테이프는 멈췄지만 드럼 부스엔 아직 열기가 남아 있다.)', seri: '🐾 (세리가 드럼 부스 쪽으로 귀를 쫑긋 세운다)' },
    { code: 'C5', city: 'wind_c5', door: { x: 2189, y: 1229 }, img: 'bg_afterhours_c5_folk.webp', name: '로럴 캐년 포크 캐빈', sub: '통창 · 벽난로 · 어쿠스틱 기타', light: 'golden-afternoon', color: '#6ea87a',
      look: '(통창 너머로 언덕이 보이는 오두막. 기타 몇 대가 소파에 기대어 다음 노래를 기다린다.)', seri: '🐾 (세리가 벽난로 앞 러그 위에서 몸을 동그랗게 만다)' },
    { code: 'C6', city: 'electric_c6', door: { x: 2496, y: 860 }, img: 'bg_afterhours_c6_pub.webp', name: '런던 소호 록 펍', sub: '붉은 가죽 소파 · 바 카운터 · 작은 무대', light: 'cozy-night', color: '#e06d53',
      look: '(앰프를 끈 밴드들이 맥주잔을 들고 모이는 펍. 무대는 작아도 이야기는 길다.)', seri: '🐾 (세리가 바 카운터 아래 발판에 턱을 괸다)' },
    { code: 'C7', city: 'global_c7', door: { x: 450, y: 760 }, img: 'bg_afterhours_c7_dub.webp', name: '킹스턴 덥 스튜디오', sub: '믹싱 데스크 · 스피커 벽 · 셔터 창', light: 'golden-afternoon', color: '#e89f3c',
      look: '(믹싱 데스크의 페이더들이 반쯤 내려가 있다. 트랙을 덜어 내 여백을 만드는 것도 연주이자 믹싱이라는 걸 보여 주는 작업실이다.)', seri: '🐾 (세리가 낮게 울리는 스피커 앞에서 고개를 갸웃한다)' },
    { code: 'C8', city: 'light_c8', door: { x: 1776, y: 1680 }, img: 'bg_afterhours_c8_synth.webp', name: '클링클랑 신스 공방', sub: '모듈러 신스 · 패치 케이블 · 작업대', light: 'cozy-night', color: '#7b6fd6',
      look: '(패치 케이블이 덩굴처럼 늘어진 공방. 같은 음이 조금씩 다른 색으로 돌아온다.)', seri: '🐾 (세리가 늘어진 케이블 끝을 앞발로 톡 건드린다)' },
    { code: 'C9', city: 'hiphop_c9', door: { x: 1752, y: 430 }, img: 'bg_afterhours_c9_hiphop.webp', name: '1520 세지윅 렉룸', sub: '턴테이블 두 대 · 체크무늬 바닥 · 크레이트', light: 'cozy-night', color: '#d65a31',
      look: '(지하 렉룸. 턴테이블 두 대 사이로 같은 브레이크가 몇 번이고 다시 돌아온다.)', seri: '🐾 (세리가 레코드 크레이트 냄새를 킁킁 맡는다)' },
    { code: 'C10', city: 'pop_c10', door: { x: 3168, y: 600 }, img: 'bg_afterhours_c10_studio.webp', name: '80s 방송국 그린룸', sub: '분장 거울 · 모니터 · 가죽 소파', light: 'cozy-night', color: '#5688e8',
      look: '(생방송이 끝난 그린룸. 꺼진 모니터에 무대 조명의 잔상이 남아 있다.)', seri: '🐾 (세리가 분장 거울 속 자기 모습을 한참 바라본다)' },
    { code: 'X1', city: 'echo_x1', door: { x: 1536, y: 1440 }, img: 'bg_afterhours_x1_maqha.webp', name: '카이로 엘 피샤위 찻집', sub: '아치 거울 · 놋쇠 등 · 낮은 탁자', light: 'cozy-night', color: '#b56576',
      look: '(놋쇠 등 아래 찻잔이 식어 간다. 노래 한 곡이 밤새 길게 이어지는 곳이다.)', seri: '🐾 (세리가 낮은 탁자 옆 방석에 조용히 앉는다)' },
    { code: 'X2', city: 'eastasia_x2', door: { x: 499, y: 922 }, img: 'bg_afterhours_x2_kissaten.webp', name: '재즈 킷사텐 · 음악다방', sub: '대형 스피커 · 레코드 벽 · 원목 카운터', light: 'cozy-night', color: '#e07a9a',
      look: '(레코드 벽 앞 대형 스피커. 손님들은 말을 줄이고 바늘이 내려가는 순간을 기다린다.)', seri: '🐾 (세리가 스피커 쪽을 향해 귀를 세우고 꼼짝하지 않는다)' }
  ];

  const indoorScene = (id, opts) => Object.assign({
    id,
    mode: 'indoor-cinematic',
    cameraZoom: 1.2,
    worldWidth: ROOM.worldWidth,
    worldHeight: ROOM.worldHeight,
    spawn: { x: ROOM.spawn.x, y: ROOM.spawn.y },
    seriSpawn: { x: ROOM.spawn.x - 85, y: ROOM.spawn.y + 18 },
    walkBounds: Object.assign({}, ROOM.walkBounds),
    obstacles: [],
    clues: [],
    npcs: []
  }, opts);

  const arch = (style, color, label) => ({
    style, floorColor: '#4a3a30', wallColor: '#2c2430',
    furniture: [{ type: 'door', x: ROOM.exitDoor.x - 36, y: 620, w: 72, h: 80, label }]
  });

  AFTER_HOURS.forEach((a) => {
    const city = S[a.city];
    if (!city) return;
    const sid = `afterhours_${a.code.toLowerCase()}`;
    const back = { x: a.door.x, y: Math.min(city.walkBounds.maxY, a.door.y + 120) };

    D[`ah_${a.code}_look`] = [
      { speaker: `〈애프터 아워즈〉 ${a.name}`, portrait: 'npc', text: a.look },
      { speaker: '세리', portrait: 'seri', text: a.seri }
    ];

    S[sid] = indoorScene(sid, {
      townId: city.townId,
      title: `〈애프터 아워즈〉 ${a.name}`,
      subtitle: `${a.code} 실내 · ${a.sub}`,
      bgImage: `assets/indoors/${a.img}`,
      lighting: a.light,
      architecture: arch(`afterhours-${a.code.toLowerCase()}`, a.color, `${city.title}(으)로`),
      interactables: [
        { id: `${sid}_look`, type: 'object', x: 380, y: 590, radius: 100, prompt: '[E] 아지트 둘러보기', action: 'dialogue', dialogueId: `ah_${a.code}_look`, highlightColor: a.color },
        { id: `${sid}_talk`, type: 'npc', x: 700, y: 545, radius: 105, prompt: `[E] 번외 대화 · ${city.title}의 아티스트`, action: 'artistDirectory', chapter: a.code, highlightColor: '#ffd27d' },
        { id: `${sid}_jam`, type: 'instrument', x: 990, y: 590, radius: 105, prompt: '[E] 애프터 아워즈 잼 (건반)', action: 'synth', synthMode: 'free', highlightColor: '#ffe08a' },
        { id: `${sid}_exit`, type: 'door', x: ROOM.exitDoor.x, y: ROOM.exitDoor.y, radius: 90, prompt: `↓ [E] ${city.title}(으)로 나가기`, action: 'transition', targetScene: a.city, targetSpawn: back, highlightColor: '#ffe8a3' }
      ]
    });

    if (!city.interactables.some((it) => it.targetScene === sid)) {
      city.interactables.push({
        id: `door_${sid}`, type: 'era_door', eraTag: `〈애프터 아워즈〉 ${a.name}`,
        x: a.door.x, y: a.door.y, radius: 120,
        prompt: `[E] 〈애프터 아워즈〉 ${a.name} 들어가기`,
        action: 'transition', targetScene: sid, targetSpawn: { x: ROOM.spawn.x, y: ROOM.spawn.y },
        highlightColor: a.color
      });
    }
  });

  // C3 〈애프터 아워즈〉 = 기존 반지하 재즈 클럽(짐의 연습방)에 새 배경 연결
  if (S.c3_club_jim_hall) {
    S.c3_club_jim_hall.bgImage = 'assets/indoors/bg_afterhours_c3_jazz.webp';
    S.c3_club_jim_hall.subtitle = 'C3 실내 · 〈애프터 아워즈〉 1959 반지하 재즈 클럽 · 짐의 연습방';
  }

  // ── D13 현실 에필로그 ──────────────────────────────────────────
  D.d13_venue_look = [
    { speaker: '{player}', portrait: 'heroine', text: '(동네 작은 라이브 공연장. 의자 몇 줄, 낡은 피아노, 그리고 오늘 처음 내 이름이 적힌 순서표.)' },
    { speaker: '세리', portrait: 'seri', text: '🐾 (세리가 무대 옆 계단에 앉아 꼬리를 천천히 흔든다)' }
  ];
  D.d13_epilogue_locked = [
    { speaker: '{player}', portrait: 'heroine', text: '(문 너머로 익숙한 작업실 냄새가 난다… 하지만 아직은 아니다. 이 도시들에서 들을 이야기가 남아 있다.)' },
    { speaker: '세리', portrait: 'seri', text: '🐾 (세리가 문 앞에서 고개를 젓듯 귀를 털고 돌아선다)' }
  ];
  D.d13_hallway_look = [
    { speaker: '{player}', portrait: 'heroine', text: '(햇살이 길게 들어오는 대학원 복도. 게시판에 새 학기 세미나 공지가 붙어 있다.)' }
  ];
  // 본 대사는 story_chapters_3_10.js에서 덮어씀 (현실 본명 '이규현' 첫인사)
  D.d13_cafe_kyuhyun = [
    { speaker: '이규현', portrait: 'npc', text: '안녕하세요. 이규현입니다. 같은 수업 듣게 됐네요.', setFlag: 'metKyuhyunReal' },
    { speaker: '{player}', portrait: 'heroine', text: '(…어디서 본 손동작인데?)' },
    { speaker: '세리', portrait: 'seri', text: '♪' }
  ];

  S.epilogue_d13_venue = indoorScene('epilogue_d13_venue', {
    townId: 'epilogue',
    title: 'D13-1 · 첫 무대',
    subtitle: '현실 에필로그 · 동네 작은 라이브 공연장',
    bgImage: 'assets/indoors/bg_epilogue_small_venue.webp',
    lighting: 'cozy-night',
    architecture: arch('epilogue-venue', '#ffd27d', '대학원으로'),
    interactables: [
      { id: 'd13_venue_look', type: 'object', x: 380, y: 590, radius: 100, prompt: '[E] 공연장 둘러보기', action: 'dialogue', dialogueId: 'd13_venue_look', highlightColor: '#ffd27d' },
      { id: 'd13_venue_piano', type: 'instrument', x: 900, y: 560, radius: 110, prompt: '[E] 데뷔 무대 피아노', action: 'synth', synthMode: 'free', highlightColor: '#ffe08a' },
      { id: 'd13_to_hallway', type: 'door', x: ROOM.exitDoor.x, y: ROOM.exitDoor.y, radius: 90, prompt: '↓ [E] 며칠 뒤 · 대학원으로', action: 'transition', targetScene: 'epilogue_d13_hallway', targetSpawn: { x: 460, y: 600 }, highlightColor: '#ffe8a3' }
    ]
  });

  S.epilogue_d13_hallway = indoorScene('epilogue_d13_hallway', {
    townId: 'epilogue',
    title: 'D13-2 · 대학원 복도',
    subtitle: '현실 에필로그 · 서울시립대학교',
    bgImage: 'assets/indoors/bg_epilogue_grad_hallway.webp',
    lighting: 'golden-afternoon',
    spawn: { x: 460, y: 600 },
    seriSpawn: { x: 380, y: 618 },
    architecture: arch('epilogue-hallway', '#a8d5ff', '학생회관 카페로'),
    interactables: [
      { id: 'd13_hall_look', type: 'object', x: 900, y: 560, radius: 110, prompt: '[E] 게시판 보기', action: 'dialogue', dialogueId: 'd13_hallway_look', highlightColor: '#a8d5ff' },
      { id: 'd13_to_cafe', type: 'door', x: ROOM.exitDoor.x, y: ROOM.exitDoor.y, radius: 90, prompt: '↓ [E] 학생회관 카페로', action: 'transition', targetScene: 'epilogue_d13_cafe', targetSpawn: { x: ROOM.spawn.x, y: ROOM.spawn.y }, highlightColor: '#ffe8a3' },
      { id: 'd13_to_venue', type: 'door', x: 290, y: 680, radius: 85, prompt: '← [E] 공연장으로 돌아가기', action: 'transition', targetScene: 'epilogue_d13_venue', targetSpawn: { x: ROOM.spawn.x, y: ROOM.spawn.y }, highlightColor: '#ffe8a3' }
    ]
  });

  S.epilogue_d13_cafe = indoorScene('epilogue_d13_cafe', {
    townId: 'epilogue',
    title: 'D13-2 · 학생회관 카페',
    subtitle: '현실 에필로그 · 서울시립대학교 학생회관',
    bgImage: 'assets/indoors/bg_epilogue_uos_cafe.png',
    lighting: 'golden-afternoon',
    architecture: arch('epilogue-cafe', '#c9e4ca', '복도로'),
    interactables: [
      { id: 'd13_kyuhyun', type: 'npc', x: 880, y: 560, radius: 105, prompt: '[E] 말 걸어보기', action: 'dialogue', dialogueId: 'd13_cafe_kyuhyun', highlightColor: '#c9e4ca' },
      { id: 'd13_cafe_exit', type: 'door', x: ROOM.exitDoor.x, y: ROOM.exitDoor.y, radius: 90, prompt: '↓ [E] 복도로 나가기', action: 'transition', targetScene: 'epilogue_d13_hallway', targetSpawn: { x: 800, y: 640 }, highlightColor: '#ffe8a3' }
    ],
    npcs: [
      { id: 'npc_d13_kyuhyun', name: '이규현', role: '대학원 동기', color: '#6b7a8f', x: 880, y: 560, speed: 0, waypoints: [{ x: 880, y: 560 }], bubble: '', dialogueId: 'd13_cafe_kyuhyun' }
    ]
  });

  // C10 → 현실로 돌아가는 문 (메인 스토리 끝에서 flags.epilogueUnlocked)
  if (S.pop_c10 && !S.pop_c10.interactables.some((it) => it.id === 'c10_to_epilogue')) {
    S.pop_c10.interactables.push({
      id: 'c10_to_epilogue', type: 'door', x: 1860, y: 2200, radius: 130,
      transitKind: 'portal', unlockFlag: 'epilogueUnlocked',
      lockedPrompt: '🔒 [E] 굳게 닫힌 빛의 문',
      openPrompt: '🌀 [E] 열린 현실 귀환의 문 (D13 · 첫 무대)',
      prompt: '🔒 [E] 굳게 닫힌 빛의 문',
      action: 'dialogue', dialogueId: 'c10_epilogue_gate', highlightColor: '#fff3b0'
    });
  }
})();
