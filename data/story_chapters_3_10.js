// 《우리 주인 데뷔시키기》 본편 이야기 데이터 — 3장 ~ 10장 + D13 현실 에필로그
// 읽는 순서: data/story_main.js 다음, data/story_quests.js 앞.
//
// 표시 규칙 (story_main.js 와 동일)
//  - ✎ = 게임 창작 장면·대사. 실존 인물은 인사·감탄·짧은 부탁 같은 일상적인 한두 마디만 ✎ 창작으로 말해요.
//    음악관·명언은 지어내지 않고 몸짓·연주·{player} 혼잣말로 배워요.
//  - 세리는 말하지 않아요. 행동 지문 · 기호(♪, 🐾) · 짧은 의성어(컹!, 낑, 킁킁)만.
//  - C6 실패·침묵 장면과 C10 방송국 대기실에는 이큐현을 등장시키지 않아요.
//  - 현실 에필로그(D13 학생회관 카페)에서는 본명 '이규현'으로 첫인사.

(function registerStoryChapters3To10() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES || (window.GAME_DIALOGUES = {});
  const ST = window.STORY;
  if (!S || !ST) return;

  // ── 공통 도우미: 다음 장 이동 문 추가 ──────────────────────────────────
  function addNextDoor(scene, opts) {
    if (!scene) return;
    if (scene.interactables.some((it) => it.id === opts.id)) return;
    scene.interactables.push({
      id: opts.id,
      type: 'door',
      x: opts.x,
      y: opts.y,
      radius: 135,
      prompt: opts.prompt,
      action: 'dialogue',
      dialogueId: opts.dialogueId,
      showIf: opts.showIf,
      highlightColor: opts.color || '#ffe8a3'
    });
  }

  // ── 3~10장 임시 소리 (STORY.sounds 확장) ────────────────────────────────
  Object.assign(ST.sounds, {
    c3_motive_up:    { bpm: 118, notes: [[67, 0.5], [72, 0.5], [74, 1], [72, 0.5], [0, 0.5], [74, 0.5], [76, 1.5]] },
    c3_motive_down:  { bpm: 118, notes: [[67, 0.5], [72, 0.5], [74, 1], [72, 0.5], [0, 0.5], [69, 0.5], [67, 1.5]] },
    c4_hook_call:    { bpm: 104, notes: [[64, 0.5], [67, 0.5], [69, 1], [72, 1], [69, 0.5], [67, 1.5]] },
    c4_hook_lift:    { bpm: 104, notes: [[64, 0.5], [67, 0.5], [72, 1], [74, 1], [72, 0.5], [76, 1.5]] },
    c5_lyric_plain:  { bpm: 84,  notes: [[60, 1], [62, 1], [64, 1.5], [62, 0.5], [60, 2]] },
    c5_lyric_warm:   { bpm: 84,  notes: [[64, 1], [67, 1], [69, 1.5], [67, 0.5], [64, 2]] },
    c6_finish_steady:{ bpm: 108, notes: [[57, 0.5], [60, 0.5], [64, 1], [62, 0.5], [60, 0.5], [57, 1], [60, 0.5], [64, 1.5]] },
    c6_finish_bold:  { bpm: 108, notes: [[57, 0.5], [64, 0.5], [67, 1], [69, 0.5], [67, 0.5], [64, 1], [67, 0.5], [72, 1.5]] },
    c7_dub_drop:     { bpm: 92,  notes: [[55, 1], [0, 1], [62, 0.5], [64, 0.5], [0, 1], [67, 1.5]] },
    c7_dub_space:    { bpm: 92,  notes: [[55, 0.5], [0, 1.5], [60, 0.5], [0, 1], [64, 0.5], [62, 1.5]] },
    c8_pulse_breath: { bpm: 122, notes: [[60, 0.5], [60, 0.5], [67, 0.5], [60, 0.5], [72, 1], [71, 1], [67, 2]] },
    c8_pulse_float:  { bpm: 122, notes: [[60, 0.5], [64, 0.5], [67, 0.5], [71, 0.5], [74, 1.5], [72, 2.5]] },
    c9_break_loop:   { bpm: 96,  notes: [[48, 0.5], [0, 0.5], [55, 0.5], [48, 0.5], [53, 0.5], [55, 0.5], [58, 1]] },
    c9_break_swing:  { bpm: 96,  notes: [[48, 0.75], [55, 0.25], [53, 0.5], [0, 0.5], [58, 0.75], [55, 0.25], [60, 1]] },
    c10_groove_pocket:{ bpm: 114, notes: [[60, 0.5], [64, 0.5], [67, 0.5], [0, 0.5], [69, 0.5], [67, 0.5], [64, 0.5], [72, 1.5]] },
    c10_groove_sync: { bpm: 114, notes: [[0, 0.5], [64, 0.5], [67, 0.5], [72, 0.5], [74, 0.5], [72, 0.5], [67, 0.5], [76, 1.5]] },
    sanchaek_full:   { bpm: 90,  notes: [[64, 1], [67, 1], [69, 1], [67, 1], [64, 1], [62, 1], [60, 1.5], [0, 0.5], [64, 0.5], [67, 0.5], [72, 1], [71, 0.5], [69, 0.5], [67, 1], [64, 1], [60, 2]] }
  });

  // ── 세리의 산책 일기 (3장 ~ 10장) ───────────────────────────────────────
  Object.assign(ST.diary, {
    c3: { title: '세리의 산책 일기 · 3장', text: '다리 위 바람이 귀를 뒤집었다.\n주인이 악보 없이 쳤는데 안 틀렸다.\n사실 틀렸어도 나는 몰랐을 것이다.' },
    c4: { title: '세리의 산책 일기 · 4장', text: '시장 사람들이 같은 한 줄을 다 같이 따라 불렀다.\n나도 한 번 짖어 봤는데 아무도 안 따라 했다.' },
    c5: { title: '세리의 산책 일기 · 5장', text: '주인이 내 밥그릇 이야기를 노래에 넣었다.\n저작권료로 간식 두 개쯤 받아야 하지 않을까.' },
    c6: { title: '세리의 산책 일기 · 6장', text: '오늘 주인 손이 조금 떨렸다.\n아무 말 안 하고 발목 옆에 딱 붙어 앉아 있었다.\n끝까지 치고 나니 손이 다시 따뜻해졌다.' },
    c7: { title: '세리의 산책 일기 · 7장', text: '소리를 뺐는데 방이 더 커졌다.\n내 밥그릇을 비워 두는 건 좀 다른 이야기다.' },
    c8: { title: '세리의 산책 일기 · 8장', text: '반짝이는 기계가 똑같은 박자를 계속 쳤다.\n주인이 숨을 쉬니까 기계도 같이 숨 쉬는 것 같았다.' },
    c9: { title: '세리의 산책 일기 · 9장', text: '판 두 장이 번갈아 돌아가니 사람들이 다 춤췄다.\n내 꼬리도 조금 따라 흔들렸다. 조금만.' },
    c10: { title: '세리의 산책 일기 · 10장', text: '노래가 이제 뚝 끊기지 않는다.\n집 냄새가 난다.\n주인아, 이제 진짜 산책 가자.' }
  });

  // =========================================================================
  // 3장 · 즉흥의 정원 (1959 뉴욕) · 얻는 것: 첫 즉흥 (bar_c3)
  // =========================================================================
  const c3 = S.ny_street_1959;
  if (c3) {
    c3.arrive = { flag: 'c3_arrived', seriTo: { x: 3100, y: 1200 }, dialogueId: 'c3_arrive' };
    c3.leavePoint = { x: 1860, y: 1920 };
    c3.interactables.forEach((it) => {
      if (it.id === 'c3_to_c4') {
        it.action = 'dialogue';
        it.dialogueId = 'c3_leave';
        it.prompt = '→ [E] 레코드 냄새를 따라 (4장 · 레코드 시장)';
        it.showIf = 'c3_doorOpen';
      }
    });

    const SONNY = '소니 롤린스 ✎';
    const MILES = '마일스 데이비스 ✎';
    const EVANS = '빌 에반스 ✎';
    const JIM = '짐 홀 ✎';

    Object.assign(D, {
      c3_arrive: [
        { speaker: '세리', portrait: 'seri', text: '(철제 다리 쪽에서 색소폰 소리가 들리자 귀를 쫑긋 세우고 후다닥 뛰어간다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(1959년 가을 뉴욕. 윌리엄스버그 다리 위에서 누군가 혼자 색소폰을 불고 있다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(오른쪽 다리 위의 소니 롤린스, 그리고 NY REHEARSAL STUDIO 쪽 합주실 소리. 먼저 다리 위로 가 보자.)' }
      ],
      c3_sonny_1: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(강바람을 맞으며 〈St. Thomas〉의 경쾌한 네 음— 솔, 도, 레, 도— 을 여러 박자로 돌려 불어 본다.)' },
        { speaker: SONNY, portrait: 'npc', text: '어, 강아지랑 같이 왔네요? 바람 세죠.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'st_thomas', text: '(같은 네 음 조각인데, 한 번은 길게 늘이고 한 번은 뚝 끊는다. 악보가 없는데도 길이 열린다.)' },
        { speaker: SONNY, portrait: 'npc', text: '합주실에도 들러 봐요. 마일스랑 빌이 새 곡 〈So What〉을 맞추고 있을 거예요.', setFlag: 'c3_metSonny', addNote: '3장 즉흥의 정원: 1959년 윌리엄스버그 다리 위에서 소니 롤린스가 〈St. Thomas〉의 짧은 음 조각을 변주하는 연습을 들었다(실제 기록: 1959~61년 다리 연습 기간 · 장면은 ✎ 창작).' }
      ],
      c3_sonny_after: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(솔, 도, 레, 도. 강바람 사이로 색소폰 소리가 한 번 더 돌아온다.)' }
      ],
      c3_miles_1: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(악보대 위에 《Kind of Blue》 메모가 놓여 있다. 빌 에반스가 피아노로 〈So What〉의 코드 두 개만 조용히 눌러 둔다.)' },
        { speaker: MILES, portrait: 'npc', text: '(트럼펫을 내린 채 고개를 까딱한다.)' },
        { speaker: MILES, portrait: 'npc', text: '거기, 악보 보지 말고 방금 들은 음 뒤에 네 음만 대답해 봐.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(복잡하게 바뀌는 화음 대신, 정해진 음계 두 개만 펼쳐 놓은 〈So What〉의 여백. 여기서 내 첫 즉흥을 붙여 볼까?)', munan: true, choices: [
          { label: '위로 한 걸음 올라가는 대답', next: 'c3_jam_done', setFlag: 'bar_c3=위로 올라가는 첫 즉흥', sound: 'c3_motive_up' },
          { label: '아래로 차분히 내려오는 대답', next: 'c3_jam_done', setFlag: 'bar_c3=아래로 내려오는 첫 즉흥', sound: 'c3_motive_down' }
        ] }
      ],
      c3_jam_done: [
        { speaker: EVANS, portrait: 'npc', text: '(피아노가 방금 친 마지막 음을 살짝 받아 두 화음으로 부드럽게 감싼다.)' },
        { speaker: EVANS, portrait: 'npc', text: '좋네요. 지금 그 음.' },
        { speaker: '세리', portrait: 'seri', text: '(꼬리를 좌우로 두 번 흔든다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(미리 다 적어 두지 않아도, 방금 들은 음에 귀 기울여 대답하면 그대로 한 마디가 되는구나.)', onShow: 'barGained:c3', setFlag: 'c3_doorOpen', addNote: '「산책」 소절 3: 마일스 데이비스·빌 에반스의 1959년 〈So What〉 합주에서 악보 없이 대답해 본 첫 즉흥 마디 (3장 · 1959 뉴욕 ✎).' }
      ],
      c3_miles_after: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(건반 위에 손가락을 얹은 채 잔잔하게 웃는다.)' }
      ],
      c3_jim_1: [
        { speaker: JIM, portrait: 'npc', recordId: 'without_a_song', text: '(〈Without a Song〉의 도입 반주를 기타로 한 번 튕기고, 소리가 사라질 때까지 손을 가만히 둔다.)' },
        { speaker: JIM, portrait: 'npc', text: '커피 한 잔 할래요? 여긴 울림이 좋아서요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(음을 세게 치지 않아도, 남는 울림이 다음 마디까지 자연스럽게 다리를 놓아 준다.)', setFlag: 'c3_metJim', addNote: '3장: 짐 홀의 연습방에서 《The Bridge》 수록곡 〈Without a Song〉의 여백 있는 기타 반주를 들었다(장면은 ✎ 창작).' }
      ],
      c3_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 골목 끝에서 달콤한 레코드 가게 냄새를 맡고 꼬리를 붕붕 흔든다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '응, 다음 마을로 가자.' }
      ]
    });

    Object.assign(ST.route, {
      c3_sonny_bridge: (f) => (!f.c3_metSonny ? 'c3_sonny_1' : 'c3_sonny_after'),
      c3_miles_evans: (f) => (!f.bar_c3 ? 'c3_miles_1' : 'c3_miles_after'),
      c3_jim_hall: () => 'c3_jim_1'
    });
    Object.assign(ST.onEnd, {
      c3_jam_done: 'toast:밖으로 나가 남쪽 문에서 4장 레코드 시장으로 이동할 수 있어요.',
      c3_leave: 'diaryGo:c3|market_c4|1920,1760'
    });
  }

  // =========================================================================
  // 4장 · 레코드 시장 (디트로이트·멤피스 소울) · 얻는 것: 후렴 (bar_c4)
  // =========================================================================
  const c4 = S.market_c4;
  if (c4) {
    c4.arrive = { flag: 'c4_arrived', seriTo: { x: 2420, y: 1320 }, dialogueId: 'c4_arrive' };
    c4.leavePoint = { x: 1920, y: 2220 };
    addNextDoor(c4, {
      id: 'c4_to_c5', x: 1920, y: 2220,
      prompt: '→ [E] 바람 냄새를 따라 (5장 · 바람언덕)',
      dialogueId: 'c4_leave', showIf: 'c4_doorOpen', color: '#c3f0ca'
    });

    const MARVIN = '마빈 게이 ✎';
    const OTIS = '오티스 레딩 ✎';
    const STEVIE = '스티비 원더 ✎';

    Object.assign(D, {
      c4_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(LP 상자마다 따뜻한 베이스 소리가 흘러나오는 시장. 사람들 발걸음에 자연스레 박자가 배어 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(킁킁— 중앙 녹음 부스 쪽으로 앞장선다.)' }
      ],
      c4_marvin_1: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(신곡 〈What\'s Going On〉 녹음 중, 방금 따로 부른 목소리 테이프 두 개를 우연히 동시에 틀어 본다.)' },
        { speaker: MARVIN, portrait: 'npc', text: '어, 문 열려 있었네요. 두 목소리가 겹친 거, 잠깐 들어 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(원래는 하나만 고르려던 두 목소리가 겹쳐지니, 서로 말을 건네고 대답하는 것처럼 풍성해진다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(〈What\'s Going On〉의 그 주고받는 감각처럼, 「산책」에도 누군가 같이 따라 부를 후렴 한 줄을 얹어 볼까?)', munan: true, choices: [
          { label: '부르고 바로 받아 주는 후렴', next: 'c4_jam_done', setFlag: 'bar_c4=주고받는 후렴', sound: 'c4_hook_call' },
          { label: '한 옥타브 가까이 열어 올리는 후렴', next: 'c4_jam_done', setFlag: 'bar_c4=위로 열리는 후렴', sound: 'c4_hook_lift' }
        ] }
      ],
      c4_jam_done: [
        { speaker: MARVIN, portrait: 'npc', text: '(헤드폰 한쪽을 살짝 떼며 고개를 끄덕인다.)' },
        { speaker: MARVIN, portrait: 'npc', text: '좋아요. 그 줄, 귀에 딱 남네요.' },
        { speaker: '세리', portrait: 'seri', text: '(앞발로 바닥을 톡톡. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(혼자 조용히 끝나는 노래가 아니라, 옆 사람도 한 줄쯤 얹을 수 있는 자리가 생겼다.)', onShow: 'barGained:c4', setFlag: 'c4_doorOpen', addNote: '「산책」 소절 4: 마빈 게이의 1971년 〈What\'s Going On〉 더블 보컬(두 목소리를 겹쳐 녹음한 일화) 현장에서 만든 함께 부르는 후렴 마디 (4장 · 레코드 시장 ✎).' }
      ],
      c4_marvin_after: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(테이프가 천천히 돌아가는 소리에 맞춰 손가락을 두드린다.)' }
      ],
      c4_otis_1: [
        { speaker: OTIS, portrait: 'npc', recordId: 'dock_of_the_bay', text: '(기타를 멘 스티브 크로퍼와 〈(Sittin\' On) The Dock of the Bay〉를 녹음하다가, 아직 못 쓴 마지막 절을 휘파람으로 불어 넘긴다.)' },
        { speaker: OTIS, portrait: 'npc', text: '거기 강아지, 휘파람 좋아하나 보네!' },
        { speaker: '세리', portrait: 'seri', text: '(고개를 갸웃— 컹!)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'dock_of_the_bay', text: '(가사를 아직 못 채운 빈 자리도, 진심이 실리면 휘파람 하나만으로 잊히지 않는 후렴이 되는구나.)', addNote: '4장: 1967년 멤피스 스택스에서 오티스 레딩이 〈(Sittin\' On) The Dock of the Bay〉의 미완성 마지막 절을 휘파람으로 채우는 순간을 들었다(장면은 ✎ 창작).' }
      ],
      c4_stevie_1: [
        { speaker: STEVIE, portrait: 'npc', recordId: 'temptations_way', text: '(〈Superstition〉의 톡톡 튀는 건반 리프를 치다가, 드럼과 베이스 자리까지 오가며 신나게 웃는다.)' },
        { speaker: STEVIE, portrait: 'npc', text: '안녕! 건반 만져 보고 싶으면 편하게 쳐 봐요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(한 사람이 여러 악기를 다 연주해도, 악기마다 맡은 표정이 다 살아 있다.)' }
      ],
      c4_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 끝에서 풀냄새가 나는 바람을 향해 코를 든다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '바람 소리 들린다. 5장으로 가자, 세리야.' }
      ]
    });

    Object.assign(ST.route, {
      c4_marvin: (f) => (!f.bar_c4 ? 'c4_marvin_1' : 'c4_marvin_after'),
      c4_otis: () => 'c4_otis_1',
      c4_stevie: () => 'c4_stevie_1'
    });
    Object.assign(ST.onEnd, {
      c4_jam_done: 'seriToLeave',
      c4_leave: 'diaryGo:c4|wind_c5|2040,1580'
    });
  }

  // =========================================================================
  // 5장 · 바람언덕 (포크·싱어송라이터) · 얻는 것: 가사 한 줄 (bar_c5)
  // =========================================================================
  const c5 = S.wind_c5;
  if (c5) {
    c5.arrive = { flag: 'c5_arrived', seriTo: { x: 1020, y: 1400 }, dialogueId: 'c5_arrive' };
    c5.leavePoint = { x: 2040, y: 2280 };
    addNextDoor(c5, {
      id: 'c5_to_c6', x: 2040, y: 2280,
      prompt: '→ [E] 앰프 불빛을 따라 (6장 · 전깃불거리)',
      dialogueId: 'c5_leave', showIf: 'c5_doorOpen', color: '#f4a261'
    });

    const CAROLE = '캐럴 킹 ✎';
    const WOODY = '우디 거스리 ✎';
    const JONI = '조니 미첼 ✎';

    Object.assign(D, {
      c5_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(언덕 위로 선선한 바람이 분다. 작은 공연장에서 피아노 반주와 담담한 목소리가 흘러나온다.)' },
        { speaker: '세리', portrait: 'seri', text: '(풀숲 냄새를 한 번 맡더니 작은 공연장 쪽으로 총총 걸어간다.)' }
      ],
      c5_carole_1: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '(오랫동안 다른 가수들에게 히트곡을 써 주던 캐럴 킹이, 오늘은 자기 앨범 《Tapestry》의 〈It\'s Too Late〉를 직접 피아노로 치며 부르고 있다.)' },
        { speaker: CAROLE, portrait: 'npc', text: '어서 와요. 강아지가 아주 얌전하네요. 옆에서 가사 노트 좀 봐 줄래요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(남의 가사 위에 멜로디만 붙이던 프롤로그의 나. 캐럴 킹처럼 이제는 내 말로 한 줄쯤 직접 적어 보고 싶다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(「산책」에 처음 넣을 내 가사 한 줄. 꾸미지 않고 내가 실제로 본 장면으로 적을까?)', munan: true, choices: [
          { label: '현관 앞 빨간 리드줄과 세리의 발소리', next: 'c5_jam_done', setFlag: 'bar_c5=빨간 리드줄과 발소리', sound: 'c5_lyric_plain' },
          { label: '밤 11시 40분, 식어 가는 스탠드 불빛', next: 'c5_jam_done', setFlag: 'bar_c5=밤 11시 40분의 불빛', sound: 'c5_lyric_warm' }
        ] }
      ],
      c5_jam_done: [
        { speaker: CAROLE, portrait: 'npc', text: '(노트 위 한 줄을 같이 보며 따뜻하게 웃는다.)' },
        { speaker: CAROLE, portrait: 'npc', text: '그거면 충분해요. 진짜로 본 거잖아요.' },
        { speaker: '세리', portrait: 'seri', text: '(자기 이야기가 나온 줄 알았는지 귀를 쫑긋— 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(거창한 말보다, 내가 매일 보는 작은 풍경 하나가 노래를 움직인다.)', onShow: 'barGained:c5', setFlag: 'c5_doorOpen', addNote: '「산책」 소절 5: 캐럴 킹의 1971년 《Tapestry》·〈It\'s Too Late〉 연습 옆에서 처음으로 직접 적은 내 가사 한 줄 (5장 · 바람언덕 ✎).' }
      ],
      c5_carole_after: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '또 한 줄 떠올랐어요? 천천히 적어요.' }
      ],
      c5_woody_1: [
        { speaker: WOODY, portrait: 'npc', recordId: 'gracias_a_la_vida', text: '(기타를 무릎에 올려 두고 〈This Land Is Your Land〉를 흥얼거리며, 길가 벤치와 세리 발밑을 번갈아 본다.)' },
        { speaker: WOODY, portrait: 'npc', text: '강아지 밥그릇도 노래가 될걸요?' },
        { speaker: '{player}', portrait: 'heroine', text: '(눈앞에 놓인 평범한 사물을 그대로 부르는 것만으로도 이야기가 시작된다.)' }
      ],
      c5_dylan_joni_1: [
        { speaker: JONI, portrait: 'npc', recordId: 'a_case_of_you', text: '(창가에서 〈A Case of You〉를 준비하며 기타 줄을 보통과 다른 음높이로 조율하다가 손을 흔든다.)' },
        { speaker: JONI, portrait: 'npc', text: '줄 조율만 조금 바꿔도 집 안 공기가 달라지죠.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'a_case_of_you', text: '(익숙한 손버릇을 살짝 비틀면, 한 번도 못 들어 본 화음이 열린다.)', addNote: '5장: 조니 미첼이 《Blue》 수록곡 〈A Case of You〉를 앞두고 변칙 조율(튜닝)로 새 화음을 찾는 장면을 봤다(장면은 ✎ 창작).' }
      ],
      c5_leave: [
        { speaker: '세리', portrait: 'seri', text: '(언덕 아래로 붉은 네온 불빛이 보이는 골목 쪽을 바라본다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '다음은 전깃불거리네. 가자.' }
      ]
    });

    Object.assign(ST.route, {
      c5_carole: (f) => (!f.bar_c5 ? 'c5_carole_1' : 'c5_carole_after'),
      c5_woody: () => 'c5_woody_1',
      c5_dylan_joni: () => 'c5_dylan_joni_1'
    });
    Object.assign(ST.onEnd, {
      c5_jam_done: 'seriToLeave',
      c5_leave: 'diaryGo:c5|electric_c6|1860,1460'
    });
  }

  // =========================================================================
  // 6장 · 전깃불거리 (록·첫 클럽 무대) · 얻는 것: 끝까지 친 마디 (bar_c6)
  //   규칙: 첫 무대 실패·흔들림 장면에서 세리는 짖지 않고 조용히 곁에 붙어 있음. 이큐현 미등장.
  // =========================================================================
  const c6 = S.electric_c6;
  if (c6) {
    c6.arrive = { flag: 'c6_arrived', seriTo: { x: 740, y: 1760 }, dialogueId: 'c6_arrive' };
    c6.leavePoint = { x: 1860, y: 2280 };
    addNextDoor(c6, {
      id: 'c6_to_c7', x: 1860, y: 2280,
      prompt: '→ [E] 바닷바람을 따라 (7장 · 리듬 교역항)',
      dialogueId: 'c6_leave', showIf: 'c6_doorOpen', color: '#e89f3c'
    });

    const HENDRIX = '지미 헨드릭스 ✎';
    const PRESTON = '빌리 프레스턴 ✎';
    const LENNON = '존 레논 ✎';

    Object.assign(D, {
      c6_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(진공관 앰프가 데워지는 냄새. 골목 아래 지하 공연장에서 거친 일렉트릭 기타 소리가 올라온다.)' },
        { speaker: '세리', portrait: 'seri', text: '(평소보다 조금 차분하게 주인 발걸음에 맞춰 걷는다.)' }
      ],
      c6_hendrix_1: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(지하 공연장 작은 무대. 막 〈Purple Haze〉의 찌그러진 기타 리프를 점검하던 지미 헨드릭스 다음 순서로 내 이름이 불렸다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(건반 앞에 앉았지만 손이 떨린다. 두 번째 마디에서 음이 엇나가고— 소리가 뚝 멈춘다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(객석의 웅성거림. 머릿속에 또 그 단어가 스친다. "무난하다." …아니, 이번엔 그냥 망쳤어.)', munan: true },
        { speaker: '세리', portrait: 'seri', text: '(짖지도, 뛰지도 않는다. 그저 무대 옆으로 조용히 다가와 주인의 발목에 따뜻한 옆구리를 기대고 앉는다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '(앰프 옆에서 기타 줄을 정리하던 지미가 천천히 고개를 끄덕이며 손짓한다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '괜찮아. 처음부터 말고, 끊긴 데서 다시 가.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(〈Purple Haze〉에서 앰프의 거친 잡음마저 자기 소리로 끌어안은 사람처럼— 발목에 닿은 세리의 체온을 느끼며 끊긴 자리에서 끝까지 쳐 보자.)', choices: [
          { label: '틀린 음 그대로 안고 끝까지 치기', next: 'c6_jam_done', setFlag: 'bar_c6=흔들려도 끝까지 친 마디', sound: 'c6_finish_steady' },
          { label: '박자를 힘 있게 밀어 끝까지 치기', next: 'c6_jam_done', setFlag: 'bar_c6=힘 있게 끝까지 친 마디', sound: 'c6_finish_bold' }
        ] }
      ],
      c6_jam_done: [
        { speaker: '{player}', portrait: 'heroine', text: '(완벽하진 않았다. 그래도 마지막 마디까지 손을 떼지 않았다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '(피크를 손가락 사이로 돌리며 씩 웃는다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '거 봐, 끝까지 갔잖아.' },
        { speaker: '세리', portrait: 'seri', text: '(주인 손등에 코를 한 번 톡 대고, 조용히 꼬리를 한 번 흔든다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(안 틀리려고 움츠리는 것보다, 흔들려도 끝까지 밀고 가는 마디가 훨씬 크구나.)', onShow: 'barGained:c6', setFlag: 'c6_doorOpen', addNote: '「산책」 소절 6: 지미 헨드릭스(1967 〈Purple Haze〉)의 앰프 옆 작은 무대에서 흔들렸지만 끝까지 쳐 낸 마디 (6장 · 전깃불거리 ✎).' }
      ],
      c6_hendrix_after: [
        { speaker: HENDRIX, portrait: 'npc', recordId: 'purple_haze', text: '(앰프 옆에 기대어 기타 줄을 가볍게 튕긴다.)' }
      ],
      c6_beatles_1: [
        { speaker: PRESTON, portrait: 'npc', recordId: 'get_back', text: '(얼어붙어 있던 1969년 비틀즈 녹음실. 빌리 프레스턴이 〈Get Back〉에 일렉트릭 피아노를 한 줄 얹자 네 사람의 표정이 스르르 풀린다.)' },
        { speaker: PRESTON, portrait: 'npc', text: '같이 치면 훨씬 재밌죠? 여기 앉아요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'get_back', text: '(새 연주자 한 사람의 건반이 녹음실의 공기를 통째로 바꿀 수 있구나.)', addNote: '6장: 1969년 애플 스튜디오에서 빌리 프레스턴이 비틀즈 〈Get Back〉 녹음에 합류해 긴장을 푼 실제 장면을 봤다(장면은 ✎ 창작).' }
      ],
      c6_lennon_1: [
        { speaker: LENNON, portrait: 'npc', text: '(하얀 피아노 앞에 앉아 〈Imagine〉의 단순하고 맑은 화음 두 개를 천천히 짚는다.)' },
        { speaker: LENNON, portrait: 'npc', text: '차가 식기 전에 한 번만 더 쳐 볼게요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(복잡한 장식을 다 덜어내도, 정직한 화음은 곧바로 마음에 닿는다.)' }
      ],
      c6_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 골목 너머에서 따뜻한 바닷바람 냄새를 맡고 앞장선다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '고마워, 세리야. 이제 다음 항구로 가자.' }
      ]
    });

    Object.assign(ST.route, {
      c6_hendrix: (f) => (!f.bar_c6 ? 'c6_hendrix_1' : 'c6_hendrix_after'),
      c6_beatles: () => 'c6_beatles_1',
      c6_lennon: () => 'c6_lennon_1'
    });
    Object.assign(ST.onEnd, {
      c6_jam_done: 'seriToLeave',
      c6_leave: 'diaryGo:c6|global_c7|1480,1560'
    });
  }

  // =========================================================================
  // 7장 · 리듬 교역항 (킹스턴·라고스·아바나) · 얻는 것: 빈 박 (bar_c7)
  // =========================================================================
  const c7 = S.global_c7;
  if (c7) {
    c7.arrive = { flag: 'c7_arrived', seriTo: { x: 3020, y: 1500 }, dialogueId: 'c7_arrive' };
    c7.leavePoint = { x: 1480, y: 2280 };
    addNextDoor(c7, {
      id: 'c7_to_c8', x: 1480, y: 2280,
      prompt: '→ [E] 반짝이는 불빛을 따라 (8장 · 빛의 공방)',
      dialogueId: 'c7_leave', showIf: 'c7_doorOpen', color: '#7b6fd6'
    });

    const TUBBY = '킹 터비 ✎';
    const FELA = '펠라 쿠티 ✎';
    const MARLEY = '밥 말리 ✎';

    Object.assign(D, {
      c7_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(따뜻한 햇살과 묵직한 저음이 항구 전체에 울린다. 배마다 세계 각지의 다른 리듬이 실려 들어온다.)' },
        { speaker: '세리', portrait: 'seri', text: '(오른쪽 믹싱 데크 쪽에서 울리는 신기한 메아리 소리에 귀를 쫑긋한다.)' }
      ],
      c7_tubby_1: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '(〈King Tubby Meets Rockers Uptown〉을 믹싱하며 음량 조절 막대(페이더)를 툭 내린다. 보컬과 드럼이 사라지고 베이스와 쇠 용수철 울림(스프링 리버브)만 크게 남는다.)' },
        { speaker: TUBBY, portrait: 'npc', text: '이쪽 막대 한번 쭉 내려 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(악기를 더하는 게 아니라 과감히 빼 버렸는데, 오히려 공간이 넓어진다. 현대 리믹스의 시초가 된 킹스턴의 ‘덥(Dub)’ 방식! 「산책」의 어떤 박을 비워 볼까?)', munan: true, choices: [
          { label: '둘째 박을 툭 비워 베이스만 남기기', next: 'c7_jam_done', setFlag: 'bar_c7=둘째 박을 비운 그루브', sound: 'c7_dub_drop' },
          { label: '울림이 퍼질 빈 공간을 길게 두기', next: 'c7_jam_done', setFlag: 'bar_c7=잔향을 남긴 빈 박', sound: 'c7_dub_space' }
        ] }
      ],
      c7_jam_done: [
        { speaker: TUBBY, portrait: 'npc', text: '(막대를 다시 살짝 올리며 엄지를 들어 보인다.)' },
        { speaker: TUBBY, portrait: 'npc', text: '오, 공간이 딱 열렸네요.' },
        { speaker: '세리', portrait: 'seri', text: '(비어 있는 박자마다 꼬리를 한 번씩 툭— ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(1장의 쉼표가 숨 쉬는 자리였다면, 7장의 빈 박은 몸이 저절로 흔들리는 자리구나.)', onShow: 'barGained:c7', setFlag: 'c7_doorOpen', addNote: '「산책」 소절 7: 킹 터비의 1976년 〈King Tubby Meets Rockers Uptown〉 덥 믹싱에서 소리를 덜어내 공간을 연 빈 박 (7장 · 리듬 교역항 ✎).' }
      ],
      c7_tubby_after: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '(스프링 리버브의 긴 울림에 맞춰 고개를 천천히 끄덕인다.)' }
      ],
      c7_fela_1: [
        { speaker: FELA, portrait: 'npc', recordId: 'water_no_get_enemy', text: '(〈Water No Get Enemy〉 합주 중. 토니 앨런의 드럼 위로 색소폰과 관악기, 타악기가 각기 다른 주기로 겹겹이 쌓인다.)' },
        { speaker: FELA, portrait: 'npc', text: '발이 먼저 움직이면 제대로 들은 거야!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'water_no_get_enemy', text: '(작은 리듬 패턴 여러 개가 서로 부딪치지 않고 하나의 큰 물결이 되는 아프로비트구나.)', addNote: '7장: 펠라 쿠티와 드러머 토니 앨런의 〈Water No Get Enemy〉에서 여러 리듬이 겹쳐 흐르는 아프로비트를 들었다(장면은 ✎ 창작).' }
      ],
      c7_marley_1: [
        { speaker: MARLEY, portrait: 'npc', text: '(부두 끝에서 강박 대신 ‘하나-둘-셋-넷’ 사이의 뒷박을 기타로 가볍게 쪼개 치며 미소 짓는다.)' },
        { speaker: MARLEY, portrait: 'npc', text: '강아지도 뒷박을 타네.' },
        { speaker: '세리', portrait: 'seri', text: '(뒷박에 맞춰 고개를 까딱. 🐾)' }
      ],
      c7_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 너머, 푸른 신시사이저 불빛 쪽으로 걸어간다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '8장 빛의 공방으로 가 보자.' }
      ]
    });

    Object.assign(ST.route, {
      c7_tubby: (f) => (!f.bar_c7 ? 'c7_tubby_1' : 'c7_tubby_after'),
      c7_fela: () => 'c7_fela_1',
      c7_marley: () => 'c7_marley_1'
    });
    Object.assign(ST.onEnd, {
      c7_jam_done: 'seriToLeave',
      c7_leave: 'diaryGo:c7|light_c8|1860,1620'
    });
  }

  // =========================================================================
  // 8장 · 빛의 공방 (전자음악·신시사이저) · 얻는 것: 숨으로 길이를 정한 마디 (bar_c8)
  // =========================================================================
  const c8 = S.light_c8;
  if (c8) {
    c8.arrive = { flag: 'c8_arrived', seriTo: { x: 2860, y: 1260 }, dialogueId: 'c8_arrive' };
    c8.leavePoint = { x: 1860, y: 2280 };
    addNextDoor(c8, {
      id: 'c8_to_c9', x: 1860, y: 2280,
      prompt: '→ [E] 턴테이블 소리를 따라 (9장 · 비트 야드)',
      dialogueId: 'c8_leave', showIf: 'c8_doorOpen', color: '#d65a31'
    });

    const DONNA = '도나 서머 ✎';
    const WENDY = '웬디 카를로스 ✎';
    const DELIA = '델리아 더비셔 ✎';

    Object.assign(D, {
      c8_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(유리 공방 안팎으로 반짝이는 불빛과 전자 악기의 규칙적인 박자가 일정하게 뛴다.)' },
        { speaker: '세리', portrait: 'seri', text: '(깜빡이는 불빛을 신기한 듯 쳐다보다가 야간 데크 쪽으로 향한다.)' }
      ],
      c8_donna_1: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(조르조 모로더의 자동 반복 신시사이저(시퀀서)가 달리는 〈I Feel Love〉 비트 위에서, 도나 서머가 숨을 길게 실어 노래를 뻗는다.)' },
        { speaker: DONNA, portrait: 'npc', text: '기계 박자가 빠르죠? 그래도 숨은 내 속도대로 쉬면 돼요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(기계가 흔들림 없이 반복할수록, 그 위에 얹는 사람 호흡의 길이가 더 또렷해진다. 〈I Feel Love〉 세션 옆에서 내 숨의 길이를 정해 볼까?)', munan: true, choices: [
          { label: '한 숨 가득 길게 뻗어 얹기', next: 'c8_jam_done', setFlag: 'bar_c8=한 숨 길게 뻗은 마디', sound: 'c8_pulse_breath' },
          { label: '반복 박자 위로 가볍게 띄워 흘리기', next: 'c8_jam_done', setFlag: 'bar_c8=반복 위로 띄운 마디', sound: 'c8_pulse_float' }
        ] }
      ],
      c8_jam_done: [
        { speaker: DONNA, portrait: 'npc', text: '(마이크 너머로 환하게 웃으며 손을 흔든다.)' },
        { speaker: DONNA, portrait: 'npc', text: '지금 그 숨, 아주 예뻤어요.' },
        { speaker: '세리', portrait: 'seri', text: '(신시사이저 불빛이 깜빡일 때마다 눈을 천천히 깜빡인다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(차가운 기계 소리라도, 내 호흡을 얹으면 금세 사람 온도가 스며드는구나.)', onShow: 'barGained:c8', setFlag: 'c8_doorOpen', addNote: '「산책」 소절 8: 도나 서머·조르조 모로더의 1977년 〈I Feel Love〉 신스 시퀀서 위에서 숨으로 길이를 정한 마디 (8장 · 빛의 공방 ✎).' }
      ],
      c8_donna_after: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(일정한 전자 박자 위로 가볍게 허밍을 얹는다.)' }
      ],
      c8_wendy_1: [
        { speaker: WENDY, portrait: 'npc', recordId: 'behind_the_mask', text: '(《Switched-On Bach》를 녹음하며 커다란 무그 신시사이저에 연결선(패치 케이블)을 꽂아 음색이 바뀌는 걸 들어 본다.)' },
        { speaker: WENDY, portrait: 'npc', text: '같은 음도 선 하나만 바꾸면 전혀 다른 악기가 돼요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(음표만 쓰는 게 아니라, 소리 색깔 자체를 고르는 일도 작곡이구나.)' }
      ],
      c8_delia_1: [
        { speaker: DELIA, portrait: 'npc', recordId: 'doctor_who_theme', text: '(1963년 BBC 공방. 〈Doctor Who Theme〉를 만들기 위해 녹음 테이프를 자와 면도날로 정교하게 잘라 이어 붙이고 있다.)' },
        { speaker: DELIA, portrait: 'npc', text: '조금만 기다려요, 테이프 풀 마르면 들려줄게요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'doctor_who_theme', text: '(신시사이저도 없던 시절에 테이프 조각을 손으로 잘라 붙여 전자 멜로디를 만들다니.)', addNote: '8장: 1963년 델리아 더비셔가 테이프를 손으로 잘라 이어 붙여 〈Doctor Who Theme〉를 만든 작업을 봤다(장면은 ✎ 창작).' }
      ],
      c8_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 끝에서 힘찬 드럼 리듬이 들리자 꼬리를 쫑긋 세운다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '9장 비트 야드다. 가 보자!' }
      ]
    });

    Object.assign(ST.route, {
      c8_donna: (f) => (!f.bar_c8 ? 'c8_donna_1' : 'c8_donna_after'),
      c8_wendy: () => 'c8_wendy_1',
      c8_delia: () => 'c8_delia_1'
    });
    Object.assign(ST.onEnd, {
      c8_jam_done: 'seriToLeave',
      c8_leave: 'diaryGo:c8|hiphop_c9|1920,1460'
    });
  }

  // =========================================================================
  // 9장 · 비트 야드 (브롱크스 힙합·샘플링) · 얻는 것: 이어 붙인 브레이크 (bar_c9)
  // =========================================================================
  const c9 = S.hiphop_c9;
  if (c9) {
    c9.arrive = { flag: 'c9_arrived', seriTo: { x: 1180, y: 620 }, dialogueId: 'c9_arrive' };
    c9.leavePoint = { x: 1920, y: 2280 };
    addNextDoor(c9, {
      id: 'c9_to_c10', x: 1920, y: 2280,
      prompt: '→ [E] 별빛 조명을 따라 (10장 · 별빛 방송도시)',
      dialogueId: 'c9_leave', showIf: 'c9_doorOpen', color: '#5688e8'
    });

    const HERC = 'DJ 쿨 허크 ✎';
    const DILLA = '제이 딜라 ✎';
    const SYLVIA = '실비아 로빈슨 ✎';

    Object.assign(D, {
      c9_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(1973년 브롱크스 공원. 똑같은 LP 음반 두 장이 턴테이블 두 대 위에서 번갈아 돌아가고 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(스피커 앞 사람들이 춤추는 걸 보고 꼬리를 신나게 흔든다.)' }
      ],
      c9_herc_1: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(노래에서 보컬이 빠지고 드럼만 신나게 터지는 짧은 간주 구간— ‘브레이크’— 만 두 턴테이블로 끊임없이 이어 붙인다.)' },
        { speaker: HERC, portrait: 'npc', text: '이 드럼 구간 좋죠? 다음 턴테이블 넘길 타이밍 좀 같이 봐 줘요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(이미 나온 레코드의 한 조각을 끝없이 이어 붙여 새 노래의 심장을 만드는 거구나. 「산책」의 리듬 루프는 어떤 느낌으로 이어 볼까?)', munan: true, choices: [
          { label: '박자가 딱 떨어지게 이어 붙인 루프', next: 'c9_jam_done', setFlag: 'bar_c9=딱 떨어지는 브레이크 루프', sound: 'c9_break_loop' },
          { label: '살짝 뒤로 당겨 흔들리는 스윙 루프', next: 'c9_jam_done', setFlag: 'bar_c9=살짝 당긴 스윙 브레이크', sound: 'c9_break_swing' }
        ] }
      ],
      c9_jam_done: [
        { speaker: HERC, portrait: 'npc', text: '(헤드폰을 고쳐 쓰며 씩 웃는다.)' },
        { speaker: HERC, portrait: 'npc', text: '오, 타이밍 딱 맞았어! 사람들 좀 봐요.' },
        { speaker: '세리', portrait: 'seri', text: '(드럼 구간이 매끄럽게 이어지는 순간 앞발을 한 번 폴짝! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(지금까지 걸어온 마을들의 소리를 내 노래 안에 조각조각 이어 붙여도 괜찮겠구나.)', onShow: 'barGained:c9', setFlag: 'c9_doorOpen', addNote: '「산책」 소절 9: 1973년 브롱크스 DJ 쿨 허크의 두 턴테이블 ‘브레이크’ 이어 붙이기에 맞춰 만든 루프 마디 (9장 · 비트 야드 ✎).' }
      ],
      c9_herc_after: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(양쪽 턴테이블 소리를 넘기는 스위치(크로스페이더)를 좌우로 밀며 고개를 끄덕인다.)' }
      ],
      c9_dilla_1: [
        { speaker: DILLA, portrait: 'npc', recordId: 'dont_cry', text: '(《Donuts》의 〈Don\'t Cry〉를 만들며 옛 소울 음반의 짧은 보컬 조각을 샘플러 패드로 두드린다. 기계 박자에서 아주 조금 어긋난 리듬이 묘하게 살아 있다.)' },
        { speaker: DILLA, portrait: 'npc', text: '기계처럼 칼같이 맞는 것보다… 손맛이 좋잖아.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'dont_cry', text: '(살짝 흔들린 박자가 오히려 사람 심장 소리에 가깝구나.)', addNote: '9장: 제이 딜라가 〈Don\'t Cry〉에서 옛 소울 보컬을 잘게 썰어 인간적인 스윙 비트를 만드는 모습을 봤다(장면은 ✎ 창작).' }
      ],
      c9_1979_1: [
        { speaker: SYLVIA, portrait: 'npc', recordId: 'rappers_delight', text: '(슈거힐 갱의 〈Rapper\'s Delight〉 녹음 부스 창 너머로 녹음 버튼을 누르며 미소 짓는다.)' },
        { speaker: SYLVIA, portrait: 'npc', text: '거리 파티의 노래도 음반에 담으면 온 세상이 듣게 돼요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(동네 파티에서 시작된 리듬이 첫 히트 음반을 타고 전 세계로 건너가는 순간이구나.)', addNote: '9장: 1979년 실비아 로빈슨이 프로듀싱한 슈거힐 갱의 〈Rapper\'s Delight〉 녹음 현장을 봤다(장면은 ✎ 창작).' }
      ],
      c9_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 너머 별빛처럼 반짝이는 방송국 지붕을 보며 킁킁거린다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '이제 마지막 마을이야. 10장 별빛 방송도시로 가자.' }
      ]
    });

    Object.assign(ST.route, {
      c9_herc: (f) => (!f.bar_c9 ? 'c9_herc_1' : 'c9_herc_after'),
      c9_dilla: () => 'c9_dilla_1',
      c9_1979: () => 'c9_1979_1'
    });
    Object.assign(ST.onEnd, {
      c9_jam_done: 'seriToLeave',
      c9_leave: 'diaryGo:c9|pop_c10|1860,1520'
    });
  }

  // =========================================================================
  // 10장 · 별빛 방송도시 (LA 팝 · 최종장) · 얻는 것: 받아서 정한 리듬 (bar_c10) + 에필로그 해금
  // =========================================================================
  const c10 = S.pop_c10;
  if (c10) {
    c10.arrive = { flag: 'c10_arrived', seriTo: { x: 3020, y: 1400 }, dialogueId: 'c10_arrive' };
    c10.leavePoint = { x: 1860, y: 2200 };

    const MJ = '마이클 잭슨 ✎';
    const QUINCY = '퀸시 존스 ✎';
    const PRINCE = '프린스 ✎';

    Object.assign(D, {
      c10_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(별빛처럼 조명이 켜진 야외 무대. 여기까지 오면서 모은 「산책」의 소절들이 노트를 가득 채웠다.)' },
        { speaker: '세리', portrait: 'seri', text: '(야외 무대 쪽을 보며 꼬리를 크게 흔든다.)' }
      ],
      c10_mj_1: [
        { speaker: MJ, portrait: 'npc', recordId: 'billie_jean', text: '(〈Billie Jean〉의 29초짜리 드럼·베이스 도입부에 맞춰, 입으로 리듬을 먼저 흥얼거리며 발끝으로 박자를 짚는다.)' },
        { speaker: QUINCY, portrait: 'npc', text: '(악보대에 놓인 주인의 노트를 보고 웃으며 손짓한다.)' },
        { speaker: QUINCY, portrait: 'npc', text: '이제 마지막 한 마디만 남았네요. 리듬, 어느 쪽으로 정할래요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '(〈Billie Jean〉처럼 군더더기 없는 리듬 위에, 그동안 만난 사람들의 쉼표·즉흥·후렴·가사·빈 박을 모두 받아서— 이제 내가 정할 차례다.)', munan: true, choices: [
          { label: '발걸음처럼 단단히 걷는 정박 리듬(포켓)', next: 'c10_jam_done', setFlag: 'bar_c10=단단히 걷는 포켓 리듬', sound: 'c10_groove_pocket' },
          { label: '반 박 살짝 당겨 어깨가 들썩이는 리듬(싱코페이션)', next: 'c10_jam_done', setFlag: 'bar_c10=가볍게 들썩이는 리듬', sound: 'c10_groove_sync' }
        ] }
      ],
      c10_jam_done: [
        { speaker: MJ, portrait: 'npc', text: '(손가락을 딱 튕기며 환하게 웃는다.)' },
        { speaker: MJ, portrait: 'npc', text: '좋아요! 지금 바로 무대에 올려도 되겠는데요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '(「산책」의 마지막 마디가 채워졌다. 처음부터 끝까지— 이제 더는 뚝 끊기지 않는다.)', onShow: 'barGained:c10', setFlag: 'epilogueUnlocked', addNote: '「산책」 소절 10(완성): 마이클 잭슨·퀸시 존스의 〈Billie Jean〉 세션 옆에서 열 개의 마을을 지나 내 손으로 리듬을 정했다. 현실로 돌아가는 문이 열렸다!' },
        { speaker: '{player}', portrait: 'heroine', text: '(노트북 앞에서 혼자 멈춰 있던 밤이 멀게 느껴진다. 그 음악, 그 사람들과 나도 같은 시간을 이어 살아가고 있었구나.)', onShow: 'sound:sanchaek_full' },
        { speaker: '세리', portrait: 'seri', text: '(남쪽 끝 문에서 익숙한 작업실 냄새가 나자, 꼬리를 붕붕 흔들며 달려간다. 🐾)' }
      ],
      c10_mj_after: [
        { speaker: QUINCY, portrait: 'npc', text: '이제 진짜 무대로 갈 시간이에요. 남쪽 문이 열려 있어요.' }
      ],
      c10_prince_1: [
        { speaker: PRINCE, portrait: 'npc', recordId: 'when_doves_cry', text: '(옥상 무대에서 〈When Doves Cry〉를 최종 믹싱하다가, 베이스 트랙을 통째로 끄고(뮤트) 씨익 웃는다.)' },
        { speaker: PRINCE, portrait: 'npc', text: '없어도 들리면, 빼는 게 더 세지.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'when_doves_cry', text: '(댄스곡에는 베이스가 꼭 있어야 한다는 상식을 깨고 과감히 덜어낸 〈When Doves Cry〉. 내 곡의 기준은 결국 내가 세우는 거구나.)', addNote: '10장: 1984년 프린스가 〈When Doves Cry〉에서 베이스 트랙을 통째로 덜어낸 과감한 선택을 봤다(장면은 ✎ 창작).' }
      ]
    });

    Object.assign(ST.route, {
      c10_mj: (f) => (!f.bar_c10 ? 'c10_mj_1' : 'c10_mj_after'),
      c10_prince: () => 'c10_prince_1'
    });
    Object.assign(ST.onEnd, {
      c10_jam_done: 'diary:c10'
    });
  }

  // =========================================================================
  // D13 · 현실 에필로그 (동네 작은 공연장 → 서울시립대 대학원 복도 → 학생회관 카페)
  //   규칙: 현실에서는 숨은 까메오가 본명 '이규현'으로 첫인사.
  // =========================================================================
  Object.assign(D, {
    d13_venue_look: [
      { speaker: '{player}', portrait: 'heroine', text: '(동네 작은 라이브 공연장. 의자 몇 줄, 따뜻한 조명, 그리고 오늘 처음 내 이름이 적힌 순서표.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(파일 이름은 더 이상 「산책_최종_진짜최종_v7」이 아니다. 그냥, 「산책」.)', onShow: 'sound:sanchaek_full' },
      { speaker: '{player}', portrait: 'heroine', text: '(무대 위 피아노 앞에서 첫 음을 누른다. 쉼표도, 후렴도, 내 가사 한 줄도— 끝까지 이어진다.)' },
      { speaker: '세리', portrait: 'seri', text: '(무대 옆 계단에 얌전히 앉아 꼬리를 천천히 흔든다. ♪)', setFlag: 'd13_debuted', addNote: '현실 에필로그 D13-1: 동네 작은 공연장에서 완성한 「산책」으로 첫 무대에 섰다.' }
    ],
    d13_hallway_look: [
      { speaker: '{player}', portrait: 'heroine', text: '(며칠 뒤, 햇살이 길게 들어오는 서울시립대학교 대학원 복도.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(게시판에 새 학기 세미나 공지가 붙어 있다. 학생회관 카페에서 동기들과 첫인사를 나누기로 했다.)' }
    ],
    d13_cafe_kyuhyun: [
      { speaker: '이규현', portrait: 'npc', text: '(커피잔을 내려놓으며 살짝 고개를 숙인다.)' },
      { speaker: '이규현', portrait: 'npc', text: '안녕하세요. 이규현입니다. 같은 수업 듣게 됐네요.', setFlag: 'metKyuhyunReal', addNote: '현실 에필로그 D13-2: 서울시립대학교 학생회관 카페에서 대학원 동기 이규현과 첫인사를 나눴다.' },
      { speaker: '{player}', portrait: 'heroine', text: '안녕하세요, {player}입니다. 반갑습니다!' },
      { speaker: '{player}', portrait: 'heroine', text: '(…잠깐. 방금 테이블 위에서 손가락으로 박자를 짚던 저 버릇. 어디선가 본 것 같은데?)' },
      { speaker: '이규현', portrait: 'npc', text: '(창밖 주차장 쪽을 힐끗 보더니 멋쩍게 웃는다.) 아, 혹시 아까 주차 안내 방송 못 들으셨죠?' },
      { speaker: '세리', portrait: 'seri', text: '(카페 유리창 밖에서 이쪽을 보며 꼬리를 딱 한 번 흔든다. ♪)' },
      { speaker: '{player}', portrait: 'heroine', text: '(웃음이 난다. 세리야, 우리 진짜로 데뷔했나 봐.)' }
    ]
  });
})();
