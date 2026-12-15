// 《우리 주인 데뷔시키기》 본편 이야기 데이터 — 프롤로그 P-1 ~ P-8 (엘튼 존 · 1967 런던)
// 기준: 스토리 문서 '견본: 프롤로그를 장면 단위로'(rev80, 다현 확정 설정). 12-14 Claude 작성.
//
// 읽는 순서: data/indoors.js 다음, engine/game.js 앞 (배경 그림 미리 불러오기 때문).
// 엔진 쪽 처리는 engine/story_patch.js (index.html 맨 끝).
//
// 표시 규칙
//  - ✎ = 게임 창작 장면·대사. 12-14 다현 결정: 실존 인물은 인사·감탄·짧은 부탁 같은 일상적인 한두 마디만
//    ✎ 창작으로 말해요. 음악관·명언처럼 들리는 말은 지어내지 않아요(배움은 몸짓·연주·주인 혼잣말로).
//  - 세리는 말하지 않아요. 행동 지문 · 기호 · 짧은 의성어만.
//  - 「산책」 네 마디 선율과 허밍 세 가지는 임시 소리예요. 다현님 곡으로 바꾸면 STORY.sounds 만 고치면 돼요.

(function registerStoryMain() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES || (window.GAME_DIALOGUES = {});
  if (!S) return;

  // ── 0. 「산책」 소절 노트: 11칸 (프롤로그 1 + 마을 10) ─────────────────────
  //    소절을 얻으면 flags['bar_<칸 id>'] = 고른 색 이름 (저장 파일에 그대로 남음)
  const BARS = [
    { id: 'p0', chapter: '프롤로그', name: '남의 가사 위 첫 멜로디' },
    { id: 'c1', chapter: '1장', name: '쉼표 있는 블루스' },
    { id: 'c2', chapter: '2장', name: '두 악기군이 나눈 멜로디' },
    { id: 'c3', chapter: '3장', name: '첫 즉흥' },
    { id: 'c4', chapter: '4장', name: '후렴' },
    { id: 'c5', chapter: '5장', name: '가사 한 줄' },
    { id: 'c6', chapter: '6장', name: '끝까지 친 마디' },
    { id: 'c7', chapter: '7장', name: '빈 박' },
    { id: 'c8', chapter: '8장', name: '숨으로 길이를 정한 마디' },
    { id: 'c9', chapter: '9장', name: '이어 붙인 브레이크' },
    { id: 'c10', chapter: '10장', name: '받아서 정한 리듬' }
  ];

  // ── 1. 세리 산책 일기 (장 끝) ───────────────────────────────────────────
  const DIARY = {
    p0: { title: '세리의 산책 일기 · 프롤로그', text: '주인이 낯선 사람이랑 웃었다.\n봉투는 맛이 없었다.' },
    c1: { title: '세리의 산책 일기 · 1장', text: '주인이 오늘은 피아노를 덜 쳤는데 더 칭찬받았다.\n나도 덜 짖으면 간식을 더 받을까.\n아닐 것 같다.' }
  };

  // ── 2. 소리 (임시) ──────────────────────────────────────────────────────
  //    [midi, 박] 목록. 0 = 쉼. cut: true 면 마지막 음이 '뚝' 끊김.
  const SOUNDS = {
    sanchaek4: { bpm: 88, cut: true, notes: [[64, 1], [67, 1], [69, 1], [67, 1], [64, 1], [62, 1], [60, 2], [62, 1], [64, 1], [67, 1], [64, 1], [62, 0.5]] },
    hum_low: { bpm: 84, notes: [[55, 1], [57, 1], [59, 2], [60, 2]] },
    hum_high: { bpm: 84, notes: [[67, 1], [69, 1], [72, 2], [71, 2]] },
    hum_rest: { bpm: 84, notes: [[0, 1], [64, 1], [62, 1], [60, 3]] },
    stlouis: { bpm: 76, notes: [[67, 1], [70, 1], [72, 2], [70, 1], [67, 1], [65, 2]] }
  };

  window.STORY = { bars: BARS, diary: DIARY, sounds: SOUNDS };

  // ── 3. 작업실(D00)을 새 이야기에 맞춤 ──────────────────────────────────
  //    기존 '조의 토요일 문자'와 C1 직행 문은 새 이야기에 없어서 숨겨요(데이터는 지우지 않음).
  const studio = S.studio_d00;
  if (studio) {
    studio.clues = [];
    studio.interactables.forEach((it) => {
      if (it.id === 'laptop_d00') { it.prompt = '[E] 노트북 보기'; it.hideIf = 'p_asleep'; }
      if (it.id === 'piano_d00') { it.hideIf = 'p_asleep'; }
      if (it.id === 'door_to_c1') { it.showIf = 'portalOpened'; } // 예전 시작(조의 문자)으로 저장된 경우에만
    });
    studio.interactables.push(
      // P-2 세리 조작: 주인 깨우기
      { id: 'p2_owner', type: 'npc', x: 600, y: 600, radius: 110, prompt: '🐾 [E] 주인 깨우기', action: 'dialogue', dialogueId: 'p2_owner', showIf: 'p_asleep', hideIf: 'p_played', seriOnly: true, highlightColor: '#ffd27d' },
      { id: 'p2_leash', type: 'object', x: 1085, y: 520, radius: 100, prompt: '🐾 [E] 현관 리드줄 물어 오기', action: 'dialogue', dialogueId: 'p2_leash', showIf: 'p_asleep', hideIf: 'p_played', seriOnly: true, highlightColor: '#ff9e8a' },
      { id: 'p2_keyboard', type: 'object', x: 600, y: 470, radius: 100, prompt: '🐾 [E] 책상 위로 폴짝!', action: 'dialogue', dialogueId: 'p2_keyboard', showIf: 'p_tried', hideIf: 'p_played', seriOnly: true, highlightColor: '#ffe8a3' }
    );
    studio.storyPose = { showIf: 'p_asleep', hideIf: 'p_played', frame: 0, x: 545, y: 610, h: 215 };
  }

  // ── 4. P-3 · 깨어난 작업실 (문 너머 1967 런던) ─────────────────────────
  S.p_studio_1967 = {
    id: 'p_studio_1967',
    townId: 'prologue',
    title: '작업실 · 문 너머',
    subtitle: '프롤로그 · 빗소리가 들리는 밤',
    mode: 'indoor-cinematic',
    cameraZoom: 0.92,
    worldWidth: 1672,
    worldHeight: 941,
    bgImage: 'assets/story/studio_door_open_london.webp',
    lighting: 'cozy-night',
    spriteScale: 1.7,
    architecture: { style: 'cozy-studio-indoor', floorColor: '#7a4a2a', wallColor: '#6b6f52', furniture: [] },
    spawn: { x: 600, y: 730 },
    seriSpawn: { x: 1390, y: 640 },
    walkBounds: { minX: 150, maxX: 1520, minY: 600, maxY: 905 },
    obstacles: [{ x: 0, y: 560, w: 600, h: 200 }, { x: 790, y: 500, w: 490, h: 120 }],
    storyPose: { showIf: 'p_inWake', frame: 'anim', x: 455, y: 600, h: 240 },
    interactables: [
      { id: 'p3_laptop', type: 'object', x: 470, y: 680, radius: 120, prompt: '[E] 노트북 보기', action: 'dialogue', dialogueId: 'p3_laptop', highlightColor: '#ffd27d' },
      { id: 'p3_piano', type: 'instrument', x: 990, y: 640, radius: 110, prompt: '[E] 피아노 치기', action: 'synth', synthMode: 'free', highlightColor: '#ffd27d' },
      { id: 'p3_door', type: 'door', x: 1430, y: 650, radius: 120, prompt: '→ [E] 문 밖으로 (1967 · 런던)', action: 'transition', targetScene: 'p_london_1967', targetSpawn: { x: 2250, y: 1560 }, highlightColor: '#ffe8a3' }
    ],
    clues: [],
    npcs: []
  };

  // ── 5. P-4 ~ P-7 · 1967 런던 비 오는 거리 ──────────────────────────────
  //    그림 1672×941 을 2.5배(4180×2352)로 깔고, 인물은 이 장면에서만 0.5배로 그려요.
  //    P-6 작은 홀은 파일 끝 registerStoryRooms 에서 실내(p6_london_hall)로 옮겼어요.
  S.p_london_1967 = {
    id: 'p_london_1967',
    townId: 'prologue',
    title: '1967 · 런던',
    subtitle: '프롤로그 · 비 오는 거리',
    mode: 'wide-roam',
    cameraZoom: 1.0,
    worldWidth: 4180,
    worldHeight: 2352,
    bgImage: 'assets/story/london1967_rain_A.webp',
    lighting: 'cozy-night',
    spriteScale: 0.62,
    spawn: { x: 2250, y: 1560 },
    seriSpawn: { x: 2170, y: 1580 },
    walkBounds: { minX: 260, maxX: 4000, minY: 520, maxY: 2240 },
    obstacles: [
      { x: 1175, y: 375, w: 1100, h: 760 },   // 레코드 가게 블록
      { x: 2325, y: 150, w: 750, h: 675 },    // 위쪽 가운데 블록
      { x: 3125, y: 0, w: 1055, h: 550 },     // 오른쪽 위 블록
      { x: 0, y: 0, w: 1075, h: 520 },        // 왼쪽 위 블록
      { x: 0, y: 1000, w: 720, h: 1352 },     // 왼쪽 아래 건물
      { x: 720, y: 1925, w: 900, h: 427 },    // 아래 지붕
      { x: 1625, y: 1975, w: 1625, h: 377 },  // 아래 가운데 지붕
      { x: 2600, y: 1330, w: 1580, h: 560 },  // 공원 울타리
      { x: 3325, y: 1050, w: 855, h: 300 }    // 동상 광장
    ],
    interactables: [
      { id: 'p6_hall', type: 'door', x: 3040, y: 900, radius: 140, prompt: '→ [E] 작은 홀 (피아노 소리)', action: 'dialogue', dialogueId: 'p6_hall', showIf: 'p_toHall', hideIf: 'p_jammed', highlightColor: '#ffe8a3' },
      { id: 'p7_record', type: 'object', x: 3040, y: 900, radius: 140, prompt: '[E] 낡은 레코드에 세리 코 대기', action: 'dialogue', dialogueId: 'p7_record', showIf: 'p_gotRecord', hideIf: 'p_doorOpen', highlightColor: '#ffd27d' },
      { id: 'p7_door', type: 'door', x: 3040, y: 900, radius: 140, prompt: '→ [E] 코넷 소리가 나는 문 (1장 · 뿌리의 교차로)', action: 'transition', targetScene: 'roots_d01', targetSpawn: { x: 1880, y: 1520 }, showIf: 'p_doorOpen', highlightColor: '#ffe8a3' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_p0_reggie', name: '레지널드 드와이트', role: '피아노 · 1967 런던 ✎', color: '#6b5a8e', x: 1830, y: 1210, speed: 0, waypoints: [{ x: 1830, y: 1210 }], bubble: '…', dialogueId: 'p4_reggie' }
    ],
    // P-5 추격전: 세리가 봉투를 물고 달리는 길 (골목 세 구역)
    chase: [{ x: 1120, y: 760 }, { x: 1370, y: 1640 }, { x: 3470, y: 2130 }]
  };

  // NPC 그림: 408 명부의 엘튼 존(S008) 그림을 청년 시절 자리에도 씀
  window.MOTION_SPRITES = window.MOTION_SPRITES || {};
  window.MOTION_SPRITES.npcs = window.MOTION_SPRITES.npcs || {};
  window.MOTION_SPRITES.npcs.npc_p0_reggie = { src: 'assets/npcs/gallery/S008.png' };

  // ── 6. 대화 ─────────────────────────────────────────────────────────────
  const R = '레지널드 드와이트 ✎';
  Object.assign(D, {
    // P-1 작업실, 밤 11시 40분
    p1_intro: [
      { speaker: '{player}', portrait: 'heroine', text: '(밤 11시 40분. 노트북에 파일 하나가 열려 있다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '「산책_최종_진짜최종_v7」… 오늘은 끝낼 수 있을까.' },
      { speaker: '세리', portrait: 'seri', text: '(방석에서 고개를 든다. 현관을 한 번, 주인을 한 번. 산책 시간이 한참 지났다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '조금만 기다려, 세리야. 이것만 보고.' }
    ],
    p1_laptop: [
      { speaker: '{player}', portrait: 'heroine', text: '(「산책_최종_진짜최종_v7」. 열까, 말까.)', choices: [{ label: '파일 열기', next: 'p1_open' }, { label: '그냥 닫아 두기', next: 'p1_close' }] }
    ],
    p1_close: [
      { speaker: '{player}', portrait: 'heroine', text: '(닫았다. …그래도 자꾸 눈이 간다.)' }
    ],
    p1_open: [
      { speaker: '{player}', portrait: 'heroine', text: '(네 마디까지 쓰다 만 악보. 그 뒤는 하얗게 비어 있다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(화면 구석에 알림 하나. 앨범 리뷰: "무난하다.")', munan: true },
      { speaker: '{player}', portrait: 'heroine', text: '무난… 하다.', choices: [{ label: '파일 닫기', next: 'p1_sleep' }] }
    ],
    p1_sleep: [
      { speaker: '{player}', portrait: 'heroine', text: '(닫았다가, 다시 열었다가, 또 닫는다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '…딱 오 분만 눈 붙이자.' },
      { speaker: '{player}', portrait: 'heroine', text: '(노트북 옆에 엎드린 주인이 금세 새근새근 잠든다.)', setFlag: 'p_asleep', addNote: '프롤로그: 「산책」 네 마디만 남은 밤, 주인이 책상에 엎드려 잠들었다.' }
    ],

    // P-2 세리 차례 (세리 조작)
    p2_owner: [
      { speaker: '세리', portrait: 'seri', text: '(주인 팔꿈치 앞에 앉았다. 어떻게 깨울까?)', choices: [{ label: '🐾 코로 툭!', next: 'p2_nose' }, { label: '🐾 앞발로 꾹꾹!', next: 'p2_paw' }] }
    ],
    p2_nose: [
      { speaker: '세리', portrait: 'seri', text: '(차가운 코끝으로 팔꿈치를 툭, 툭.)' },
      { speaker: '{player}', portrait: 'heroine', text: '음냐… 오 분만….' },
      { speaker: '세리', portrait: 'seri', text: '🐾 …실패. (주인이 고개만 반대쪽으로 돌렸다.)', setFlag: 'p_tried' }
    ],
    p2_paw: [
      { speaker: '세리', portrait: 'seri', text: '(앞발로 등을 꾹, 꾹, 꾹.)' },
      { speaker: '{player}', portrait: 'heroine', text: '세리야… 간지러… zzz' },
      { speaker: '세리', portrait: 'seri', text: '🐾 …실패. (오히려 더 깊이 잠든 것 같다.)', setFlag: 'p_tried' }
    ],
    p2_leash: [
      { speaker: '세리', portrait: 'seri', text: '(현관 고리의 빨간 리드줄을 물고 와서, 주인 무릎 위에 툭.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(쿨… 쿨…)' },
      { speaker: '세리', portrait: 'seri', text: '🐾 …실패. (리드줄이 스르르 바닥으로 미끄러졌다. 낑.)', setFlag: 'p_tried' }
    ],
    p2_keyboard: [
      { speaker: '세리', portrait: 'seri', text: '(마지막 방법. 책상 위로 폴짝—!)' },
      { speaker: '세리', portrait: 'seri', text: '(앞발이 건반을 밟고 미끄러지다… 노트북 재생 버튼을 꾹.)', onShow: 'playSanchaek4' },
      { speaker: '{player}', portrait: 'heroine', text: '(「산책」 네 마디가 흘러나온다. 그리고… 뚝. 그 뒤는 아무 소리도 없다.)' },
      { speaker: '세리', portrait: 'seri', text: '(고개를 갸웃. 노래가 끝나지 않았다.)' },
      { speaker: '세리', portrait: 'seri', text: '(그때 노트북 화면이 반짝— 방 안이 하얗게 번진다.)', onShow: 'playSeriPortalChime', setFlag: 'p_played', addNote: '프롤로그: 세리가 노트북 재생 버튼을 눌렀다. 「산책」 네 마디가 끊긴 자리에서 화면이 빛났다.' }
    ],

    // P-3 깨어남
    p3_wake: [
      { speaker: '{player}', portrait: 'heroine', text: '…으, 잠들었었나. 세리야?' },
      { speaker: '{player}', portrait: 'heroine', text: '빗소리…? 창밖에 시계탑이 보여. 문밖엔… 빨간 전화 부스?' },
      { speaker: '{player}', portrait: 'heroine', text: '…잠깐. 우리 집 창밖에 시계탑이 있었나?' },
      { speaker: '세리', portrait: 'seri', text: '(빨간 리드줄을 문 채 열린 문 앞에 앉아, 꼬리로 바닥을 탁탁 친다. 빨리 가자는 뜻이다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '산책 가자고? …알았어, 알았어. 나가 보자.', addNote: '프롤로그: 눈을 뜨니 작업실 문밖이 비 오는 1967년 런던 거리였다.' }
    ],
    p3_laptop: [
      { speaker: '{player}', portrait: 'heroine', text: '(화면엔 아까 그 네 마디. 하나도 늘지 않았다.)' }
    ],

    // P-4 런던 거리 · 길 묻기 ✎
    p4_reggie: [
      { speaker: '{player}', portrait: 'heroine', text: '(빨간 이층 버스, 동글동글한 옛날 자동차. 레코드 가게 포스터엔 1967이라는 숫자.)' },
      { speaker: '{player}', portrait: 'heroine', text: '저기, 실례지만… 여기가 어디쯤인지 아세요? 길을 잃어서요.' },
      { speaker: R, portrait: 'npc', text: '(악보 가방을 든 안경 쓴 청년이 빗물을 털며 길모퉁이를 가리켜 주다가, 손을 힘없이 내린다.)' },
      { speaker: R, portrait: 'npc', text: '레코드 가게는 저 모퉁이예요. 거기서부턴… 저도 잘 모르겠네요.' },
      { speaker: R, portrait: 'npc', text: '방금 오디션에서 떨어졌거든요. 난 안 되나 봐요.' },
      { speaker: '{player}', portrait: 'heroine', text: '(…"난 안 되나 봐". 이상하게 그 말이 마음에 걸린다.)', munan: true },
      { speaker: R, portrait: 'npc', text: '(청년이 손에 쥔 누런 봉투를 내려다본다. 오디션 담당자가 건네준, 다른 사람이 쓴 가사 묶음이다.)', addNote: 'P0 1967 런던: 리버티 레코드 오디션에서 떨어진 레지널드 드와이트(훗날 엘튼 존)를 만났다. 담당자 레이 윌리엄스가 버니 토핀의 가사 봉투를 건넸다(실제 기록, eltonjohn.com). 대화 장면은 ✎ 창작.' },
      { speaker: '세리', portrait: 'seri', text: '(킁킁… 봉투 냄새를 맡더니— 덥석!)' },
      { speaker: '{player}', portrait: 'heroine', text: '세리야?! 그거 남의 거야! 거기 서!', setFlag: 'p_chase' }
    ],
    p4_reggie_wait: [
      { speaker: R, portrait: 'npc', text: '저쪽이요, 저쪽! 강아지가 저쪽으로 갔어요!' }
    ],
    // P-5 추격전 끝
    p5_got: [
      { speaker: '세리', portrait: 'seri', text: '(꼬리를 붕붕 흔들며 봉투를 내려놓는다. 귀퉁이가 조금 축축하다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '휴… 안은 멀쩡하네. 얼른 돌려드리자.', setFlag: 'p_gotEnvelope' }
    ],
    p5_return: [
      { speaker: '{player}', portrait: 'heroine', text: '여기요, 봉투. 세리가… 정말 죄송해요.' },
      { speaker: R, portrait: 'npc', text: '아, 살았다…! 고마워요.' },
      { speaker: R, portrait: 'npc', text: '(청년이 봉투를 받아 첫 장을 편다. 맨 위에 가사를 쓴 사람의 이름, 버니 토핀.)' },
      { speaker: R, portrait: 'npc', text: '(한 줄을 소리 없이 읽어 보더니, 길 건너 작은 홀 쪽을 턱짓한다.)' },
      { speaker: R, portrait: 'npc', text: '저 홀에 피아노가 있어요. 같이 가 볼래요?' },
      { speaker: '{player}', portrait: 'heroine', text: '(오른쪽 위, 불 켜진 홀. 같이 가 보자.)', setFlag: 'p_toHall' }
    ],
    p5_return_wait: [
      { speaker: R, portrait: 'npc', text: '홀은 저기예요. 먼저 가서 기다릴게요! (봉투를 가슴에 꼭 안고 있다.)' }
    ],

    // P-6 첫 합주 ✎ (작은 홀 그림이 오기 전까지는 대화 장면으로)
    p6_hall: [
      { speaker: '{player}', portrait: 'heroine', text: '(비를 피해 들어온 작은 홀. 구석에 낡은 업라이트 피아노가 있다.)' },
      { speaker: R, portrait: 'npc', text: '다른 사람이 쓴 가사예요. 여기에 멜로디를 붙여 볼게요.' },
      { speaker: R, portrait: 'npc', text: '(청년이 가사를 보면대에 세우고, 첫 줄에 맞춰 건반을 짚어 본다.)' },
      { speaker: R, portrait: 'npc', text: '(멜로디가 한 줄 생겼다가, 다음 마디에서 멈칫한다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(…나도 거들어 볼까? 허밍으로.)', munan: true, choices: [
        { label: '낮게 받쳐 주는 허밍', next: 'p6_hum', setFlag: 'bar_p0=낮게 받쳐 주는 허밍', sound: 'hum_low' },
        { label: '한 음 위로 날아오르는 허밍', next: 'p6_hum', setFlag: 'bar_p0=위로 날아오르는 허밍', sound: 'hum_high' },
        { label: '한 박 쉬고 따라가는 허밍', next: 'p6_hum', setFlag: 'bar_p0=한 박 쉬고 따라가는 허밍', sound: 'hum_rest' }
      ] }
    ],
    p6_hum: [
      { speaker: R, portrait: 'npc', text: '(허밍이 피아노에 겹친다. 청년이 고개를 끄덕이며 그 음을 받아 다음 마디를 이어 친다.)' },
      { speaker: R, portrait: 'npc', text: '어, 그거 좋은데요? 한 번 더요!' },
      { speaker: '{player}', portrait: 'heroine', text: '(가사는 남이 쓰고, 멜로디는 둘이 붙이고. 혼자 다 잘하지 않아도… 되는구나.)', onShow: 'barGained:p0', setFlag: 'p_jammed', addNote: '「산책」 소절 0: 남이 쓴 가사 위에 둘이 붙인 첫 멜로디 한 마디 (✎ 1967 런던 작은 홀).' },
      { speaker: R, portrait: 'npc', text: '(청년이 가방을 뒤적이더니 낡은 78회전 레코드 한 장을 꺼내 건넨다. 베시 스미스, "St. Louis Blues".)' },
      { speaker: R, portrait: 'npc', text: '이거 받아요. 오늘, 덕분에 덜 우울했어요.' },
      { speaker: '{player}', portrait: 'heroine', text: '이걸 저한테요? …고마워요, 정말로.', setFlag: 'p_gotRecord' },
      { speaker: '{player}', portrait: 'heroine', text: '(레지널드 드와이트. 몇 년 뒤, 세상은 이 청년을 엘튼 존이라고 부르게 된다.)' }
    ],
    // P-7 문 ✎
    p7_record: [
      { speaker: '세리', portrait: 'seri', text: '(레코드에 코를 대고 킁킁— 꼬리가 점점 빨라진다.)', onShow: 'playStLouis' },
      { speaker: '{player}', portrait: 'heroine', text: '(레코드 홈에서 따뜻한 코넷 소리가 새어 나온다. 빗속에 낯선 문 하나가 스르르 열린다.)', setFlag: 'p_doorOpen', addNote: '프롤로그 끝: 베시 스미스 "St. Louis Blues" 레코드 냄새를 따라 세리가 1장 뿌리의 교차로로 가는 문을 찾았다.' }
    ]
  });

  // 같은 인물이라도 이야기 진행에 따라 다른 대화로 (flags 기준)
  window.STORY.route = {
    d00_intro: () => 'p1_intro',
    d00_laptop: () => 'p1_laptop',
    p4_reggie: (f) => {
      if (f.p_jammed) return 'p5_return_wait';
      if (f.p_gotEnvelope && !f.p_toHall) return 'p5_return';
      if (f.p_toHall) return 'p5_return_wait';
      if (f.p_chase) return 'p4_reggie_wait';
      return 'p4_reggie';
    }
  };

  // 대화가 끝났을 때 이어지는 일
  window.STORY.onEnd = {
    p1_intro: 'toast:노트북 앞으로 가서 [E]를 눌러 보세요.',
    p1_sleep: 'startSeriMode',
    p2_keyboard: 'gotoStudio1967',
    p4_reggie: 'startChase',
    p7_record: 'diary:p0'
  };
})();

// =============================================================================
// 1장 · 뿌리의 교차로 (1920~50년대) · 얻는 것: 쉼   — 스토리 문서 '1막 장면 단위' 1-1 ~ 1-8
//   녹음 무대·작은 교회·클럽 무대 뒤는 파일 끝 registerStoryRooms 에서 실내로 옮겼어요.
// =============================================================================
(function registerStoryC1() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES;
  const ST = window.STORY;
  const sc = S && S.roots_d01;
  if (!sc || !ST) return;

  const BESSIE = '베시 스미스 ✎';
  const ROSETTA = '시스터 로제타 사프 ✎';
  const BIGMAMA = '빅 마마 손턴 ✎';

  // 기존 지점 이름만 새 이야기에 맞게
  sc.interactables.forEach((it) => {
    if (it.id === 'c1_wagon_stage') it.prompt = '[E] 천막 녹음 무대 · 베시 스미스';
    if (it.id === 'c1_chapel_inn') { it.prompt = '[E] 작은 교회 · 시스터 로제타 사프'; it.eraTag = '작은 교회 · 가스펠'; }
    if (it.id === 'c1_electric_club') { it.prompt = '[E] 클럽 무대 뒤 · 빅 마마 손턴'; it.eraTag = '블루스 클럽'; }
    if (it.id === 'c1_to_c2') { it.action = 'dialogue'; it.dialogueId = 'c1_leave'; it.prompt = '→ [E] 코넷 소리를 따라 (2장 · 푸른 항구)'; it.showIf = 'c1_doorOpen'; }
  });
  sc.interactables.push(
    { id: 'c1_ros_club', type: 'object', x: 2700, y: 1040, radius: 130, prompt: '[E] 클럽 무대에 악보·피크 놓기', action: 'dialogue', dialogueId: 'c1_ros_club', showIf: 'c1_ros_carry', hideIf: 'c1_ros_club', highlightColor: '#a8d5ff' }
  );
  sc.npcs.forEach((n) => { if (n.id === 'npc_c1_stroll') n.dialogueId = 'c1_stroll'; });
  sc.arrive = { flag: 'c1_arrived', seriTo: { x: 900, y: 1500 }, dialogueId: 'c1_arrive' };
  sc.leavePoint = { x: 3440, y: 1440 };

  // 쉼 길이 소리 (베시 노래 한 줄 → 쉼 → 주인 대답)
  Object.assign(ST.sounds, {
    c1_rest_half: { bpm: 76, notes: [[67, 1], [70, 1], [72, 2], [0, 0.5], [74, 0.5], [72, 1]] },
    c1_rest_one: { bpm: 76, notes: [[67, 1], [70, 1], [72, 2], [0, 1], [74, 0.5], [72, 1]] },
    c1_rest_two: { bpm: 76, notes: [[67, 1], [70, 1], [72, 2], [0, 2], [74, 0.5], [72, 1.5]] },
    c1_fill: { bpm: 120, notes: [[67, 0.5], [70, 0.5], [72, 0.5], [74, 0.5], [72, 0.5], [70, 0.5], [67, 0.5], [65, 0.5], [67, 0.5], [70, 0.5], [72, 1]] }
  });

  Object.assign(D, {
    // 1-1 도착 해프닝 ✎
    c1_arrive: [
      { speaker: '세리', portrait: 'seri', text: '(문을 나서자마자 쌩— 천막 녹음 무대 쪽으로 달려가 장비 사이로 코를 쑥 들이민다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(쿵. 마이크 스탠드가 흔들리고, 노래가 뚝 멈췄다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '죄, 죄송합니다! 세리야, 이리 와!' },
      { speaker: BESSIE, portrait: 'npc', text: '이봐! 지금 녹음 중이라고! …하하, 강아지가 참 당차네.' },
      { speaker: BESSIE, portrait: 'npc', text: '(노래하던 가수가 허리에 손을 얹고 주인을 내려다본다. …그러다 세리를 보고 피식 웃는다.)', addNote: '1장 뿌리의 교차로 도착: 세리가 녹음 중인 무대에 뛰어들었다. 노래하던 사람은 베시 스미스였다.' },
      { speaker: '{player}', portrait: 'heroine', text: '(먼저 누구 이야기를 따라가 볼까. 베시의 녹음 무대, 로제타의 작은 교회, 빅 마마의 클럽.)' }
    ],
    c1_stroll: [
      { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '(기타 줄을 고르던 주민이 세리를 보고 씩 웃더니, 한 소절을 튕겨 준다.)' }
    ],

    // 1-3 고민 · 베시 ✎
    c1_bessie_1: [
      { speaker: '{player}', portrait: 'heroine', text: '아까는 정말 죄송했어요. 사과하는 뜻으로… 피아노라도 쳐 드릴까요?' },
      { speaker: BESSIE, portrait: 'npc', text: '피아노? 좋아, 어디 시원하게 한번 쳐 봐!' },
      { speaker: '{player}', portrait: 'heroine', text: '(신이 나서 노래가 끝날 때마다 음을 촤르르 채워 넣는다. 빈틈이 하나도 없게.)', onShow: 'sound:c1_fill' },
      { speaker: BESSIE, portrait: 'npc', text: '(노래하던 가수가 웃으며 손바닥을 들어 올린다.)' },
      { speaker: BESSIE, portrait: 'npc', text: '잠깐, 잠깐. 나도 숨 좀 돌리고 가자고!' },
      { speaker: '{player}', portrait: 'heroine', text: '(손을 떼자, 비어 있던 그 한 박 안에서 노래가 길게 살아난다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(리뷰엔 \'무난하다\'고 쓰여 있었지. 혹시 난… 너무 꽉꽉 채우기만 했던 걸까.)' },
      { speaker: '{player}', portrait: 'heroine', text: '…아. 채우지 않아야 들리는 것도 있구나.', setFlag: 'c1_bessie1', addNote: '1장: 베시 스미스 앞에서 노래 끝을 비워 두는 법을 배웠다. (실제 기록: 1925년 "St. Louis Blues" 녹음에 루이 암스트롱의 코넷과 오르간이 함께했다. 장면은 ✎ 창작.)' }
    ],
    // 1-5 합주 ✎
    c1_bessie_jam: [
      { speaker: BESSIE, portrait: 'npc', text: '(가수가 첫 소절을 다시 부르고, 노래 끝에서 주인을 돌아본다.)' },
      { speaker: BESSIE, portrait: 'npc', text: '자, 이번엔 네 차례야. 마음껏 들어와 봐.' },
      { speaker: '{player}', portrait: 'heroine', text: '(대답을 넣을 자리. 얼마나 쉬었다가 들어갈까?)', munan: true, choices: [
        { label: '반 박 쉬고 대답하기', next: 'c1_bessie_jam_done', setFlag: 'bar_c1=반 박 쉬고 대답', sound: 'c1_rest_half' },
        { label: '한 박 쉬고 대답하기', next: 'c1_bessie_jam_done', setFlag: 'bar_c1=한 박 쉬고 대답', sound: 'c1_rest_one' },
        { label: '두 박 쉬고 대답하기', next: 'c1_bessie_jam_done', setFlag: 'bar_c1=두 박 쉬고 대답', sound: 'c1_rest_two' }
      ] }
    ],
    c1_bessie_jam_done: [
      { speaker: BESSIE, portrait: 'npc', text: '(노래와 대답 사이 쉼표에서, 가수가 눈을 감고 고개를 천천히 끄덕인다.)' },
      { speaker: BESSIE, portrait: 'npc', text: '그래, 바로 그 맛이지!' },
      { speaker: '세리', portrait: 'seri', text: '(쉼표마다 꼬리로 바닥을 한 번씩 탁. 박자를 아는 모양이다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(「산책」 노트를 펴고, 쉼표가 있는 블루스 한 마디를 적는다.)', onShow: 'barGained:c1', addNote: '「산책」 소절 1: 쉼표 있는 블루스 한 마디 (1장 · 베시 스미스와 합주 ✎).' }
    ],
    // 1-7 다음 문
    c1_cornet: [
      { speaker: '{player}', portrait: 'heroine', text: '(그때 바람결에 코넷 소리가 실려 온다. 런던에서 받은 레코드 속 그 소리.)' },
      { speaker: '세리', portrait: 'seri', text: '(귀를 쫑긋 세우더니, 동쪽 길 끝으로 후다닥 달려간다.)', setFlag: 'c1_doorOpen', addNote: '1장: 세리가 코넷 소리를 따라 동쪽 길 끝에서 2장 푸른 항구로 가는 문을 찾았다.' }
    ],
    c1_bessie_after: [
      { speaker: BESSIE, portrait: 'npc', text: '또 왔어? 앉아, 앉아. (흥얼거리다 쉼표 자리에서 손가락 하나를 살짝 들어 보인다.)' }
    ],

    // 1-4 작은 부탁 · 로제타 ✎
    c1_ros_1: [
      { speaker: ROSETTA, portrait: 'npc', text: '(작은 교회 안. 기타를 멘 가수가 찬송가를 부르다가, 악보와 기타 피크를 챙겨 문을 나서려 한다.)' },
      { speaker: ROSETTA, portrait: 'npc', text: '(노래가 한 줄 물으면, 기타가 한 줄 대답한다. 로제타의 노래는 늘 그렇게 주고받는다.)' },
      { speaker: ROSETTA, portrait: 'npc', text: '(저녁엔 길 건너 클럽 무대에도 선다. 같은 노래, 다른 무대.)' },
      { speaker: ROSETTA, portrait: 'npc', text: '아이고, 늦겠네! 클럽까지 언제 다 챙겨 가지?' },
      { speaker: '{player}', portrait: 'heroine', text: '제가 악보랑 피크, 먼저 클럽에 갖다 둘게요!' },
      { speaker: ROSETTA, portrait: 'npc', text: '정말요? 고마워요! 무대 위에 올려 두면 돼요.', setFlag: 'c1_ros_carry', addNote: '1장: 시스터 로제타 사프의 악보와 피크를 교회에서 클럽으로 나르기로 했다. (실제 기록: 1944년 "Down by the Riverside" 녹음. 교회와 클럽 무대를 오간 가수. 장면은 ✎ 창작.)' }
    ],
    c1_ros_wait: [
      { speaker: ROSETTA, portrait: 'npc', text: '클럽은 오른쪽 위 빨간 벽돌집이에요!' }
    ],
    c1_ros_club: [
      { speaker: '{player}', portrait: 'heroine', text: '(클럽 무대에 악보를 올려 두자, 로제타가 들어와 기타를 멘다. 천장은 낮고, 손님들 말소리가 시끌시끌하다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(여기선 기타 대답을 어떤 크기로 맞추면 좋을까?)', choices: [
        { label: '짧고 또렷하게', next: 'c1_ros_club_short', setFlag: 'c1_ros_clubPick=짧고 또렷하게' },
        { label: '길고 크게 울리게', next: 'c1_ros_club_long', setFlag: 'c1_ros_clubPick=길고 크게' }
      ] }
    ],
    c1_ros_club_short: [
      { speaker: ROSETTA, portrait: 'npc', text: '(짧게 끊어 친 기타 대답이 시끌시끌한 말소리 사이로 또렷하게 건너간다.)' },
      { speaker: ROSETTA, portrait: 'npc', text: '오, 잘 들리네!' },
      { speaker: '{player}', portrait: 'heroine', text: '(교회에서는 어땠더라. 돌아가서 같은 노래를 들어 보자.)', setFlag: 'c1_ros_club' }
    ],
    c1_ros_club_long: [
      { speaker: ROSETTA, portrait: 'npc', text: '(길게 울린 대답이 말소리에 섞여 조금 뭉개진다. 로제타가 고개를 갸웃한다.)' },
      { speaker: ROSETTA, portrait: 'npc', text: '음… 여긴 너무 시끌시끌하다. 좀 짧게 가 볼까?' },
      { speaker: '{player}', portrait: 'heroine', text: '(교회에서는 어땠더라. 돌아가서 같은 노래를 들어 보자.)', setFlag: 'c1_ros_club' }
    ],
    c1_ros_church: [
      { speaker: '{player}', portrait: 'heroine', text: '(돌벽으로 된 작은 교회. 여기선 작은 소리도 오래 남는다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(이 방에선 기타 대답을 어떻게 맞출까?)', choices: [
        { label: '짧고 또렷하게', next: 'c1_ros_church_short', setFlag: 'c1_ros_churchPick=짧고 또렷하게' },
        { label: '길게 울리게 두기', next: 'c1_ros_church_long', setFlag: 'c1_ros_churchPick=길게 울리게' }
      ] }
    ],
    c1_ros_church_short: [
      { speaker: ROSETTA, portrait: 'npc', text: '(짧게 끊으니 돌벽의 울림이 기타 대답을 살짝 덮는다. )' },
      { speaker: ROSETTA, portrait: 'npc', text: '여기선 조금 길게 둬도 괜찮아요.' }
    ],
    c1_ros_church_long: [
      { speaker: ROSETTA, portrait: 'npc', text: '(길게 둔 대답이 돌벽을 타고 천천히 퍼진다. 로제타가 눈을 감고 그 울림이 끝날 때까지 기다린다.)' },
      { speaker: ROSETTA, portrait: 'npc', text: '그렇지, 여기선 이렇게.' }
    ],
    c1_ros_done: [
      { speaker: ROSETTA, portrait: 'npc', text: '(같은 노래인데, 방이 바뀌니 로제타의 기타 대답도 달라진다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '방 크기를 귀로 재는 거구나.', setFlag: 'c1_ros_done', addNote: '1장: 로제타와 교회·클럽에서 기타 대답의 크기를 다르게 맞춰 봤다.' }
    ],
    c1_ros_after: [
      { speaker: ROSETTA, portrait: 'npc', text: '또 봐요, 강아지도! (세리 머리를 한 번 쓱 쓰다듬는다.)' }
    ],

    // 1-6 여운 · 빅 마마 손턴 ✎ (대사는 지어내지 않고 주인 혼잣말로만)
    c1_bigmama_1: [
      { speaker: BIGMAMA, portrait: 'npc', text: '(클럽 무대 뒤. 빅 마마 손턴이 손때 묻은 악보 뭉치를 정리하고 있다.)' },
      { speaker: BIGMAMA, portrait: 'npc', text: '…뭘 봐. 궁금하면 그냥 봐.' },
      { speaker: '{player}', portrait: 'heroine', text: '(맨 위엔 "Hound Dog". 다른 사람이 쓴 곡을 그녀가 먼저 불러 히트시켰다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(그 아래엔 그녀가 직접 쓴 "Ball and Chain".)' },
      { speaker: '{player}', portrait: 'heroine', text: '(내가 쓴 곡이 아니어도… 내 소리가 될 수 있구나.)', setFlag: 'c1_bigmama1', addNote: '1장: 빅 마마 손턴의 악보 뭉치. "Hound Dog"(리버·스톨러 작곡, 1953년 그녀의 녹음이 히트)과 그녀가 쓴 "Ball and Chain". 장면은 ✎ 창작.' }
    ],
    c1_bigmama_after: [
      { speaker: BIGMAMA, portrait: 'npc', text: '무대 시작해. 자리 잡아. (악보 뭉치를 탁탁 맞춰 세우고 걸어 나간다.)' }
    ],

    // 1-8 떠나기 → 세리 일기
    c1_leave: [
      { speaker: '세리', portrait: 'seri', text: '(코넷 소리가 나는 문 앞에서 꼬리를 붕붕 흔든다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '가자, 세리야.' }
    ],

    // 숨은 이큐현 · 1장 장면 흥얼거림 (원곡 한 줄 그대로, 처음 한 번)
    cam001_c1_hum: [
      { speaker: '이큐현', portrait: 'npc', text: '(먼 데를 보며 흥얼흥얼) 뚜뚜 뚜루루뚜~ Beautiful Sunday ♪ …오늘 일요일도 아닌데 왜 이 노래가 입에 붙었지.' },
      { speaker: '이큐현', portrait: 'npc', text: '(이쪽을 보고 화들짝) 어, 이사님! 저 놀고 있던 거 아닙니다, 리듬 체크 중이었어요! …아, 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_c1_hummed' },
      { speaker: '{player}', portrait: 'heroine', text: '(…방금 그분, 분명 아는 분 같은데 왜 차부터 빼러 가시지?)' }
    ]
  });

  Object.assign(ST.route, {
    d01_singer: (f) => (!f.c1_bessie1 ? 'c1_bessie_1' : !f.bar_c1 ? 'c1_bessie_jam' : 'c1_bessie_after'),
    c1_rosetta: (f) => (!f.c1_ros_carry ? 'c1_ros_1' : !f.c1_ros_club ? 'c1_ros_wait' : !f.c1_ros_done ? 'c1_ros_church' : 'c1_ros_after'),
    c1_bigmama: (f) => (!f.c1_bigmama1 ? 'c1_bigmama_1' : 'c1_bigmama_after'),
    cam001_c1: (f) => (!f.cam_c1_hummed ? 'cam001_c1_hum' : 'cam001_c1')
  });
  Object.assign(ST.onEnd, {
    c1_bessie_jam_done: 'dlg:c1_cornet',
    c1_cornet: 'seriToLeave',
    c1_leave: 'diaryGo:c1|harbor_d02|1920,1580',
    c1_ros_church_short: 'dlg:c1_ros_done',
    c1_ros_church_long: 'dlg:c1_ros_done'
  });
})();

// =============================================================================
// 2장 · 푸른 항구 (재즈·스윙) · 얻는 것: 내 이름을 적는 일   — '1막 장면 단위' 2-1 ~ 2-8
//   선착장 재즈 클럽·악단 연습실·리스닝 바는 파일 끝 registerStoryRooms 에서 실내로 옮겼어요.
//   빌리 홀리데이·엘라 피츠제럴드는 문서대로 '근거 확인 뒤 장면 확대' 전이라 음반으로 듣는 장면만 두었어요.
// =============================================================================
(function registerStoryC2() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES;
  const ST = window.STORY;
  const sc = S && S.harbor_d02;
  if (!sc || !ST) return;

  const LIL = '릴 하딘 ✎';
  const LOUIS = '루이 암스트롱 ✎';
  const STRAY = '빌리 스트레이혼 ✎';
  const DUKE = '듀크 엘링턴 ✎';

  sc.interactables.forEach((it) => {
    if (it.id === 'c2_piano_pier') { it.prompt = '[E] 선착장 피아노 · 릴 하딘'; it.type = 'npc'; }
    if (it.id === 'c2_bandstand') it.prompt = '[E] 밴드스탠드 · 엘링턴 악단 연습';
    if (it.id === 'c2_small_stage') { it.prompt = '[E] 리스닝 바 · 빌리 홀리데이 & 엘라 피츠제럴드 음반'; it.eraTag = '리스닝 바'; }
    if (it.id === 'c2_to_c3') { it.action = 'dialogue'; it.dialogueId = 'c2_leave'; it.prompt = '→ [E] 악보 냄새를 따라 (3장 · 즉흥의 정원)'; it.showIf = 'c2_doorOpen'; }
  });
  sc.npcs.forEach((n) => {
    if (n.id === 'npc_c2_lil') n.dialogueId = 'd02_band';
    if (n.id === 'npc_c2_billie') { n.name = '리스닝 바 축음기'; n.role = '음반'; }
  });
  sc.arrive = { flag: 'c2_arrived', seriTo: { x: 820, y: 1900 }, dialogueId: 'c2_arrive' };
  sc.leavePoint = { x: 1920, y: 2200 };

  Object.assign(ST.sounds, {
    c2_brass_first: { bpm: 112, notes: [[72, 0.5], [74, 0.5], [76, 1], [79, 1], [0, 0.5], [64, 0.5], [67, 0.5], [69, 0.5], [67, 1.5]] },
    c2_sax_first: { bpm: 112, notes: [[60, 0.5], [62, 0.5], [64, 1], [67, 1], [0, 0.5], [76, 0.5], [79, 0.5], [81, 0.5], [79, 1.5]] },
    c2_cornet: { bpm: 96, notes: [[72, 0.5], [76, 0.5], [79, 1], [77, 0.5], [76, 0.5], [72, 1.5]] }
  });

  Object.assign(D, {
    // 2-1 도착 해프닝 ✎
    c2_arrive: [
      { speaker: '세리', portrait: 'seri', text: '(문을 나서자마자 부두의 갈매기를 발견. 컹! 하고 쫓아간다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '세리야, 안 돼! …아, 내 노트!' },
      { speaker: '{player}', portrait: 'heroine', text: '(갈매기 날갯짓에 노트가 펄럭, 악보 한 장이 바람을 타고 날아간다. 선착장 피아노 앞, 어느 피아니스트의 발치에 사뿐.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(먼저 저 악보부터 찾으러 가자. 왼쪽 아래 선착장 피아노.)' }
    ],
    // 2-3 고민 · 릴 ✎
    c2_lil_1: [
      { speaker: LIL, portrait: 'npc', text: '이거, 당신 거죠? 바람이 꽤 세네요.' },
      { speaker: '{player}', portrait: 'heroine', text: '감사합니다…! 저희 강아지가 갈매기를 쫓다가 그만.' },
      { speaker: '{player}', portrait: 'heroine', text: '(지나가던 사람이 "루이 부인, 오늘 연주 몇 시예요?" 하고 묻는다. 피아니스트는 웃으며 손만 흔든다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(보면대 위 그녀의 악보. 맨 위 작곡자 칸에 또박또박 적힌 손글씨, Lil Hardin.)' },
      { speaker: '{player}', portrait: 'heroine', text: '이 곡… 직접 쓰신 거예요?' },
      { speaker: LIL, portrait: 'npc', text: '(잠깐 놀란 얼굴. 그리고 환하게 웃는다.)' },
      { speaker: LIL, portrait: 'npc', text: '거기부터 보는 사람은 처음이네요. 앉아요, 같이 쳐 봐요.', addNote: '2장 푸른 항구: 릴 하딘과 피아노 앞에서 친해졌다. (실제 기록: 루이 암스트롱 핫 파이브의 피아니스트, "Struttin\' with Some Barbecue"의 작곡자로 이름이 남았다. 장면은 ✎ 창작.)' },
      { speaker: LOUIS, portrait: 'npc', text: '(옆에서 코넷을 닦던 남자가 씩 웃더니 한 소절을 불어 준다. 1장에서 들은 바로 그 소리.)', onShow: 'sound:c2_cornet' },
      { speaker: LIL, portrait: 'npc', text: '그런데 부탁 하나만 해도 될까요? 이 편곡 메모, 밴드스탠드의 엘링턴 악단에 좀 전해 줘요.', setFlag: 'c2_memo' }
    ],
    c2_lil_wait: [
      { speaker: LIL, portrait: 'npc', text: '밴드스탠드는 오른쪽 위예요. 북소리 나는 쪽!' }
    ],
    c2_lil_after: [
      { speaker: LIL, portrait: 'npc', text: '또 왔네요! 오늘은 이름 적었어요? (악보 작곡자 칸을 손끝으로 톡톡.)' }
    ],
    // 2-4 작은 부탁 · 엘링턴 악단 ✎
    c2_ell_wait: [
      { speaker: '{player}', portrait: 'heroine', text: '(악단이 연습에 한창이다. 보면대 사이로 끼어들 틈이 없다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(…선착장 쪽 피아니스트라면 이 악단을 알지도 몰라.)' }
    ],
    c2_ell_1: [
      { speaker: '{player}', portrait: 'heroine', text: '(보면대 사이를 조심조심 지나, 연습이 잠깐 멈춘 틈에 메모를 내민다.)' },
      { speaker: DUKE, portrait: 'npc', text: '오, 릴이 보냈군요. 고마워요. 메모는 저 친구한테 주면 돼요.' },
      { speaker: STRAY, portrait: 'npc', text: '(안경 낀 편곡자가 메모를 받아 훑어보더니, 주인의 노트 귀퉁이 멜로디에 눈길을 준다.)' },
      { speaker: STRAY, portrait: 'npc', text: '이건 당신 멜로디예요? 한 줄만 빌려 봐도 될까요?' },
      { speaker: '{player}', portrait: 'heroine', text: '(한 줄 멜로디를 금관과 색소폰 둘로 나눈다고 한다. 앞 구절은 누구에게 맡길까?)', munan: true, choices: [
        { label: '앞 구절은 금관(뮤트 트럼펫)에게', next: 'c2_jam_done', setFlag: 'bar_c2=앞은 금관, 뒤는 색소폰', sound: 'c2_brass_first' },
        { label: '앞 구절은 색소폰에게', next: 'c2_jam_done', setFlag: 'bar_c2=앞은 색소폰, 뒤는 금관', sound: 'c2_sax_first' }
      ] }
    ],
    c2_jam_done: [
      { speaker: '{player}', portrait: 'heroine', text: '(한 사람이 흥얼거린 한 줄이 두 악기군 사이를 오가며 훨씬 넓어진다.)', addNote: '2장: 빌리 스트레이혼과 내 멜로디 한 줄을 금관·색소폰에 나눠 합주했다. (실제 기록: 스트레이혼은 "Take the \'A\' Train"을 쓰고 편곡했다. 장면은 ✎ 창작.)' },
      // 2-6 여운 ✎
      { speaker: STRAY, portrait: 'npc', text: '(편곡자가 악보 맨 위에 작곡자 칸을 따로 비워 두고, 펜을 건넨다.)' },
      { speaker: STRAY, portrait: 'npc', text: '여기, 쓴 사람 이름이요.' },
      { speaker: '{player}', portrait: 'heroine', text: '(펜을 쥔 채 한참 멈춘다. 이름을 적을 만한 곡일까.)', munan: true },
      { speaker: '{player}', portrait: 'heroine', text: '(…작곡: {player}. 처음으로, 내 이름을 적었다.)', onShow: 'barGained:c2', setFlag: 'c2_named', addNote: '「산책」 소절 2: 한 멜로디를 두 악기군이 나눠 부르는 마디. 악보에 처음으로 내 이름을 적었다 (2장 ✎).' },
      { speaker: '세리', portrait: 'seri', text: '(악보 냄새를 킁킁. 그러더니 코를 바닥에 대고 남쪽 계단 쪽으로 쪼르르 간다.)', setFlag: 'c2_doorOpen' }
    ],
    c2_ell_after: [
      { speaker: STRAY, portrait: 'npc', text: '(편곡자가 보면대 너머로 손을 흔든다. 악보 맨 위, 주인 이름이 그대로 있다.)' }
    ],
    // 2-2 · 리스닝 바 (음반으로만)
    c2_listen: [
      { speaker: '{player}', portrait: 'heroine', text: '(작은 리스닝 바. 축음기에서 빌리 홀리데이의 노래가 흘러나온다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(다음 판은 엘라 피츠제럴드. 같은 스윙인데, 숨 쉬는 자리가 전혀 다르다.)' },
      { speaker: '세리', portrait: 'seri', text: '(축음기 나팔 앞에 엎드려, 노래가 끝날 때까지 귀만 쫑긋거린다.)', addNote: '2장: 리스닝 바에서 빌리 홀리데이와 엘라 피츠제럴드의 음반을 들었다.' }
    ],
    // 2-8 떠나기
    c2_leave: [
      { speaker: '세리', portrait: 'seri', text: '(남쪽 계단 아래에서 악보 냄새가 나는 쪽을 보며 꼬리를 흔든다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '이번엔 어디로 가는 거야, 세리야?' }
    ],
    // 숨은 이큐현 · 2장 장면 흥얼거림
    cam001_c2_hum: [
      { speaker: '이큐현', portrait: 'npc', text: '(부두 끝 벤치에서 흥얼흥얼) 친구보다 더~ 누구보다 더~ ♪ …크, 바닷바람 맞으니까 노래가 괜히 애틋해지네.' },
      { speaker: '이큐현', portrait: 'npc', text: '(고개를 돌리다 깜짝 놀라며) 어, 이사님! 세리가 저보다 먼저 알아봤네요. 아, 부두 앞에 세워 둔 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_c2_hummed' },
      { speaker: '{player}', portrait: 'heroine', text: '(…또 그분이다. 노래 흥얼거리시다 들키면 꼭 차 빼러 가시네.)' }
    ]
  });

  ST.diary.c2 = { title: '세리의 산책 일기 · 2장', text: '주인 이름이 종이에 적혔다.\n내 이름은 없었다.\n다음엔 발자국을 찍어야겠다.' };

  Object.assign(ST.route, {
    d02_band: (f) => (!f.c2_memo ? 'c2_lil_1' : !f.c2_named ? 'c2_lil_wait' : 'c2_lil_after'),
    c2_ellington: (f) => (!f.c2_memo ? 'c2_ell_wait' : !f.c2_named ? 'c2_ell_1' : 'c2_ell_after'),
    c2_billie_ella: () => 'c2_listen',
    cam001_c2: (f) => (!f.cam_c2_hummed ? 'cam001_c2_hum' : 'cam001_c2')
  });
  Object.assign(ST.onEnd, {
    c2_jam_done: 'seriToLeave',
    c2_leave: 'diaryGo:c2|ny_street_1959|1750,1260'
  });
})();

// =============================================================================
// 12-14 실내 장면 (Gemini 그림 7장 · assets/story/*.webp 2720×1530)
//   프롤로그 P-6 런던 작은 홀 · 1장 천막 녹음 무대/작은 교회/클럽 무대 뒤 · 2장 선착장 재즈 클럽/엘링턴 악단 연습실/리스닝 바
//   마을 지도의 [E] 지점 → 실내로 들어가고, 인물은 실내로 옮겨요. 실내 출구는 화면 아래 가운데.
// =============================================================================
(function registerStoryRooms() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES;
  const ST = window.STORY;
  if (!S || !ST) return;

  const W = 1376, H = 774;                 // 16:9 실내 (그림 2720×1530 을 맞춰 깔기)
  const EXIT = { x: 688, y: 712 };
  const SPAWN = { x: 688, y: 625 };

  function room(id, o) {
    const outdoor = S[o.from];
    const back = { x: o.door.x, y: Math.min(outdoor.walkBounds.maxY, o.door.y + 120) };
    S[id] = {
      id,
      townId: outdoor.townId,
      title: o.title,
      subtitle: o.subtitle,
      mode: 'indoor-cinematic',
      cameraZoom: 1.2,
      worldWidth: W,
      worldHeight: H,
      bgImage: `assets/story/${id}.webp`,
      lighting: o.light || 'cozy-night',
      depth: Object.assign({ horizon: 300, refY: 580, refH: 180, baseH: 135 }, o.depth || {}),
      architecture: { style: 'story-room', floorColor: '#5a4030', wallColor: '#3a2c28', furniture: [] },
      spawn: { x: SPAWN.x, y: SPAWN.y },
      seriSpawn: { x: SPAWN.x - 90, y: SPAWN.y + 15 },
      walkBounds: { minX: 150, maxX: 1230, minY: o.minY || 520, maxY: 705 },
      obstacles: o.obstacles || [],
      interactables: (o.items || []).concat([
        { id: `${id}_exit`, type: 'door', x: EXIT.x, y: EXIT.y, radius: 75, prompt: `↓ [E] ${o.exitLabel}`, action: 'transition', targetScene: o.from, targetSpawn: back, highlightColor: '#ffe8a3' }
      ]),
      clues: [],
      npcs: o.npcs || []
    };
    return { id, spawn: { x: SPAWN.x, y: SPAWN.y } };
  }
  // 마을 지도의 인물을 실내로 옮기기 (같은 id → 같은 그림)
  function moveNpc(scene, npcId, x, y) {
    const i = scene.npcs.findIndex((n) => n.id === npcId);
    if (i < 0) return null;
    const n = scene.npcs.splice(i, 1)[0];
    return Object.assign({}, n, { x, y, speed: 0, waypoints: [{ x, y }] });
  }
  function toRoom(scene, itId, target, prompt, extra) {
    const it = scene.interactables.find((v) => v.id === itId);
    if (!it) return;
    delete it.dialogueId;
    Object.assign(it, { type: 'door', action: 'transition', targetScene: target.id, targetSpawn: target.spawn, prompt }, extra || {});
  }

  // ── 프롤로그 P-6 · 1967 런던 작은 홀 ─────────────────────────────────
  const lon = S.p_london_1967;
  if (lon) {
    const hall = room('p6_london_hall', {
      from: 'p_london_1967', door: { x: 3040, y: 900 },
      depth: { refH: 240 }, title: '1967 · 런던 작은 홀', subtitle: '프롤로그 · 비 오는 밤, 업라이트 피아노',
      exitLabel: '비 오는 거리로 나가기',
      items: [
        { id: 'p6_piano', type: 'instrument', x: 300, y: 600, radius: 120, prompt: '[E] 업라이트 피아노 곁으로', action: 'dialogue', dialogueId: 'p6_hall', showIf: 'p_toHall', hideIf: 'p_jammed', highlightColor: '#ffd27d' },
        { id: 'p6_piano_free', type: 'instrument', x: 300, y: 600, radius: 120, prompt: '[E] 피아노 치기', action: 'synth', synthMode: 'free', showIf: 'p_jammed', highlightColor: '#ffd27d' }
      ],
      npcs: [
        { id: 'npc_p0_reggie', name: '레지널드 드와이트', role: '피아노 · 1967 런던 ✎', color: '#6b5a8e', x: 440, y: 590, speed: 0, waypoints: [{ x: 440, y: 590 }], bubble: '♪', dialogueId: 'p6_reggie' }
      ]
    });
    toRoom(lon, 'p6_hall', hall, '→ [E] 작은 홀 들어가기 (피아노 소리)', { hideIf: 'p_gotRecord' });
    D.p6_reggie_after = [
      { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '(건반 위에 손을 올린 채, 아까 붙인 멜로디를 작게 다시 쳐 본다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(레코드를 세리한테 보여 줘야지. 밖으로 나가 보자.)' }
    ];
    ST.route.p6_reggie = (f) => (!f.p_jammed ? 'p6_hall' : 'p6_reggie_after');
    D.p6_hall[0].text = '(비를 피해 들어온 작은 홀. 창밖으로 빨간 이층버스가 지나가고, 구석엔 낡은 업라이트 피아노가 있다.)';
    ST.onEnd.p6_hum = 'toast:홀 밖으로 나가 세리에게 레코드를 보여 주세요.';
  }

  // ── 1장 · 뿌리의 교차로 ─────────────────────────────────────────────
  const c1 = S.roots_d01;
  if (c1) {
    const bessie = moveNpc(c1, 'npc_c1_bessie', 560, 585);
    const rosetta = moveNpc(c1, 'npc_c1_rosetta', 760, 575);
    const bigmama = moveNpc(c1, 'npc_c1_bigmama', 930, 600);
    const tent = room('c1_recording_tent', {
      from: 'roots_d01', door: { x: 820, y: 1460 },
      title: '천막 녹음 무대', subtitle: '1장 · 1920년대 · 황동 녹음 나팔',
      exitLabel: '뿌리의 교차로로 나가기', light: 'golden-afternoon',
      items: [{ id: 'c1r_bessie', type: 'npc', x: 560, y: 585, radius: 120, prompt: '[E] 베시 스미스', action: 'dialogue', dialogueId: 'd01_singer', highlightColor: '#ffd27d' }],
      npcs: bessie ? [bessie] : []
    });
    const church = room('c1_small_church', {
      from: 'roots_d01', door: { x: 1020, y: 760 },
      depth: { refH: 175 }, title: '작은 교회', subtitle: '1장 · 돌벽 가스펠 교회 · 스테인드글라스 햇살',
      exitLabel: '뿌리의 교차로로 나가기', light: 'golden-afternoon',
      obstacles: [
        { x: 0, y: 510, w: 480, h: 264 },
        { x: 896, y: 510, w: 480, h: 264 }
      ],
      items: [{ id: 'c1r_rosetta', type: 'npc', x: 760, y: 575, radius: 120, prompt: '[E] 시스터 로제타 사프', action: 'dialogue', dialogueId: 'c1_rosetta', highlightColor: '#a8d5ff' }],
      npcs: rosetta ? [rosetta] : []
    });
    const club = room('c1_club_backstage', {
      from: 'roots_d01', door: { x: 2880, y: 960 },
      depth: { refH: 290 }, title: '블루스 클럽 무대 뒤', subtitle: '1장 · 붉은 벽돌 · 전구 거울 · 벨벳 커튼',
      exitLabel: '뿌리의 교차로로 나가기',
      items: [
        { id: 'c1r_bigmama', type: 'npc', x: 930, y: 600, radius: 120, prompt: '[E] 빅 마마 손턴', action: 'dialogue', dialogueId: 'c1_bigmama', highlightColor: '#f4a261' },
        { id: 'c1_ros_club', type: 'object', x: 1080, y: 600, radius: 120, prompt: '[E] 커튼 너머 무대에 악보·피크 놓기', action: 'dialogue', dialogueId: 'c1_ros_club', showIf: 'c1_ros_carry', hideIf: 'c1_ros_club', highlightColor: '#a8d5ff' }
      ],
      npcs: bigmama ? [bigmama] : []
    });
    // 지도 위 클럽 앞 '악보 놓기' 는 실내로 옮겼으니 빼기
    c1.interactables = c1.interactables.filter((it) => it.id !== 'c1_ros_club');
    toRoom(c1, 'c1_wagon_stage', tent, '[E] 천막 녹음 무대 들어가기 · 베시 스미스');
    toRoom(c1, 'c1_chapel_inn', church, '[E] 작은 교회 들어가기 · 시스터 로제타 사프', { type: 'era_door' });
    toRoom(c1, 'c1_electric_club', club, '[E] 클럽 무대 뒤로 · 빅 마마 손턴', { type: 'era_door' });
  }

  // ── 2장 · 푸른 항구 ────────────────────────────────────────────────
  const c2 = S.harbor_d02;
  if (c2) {
    const lil = moveNpc(c2, 'npc_c2_lil', 420, 600);
    const duke = moveNpc(c2, 'npc_c2_ellington', 820, 590);
    moveNpc(c2, 'npc_c2_billie', 0, 0); // 축음기는 실내 물건으로
    const pier = room('c2_pier_club', {
      from: 'harbor_d02', door: { x: 640, y: 1860 },
      depth: { refH: 245 }, title: '선착장 재즈 클럽', subtitle: '2장 · 그랜드 피아노 · 석양의 항구',
      exitLabel: '푸른 항구로 나가기',
      items: [{ id: 'c2r_lil', type: 'npc', x: 420, y: 600, radius: 125, prompt: '[E] 피아노 앞 · 릴 하딘', action: 'dialogue', dialogueId: 'd02_band', highlightColor: '#ffd27d' }],
      npcs: lil ? [lil] : []
    });
    const ell = room('c2_ellington_hall', {
      from: 'harbor_d02', door: { x: 3120, y: 620 },
      depth: { refH: 260 }, title: '엘링턴 악단 연습실', subtitle: '2장 · 반원형 보면대 · 블랙 그랜드 피아노',
      exitLabel: '푸른 항구로 나가기', light: 'golden-afternoon',
      items: [{ id: 'c2r_duke', type: 'npc', x: 820, y: 590, radius: 125, prompt: '[E] 듀크 엘링턴 & 빌리 스트레이혼', action: 'dialogue', dialogueId: 'c2_ellington', highlightColor: '#90dbf4' }],
      npcs: duke ? [duke] : []
    });
    const bar = room('c2_listening_bar', {
      from: 'harbor_d02', door: { x: 3320, y: 1620 },
      depth: { refH: 235 }, title: '항구 리스닝 바', subtitle: '2장 · 나팔 축음기 · 78회전 음반장',
      exitLabel: '푸른 항구로 나가기',
      items: [{ id: 'c2r_phono', type: 'object', x: 660, y: 570, radius: 125, prompt: '[E] 축음기 · 빌리 홀리데이 & 엘라 피츠제럴드 음반', action: 'dialogue', dialogueId: 'c2_billie_ella', highlightColor: '#f4a261' }]
    });
    toRoom(c2, 'c2_piano_pier', pier, '[E] 선착장 재즈 클럽 들어가기 · 릴 하딘');
    toRoom(c2, 'c2_bandstand', ell, '[E] 엘링턴 악단 연습실 들어가기');
    toRoom(c2, 'c2_small_stage', bar, '[E] 리스닝 바 들어가기 · 축음기', { type: 'era_door' });
  }
})();
