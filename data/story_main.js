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
//  - 「안녕, 파랑」 네 마디 선율과 허밍 세 가지는 임시 소리예요. 다현님 곡으로 바꾸면 STORY.sounds 만 고치면 돼요.

(function registerStoryMain() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES || (window.GAME_DIALOGUES = {});
  if (!S) return;

  // ── 0. 「안녕, 파랑」 소절 노트: 11칸 (프롤로그 1 + 마을 10) ─────────────────────
  //    소절을 얻으면 flags['bar_<칸 id>'] = 고른 색 이름 (저장 파일에 그대로 남음)
  const BARS = [
    { id: 'p0', chapter: '프롤로그', name: '남의 가사 위 첫 멜로디' },
    { id: 'c1', chapter: '1장', name: '쉼표 있는 블루스' },
    { id: 'c2', chapter: '2장', name: '두 악기군이 나눈 멜로디' },
    { id: 'c3', chapter: '3장', name: '첫 즉흥' },
    { id: 'c4', chapter: '4장', name: '후렴' },
    { id: 'c5', chapter: '5장', name: '가사 한 줄' },
    { id: 'c6', chapter: '6장', name: '끝까지 친 마디' },
    { id: 'c7', chapter: '7장', name: '쉼표와 드롭' },
    { id: 'c8', chapter: '8장', name: '신스 리듬과 프레이즈' },
    { id: 'c9', chapter: '9장', name: '이어 붙인 브레이크' },
    { id: 'c10', chapter: '10장', name: '나만의 그루브' }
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
      { id: 'p2_owner', type: 'npc', x: 545, y: 605, radius: 110, prompt: '🐾 [E] 주인 깨우기', action: 'dialogue', dialogueId: 'p2_owner', showIf: 'p_asleep', hideIf: 'p_played', seriOnly: true, highlightColor: '#ffd27d' },
      { id: 'p2_leash', type: 'object', x: 1085, y: 520, radius: 105, prompt: '🐾 [E] 현관 빨간 리드줄 물기', action: 'dialogue', dialogueId: 'p2_leash_pick', showIf: 'p_asleep', hideIf: 'p2_hasLeash', seriOnly: true, highlightColor: '#ff9e8a' },
      { id: 'p2_keyboard', type: 'object', x: 415, y: 565, radius: 105, prompt: '🐾 [E] 책상 위로 폴짝!', action: 'dialogue', dialogueId: 'p2_keyboard', showIf: 'p_tried', hideIf: 'p_played', seriOnly: true, highlightColor: '#ffe8a3' }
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
      { id: 'p3_laptop', type: 'object', x: 490, y: 740, radius: 140, prompt: '[E] 노트북 보기', action: 'dialogue', dialogueId: 'p3_laptop', highlightColor: '#ffd27d' },
      { id: 'p3_piano', type: 'instrument', x: 990, y: 640, radius: 110, prompt: '[E] 피아노 치기', action: 'synth', synthMode: 'free', highlightColor: '#ffd27d' },
      { id: 'p3_door', type: 'door', x: 1430, y: 650, radius: 120, prompt: '→ [E] 문 밖으로 (1967 · 런던)', action: 'transition', targetScene: 'p_london_1967', targetSpawn: { x: 1960, y: 1650 }, highlightColor: '#ffe8a3' }
    ],
    clues: [],
    npcs: []
  };

  // ── 5. P-4 ~ P-7 · 1967 런던 비 오는 거리 ──────────────────────────────
  //    그림 1672×941 을 2.5배(4180×2352)로 깔고, 인물은 이 장면에서만 0.62배로 그려요.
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
    bgImage: 'assets/story/london1967_rain_A.webp?v=3',
    lighting: 'cozy-night',
    spriteScale: 0.62,
    spawn: { x: 1960, y: 1650 },
    seriSpawn: { x: 1880, y: 1670 },
    walkBounds: { minX: 120, maxX: 4080, minY: 480, maxY: 2260 },
    obstacles: [],
    interactables: [
      { id: 'p6_hall', type: 'door', x: 3490, y: 955, radius: 145, prompt: '→ [E] 작은 홀 (피아노 소리)', action: 'dialogue', dialogueId: 'p6_hall', showIf: 'p_toHall', hideIf: 'p_jammed', highlightColor: '#ffe8a3' },
      { id: 'p7_record', type: 'object', x: 3305, y: 1045, radius: 145, prompt: '[E] 낡은 레코드에 세리 코 대기', action: 'dialogue', dialogueId: 'p7_record', showIf: 'p_gotRecord', hideIf: 'p_doorOpen', highlightColor: '#ffd27d' },
      { id: 'p7_door', type: 'door', x: 3885, y: 940, radius: 145, transitKind: 'portal', unlockFlag: 'p_doorOpen', lockedPrompt: '🔒 [E] 굳게 닫힌 낡은 문', openPrompt: '🌀 [E] 열린 빛의 문 너머로 (1장 · 뿌리의 교차로)', prompt: '🔒 [E] 굳게 닫힌 낡은 문', action: 'dialogue', dialogueId: 'p7_door_gate', highlightColor: '#ffe8a3' }
    ],
    clues: [],
    npcs: [
      { id: 'npc_p0_reggie', name: '레지널드 드와이트', role: '피아노 · 1967 런던 ✎', color: '#6b5a8e', x: 2050, y: 1505, speed: 0, waypoints: [{ x: 2050, y: 1505 }], bubble: '…', dialogueId: 'p4_reggie' }
    ],
    // P-5 추격전: 세리가 봉투를 물고 달리는 길 (실제 도로 위 세 지점)
    chase: [{ x: 1120, y: 1220 }, { x: 2050, y: 1860 }, { x: 2760, y: 1320 }]
  };

  // NPC 그림: 408 명부의 엘튼 존(S008) 그림을 청년 시절 자리에도 씀
  window.MOTION_SPRITES = window.MOTION_SPRITES || {};
  window.MOTION_SPRITES.npcs = window.MOTION_SPRITES.npcs || {};
  window.MOTION_SPRITES.npcs.npc_p0_reggie = { src: 'assets/npcs/gallery/S008.png', height: 186 };

  // ── 6. 대화 ─────────────────────────────────────────────────────────────
  const R = '레지널드 드와이트 ✎';
  Object.assign(D, {
    // P-1 작업실, 밤 11시 40분
    p1_intro: [
      { speaker: '{player}', portrait: 'heroine', text: '(밤 11시 40분. 노트북에 파일 하나가 열려 있다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '「안녕, 파랑_최종_진짜최종_v7」… 오늘은 끝낼 수 있을까.' },
      { speaker: '세리', portrait: 'seri', text: '(방석에서 고개를 든다. 현관을 한 번, 주인을 한 번. 산책 시간이 한참 지났다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '조금만 기다려, 세리야. 이것만 보고.' }
    ],
    p1_laptop: [
      { speaker: '{player}', portrait: 'heroine', text: '(「안녕, 파랑_최종_진짜최종_v7」. 열까, 말까.)', choices: [{ label: '파일 열기', next: 'p1_open' }, { label: '그냥 닫아 두기', next: 'p1_close' }] }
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
      { speaker: '{player}', portrait: 'heroine', text: '(노트북 옆에 엎드린 주인이 금세 새근새근 잠든다.)', setFlag: 'p_asleep', addNote: '프롤로그: 「안녕, 파랑」 네 마디만 남은 밤, 주인이 책상에 엎드려 잠들었다.' }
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
    p2_leash_pick: [
      { speaker: '세리', portrait: 'seri', text: '(현관 고리에 걸려 있던 빨간 리드줄을 앙— 하고 야무지게 입에 물었다!)', setFlag: 'p2_hasLeash', onShow: 'toast:🐾 빨간 리드줄을 물었어요! 잠든 주인에게 가져가 [E]를 눌러 보세요.' }
    ],
    p2_leash: [
      { speaker: '세리', portrait: 'seri', text: '(빨간 리드줄을 입에 문 채 총총 달려와, 잠든 주인 팔 옆 책상 위에 툭 내려놓는다.)' },
      { speaker: '세리', portrait: 'seri', text: '(산책 가자는 눈빛으로 빤히 바라보며 꼬리를 살짝 흔들어 보지만…)' },
      { speaker: '{player}', portrait: 'heroine', text: '(새근… 새근… 미동도 없다.)' },
      { speaker: '세리', portrait: 'seri', text: '🐾 …실패. (빨간 리드줄만 책상 위에 덩그러니 남았다. 낑…)', setFlag: 'p_tried' }
    ],
    p2_keyboard: [
      { speaker: '세리', portrait: 'seri', text: '(마지막 방법. 책상 위로 폴짝—!)' },
      { speaker: '세리', portrait: 'seri', text: '(앞발이 건반을 밟고 미끄러지다… 노트북 재생 버튼을 꾹.)', onShow: 'playSanchaek4' },
      { speaker: '{player}', portrait: 'heroine', text: '(「안녕, 파랑」 네 마디가 흘러나온다. 그리고… 뚝. 그 뒤는 아무 소리도 없다.)' },
      { speaker: '세리', portrait: 'seri', text: '(고개를 갸웃. 노래가 끝나지 않았다.)' },
      { speaker: '세리', portrait: 'seri', text: '(그때 노트북 화면이 반짝— 방 안이 하얗게 번진다.)', onShow: 'playSeriPortalChime', setFlag: 'p_played', addNote: '프롤로그: 세리가 노트북 재생 버튼을 눌렀다. 「안녕, 파랑」 네 마디가 끊긴 자리에서 화면이 빛났다.' }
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
      { speaker: '{player}', portrait: 'heroine', text: '여기요, 봉투. 세리가 물고 달리는 바람에 귀퉁이가 조금 젖어서… 정말 죄송해요.' },
      { speaker: R, portrait: 'npc', text: '아, 살았다…! 다행히 안쪽 종이는 멀쩡하네요. 찾아 줘서 고마워요.' },
      { speaker: R, portrait: 'npc', text: '(청년이 젖은 봉투를 닦아 내며 첫 장을 펼친다. 맨 위에 적힌 작사가의 이름, 버니 토핀.)' },
      { speaker: R, portrait: 'npc', text: '(그때 빗줄기가 후두둑 굵어진다. 세리가 젖은 털을 부르르 턴다.)' },
      { speaker: R, portrait: 'npc', text: '어, 비가 갑자기 더 쏟아지네요. 강아지도 다 젖었는데… 길 건너에 잠깐 비 피할 수 있는 작은 홀이 있어요.' },
      { speaker: R, portrait: 'npc', text: '수건도 있고, 마침 안에 낡은 피아노도 하나 있거든요. 이 가사 첫 줄 보니까 갑자기 코드라도 짚어 보고 싶어져서요. 같이 들어가서 비 좀 말리고 갈래요?' },
      { speaker: '{player}', portrait: 'heroine', text: '(빗줄기도 거세졌고 세리도 젖었으니 잠깐 비만 피하자. 오른쪽 위 불 켜진 작은 홀로 가 보자.)', setFlag: 'p_toHall' }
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
        { label: '한 박 쉬고 엇박으로 들어가는 허밍', next: 'p6_hum', setFlag: 'bar_p0=한 박 쉬고 엇박 허밍', sound: 'hum_rest' }
      ] }
    ],
    p6_hum: [
      { speaker: R, portrait: 'npc', text: '(허밍이 피아노에 겹친다. 청년이 고개를 끄덕이며 그 음을 받아 다음 마디를 이어 친다.)' },
      { speaker: R, portrait: 'npc', text: '어, 그거 좋은데요? 한 번 더요!' },
      { speaker: '{player}', portrait: 'heroine', text: '(가사는 남이 쓰고, 멜로디는 둘이 붙이고. 혼자 다 잘하지 않아도… 되는구나.)', onShow: 'barGained:p0', setFlag: 'p_jammed', addNote: '「안녕, 파랑」 소절 0: 남이 쓴 가사 위에 둘이 붙인 첫 멜로디 한 마디 (✎ 1967 런던 작은 홀).' },
      { speaker: R, portrait: 'npc', text: '(청년이 가방을 뒤적이더니 낡은 78회전 레코드 한 장을 꺼내 건넨다. 베시 스미스 & 루이 암스트롱, "St. Louis Blues".)' },
      { speaker: R, portrait: 'npc', text: '사실 저도 원래 블루스 밴드에서 피아노 치며 시작했거든요. 곡이 안 풀리거나 오디션 떨어질 때마다, 대중음악의 맨 처음 뿌리인 이 1920년대 블루스 판을 꺼내 들어요.' },
      { speaker: R, portrait: 'npc', text: '요즘 런던 밴드들도 결국 다 이 뿌리에서 갈라져 나왔으니까요. 오늘 덕분에 다시 해 볼 용기가 났어요. 이 레코드, 당신한테 드릴게요. 막힐 때 처음 뿌리부터 들어 봐요.' },
      { speaker: '{player}', portrait: 'heroine', text: '소중한 판을 저한테요? …고마워요, 정말로.', setFlag: 'p_gotRecord' },
      { speaker: '{player}', portrait: 'heroine', text: '(레지널드 드와이트. 블루스 밴드 피아니스트였던 이 청년을, 몇 년 뒤 세상은 엘튼 존이라고 부르게 된다.)' }
    ],
    // P-7 문 ✎
    p7_record: [
      { speaker: '세리', portrait: 'seri', text: '(레코드에 코를 대고 킁킁— 꼬리가 점점 빨라진다.)', onShow: 'playStLouis' },
      { speaker: '{player}', portrait: 'heroine', text: '(레코드에서 1920년대 코넷 소리가 흘러나오자, 아까까지 빗속에 굳게 닫혀 있던 광장 끝 낡은 문이 스르르 열린다!)' },
      { speaker: '{player}', portrait: 'heroine', text: '어…? 작업실로 돌아가던 문은 아까 없어졌는데, 대신 저 낡은 문이 열렸어…?' },
      { speaker: '세리', portrait: 'seri', text: '(열린 문 너머를 뚫어져라 보더니, 문 앞까지 총총 달려가 꼬리를 붕붕 흔들며 주인을 돌아본다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '잠깐, 세리야! 거기 우리 집 아니잖아…! …하, 그렇다고 이 빗속에 가만히 서 있을 수도 없고. 대체 저 문 너머에 뭐가 있는 거야?', setFlag: 'p_doorOpen', onShow: 'toast:🔓 광장 끝 낡은 문이 열렸어요! 세리가 기다리는 문 앞으로 가 보세요.', addNote: '프롤로그 끝: 레코드의 코넷 소리에 광장 끝 낡은 문이 열렸다. 돌아갈 문은 보이지 않고, 세리가 문 앞에서 자꾸 들어가자고 보챈다.' }
    ],
    p7_door_locked: [
      { speaker: '{player}', portrait: 'heroine', text: '(빗속에 덩그러니 서 있는 낡은 아치형 문… 아무리 밀어도 꿈쩍도 안 하네. 집으로 돌아가는 문은 아닌 것 같은데, 대체 어디로 통하는 문일까?)' },
      { speaker: '세리', portrait: 'seri', text: '(문 틈새 냄새를 맡아 보더니 고개를 갸웃하고 거리 쪽을 돌아본다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(먼저 이 런던 거리에서 할 일을 끝내고 다시 와 보자.)' }
    ],
    p7_door_confirm: [
      { speaker: '{player}', portrait: 'heroine', text: '(돌아갈 문은 안 보이고, 세리는 열린 문 안쪽만 보며 당장이라도 뛰어들 기세다. …어차피 여기 남아 있어도 방법이 없는데, 세리야 네가 아는 데가 있는 거니?)', choices: [
        { label: '🌀 세리를 따라 열린 문 너머로 가 본다 (1장)', next: 'p7_door_go' },
        { label: '잠깐, 비 오는 런던 거리를 조금만 더 둘러본다', next: 'p7_door_stay' }
      ] }
    ],
    p7_door_go: [
      { speaker: '세리', portrait: 'seri', text: '(기다렸다는 듯 꼬리를 힘차게 흔들며 열린 문 안으로 냅다 폴짝 뛰어들어 버린다! 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '야, 세리야!! 거기 우리 집 아니라고— 잠깐, 같이 가!!' }
    ],
    p7_door_stay: [
      { speaker: '{player}', portrait: 'heroine', text: '(세리야 잠깐만 기다려, 조금만 더 둘러보고 가자.)' }
    ]
  });

  // 같은 인물이라도 이야기 진행에 따라 다른 대화로 (flags 기준)
  window.STORY.route = {
    d00_intro: () => 'p1_intro',
    d00_laptop: () => 'p1_laptop',
    p2_owner: (f) => (f.p2_hasLeash ? 'p2_leash' : 'p2_owner'),
    p7_door_gate: (f) => (f.p_doorOpen ? 'p7_door_confirm' : 'p7_door_locked'),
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
    p2_leash: 'clearLeash',
    p2_keyboard: 'gotoStudio1967',
    p4_reggie: 'startChase',
    p7_record: 'diary:p0',
    p7_door_go: 'goScene:roots_d01|1880,1520'
  };
})();

// =============================================================================
// 1장 · 뿌리의 교차로 (1920~50년대 · 블루스 · 가스펠 · R&B) · 얻는 것: 쉼과 자기 이름
//   왕초보 눈높이 음악사 학습 + 아티스트 고민 공유형 세분화 퀘스트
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

  sc.interactables.forEach((it) => {
    if (it.id === 'c1_wagon_stage') it.prompt = '[E] 천막 녹음 무대 · 베시 스미스';
    if (it.id === 'c1_chapel_inn') { it.prompt = '[E] 작은 교회 · 시스터 로제타 사프'; it.eraTag = '작은 교회 · 가스펠'; }
    if (it.id === 'c1_electric_club') { it.prompt = '[E] 클럽 무대 뒤 · 빅 마마 손턴'; it.eraTag = '블루스 클럽'; }
    if (it.id === 'c1_to_c2') {
      it.action = 'dialogue'; it.dialogueId = 'c1_gate';
      it.transitKind = 'train'; it.unlockFlag = 'c1_doorOpen';
      it.lockedPrompt = '🔒 [E] 잠긴 미시시피 기차역 개찰구';
      it.openPrompt = '🚂 [E] 열린 미시시피 기차역 (2장 · 푸른 항구행)';
      it.prompt = it.lockedPrompt; delete it.showIf;
    }
  });
  sc.interactables.push(
    { id: 'c1_ros_club', type: 'object', x: 2700, y: 1040, radius: 130, prompt: '[E] 클럽 무대에 악보·피크 놓기', action: 'dialogue', dialogueId: 'c1_ros_club', showIf: 'c1_ros_carry', hideIf: 'c1_ros_club', highlightColor: '#a8d5ff' }
  );
  sc.npcs.forEach((n) => { if (n.id === 'npc_c1_stroll') n.dialogueId = 'c1_stroll'; });
  sc.arrive = { flag: 'c1_arrived', seriTo: { x: 900, y: 1500 }, dialogueId: 'c1_arrive' };
  sc.leavePoint = { x: 3440, y: 1440 };

  Object.assign(ST.sounds, {
    c1_rest_half: { bpm: 76, notes: [[67, 1], [70, 1], [72, 2], [0, 0.5], [74, 0.5], [72, 1]] },
    c1_rest_one: { bpm: 76, notes: [[67, 1], [70, 1], [72, 2], [0, 1], [74, 0.5], [72, 1]] },
    c1_rest_two: { bpm: 76, notes: [[67, 1], [70, 1], [72, 2], [0, 2], [74, 0.5], [72, 1.5]] },
    c1_fill: { bpm: 120, notes: [[67, 0.5], [70, 0.5], [72, 0.5], [74, 0.5], [72, 0.5], [70, 0.5], [67, 0.5], [65, 0.5], [67, 0.5], [70, 0.5], [72, 1]] }
  });

  Object.assign(D, {
    // 1-1 도착 해프닝 ✎
    c1_arrive: [
      { speaker: '세리', portrait: 'seri', text: '(문을 나서자마자 쌩— 천막 녹음 무대 쪽으로 달려가 커다란 금속 깔때기 앞을 킁킁거린다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(쿵! 받침대가 흔들리고, 방금까지 천막을 쩌렁쩌렁 울리던 노래가 뚝 멈췄다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '죄, 죄송합니다! 세리야, 이리 와!' },
      { speaker: BESSIE, portrait: 'npc', text: '이봐! 지금 한 번에 쭉 녹음하는 중이라고! …하하, 강아지가 참 당차네.' },
      { speaker: BESSIE, portrait: 'npc', text: '(노래하던 가수가 허리에 손을 얹고 웃는다. 런던에서 받은 레코드 표지 속 그 얼굴— 베시 스미스다.)', addNote: '1장 뿌리의 교차로 도착: 1920년대 천막 녹음 무대에서 베시 스미스를 만났다.' },
      { speaker: '{player}', portrait: 'heroine', text: '(블루스의 베시 스미스, 작은 교회의 시스터 로제타 사프, 클럽 무대 뒤의 빅 마마 손턴… 세 사람을 다 만나면 오늘날 대중음악이 어디서 시작됐는지 알 수 있을 것 같아.)' }
    ],
    c1_stroll: [
      { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '(기타 줄을 고르던 주민이 세리를 보고 씩 웃더니, 애절하게 음을 살짝 끌어내리며 한 소절을 튕겨 준다.)' }
    ],

    // 1-2 베시 스미스 1단계: 블루스의 탄생·유행·마이크 없던 시절의 녹음
    c1_bessie_1: [
      { speaker: '{player}', portrait: 'heroine', text: '아까는 정말 죄송했어요! 그런데 무대 앞에 있는 저 커다란 금속 깔때기는 뭐예요? 마이크가 안 보여요.' },
      { speaker: BESSIE, portrait: 'npc', recordId: 'st_louis_blues', text: '마이크? 얘야, 지금은 1920년대 초반이야. 아직 전기 마이크가 흔하지 않거든.' },
      { speaker: BESSIE, portrait: 'npc', text: '저 커다란 나팔 모양 깔때기 앞에 얼굴을 바짝 대고 온 힘으로 노래하면, 내 목소리 울림이 그대로 바늘을 떨어서 레코드판에 새겨지는 거야. 볼륨을 키울 수가 없으니 목소리가 작으면 아예 녹음이 안 돼.' },
      { speaker: '{player}', portrait: 'heroine', text: '와… 그래서 아까 천막 밖까지 그렇게 쩌렁쩌렁 울리셨구나! 그런데 사람들이 부르는 ‘블루스’는 원래 어떤 노래예요?' },
      { speaker: BESSIE, portrait: 'npc', recordId: 'st_louis_blues', text: '원래 미국 남부 농장에서 일하던 흑인 노동자들이 고단한 하루랑 서러운 마음을 달래며 흥얼거리던 노래지. 말 그대로 ‘우울하고 애절한 마음(Blue)’을 털어놓는 거야.' },
      { speaker: BESSIE, portrait: 'npc', text: '요즘은 남부 사람들이 일자리를 찾아 북부 대도시로 엄청 몰려오잖아. 고향 그리워하는 사람들이 레코드판으로 내 노래를 사 듣기 시작하면서 블루스가 전국적으로 대유행이 된 거지.' },
      { speaker: '{player}', portrait: 'heroine', text: '(그래서 사람들이 베시 스미스를 ‘블루스의 여제’라고 부르는구나. 마이크도 없던 시절, 압도적인 목소리로 시골 노동요를 전국적인 인기 음악으로 끌어올린 가수!)' },
      { speaker: BESSIE, portrait: 'npc', text: '근데 얘야, 나한테 요즘 고민이 하나 있어. 목소리가 크다고 다 좋은 블루스가 아니거든. 감정이 듣는 사람 가슴에 콱 박히게 하려면 어떻게 해야 할까?', choices: [
        { label: '빈틈없이 반주를 꽉 채워 화려하게 들려준다', next: 'c1_bessie_1_a' },
        { label: '노래 뒤에 쉼표와 여백을 남겨 여운을 준다', next: 'c1_bessie_1_b' }
      ] }
    ],
    c1_bessie_1_a: [
      { speaker: BESSIE, portrait: 'npc', text: '하하, 처음엔 다 그렇게 생각하지! 근데 진짜 그런지 오른쪽 피아노 앞에 앉아서 직접 쳐 보면서 느껴 볼래? 준비되면 피아노 앞에 앉거나 다시 말 걸어 줘.', setFlag: 'c1_bessie_step1', onShow: 'studyUnlocked:study_c1_blues_origin', addNote: '1장(1/3): 베시 스미스에게 블루스가 남부 흑인 노동자들의 설움에서 시작해 1920년대 레코드로 대유행한 배경과, 마이크 없던 시절의 녹음 방식을 들었다.' }
    ],
    c1_bessie_1_b: [
      { speaker: BESSIE, portrait: 'npc', text: '오호, 눈치가 빠른데? 맞아, 여운이 있어야 듣는 사람도 자기 얘기를 떠올리지. 자, 이번엔 오른쪽 피아노 앞에 앉아서 직접 맞춰 보자! 준비되면 피아노 앞에 앉거나 다시 말 걸어 줘.', setFlag: 'c1_bessie_step1', onShow: 'studyUnlocked:study_c1_blues_origin', addNote: '1장(1/3): 베시 스미스에게 블루스가 남부 흑인 노동자들의 설움에서 시작해 1920년대 레코드로 대유행한 배경과, 마이크 없던 시절의 녹음 방식을 들었다.' }
    ],

    // 1-3 베시 스미스 2단계: 블루스 구조(같은 말 두 번+결론) · 주고받기 · 블루노트 고민
    c1_bessie_2: [
      { speaker: '{player}', portrait: 'heroine', text: '준비됐어요! 제가 사과하는 뜻으로 피아노 반주를 열심히 쳐 볼게요.' },
      { speaker: BESSIE, portrait: 'npc', text: '좋아, 어디 시원하게 한번 쳐 봐!' },
      { speaker: '{player}', portrait: 'heroine', text: '(신이 나서 노래가 끝날 때마다 음을 촤르르 채워 넣는다. 빈틈이 하나도 없게!)', onShow: 'sound:c1_fill' },
      { speaker: BESSIE, portrait: 'npc', text: '(베시가 웃으며 손바닥을 들어 올린다.) 잠깐, 잠깐! 나도 숨 좀 돌리고 가자고!' },
      { speaker: BESSIE, portrait: 'npc', recordId: 'st_louis_blues', text: '블루스 가사 잘 들어 봐. “세인트 루이스가 싫어, 해가 지는 게 싫어” — 같은 말을 두 번 반복하고, 마지막 세 번째 줄에서 “내 사랑이 이 마을을 떠났거든” 하고 결론을 맺지.' },
      { speaker: BESSIE, portrait: 'npc', text: '사람이 하소연할 때도 진짜 속상한 말은 두 번씩 되뇌잖아? 그래서 한 줄 부르고 나면 뒤에 자연스럽게 쉼표가 생겨. 바로 그 쉼표 자리에 피아노나 코넷이 “맞아, 그렇지” 하고 짧게 대답해 주는 거야. 이게 12마디 블루스의 AAB 형식이야.' },
      { speaker: '{player}', portrait: 'heroine', text: '아! 노래가 먼저 말 걸고, 쉬는 틈에 악기가 대답하는 거군요! 그런데 아까 음을 살짝 아래로 미끄러뜨려 부르시던 건 왜 그렇게 슬프게 들려요?' },
      { speaker: BESSIE, portrait: 'npc', text: '하하, 귀가 밝네! 반듯한 동요처럼 딱딱 맞춰 부르면 남 얘기 같잖아. 음을 살짝 반음쯤 아래로 끌어내려 한숨 쉬듯 불러야 진짜 사람 속마음처럼 들리거든. 사람들이 그걸 ‘블루노트’라고 부르더라고.' },
      { speaker: '{player}', portrait: 'heroine', text: '(와… 같은 말 두 번 뒤 결론(AAB 구조), 쉼표 자리에 악기가 대답하는 주고받기(콜 앤 리스폰스), 애절하게 살짝 낮추는 음(블루노트)! 리뷰에서 ‘무난하다’고 했던 내 노래는 숨 쉴 빈칸 없이 꽉 채우기만 했구나.)', setFlag: 'c1_bessie1', addNote: '1장(2/3): 베시 스미스에게 블루스의 AAB 반복 구조, 빈칸에 대답하는 콜 앤 리스폰스, 애절한 블루노트를 배웠다.' },
      { speaker: BESSIE, portrait: 'npc', text: '이해했으면 이제 진짜로 〈St. Louis Blues〉 한 소절 맞춰 보자. 준비되면 바로 말 걸어!' }
    ],

    // 1-4 베시 스미스 3단계: 합주 & 소절 획득
    c1_bessie_jam: [
      { speaker: BESSIE, portrait: 'npc', recordId: 'st_louis_blues', text: '(베시가 〈St. Louis Blues〉 첫 줄을 깊게 부르고, 노래 끝 쉼표 자리에서 주인을 돌아본다.)' },
      { speaker: BESSIE, portrait: 'npc', text: '자, 이번엔 네 차례야. 내가 쉬는 틈에 대답해 봐. 얼마나 숨을 고르고 들어올래?' },
      { speaker: '{player}', portrait: 'heroine', text: '(노래와 대답 사이의 쉼표 구간. 얼마나 쉬었다가 피아노로 대답할까?)', munan: true, choices: [
        { label: '반 박 쉬고 재빠르게 맞장구치기', next: 'c1_bessie_jam_done', setFlag: 'bar_c1=반 박 쉬고 대답', sound: 'c1_rest_half' },
        { label: '한 박 쉬고 따뜻하게 받아 주기', next: 'c1_bessie_jam_done', setFlag: 'bar_c1=한 박 쉬고 대답', sound: 'c1_rest_one' },
        { label: '두 박 넉넉히 비우고 여운으로 대답하기', next: 'c1_bessie_jam_done', setFlag: 'bar_c1=두 박 쉬고 대답', sound: 'c1_rest_two' }
      ] }
    ],
    c1_bessie_jam_done: [
      { speaker: BESSIE, portrait: 'npc', recordId: 'st_louis_blues', text: '(노래와 대답 사이의 쉼표에서 베시가 눈을 감고 천천히 고개를 끄덕인다.)' },
      { speaker: BESSIE, portrait: 'npc', text: '그래, 바로 그 맛이지! 1925년에 루이 암스트롱 코넷이랑 녹음했을 때도 딱 이 호흡이었어.' },
      { speaker: '세리', portrait: 'seri', text: '(쉼표마다 꼬리로 바닥을 한 번씩 탁. 박자를 아는 모양이다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(「안녕, 파랑」 노트를 펴고, 쉼표가 살아 있는 블루스 한 마디를 적는다.)', onShow: 'barGained:c1', addNote: '「안녕, 파랑」 소절 1: 쉼표 있는 블루스 한 마디 (1장 · 베시 스미스와 합주).' },
      { speaker: BESSIE, portrait: 'npc', text: '참, 이 마을에 왔으면 작은 교회의 로제타랑 클럽 무대 뒤 빅 마마 얘기도 꼭 들어 보고 가! 블루스·가스펠·R&B 셋이 만나야 요즘 대중음악 뿌리가 완성되거든.', onShow: 'studyUnlocked:study_c1_blues_call_response' }
    ],
    c1_bessie_after: [
      { speaker: BESSIE, portrait: 'npc', recordId: 'st_louis_blues', text: '또 왔어? 앉아, 앉아. (흥얼거리다 쉼표 자리에서 손가락 하나를 살짝 들어 보인다.)' }
    ],

    // 1-5 시스터 로제타 사프 1단계: 가스펠이란? + 교회 vs 클럽 고민
    c1_ros_1: [
      { speaker: ROSETTA, portrait: 'npc', recordId: 'down_by_the_riverside', text: '(작은 교회 안. 어깨에 묵직한 전기 기타를 멘 가수가 힘차게 손뼉을 치며 찬송가를 부르고 있다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '우와… 교회에서 전기 기타를 저렇게 신나게 치시는 거예요?! 아까 들은 베시 씨 블루스랑은 또 완전히 다른 느낌이에요!' },
      { speaker: ROSETTA, portrait: 'npc', text: '하하, 어서 와요! 블루스가 개인의 슬픔과 고단함을 털어놓는 노래라면, 우리 ‘가스펠(Gospel)’은 흑인 교회에서 다 같이 손뼉 치고 발 구르며 기쁨과 희망을 외치는 노래예요.' },
      { speaker: ROSETTA, portrait: 'npc', recordId: 'down_by_the_riverside', text: '내가 한 줄 힘차게 선창하면 교인들이 “아멘!” 하고 화답하는 뜨거운 에너지가 가스펠의 심장이죠.' },
      { speaker: '{player}', portrait: 'heroine', text: '그런데 왜 조용한 통기타가 아니라, 앰프에 연결하는 전기 기타를 메고 계세요?' },
      { speaker: ROSETTA, portrait: 'npc', text: '사실 그게 내 제일 큰 고민이에요. 나는 일요일엔 교회에서 노래하지만, 저녁엔 길 건너 시끌벅적한 세속 클럽 무대에도 서거든요.' },
      { speaker: ROSETTA, portrait: 'npc', text: '교회 어른들은 “왜 거친 전기 기타를 들고 클럽에 나가냐”고 눈치를 주고, 클럽 손님들은 “교회 노래는 심심하지 않냐”고 낯설어해요. 어떻게 생각해요? 내가 교회 밖으로 나온 게 잘못일까요?', choices: [
        { label: '신나는 리듬과 희망은 교회 밖 사람들에게도 필요해요!', next: 'c1_ros_1_b' },
        { label: '장소에 맞춰 소리만 잘 조절하면 둘 다 빛날 거예요!', next: 'c1_ros_1_b' }
      ] }
    ],
    c1_ros_1_b: [
      { speaker: ROSETTA, portrait: 'npc', text: '고마워요! 딱 내가 하고 싶었던 말이에요. 시끌벅적한 클럽에서도 내 노래가 뚫고 나가려면 전기 기타의 시원하고 거친 소리가 꼭 필요하거든요.' },
      { speaker: ROSETTA, portrait: 'npc', text: '아이고, 벌써 저녁 클럽 리허설 시간이네! 혹시 내 악보랑 피크, 길 건너 클럽 무대 뒤에 먼저 좀 갖다 줄래요? 거기서 소리 차이를 직접 들려줄게요.', setFlag: 'c1_ros_carry', addNote: '1장(로제타 1/2): 가스펠이 흑인 교회의 기쁨과 화답에서 태어났다는 점과, 전기 기타를 들고 교회와 클럽을 오간 로제타의 고민을 들었다.' }
    ],
    c1_ros_wait: [
      { speaker: ROSETTA, portrait: 'npc', text: '클럽은 오른쪽 위 빨간 벽돌집이에요! 무대 뒤 커튼 너머에 악보랑 피크를 놓아 두면 바로 갈게요.' }
    ],

    // 1-6 시스터 로제타 사프 2단계: 클럽 사운드체크
    c1_ros_club: [
      { speaker: '{player}', portrait: 'heroine', text: '(클럽 무대에 악보와 피크를 올려 두자, 로제타가 들어와 앰프 스위치를 켠다. 천장은 낮고 손님들 말소리가 시끌시끌하다.)' },
      { speaker: ROSETTA, portrait: 'npc', recordId: 'down_by_the_riverside', text: '봐요, 여긴 사람들 떠드는 소리가 엄청 크죠? 통기타였으면 하나도 안 들렸을 거예요. 전기 기타 소리를 어떻게 맞춰 볼까요?', choices: [
        { label: '짧고 또렷하게 톡톡 끊어 치기', next: 'c1_ros_club_short', setFlag: 'c1_ros_clubPick=짧고 또렷하게' },
        { label: '볼륨을 높여 길고 거칠게 울리기', next: 'c1_ros_club_long', setFlag: 'c1_ros_clubPick=길고 거칠게' }
      ] }
    ],
    c1_ros_club_short: [
      { speaker: ROSETTA, portrait: 'npc', text: '(짧고 쨍하게 튕긴 전기 기타 리프가 시끌시끌한 말소리를 단숨에 뚫고 지나간다!)' },
      { speaker: ROSETTA, portrait: 'npc', text: '오, 귀가 아주 좋네요! 이제 작은 교회로 돌아가서 같은 노래가 돌벽에선 어떻게 다르게 울리는지 비교해 봐요.', setFlag: 'c1_ros_club' }
    ],
    c1_ros_club_long: [
      { speaker: ROSETTA, portrait: 'npc', text: '(길게 뻗은 앰프의 거친 울림이 벽을 때리며 강렬한 에너지를 만든다. 로제타가 씨익 웃는다.)' },
      { speaker: ROSETTA, portrait: 'npc', text: '하하, 이 거친 소리 멋지죠? 시끌벅적한 클럽에선 이렇게 강약(셈여림)을 확 키워야 소리가 뚫고 나와요. 이제 작은 교회로 돌아가서 비교해 봐요!', setFlag: 'c1_ros_club' }
    ],

    // 1-7 시스터 로제타 사프 3단계: 교회 울림 & 로큰롤의 대모
    c1_ros_church: [
      { speaker: '{player}', portrait: 'heroine', text: '(다시 돌아온 돌벽의 작은 교회. 여기선 작은 소리도 천장까지 길게 퍼진다.)' },
      { speaker: ROSETTA, portrait: 'npc', recordId: 'down_by_the_riverside', text: '자, 돌벽으로 된 이 교회는 소리가 오래 남아요. 아까 클럽이랑 다르게 여기선 기타 대답을 어떻게 둘까요?', choices: [
        { label: '스타카토로 짧게 끊어 치기', next: 'c1_ros_church_short', setFlag: 'c1_ros_churchPick=스타카토로 또렷하게' },
        { label: '서스테인으로 길게 울리기', next: 'c1_ros_church_long', setFlag: 'c1_ros_churchPick=서스테인으로 길게 울리게' }
      ] }
    ],
    c1_ros_church_short: [
      { speaker: ROSETTA, portrait: 'npc', text: '(짧게 끊으니 돌벽의 잔향이 뒤따라오며 살짝 겹친다.) 여기선 조금 길게 둬도 공간이 다 받아 줘요.' }
    ],
    c1_ros_church_long: [
      { speaker: ROSETTA, portrait: 'npc', text: '(서스테인으로 길게 울린 기타 음이 돌벽을 타고 천천히 퍼진다. 로제타가 눈을 감고 그 울림이 끝날 때까지 기다린다.) 그렇지, 여기선 이렇게!' }
    ],
    c1_ros_done: [
      { speaker: ROSETTA, portrait: 'npc', recordId: 'down_by_the_riverside', text: '(엘비스 프레슬리나 척 베리가 나오기도 훨씬 전인 1930~40년대에, 이미 전기 기타를 거칠게 튕기며 찬송가에 스윙 리듬을 얹은 사람.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(그래서 역사에서 시스터 로제타 사프를 ‘로큰롤의 대모’라고 부르는구나! 교회의 뜨거운 가스펠과 전기 기타가 만나 훗날 록과 소울의 문을 연 거야.)', setFlag: 'c1_ros_done', onShow: 'studyUnlocked:study_c1_gospel_rock', addNote: '1장(로제타 2/2): 시스터 로제타 사프와 클럽·교회의 울림을 비교하며, 가스펠과 전기 기타가 만나 로큰롤의 뿌리가 된 과정을 배웠다.' }
    ],
    c1_ros_after: [
      { speaker: ROSETTA, portrait: 'npc', text: '또 봐요, 강아지도! (세리 머리를 쓱 쓰다듬고 신나게 기타를 한 번 튕긴다.)' }
    ],

    // 1-8 빅 마마 손턴 1단계: 1950년대 R&B와 〈Hound Dog〉의 억울한 역사
    c1_bigmama_1: [
      { speaker: BIGMAMA, portrait: 'npc', recordId: 'hound_dog', text: '(클럽 무대 뒤. 빅 마마 손턴이 손때 묻은 악보 뭉치를 정리하며 주인을 힐끗 본다.)' },
      { speaker: BIGMAMA, portrait: 'npc', text: '…뭘 그렇게 뚫어져라 봐. 궁금하면 물어봐.' },
      { speaker: '{player}', portrait: 'heroine', text: '저기, 맨 위에 있는 악보… 〈Hound Dog〉 맞죠? 혹시 엘비스 프레슬리 노래 아닌가요?' },
      { speaker: BIGMAMA, portrait: 'npc', recordId: 'hound_dog', text: '(피식, 씁쓸하게 웃는다.) 다들 그렇게 알지. 근데 그 노래, 1953년에 내가 먼저 불러서 R&B 차트 1위를 7주나 했던 내 히트곡이야.' },
      { speaker: BIGMAMA, portrait: 'npc', text: '1950년대엔 느린 블루스에 신나는 춤 리듬이랑 전기 악기가 붙으면서 ‘R&B(리듬 앤 블루스)’가 젊은이들 사이에서 엄청 유행했거든. 내가 그 한복판에서 목청껏 불렀지.' },
      { speaker: '{player}', portrait: 'heroine', text: '헉… 그럼 3년 뒤에 엘비스 프레슬리가 같은 곡을 불러서 전 세계적으로 유명해졌을 때, 원곡자인 빅 마마 씨는요?' },
      { speaker: BIGMAMA, portrait: 'npc', text: '난 겨우 500달러쯤 받았나. 그 시절엔 흑인 가수가 먼저 히트시켜도, 백인 가수가 다시 부르면 라디오도 돈도 다 그쪽으로 갔거든. 내 이름은 금세 지워지더라.', setFlag: 'c1_bigmama_step1', addNote: '1장(빅 마마 1/2): 1950년대 블루스에 춤 리듬이 붙은 R&B의 유행과, 〈Hound Dog〉 원곡자 빅 마마 손턴이 겪은 불공정한 역사를 들었다.' },
      { speaker: BIGMAMA, portrait: 'npc', text: '…잠깐만. 그 아래에 있는 다른 악보도 하나 보여 줄게. 한 번 더 말 걸어 봐.' }
    ],

    // 1-9 빅 마마 손턴 2단계: 자작곡 〈Ball and Chain〉과 자기 이름 지키기
    c1_bigmama_2: [
      { speaker: BIGMAMA, portrait: 'npc', recordId: 'ball_and_chain', text: '(빅 마마가 밑에서 꺼낸 악보엔 투박한 손글씨로 〈Ball and Chain〉이라고 적혀 있다.)' },
      { speaker: BIGMAMA, portrait: 'npc', text: '〈Hound Dog〉은 남이 써 준 곡을 내가 부른 거였어. 그래서 노래는 내 목소리로 살려 놨는데도, 권리도 이름도 제대로 못 지켰지.' },
      { speaker: BIGMAMA, portrait: 'npc', recordId: 'ball_and_chain', text: '그래서 이건 내가 직접 썼어. 내 설움, 내 말로. 나중에 어떤 록 가수가 이 노래를 다시 불러서 유명해져도, 이번엔 작곡자 칸에 내 이름— 윌리 메이 손턴— 이 절대 안 지워지게.' },
      { speaker: '{player}', portrait: 'heroine', text: '(훗날 록의 전설 재니스 조플린이 이 곡을 불러 크게 히트시켰을 때도, 원작곡자 빅 마마 손턴의 이름은 당당히 남았다!)' },
      { speaker: BIGMAMA, portrait: 'npc', text: '아가씨도 노래 만든다며? 남이 쓴 걸 부를 때도 네 목소리를 담아야 하지만, 결국 네 이름이 적힌 네 노래를 꼭 써. 알았지?' },
      { speaker: '{player}', portrait: 'heroine', text: '네… 꼭 기억할게요. 정말 감사합니다!', setFlag: 'c1_bigmama1', onShow: 'studyUnlocked:study_c1_rnb_credit', addNote: '1장(빅 마마 2/2): 빅 마마 손턴이 자작곡 〈Ball and Chain〉을 통해 자기 이름과 권리를 지킨 이야기를 들었다.' }
    ],
    c1_bigmama_after: [
      { speaker: BIGMAMA, portrait: 'npc', recordId: 'ball_and_chain', text: '무대 시작해. 자리 잡아. (악보 뭉치를 탁탁 맞춰 세우고 당당하게 걸어 나간다.)' }
    ],

    // 1-10 세 아티스트 모두 완료 → 2장 기차역 해방
    c1_cornet: [
      { speaker: '{player}', portrait: 'heroine', text: '(베시의 블루스, 로제타의 가스펠과 전기 기타, 빅 마마의 R&B까지… 1장의 뿌리가 머릿속에서 하나로 이어졌다!)' },
      { speaker: '{player}', portrait: 'heroine', text: '(그때 동쪽에서 묵직한 기적 소리와 함께 경쾌한 코넷 소리가 울려 퍼진다. 베시의 〈St. Louis Blues〉에서 호흡을 맞추던 남부 항구 도시 뉴올리언스의 소리!)' },
      { speaker: '{player}', portrait: 'heroine', text: '(아까까지 굳게 잠겨 있던 동쪽 「미시시피 기차역 개찰구」의 자물쇠가 딸깍 풀리며 열렸다! 이제 남부 블루스의 뿌리가 재즈로 피어난 2장 항구로 갈 수 있어.)' },
      { speaker: '세리', portrait: 'seri', text: '(귀를 쫑긋 세우더니, 열린 동쪽 기차역 쪽으로 꼬리를 흔들며 앞장선다! 🐾)', setFlag: 'c1_doorOpen', onShow: 'toast:🔓 미시시피 기차역 개찰구가 열렸어요! 동쪽 기차역으로 가서 2장 열차에 탑승하세요.', addNote: '1장 완료: 블루스·가스펠·R&B의 뿌리를 모두 익혔다. 미시시피 기차역 개찰구가 열려 2장 푸른 항구행 열차를 탈 수 있다.' }
    ],
    c1_gate_locked: [
      { speaker: '{player}', portrait: 'heroine', text: '(동쪽 끝 「미시시피 기차역 개찰구」… 묵직한 자물쇠가 채워져 있어서 안 열리네. 대체 어디로 가는 기차역이지?)' },
      { speaker: '세리', portrait: 'seri', text: '(철문 틈새를 킁킁거리더니 마을 안쪽을 향해 고개를 돌린다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(이 마을의 베시 스미스, 시스터 로제타 사프, 빅 마마 손턴의 이야기를 모두 듣고 나면 개찰구가 열릴 것 같아.)' }
    ],

    // 1-11 떠나기 확인 선택지
    c1_leave: [
      { speaker: '세리', portrait: 'seri', text: '(열린 미시시피 기차역 승강장 앞에서 꼬리를 붕붕 흔든다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 1장 블루스·가스펠·R&B 내용이 다 정리됐어. 남부 항구로 내려가는 2장 「푸른 항구」행 기차에 지금 탑승할까?)', choices: [
        { label: '🚂 기차 타고 2장 「푸른 항구 (재즈·스윙)」 출발하기', next: 'c1_leave_go' },
        { label: '1장을 조금 더 둘러보기', next: 'c1_leave_stay' }
      ] }
    ],
    c1_leave_go: [
      { speaker: '{player}', portrait: 'heroine', text: '가자, 세리야! 코넷 소리가 기다리는 항구로 출발!' }
    ],
    c1_leave_stay: [
      { speaker: '{player}', portrait: 'heroine', text: '(조금 더 1장 마을을 둘러보거나 음반을 듣고 기차를 타자.)' }
    ],

    // 숨은 이큐현 · 1장 장면 흥얼거림
    cam001_c1_hum: [
      { speaker: '이큐현', portrait: 'npc', text: '(먼 데를 보며 흥얼흥얼) 뚜뚜 뚜루루뚜~ Beautiful Sunday ♪ …오늘 일요일도 아닌데 왜 이 노래가 입에 붙었지.' },
      { speaker: '이큐현', portrait: 'npc', text: '(이쪽을 보고 화들짝) 어, 이사님! 저 놀고 있던 거 아닙니다, 리듬 체크 중이었어요! …아, 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_c1_hummed' },
      { speaker: '{player}', portrait: 'heroine', text: '(…방금 그분, 분명 아는 분 같은데 왜 차부터 빼러 가시지?)' }
    ]
  });

  Object.assign(ST.route, {
    d01_singer: (f) => (!f.c1_bessie_step1 ? 'c1_bessie_1' : !f.c1_bessie1 ? 'c1_bessie_2' : !f.bar_c1 ? 'c1_bessie_jam' : 'c1_bessie_after'),
    c1_rosetta: (f) => (!f.c1_ros_carry ? 'c1_ros_1' : !f.c1_ros_club ? 'c1_ros_wait' : !f.c1_ros_done ? 'c1_ros_church' : 'c1_ros_after'),
    c1_bigmama: (f) => (!f.c1_bigmama_step1 ? 'c1_bigmama_1' : !f.c1_bigmama1 ? 'c1_bigmama_2' : 'c1_bigmama_after'),
    c1_gate: (f) => (f.c1_doorOpen ? 'c1_leave' : 'c1_gate_locked'),
    cam001_c1: (f) => (!f.cam_c1_hummed ? 'cam001_c1_hum' : 'cam001_c1')
  });
  Object.assign(ST.onEnd, {
    c1_bessie_jam_done: 'checkC1Complete',
    c1_ros_done: 'checkC1Complete',
    c1_bigmama_2: 'checkC1Complete',
    c1_cornet: 'seriToLeave',
    c1_leave_go: 'diaryGo:c1|harbor_d02|1920,1580',
    c1_ros_church_short: 'dlg:c1_ros_done',
    c1_ros_church_long: 'dlg:c1_ros_done'
  });
})();

// =============================================================================
// 2장 · 푸른 항구 (1920~40년대 · 재즈 · 스윙 · 빅밴드) · 얻는 것: 내 이름을 적는 일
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
    if (it.id === 'c2_to_c3') {
      it.action = 'dialogue'; it.dialogueId = 'c2_gate';
      it.transitKind = 'ferry'; it.unlockFlag = 'c2_doorOpen';
      it.lockedPrompt = '🔒 [E] 닫힌 뉴올리언스 여객선 부두';
      it.openPrompt = '⛴️ [E] 열린 여객선 부두 (3장 · 1959 뉴욕행)';
      it.prompt = it.lockedPrompt; delete it.showIf;
    }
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
      { speaker: '{player}', portrait: 'heroine', text: '(갈매기 날갯짓에 노트가 펄럭, 악보 한 장이 바람을 타고 선착장 재즈 클럽 쪽으로 날아갔다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(먼저 왼쪽 아래 선착장 재즈 클럽부터 가 보자. 거기서 피아노 소리가 들려!)' }
    ],

    // 2-2 릴 하딘 1단계: 재즈가 항구 도시(뉴올리언스)에서 태어난 이유 + 릴의 고민
    c2_lil_1: [
      { speaker: LIL, portrait: 'npc', recordId: 'struttin_with_some_barbecue', text: '이거, 당신 악보죠? 바람이 꽤 세네요.' },
      { speaker: '{player}', portrait: 'heroine', text: '감사합니다…! 그런데 여기 항구 마을은 1장 블루스 마을이랑 분위기가 확 다르네요. 트럼펫이랑 클라리넷 소리가 곳곳에서 들려요!' },
      { speaker: LIL, portrait: 'npc', text: '맞아요, 여기가 바로 ‘재즈(Jazz)’가 자라난 항구 도시예요. 원래 미국 남부 항구 뉴올리언스에는 흑인 블루스, 거리 행진곡 브라스 밴드, 통통 튀는 피아노 춤곡이 한꺼번에 섞여 살았거든요.' },
      { speaker: LIL, portrait: 'npc', text: '그 음악들이 부딪치면서 악보에 딱딱하게 묶이지 않고, 그 자리에서 리듬을 흔들며 즉흥으로 연주하는 새 음악— 재즈가 태어난 거죠.' },
      { speaker: '{player}', portrait: 'heroine', text: '(지나가던 손님이 “루이 부인, 오늘 연주 몇 시예요?” 하고 묻는다. 릴은 웃으며 손만 흔든다.)' },
      { speaker: '{player}', portrait: 'heroine', recordId: 'struttin_with_some_barbecue', text: '어, 보면대 위 악보 〈Struttin\' with Some Barbecue〉… 작곡자 칸에 ‘Lil Hardin’이라고 직접 적혀 있네요?!' },
      { speaker: LIL, portrait: 'npc', text: '(잠깐 놀란 얼굴. 그리고 환하게 웃는다.) 거기부터 봐 주는 사람은 처음이네요. 난 정식으로 클래식 음악 교육을 받은 피아니스트이자 작곡가인데, 다들 나를 ‘유명한 트럼펫 연주자 루이 암스트롱의 아내’로만 불러요.' },
      { speaker: LIL, portrait: 'npc', text: '솔직히 가끔 고민이 돼요. 내 이름으로 곡을 쓰고 밴드를 꾸려도, 세상은 앞에 서서 나팔 부는 스타만 기억하니까요. 당신이라면 어떨 것 같아요?', choices: [
        { label: '그래도 악보에 내 이름을 또박또박 남기는 게 중요해요', next: 'c2_lil_1_b' },
        { label: '같이 빛나는 무대를 만들면서 내 곡도 계속 써야죠', next: 'c2_lil_1_b' }
      ] }
    ],
    c2_lil_1_b: [
      { speaker: LIL, portrait: 'npc', text: '맞아요. 그래서 난 내가 쓴 악보마다 내 이름을 절대 빼먹지 않아요. 자, 옆에 루이도 왔네요! 한 번 더 말 걸어 주면 루이가 왜 재즈 역사를 바꿨는지 들려줄게요.', setFlag: 'c2_lil_step1', addNote: '2장(릴 1/2): 재즈가 항구 도시 뉴올리언스에서 블루스·행진곡·춤곡이 섞여 태어난 배경과, 작곡가 릴 하딘의 고민을 들었다.' }
    ],

    // 2-3 릴 하딘 & 루이 암스트롱 2단계: 다 같이 즉흥 → 스타 솔로의 탄생
    c2_lil_2: [
      { speaker: LOUIS, portrait: 'npc', recordId: 'struttin_with_some_barbecue', text: '(옆에서 코넷을 닦던 남자가 씩 웃더니 한 소절을 힘차게 불어 준다. 1장 베시 스미스 옆에서 들었던 바로 그 소리!)', onShow: 'sound:c2_cornet' },
      { speaker: '{player}', portrait: 'heroine', text: '우와! 1장 베시 스미스 씨 옆에서 들었던 그 코넷 소리예요! 루이 암스트롱 씨가 왜 재즈에서 제일 유명한 인물인지 궁금해요.' },
      { speaker: LIL, portrait: 'npc', text: '옛날 뉴올리언스 재즈는 밴드 멤버들이 다 같이 동시에 즉흥 연주를 해서, 누구 한 명이 주인공이 아니었어요. 루이도 처음엔 선배 밴드 뒤에서 조용히 세컨드 파트만 불었죠.' },
      { speaker: LOUIS, portrait: 'npc', text: '하하, 맞아요! 그때 릴이 “당신 실력이 아깝다, 당장 독립해서 네 이름을 건 밴드(핫 파이브)를 만들고 혼자 앞으로 나와 불어라!” 하고 등을 떠밀어 줬지.' },
      { speaker: '{player}', portrait: 'heroine', recordId: 'struttin_with_some_barbecue', text: '(아!! 루이 암스트롱이 앞으로 나와 압도적인 개인 연주(솔로)를 들려주면서, 재즈가 ‘다 같이 치는 반주 음악’에서 ‘연주자 한 명 한 명이 자기 이야기를 들려주는 예술’로 바뀐 거구나!)' },
      { speaker: LIL, portrait: 'npc', text: '이제 우리 편곡 메모 하나만 부탁해도 될까요? 오른쪽 위 엘링턴 악단 연습실에 전해 줘요. 거기선 또 1930년대 대유행한 ‘빅밴드 스윙’을 볼 수 있을 거예요.', setFlag: 'c2_memo', onShow: 'studyUnlocked:study_c2_jazz_origin', addNote: '2장(릴·루이 2/2): 루이 암스트롱이 ‘집단 즉흥’에서 ‘개인 솔로’ 시대를 연 혁명과, 그 뒤에서 릴 하딘이 핫 파이브를 이끈 이야기를 배웠다.' }
    ],
    c2_lil_wait: [
      { speaker: LIL, portrait: 'npc', text: '엘링턴 악단 연습실은 오른쪽 위예요. 북소리랑 관악기 소리가 크게 들리는 곳!' }
    ],
    c2_lil_after: [
      { speaker: LIL, portrait: 'npc', text: '또 왔네요! 오늘은 악보에 이름 적었어요? (작곡자 칸을 손끝으로 톡톡.)' }
    ],

    // 2-4 엘링턴 악단 1단계: 대공황과 스윙·빅밴드 대유행 + 빌리 스트레이혼의 고민
    c2_ell_wait: [
      { speaker: '{player}', portrait: 'heroine', text: '(열댓 명이나 되는 큰 악단이 연습에 한창이다. 먼저 선착장 재즈 클럽의 릴 하딘 씨부터 만나고 오자.)' }
    ],
    c2_ell_1: [
      { speaker: '{player}', portrait: 'heroine', text: '(보면대 사이를 조심조심 지나 메모를 내민다. 악단이 너무 커서 깜짝 놀랐다!)' },
      { speaker: DUKE, portrait: 'npc', recordId: 'take_the_a_train', text: '오, 릴이 보냈군요. 고마워요. 악단이 커서 놀랐죠? 1930년대엔 경제 대공황 때문에 다들 너무 힘들었거든요.' },
      { speaker: DUKE, portrait: 'npc', text: '사람들이 고단한 하루를 잊고 밤에 커다란 댄스홀에 모여 춤추길 원했어요. 넓은 홀을 가득 채우려면 작은 밴드로는 부족해서, 트럼펫·트롬본·색소폰을 열댓 명씩 모은 ‘빅밴드’가 생겼고, 몸이 절로 흔들리는 ‘스윙(Swing)’ 리듬이 전국적인 대유행이 됐죠.' },
      { speaker: STRAY, portrait: 'npc', recordId: 'take_the_a_train', text: '(안경 낀 젊은 편곡자가 메모를 받아 들며 부드럽게 웃는다.) 안녕하세요, 빌리 스트레이혼이에요. 엘링턴 악단의 대표곡 〈Take the \'A\' Train〉을 쓰고 편곡했죠.' },
      { speaker: '{player}', portrait: 'heroine', text: '우와, 듀크 엘링턴 씨 대표곡을 빌리 씨가 쓰신 거예요?! 그런데 포스터엔 ‘듀크 엘링턴 악단’이라고만 적혀 있잖아요… 서운하지 않으세요?' },
      { speaker: STRAY, portrait: 'npc', text: '가끔은 내 이름도 크게 걸리면 좋겠다는 고민을 하죠. 하지만 듀크는 날 ‘내 오른팔이자 왼팔’이라고 부르며, 단원 한 명 한 명의 개성에 맞춰 색깔을 입힐 자유를 다 줬어요. 그게 우리 악단이 특별한 이유예요.' },
      { speaker: '{player}', portrait: 'heroine', text: '(듀크 엘링턴과 빌리 스트레이혼은 악기를 그냥 뭉뚱그려 쓰지 않고, 단원 각자의 음색을 물감처럼 섞어 오케스트라 같은 재즈를 만들었구나!)', setFlag: 'c2_ell_step1', addNote: '2장(엘링턴 1/2): 1930년대 대공황 속 댄스홀에서 빅밴드와 스윙 재즈가 대유행한 배경과, 엘링턴·스트레이혼의 편곡 철학을 들었다.' },
      { speaker: STRAY, portrait: 'npc', text: '어, 그런데 당신 노트 귀퉁이에 적힌 멜로디 너무 좋은데요? 한 줄만 빌려 볼래요? 우리 악단으로 나눠 쳐 보자고요. 준비되면 다시 말 걸어 줘요!' }
    ],

    // 2-5 엘링턴 악단 2단계: 두 악기군 나누기 합주 + 처음 적는 내 이름
    c2_ell_2: [
      { speaker: STRAY, portrait: 'npc', recordId: 'take_the_a_train', text: '한 사람이 흥얼거린 한 줄 멜로디도, 쨍한 금관(트럼펫)이랑 부드러운 색소폰 둘로 나눠 주고받으면 완전히 입체적으로 들려요.' },
      { speaker: '{player}', portrait: 'heroine', text: '(내 「안녕, 파랑」 멜로디 한 줄을 두 악기군으로 나눈다. 앞 구절은 누구에게 맡길까?)', munan: true, choices: [
        { label: '앞 구절은 금관(트럼펫)이 또렷하게 열기', next: 'c2_jam_done', setFlag: 'bar_c2=앞은 금관, 뒤는 색소폰', sound: 'c2_brass_first' },
        { label: '앞 구절은 색소폰이 부드럽게 열기', next: 'c2_jam_done', setFlag: 'bar_c2=앞은 색소폰, 뒤는 금관', sound: 'c2_sax_first' }
      ] }
    ],
    c2_jam_done: [
      { speaker: '{player}', portrait: 'heroine', recordId: 'take_the_a_train', text: '(한 줄이 두 악기군 사이를 오가니 작은 멜로디가 단숨에 거대한 극장처럼 넓어졌다!)' },
      { speaker: STRAY, portrait: 'npc', text: '(편곡자가 악보 맨 위 작곡자 칸을 비워 두고 펜을 건넨다.) 여기, 쓴 사람 이름이요. 릴이 그랬죠— 자기 이름은 꼭 적어야 한다고.' },
      { speaker: '{player}', portrait: 'heroine', text: '(펜을 쥔 채 한참 멈춘다. 이름을 적을 만한 곡일까…)', munan: true },
      { speaker: '{player}', portrait: 'heroine', text: '(…작곡: {player}. 처음으로, 내 이름을 또박또박 적었다.)', onShow: 'barGained:c2', setFlag: 'c2_named', addNote: '「안녕, 파랑」 소절 2: 두 악기군이 나눠 부르는 멜로디 마디. 악보에 처음으로 내 이름을 적었다.' },
      { speaker: DUKE, portrait: 'npc', text: '아주 멋진 서명이에요! 떠나기 전에 아래쪽 항구 리스닝 바에도 꼭 들러 봐요. 재즈 보컬의 두 전설— 빌리 홀리데이와 엘라 피츠제럴드 음반이 있거든요.', onShow: 'studyUnlocked:study_c2_swing_bigband' }
    ],
    c2_ell_after: [
      { speaker: STRAY, portrait: 'npc', recordId: 'take_the_a_train', text: '(편곡자가 보면대 너머로 손을 흔든다. 악보 맨 위, 주인의 이름이 그대로 남아 있다.)' }
    ],

    // 2-6 항구 리스닝 바: 빌리 홀리데이 vs 엘라 피츠제럴드
    c2_listen: [
      { speaker: '{player}', portrait: 'heroine', recordId: 'autumn_leaves', text: '(항구 리스닝 바. 축음기 바늘을 올리자 먼저 빌리 홀리데이의 노래가 흘러나온다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(어? 박자보다 아주 살짝 늦게, 말하듯 읊조리며 들어오는데… 목소리에 실린 슬픔과 진심이 가슴을 콕 찌른다. 화려한 기교보다 ‘감정의 이야기꾼’으로 사랑받은 이유를 알겠어!)' },
      { speaker: '{player}', portrait: 'heroine', recordId: 'autumn_leaves', text: '(다음 판은 엘라 피츠제럴드. 우와, 완전히 반대야! 가사 없이 “두비두바~” 같은 소리만으로 마치 트럼펫이나 색소폰처럼 자유자재로 즉흥 연주를 하고 있어!)' },
      { speaker: '{player}', portrait: 'heroine', text: '(사람들이 이렇게 목소리를 악기처럼 써서 즉흥으로 부르는 걸 ‘스캣(Scat)’이라고 부른대. 같은 스윙 재즈 시대인데, 빌리는 이야기로 마음을 울리고 엘라는 목소리를 악기로 바꿨구나.)' },
      { speaker: '세리', portrait: 'seri', text: '(축음기 나팔 앞에 엎드려 노래가 끝날 때까지 귀만 쫑긋거린다. 🐾)', setFlag: 'c2_listened', onShow: 'studyUnlocked:study_c2_jazz_vocals', addNote: '2장(리스닝 바): 박자를 살짝 늦춰 감정을 전하는 빌리 홀리데이와, 스캣으로 목소리를 악기처럼 연주한 엘라 피츠제럴드의 차이를 귀로 비교했다.' }
    ],

    // 2-7 2장 완료 → 3장 여객선 부두 해방
    c2_unlock_c3: [
      { speaker: '{player}', portrait: 'heroine', text: '(뉴올리언스 솔로 혁명, 대공황기 스윙 빅밴드, 그리고 재즈 보컬의 두 거장까지— 2장의 이야기가 모두 모였다!)' },
      { speaker: '{player}', portrait: 'heroine', text: '(그 순간 항구 동쪽에서 긴 뱃고동이 울린다! 아까까지 쇠사슬이 걸려 있던 「뉴올리언스 여객선 부두」가 열려, 북부 뉴욕으로 올라가는 여객선 문이 열렸어!)' },
      { speaker: '세리', portrait: 'seri', text: '(내 이름이 적힌 악보 냄새를 킁킁 맡더니, 열린 여객선 부두를 향해 신나게 꼬리를 흔든다! 🐾)', setFlag: 'c2_doorOpen', onShow: 'toast:🔓 뉴올리언스 여객선 부두가 열렸어요! 동쪽 부두로 가서 3장 뉴욕행 배에 오르세요.', addNote: '2장 완료: 뉴올리언스 여객선 부두가 열려 재즈의 다음 수도인 3장 1959 뉴욕으로 떠날 수 있게 되었다.' }
    ],
    c2_gate_locked: [
      { speaker: '{player}', portrait: 'heroine', text: '(동쪽 끝 「뉴올리언스 여객선 부두」… 출항 금지 쇠사슬이 굳게 걸려 있네. 어디로 떠나는 배일까?)' },
      { speaker: '세리', portrait: 'seri', text: '(부두 앞을 두 번 킁킁거리더니 항구 클럽 쪽을 바라본다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(이 항구에서 릴 하딘, 엘링턴 악단, 리스닝 바의 재즈 이야기를 다 듣고 나면 부두가 열릴 것 같아.)' }
    ],

    // 2-8 떠나기 확인 선택지
    c2_leave: [
      { speaker: '세리', portrait: 'seri', text: '(열린 여객선 부두 앞에서 바닷바람을 맞으며 꼬리를 흔든다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 2장 재즈·스윙 이야기가 쌓였어. 이제 재즈가 춤 음악에서 ‘듣는 예술’로 진화한 3장 「즉흥의 정원 (1959 뉴욕)」행 여객선에 승선할까?)', choices: [
        { label: '⛴️ 여객선 타고 3장 「즉흥의 정원 (1959 뉴욕)」 출발하기', next: 'c2_leave_go' },
        { label: '2장을 조금 더 둘러보기', next: 'c2_leave_stay' }
      ] }
    ],
    c2_leave_go: [
      { speaker: '{player}', portrait: 'heroine', text: '가자 세리야! 1959년 뉴욕의 모던 재즈가 기다리고 있어.' }
    ],
    c2_leave_stay: [
      { speaker: '{player}', portrait: 'heroine', text: '(조금 더 항구를 둘러보고 배를 타자.)' }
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
    d02_band: (f) => (!f.c2_lil_step1 ? 'c2_lil_1' : !f.c2_memo ? 'c2_lil_2' : !f.c2_named ? 'c2_lil_wait' : 'c2_lil_after'),
    c2_ellington: (f) => (!f.c2_memo ? 'c2_ell_wait' : !f.c2_ell_step1 ? 'c2_ell_1' : !f.c2_named ? 'c2_ell_2' : 'c2_ell_after'),
    c2_billie_ella: () => 'c2_listen',
    c2_gate: (f) => (f.c2_doorOpen ? 'c2_leave' : 'c2_gate_locked'),
    cam001_c2: (f) => (!f.cam_c2_hummed ? 'cam001_c2_hum' : 'cam001_c2')
  });
  Object.assign(ST.onEnd, {
    c2_jam_done: 'checkC2Complete',
    c2_listen: 'checkC2Complete',
    c2_unlock_c3: 'seriToLeave',
    c2_leave_go: 'diaryGo:c2|ny_street_1959|1750,1260'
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
      from: 'p_london_1967', door: { x: 3490, y: 955 },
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
    const bigmama = moveNpc(c1, 'npc_c1_bigmama', 820, 585);
    const tent = room('c1_recording_tent', {
      from: 'roots_d01', door: { x: 820, y: 1460 },
      title: '천막 녹음 무대', subtitle: '1장 · 1920년대 · 마이크 없던 시절의 녹음실',
      exitLabel: '뿌리의 교차로로 나가기', light: 'golden-afternoon',
      items: [
        { id: 'c1r_bessie', type: 'npc', x: 560, y: 585, radius: 120, prompt: '[E] 베시 스미스', action: 'dialogue', dialogueId: 'd01_singer', highlightColor: '#ffd27d' },
        { id: 'c1r_piano_story', type: 'instrument', x: 1115, y: 635, radius: 140, prompt: '🎹 [E] 업라이트 피아노에 앉기 (베시와 맞추기)', action: 'dialogue', dialogueId: 'd01_singer', showIf: 'c1_bessie_step1', hideIf: 'bar_c1', highlightColor: '#ffd27d' },
        { id: 'c1r_piano_free', type: 'instrument', x: 1115, y: 635, radius: 140, prompt: '🎹 [E] 업라이트 피아노 치기', action: 'synth', synthMode: 'free', showIf: 'bar_c1', highlightColor: '#ffd27d' }
      ],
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
        { id: 'c1r_bigmama', type: 'npc', x: 820, y: 585, radius: 120, prompt: '[E] 빅 마마 손턴', action: 'dialogue', dialogueId: 'c1_bigmama', highlightColor: '#f4a261' },
        { id: 'c1_ros_club', type: 'object', x: 1080, y: 605, radius: 120, prompt: '[E] 커튼 너머 무대에 악보·피크 놓기', action: 'dialogue', dialogueId: 'c1_ros_club', showIf: 'c1_ros_carry', hideIf: 'c1_ros_club', highlightColor: '#a8d5ff' }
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
    const louis = {
      id: 'npc_c2_louis',
      name: '루이 암스트롱',
      role: '코넷 · 트럼펫 (1925)',
      color: '#d49a45',
      x: 528,
      y: 588,
      speed: 0,
      waypoints: [{ x: 528, y: 588 }],
      bubble: '🎺'
    };
    const pier = room('c2_pier_club', {
      from: 'harbor_d02', door: { x: 2220, y: 1820 },
      depth: { refH: 245 }, title: '선착장 재즈 클럽', subtitle: '2장 · 그랜드 피아노 · 석양의 항구',
      exitLabel: '푸른 항구로 나가기',
      items: [{ id: 'c2r_lil', type: 'npc', x: 470, y: 595, radius: 145, prompt: '[E] 피아노 앞 · 릴 하딘 & 루이 암스트롱', action: 'dialogue', dialogueId: 'd02_band', highlightColor: '#ffd27d' }],
      npcs: lil ? [lil, louis] : [louis]
    });
    const ell = room('c2_ellington_hall', {
      from: 'harbor_d02', door: { x: 3120, y: 620 },
      depth: { refH: 260 }, title: '엘링턴 악단 연습실', subtitle: '2장 · 반원형 보면대 · 블랙 그랜드 피아노',
      exitLabel: '푸른 항구로 나가기', light: 'golden-afternoon',
      items: [{ id: 'c2r_duke', type: 'npc', x: 1085, y: 615, radius: 155, prompt: '[E] 듀크 엘링턴 & 빌리 스트레이혼', action: 'dialogue', dialogueId: 'c2_ellington', highlightColor: '#90dbf4' }],
      npcs: []
    });
    if (S.c2_ellington_hall) S.c2_ellington_hall.bgImage = 'assets/story/c2_ellington_hall.webp?v=2';
    const bar = room('c2_listening_bar', {
      from: 'harbor_d02', door: { x: 3320, y: 1620 },
      depth: { refH: 235 }, title: '항구 리스닝 바', subtitle: '2장 · 나팔 축음기 · 78회전 음반장',
      exitLabel: '푸른 항구로 나가기',
      items: [{ id: 'c2r_phono', type: 'object', x: 660, y: 570, radius: 125, prompt: '[E] 축음기 · 빌리 홀리데이 & 엘라 피츠제럴드 음반', action: 'dialogue', dialogueId: 'c2_billie_ella', highlightColor: '#f4a261' }]
    });
    toRoom(c2, 'c2_piano_pier', pier, '[E] 선착장 재즈 클럽 들어가기 · 릴 하딘 & 루이 암스트롱');
    toRoom(c2, 'c2_bandstand', ell, '[E] 엘링턴 악단 연습실 들어가기');
    toRoom(c2, 'c2_small_stage', bar, '[E] 리스닝 바 들어가기 · 축음기', { type: 'era_door' });
  }
})();
