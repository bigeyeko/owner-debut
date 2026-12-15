// 《우리 주인 데뷔시키기》 본편 이야기 데이터 — 3장 ~ 10장 · 이큐현 카메오 보강 · D13 현실 에필로그
// (2026-12-15 Gemini 전면 보강 납품본 — GEMINI_요청서_3-10장.md + 다현 확정 결정 3가지 반영)
//
// 반영된 다현 확정 결정:
//  1) 「산책」 멜로디 작곡 (F Major / 88 BPM · 4마디 끊김 버전 + 8마디 완성 버전 + 허밍 3종)
//  2) 1장 베시·빅 마마 말투 차별화 (별도 가이드 파일 GEMINI_납품_산책_멜로디_및_가이드.md 참고)
//  3) 3장 소니 롤린스 장면 통합 (결정 C: 다리 위 새 흐름 + 합주실 직접 연주 선택 통합, 중복 제거)
//
// 엄수 규칙:
//  - 실존 아티스트 대사: 일상적인 인사·감탄·짧은 부탁 한두 마디만, 이름 뒤 ✎ 표시.
//    음악관·명언 창작 금지 → 배움은 몸짓·연주·{player} 혼잣말로.
//  - 세리 절대 무발화: 행동 지문 · 기호(♪, 🐾, 💛) · 짧은 의성어(컹!, 낑, 킁킁)만.
//  - 이큐현: ✎ 없음, 6장 실패·침묵 구간 등장 금지, 10장 방송국 대기실 안 등장 금지,
//    퇴장 시 onShow: 'triggerCameoExit', D13 학생회관 카페에서 본명 '이규현' 첫인사 + 떡밥 회수.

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

  // ── 「산책」 오리지널 멜로디 (F Major, 88 BPM) + 허밍 3종 + 3~10장 선택음 ──
  // [midi, beats], 0 = rest. F4=65, G4=67, A4=69, Bb4=70, C5=72, D5=74, E5=76, F5=77
  Object.assign(ST.sounds, {
    // 프롤로그용 4마디(마지막 마디에서 '뚝' 끊김 — cut: true)
    sanchaek4: {
      bpm: 88, cut: true,
      notes: [
        [69, 1], [72, 0.5], [74, 0.5], [72, 1], [69, 1],       // 1마디: A4-C5-D5-C5-A4 (산책 첫걸음)
        [67, 1], [69, 0.5], [70, 0.5], [69, 1.5], [0, 0.5],    // 2마디: G4-A4-Bb4-A4-쉼 (세리 뒤돌아보기)
        [65, 1], [69, 1], [72, 1], [74, 1],                    // 3마디: F4-A4-C5-D5 (길 모퉁이 햇살)
        [72, 1], [69, 0.5], [67, 0.5]                          // 4마디: C5-A4-G4 ... 여기서 뚝 끊김!
      ]
    },
    // 프롤로그 허밍 3종 (F Major 코드톤 기준)
    hum_low:  { bpm: 84, notes: [[60, 1], [62, 1], [65, 2], [64, 2]] },
    hum_high: { bpm: 84, notes: [[72, 1], [74, 1], [77, 2], [76, 2]] },
    hum_rest: { bpm: 84, notes: [[0, 1], [69, 1], [67, 1], [65, 3]] },

    // 10장 & 에필로그용 완성 8마디 (끊기지 않고 끝까지 이어져 F5→C5→F4로 따뜻하게 귀환)
    sanchaek_full: {
      bpm: 88,
      notes: [
        [69, 1], [72, 0.5], [74, 0.5], [72, 1], [69, 1],
        [67, 1], [69, 0.5], [70, 0.5], [69, 1.5], [0, 0.5],
        [65, 1], [69, 1], [72, 1], [74, 1],
        [72, 1], [69, 0.5], [67, 0.5], [69, 1.5], [0, 0.5],    // 끊겼던 4마디가 숨을 쉬고 이어짐!
        [74, 1], [77, 1], [76, 0.5], [74, 0.5], [72, 1],       // 5마디: 후렴 도약
        [70, 1], [69, 0.5], [67, 0.5], [69, 1.5], [0, 0.5],    // 6마디: 빈 박의 여백
        [65, 0.5], [67, 0.5], [69, 1], [72, 1], [67, 1],       // 7마디: 집으로 돌아오는 길
        [69, 1], [67, 0.5], [65, 2.5]                          // 8마디: F4 안정된 마침표
      ]
    },

    // 3~10장 장별 합주 선택 소리
    c3_sonny_short:   { bpm: 118, notes: [[67, 0.5], [72, 0.5], [74, 0.5], [72, 0.5], [0, 1], [67, 0.5], [72, 0.5]] },
    c3_sonny_long:    { bpm: 118, notes: [[67, 0.5], [72, 1.5], [74, 0.5], [72, 1.5]] },
    c3_motive_up:     { bpm: 118, notes: [[67, 0.5], [72, 0.5], [74, 1], [72, 0.5], [0, 0.5], [74, 0.5], [76, 1.5]] },
    c3_motive_down:   { bpm: 118, notes: [[67, 0.5], [72, 0.5], [74, 1], [72, 0.5], [0, 0.5], [69, 0.5], [67, 1.5]] },
    c4_hook_call:     { bpm: 104, notes: [[64, 0.5], [67, 0.5], [69, 1], [72, 1], [69, 0.5], [67, 1.5]] },
    c4_hook_lift:     { bpm: 104, notes: [[64, 0.5], [67, 0.5], [72, 1], [74, 1], [72, 0.5], [76, 1.5]] },
    c5_lyric_plain:   { bpm: 84,  notes: [[65, 1], [67, 1], [69, 1.5], [67, 0.5], [65, 2]] },
    c5_lyric_warm:    { bpm: 84,  notes: [[69, 1], [72, 1], [74, 1.5], [72, 0.5], [69, 2]] },
    c5_lyric_thanks:  { bpm: 84,  notes: [[65, 0.5], [69, 0.5], [72, 1], [70, 0.5], [69, 0.5], [67, 1], [65, 2]] },
    c6_miss_stop:     { bpm: 108, cut: true, notes: [[57, 0.5], [60, 0.5], [64, 0.5], [63, 0.5]] },
    c6_finish_steady: { bpm: 108, notes: [[57, 0.5], [60, 0.5], [64, 1], [62, 0.5], [60, 0.5], [57, 1], [60, 0.5], [64, 1.5]] },
    c6_finish_bold:   { bpm: 108, notes: [[57, 0.5], [64, 0.5], [67, 1], [69, 0.5], [67, 0.5], [64, 1], [67, 0.5], [72, 1.5]] },
    c7_dub_drop:      { bpm: 92,  notes: [[55, 1], [0, 1], [62, 0.5], [64, 0.5], [0, 1], [67, 1.5]] },
    c7_dub_space:     { bpm: 92,  notes: [[55, 0.5], [0, 1.5], [60, 0.5], [0, 1], [64, 0.5], [62, 1.5]] },
    c8_pulse_breath:  { bpm: 122, notes: [[60, 0.5], [60, 0.5], [67, 0.5], [60, 0.5], [72, 1], [71, 1], [67, 2]] },
    c8_pulse_float:   { bpm: 122, notes: [[60, 0.5], [64, 0.5], [67, 0.5], [71, 0.5], [74, 1.5], [72, 2.5]] },
    c9_break_loop:    { bpm: 96,  notes: [[48, 0.5], [0, 0.5], [55, 0.5], [48, 0.5], [53, 0.5], [55, 0.5], [58, 1]] },
    c9_break_swing:   { bpm: 96,  notes: [[48, 0.75], [55, 0.25], [53, 0.5], [0, 0.5], [58, 0.75], [55, 0.25], [60, 1]] },
    c10_groove_pocket:{ bpm: 114, notes: [[65, 0.5], [69, 0.5], [72, 0.5], [0, 0.5], [74, 0.5], [72, 0.5], [69, 0.5], [77, 1.5]] },
    c10_groove_sync:  { bpm: 114, notes: [[0, 0.5], [69, 0.5], [72, 0.5], [77, 0.5], [79, 0.5], [77, 0.5], [72, 0.5], [81, 1.5]] }
  });

  // ── 세리의 산책 일기 (3장 ~ 10장 + D13 에필로그) ────────────────────────
  Object.assign(ST.diary, {
    c3: {
      title: '세리의 산책 일기 · 3장',
      text: '다리 위 바람이 귀를 두 번이나 뒤집었다.\n주인이 악보도 없이 건반을 쳤는데, 다들 고개를 끄덕였다.\n사실 나도 짖을 때 악보는 안 본다.'
    },
    c4: {
      title: '세리의 산책 일기 · 4장',
      text: '시장 사람들이 같은 한 줄을 다 같이 따라 불렀다.\n잃어버린 테이프 릴은 내가 냄새로 먼저 찾았다.\n칭찬을 두 번 받았다. 간식은 아직이다.'
    },
    c5: {
      title: '세리의 산책 일기 · 5장',
      text: '언덕 바람에 내 리드줄이 날아갈 뻔했다.\n주인이 자기 말로 가사를 적더니 표정이 환해졌다.\n내 이야기가 들어갔으니 저작권료는 뼈다귀 두 개다.'
    },
    c6: {
      title: '세리의 산책 일기 · 6장',
      text: '오늘 주인 손이 무대 위에서 많이 떨렸다.\n아무 소리도 안 내고 발목 옆에 딱 붙어 앉아 있었다.\n끝까지 치고 나니 주인 손이 다시 따뜻해졌다. 다행이다.'
    },
    c7: {
      title: '세리의 산책 일기 · 7장',
      text: '소리를 뺐는데 방이 더 커졌다.\n스피커 앞 바닥이 둥둥 울려서 발바닥이 간지러웠다.\n그래도 내 밥그릇을 비워 두는 건 좀 다른 이야기다.'
    },
    c8: {
      title: '세리의 산책 일기 · 8장',
      text: '반짝이는 기계가 똑같은 박자를 계속 쳤다.\n주인이 숨을 크게 들이쉬자 기계도 같이 숨 쉬는 것 같았다.\n테이프 조각은 맛이 없었다.'
    },
    c9: {
      title: '세리의 산책 일기 · 9장',
      text: '판 두 장이 번갈아 돌아가니 공원 사람들이 다 춤췄다.\n내가 크레이트 사이에서 찾아 준 판이 제일 인기였다.\n꼬리가 저절로 흔들렸다. 아주 조금만.'
    },
    c10: {
      title: '세리의 산책 일기 · 10장',
      text: '「산책」이 이제 뚝 끊기지 않는다.\n마지막 쉼표에서 주인 손등을 한 번 할짝 핥았다.\n집 냄새가 난다. 주인아, 이제 진짜 무대로 가자.'
    },
    d13: {
      title: '세리의 산책 일기 · 현실',
      text: '주인이 진짜 무대에서 끝까지 노래했다.\n카페 창밖에서 보니 어디서 많이 본 사람이 손가락으로 박자를 짚고 있었다.\n우리 주인, 드디어 데뷔했다. 🐾'
    }
  });

  // =========================================================================
  // 3장 · 즉흥의 정원 (1959 뉴욕) · 장면 ny_street_1959
  //   결정 ③-C 반영: 다리 위 소니(새 흐름) + '솔-도-레-도' 직접 연주 선택(옛 장면) 통합.
  //   합주실(ny_rehearsal_d03)에 있던 중복 소니(d03_sonny)는 c3_sonny_rehearsal 로 연결하거나 숨김 권장.
  //   목표: 50~60줄 (현재 58줄)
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
      // ① 도착 해프닝 (5줄)
      c3_arrive: [
        { speaker: '세리', portrait: 'seri', text: '(가을 강바람을 맞자마자 귀가 양옆으로 펄럭! 철제 다리 쪽 색소폰 소리를 향해 쌩— 달려간다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '세리야, 다리 난간 쪽은 위험해! 잠깐만!' },
        { speaker: '{player}', portrait: 'heroine', text: '(1959년 가을 뉴욕. 2장에서 처음으로 내 이름을 적은 악보가 가방 속에서 아직 따뜻하다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(그런데 막상 악보를 펼쳐 보니… 네 마디 뒤를 또 어떻게 이어야 할지 손이 멈춘다. 남의 틀 없이 혼자 즉흥으로 가 본 적이 없으니까.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(오른쪽 윌리엄스버그 다리 위에서 색소폰 소리가 들린다. 세리가 그쪽으로 뛰어갔어. 따라가 보자.)' }
      ],

      // ② 다리 위 소니 롤린스 · 첫 만남 + 직접 연주 선택 통합 (14줄)
      c3_sonny_1: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(철제 다리 위, 지나가는 지하철 소음 사이로 〈St. Thomas〉의 네 음— 솔, 도, 레, 도— 을 끊임없이 돌려 불고 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(다리 바닥에 떨어져 날아가려던 색소폰 리드 케이스를 앞발로 톡 눌러 멈춰 세운다. 🐾)' },
        { speaker: SONNY, portrait: 'npc', text: '어이쿠, 강아지가 리드 케이스 잡아 줬네요! 고마워요. 여기 바람이 꽤 세죠?' },
        { speaker: '{player}', portrait: 'heroine', text: '휴, 다행이에요! 죄송해요, 색소폰 소리 듣고 뛰어와서… 그런데 왜 무대가 아니라 다리 위에서 연습하세요?' },
        { speaker: SONNY, portrait: 'npc', text: '집에선 이웃한테 미안하니까요. 여긴 아무도 뭐라 안 해요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'st_thomas', text: '(악보대도 없이 딱 네 음— 솔, 도, 레, 도— 만 들고 있다. 그런데 강바람을 탈 때마다 길이가 달라진다.)' },
        { speaker: SONNY, portrait: 'npc', text: '방금 네 음, 두 가지로 불어 봤는데 어느 쪽이 귀에 남아요? 직접 골라 볼래요?', choices: [
          { label: '테이크 1 · 짧게 끊어 여백 두기', next: 'c3_sonny_take1', setFlag: 'c3_sonnyPick=짧은 여백', sound: 'c3_sonny_short' },
          { label: '테이크 2 · 길게 늘여 바람에 싣기', next: 'c3_sonny_take2', setFlag: 'c3_sonnyPick=긴 울림', sound: 'c3_sonny_long' }
        ] }
      ],
      c3_sonny_take1: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(짧게 끊은 음 사이로 강바람 소리가 휙 들어온다. 소니가 씩 웃는다.)' },
        { speaker: SONNY, portrait: 'npc', text: '오, 귀가 밝네요! 여백이 시원하죠?' },
        { speaker: '{player}', portrait: 'heroine', text: '(1장에서 배운 쉼표가 즉흥 안에서도 살아 있다. 같은 네 음인데 끊는 자리만 바꿔도 새 문장이 된다.)' },
        { speaker: SONNY, portrait: 'npc', text: '혹시 이 악보 메모, 거리 건너 짐 홀한테 좀 전해 줄래요? 그다음엔 합주실에도 들러 봐요. 마일스랑 빌이 기다릴 거예요.', setFlag: 'c3_metSonny', addNote: '3장 즉흥의 정원: 1959년 윌리엄스버그 다리 위에서 소니 롤린스의 〈St. Thomas〉 네 음 변주를 직접 골라 들었다(실제 기록: 1959~61년 다리 연습 기간 · 장면은 ✎ 창작).' }
      ],
      c3_sonny_take2: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(길게 뻗은 ‘도’ 음이 다리 철골을 울리며 멀리까지 퍼진다. 소니가 눈을 찡긋한다.)' },
        { speaker: SONNY, portrait: 'npc', text: '오, 따뜻하게 들리죠? 강물 위로 쭉 뻗어 나가네요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(정답이 정해져 있는 게 아니구나. 같은 음 조각도 내가 길이를 정하면 내 호흡이 된다.)' },
        { speaker: SONNY, portrait: 'npc', text: '혹시 이 악보 메모, 거리 건너 짐 홀한테 좀 전해 줄래요? 그다음엔 합주실에도 들러 봐요. 마일스랑 빌이 기다릴 거예요.', setFlag: 'c3_metSonny', addNote: '3장 즉흥의 정원: 1959년 윌리엄스버그 다리 위에서 소니 롤린스의 〈St. Thomas〉 네 음 변주를 직접 골라 들었다(실제 기록: 1959~61년 다리 연습 기간 · 장면은 ✎ 창작).' }
      ],
      c3_sonny_wait: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '짐 홀은 거리 건너 반지하 클럽에 있어요. 메모 전해 주고 합주실도 꼭 들러 봐요!' }
      ],
      c3_sonny_after: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(솔, 도, 레, 도. 강바람 사이로 경쾌한 색소폰 소리가 한 번 더 돌아온다.)' }
      ],

      // ③ 거리 건너 짐 홀 · 심부름 & 여백 비교 (11줄)
      c3_jim_wait: [
        { speaker: JIM, portrait: 'npc', recordId: 'without_a_song', text: '(어쿠스틱 기타 줄을 천천히 조율하며 고개를 든다.)' },
        { speaker: JIM, portrait: 'npc', text: '어, 안녕하세요. 소니한테서 뭐 전해 들으셨어요? 다리 위에서 아직 불고 있나 보네요.' }
      ],
      c3_jim_1: [
        { speaker: '{player}', portrait: 'heroine', text: '안녕하세요! 다리 위 소니 롤린스 씨가 이 메모 전해 달라고 하셨어요.' },
        { speaker: JIM, portrait: 'npc', recordId: 'without_a_song', text: '(메모를 받아 보며 잔잔하게 웃는다. 기타로 〈Without a Song〉의 도입 화음을 한 번 튕기고, 소리가 사라질 때까지 손을 가만히 둔다.)' },
        { speaker: JIM, portrait: 'npc', text: '고마워요. 커피 한 잔 할래요? 여긴 울림이 좋아서요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(세게 치지 않았는데도 기타 줄의 잔향이 방 안을 천천히 채운다. 다리 위 거친 바람 속 소리랑은 또 완전히 다른 공기다.)' },
        { speaker: JIM, portrait: 'npc', text: '방금 그 잔향 위에 허밍 한 음만 얹어 볼래요? 너무 세게 안 눌러도 돼요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(기타 울림이 채 식기 전에 작게 한 음을 얹어 본다. 음과 음 사이가 억지로 메워지지 않고 자연스럽게 다리가 놓인다.)' },
        { speaker: '세리', portrait: 'seri', text: '(기타 케이스 옆에 턱을 괴고 눈을 반쯤 감는다. ♪)' },
        { speaker: JIM, portrait: 'npc', text: '딱 좋네요. 이제 합주실에 가 봐요. 마일스랑 빌이 코드 두 개만 펼쳐 두고 기다릴 거예요.', setFlag: 'c3_metJim', addNote: '3장: 소니의 메모를 짐 홀에게 전하고 〈Without a Song〉의 여백 있는 기타 잔향을 비교해 들었다(장면은 ✎ 창작).' }
      ],
      c3_jim_after: [
        { speaker: JIM, portrait: 'npc', recordId: 'without_a_song', text: '(기타 줄의 잔향이 끝날 때까지 가만히 귀를 기울이며 미소 짓는다.)' }
      ],

      // ④ 합주실 · 마일스 데이비스 & 빌 에반스 · 첫 즉흥 선택 (15줄)
      c3_miles_wait: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(피아노 앞에 앉아 《Kind of Blue》 메모를 넘기고 있다.)' },
        { speaker: EVANS, portrait: 'npc', text: '잠깐만요, 아직 워밍업 중이에요. 다리 위 소니랑 거리 건너 짐한테 먼저 다녀오셔도 좋아요.' }
      ],
      c3_miles_1: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(합주실 악보대 위에 《Kind of Blue》 메모가 놓여 있다. 빌 에반스가 피아노로 〈So What〉의 코드 두 개만 조용히 눌러 둔다.)' },
        { speaker: MILES, portrait: 'npc', text: '(트럼펫을 내려놓은 채 주인의 손에 들린 빈 노트를 힐끗 본다.)' },
        { speaker: MILES, portrait: 'npc', text: '소니가 보냈나 보네. 거기 피아노 옆에 서 봐.' },
        { speaker: '{player}', portrait: 'heroine', text: '(심장이 두근거린다. 악보가 없다. "무난하다"는 말이 잠깐 스치지만— 지금은 틀릴 악보조차 없는 자리다.)' },
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(따뜻하고 맑은 두 화음이 툭, 툭 떨어지고 긴 여백이 열린다.)' },
        { speaker: MILES, portrait: 'npc', text: '악보 보지 마. 방금 들은 음 뒤에 네 음만 대답해 봐.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(복잡하게 바뀌는 화음 대신, 정해진 음계 두 개만 넓게 펼쳐 놓은 〈So What〉의 여백. 내 「산책」의 첫 즉흥, 어느 방향으로 대답할까?)', munan: true, choices: [
          { label: '위로 한 걸음 올라가는 대답', next: 'c3_jam_done', setFlag: 'bar_c3=위로 올라가는 첫 즉흥', sound: 'c3_motive_up' },
          { label: '아래로 차분히 내려오는 대답', next: 'c3_jam_done', setFlag: 'bar_c3=아래로 내려오는 첫 즉흥', sound: 'c3_motive_down' }
        ] }
      ],
      c3_jam_done: [
        { speaker: EVANS, portrait: 'npc', text: '(피아노가 방금 친 마지막 음을 살짝 받아 두 화음으로 부드럽게 감싼다.)' },
        { speaker: EVANS, portrait: 'npc', text: '좋네요. 지금 그 음.' },
        { speaker: MILES, portrait: 'npc', text: '(트럼펫을 다시 들며 짧게 고개를 까딱한다.) 됐어. 그대로 가져가.' },
        { speaker: '세리', portrait: 'seri', text: '(꼬리를 좌우로 두 번 흔들더니 주인 무릎에 코를 톡 댄다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(미리 다 적어 두지 않아도 괜찮구나. 방금 들은 음에 귀 기울여 대답하는 순간, 그게 곧 내 마디가 된다.)', onShow: 'barGained:c3', setFlag: 'c3_doorOpen', addNote: '「산책」 소절 3: 마일스 데이비스·빌 에반스의 1959년 〈So What〉 합주에서 악보 없이 대답해 본 첫 즉흥 마디 (3장 · 1959 뉴욕 ✎).' },
        { speaker: '{player}', portrait: 'heroine', text: '(가방 속 「산책」 악보에 세 번째 소절이 채워졌다. 다음 길은 어디로 이어질까?)' }
      ],
      c3_miles_after: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(건반 위에 손가락을 얹은 채 잔잔하게 웃는다.) 언제든 다시 맞춰 봐요.' }
      ],

      // ⑤ 떠나기 (4줄)
      c3_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 골목 끝에서 달콤하고 묵직한 레코드 가게 냄새를 맡고 꼬리를 붕붕 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '어, 따뜻한 베이스 소리가 들려. 벌써 다음 문이 열렸나 봐.' },
        { speaker: '세리', portrait: 'seri', text: '(앞발로 골목 끝을 두 번 톡톡 친다. 컹!)' },
        { speaker: '{player}', portrait: 'heroine', text: '응, 가자 세리야. 이번엔 레코드 시장이야.' }
      ]
    });

    Object.assign(ST.route, {
      c3_sonny_bridge: (f) => (!f.c3_metSonny ? 'c3_sonny_1' : !f.c3_metJim ? 'c3_sonny_wait' : 'c3_sonny_after'),
      c3_jim_hall:     (f) => (!f.c3_metSonny ? 'c3_jim_wait' : !f.c3_metJim ? 'c3_jim_1' : 'c3_jim_after'),
      c3_miles_evans:  (f) => (!f.c3_metJim ? 'c3_miles_wait' : !f.bar_c3 ? 'c3_miles_1' : 'c3_miles_after'),
      // 옛 합주실 소니(d03_sonny) 중복 방지용 리다이렉트
      d03_sonny:       (f) => (!f.c3_metSonny ? 'c3_sonny_1' : 'c3_sonny_after')
    });
    Object.assign(ST.onEnd, {
      c3_jam_done: 'toast:밖으로 나가 남쪽 문에서 4장 레코드 시장으로 이동할 수 있어요.',
      c3_leave: 'diaryGo:c3|market_c4|1920,1760'
    });
  }

  // =========================================================================
  // 4장 · 레코드 시장 (1971 디트로이트 · 멤피스 소울) · 장면 market_c4
  //   사건: 잃어버린 마빈의 테이프 릴을 세리가 냄새로 찾고, 오티스·스티비를 거쳐 공동 후렴 완성.
  //   목표: 50~60줄 (현재 56줄)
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
      // ① 도착 해프닝 (6줄)
      c4_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(LP 상자마다 따뜻한 베이스와 탬버린 소리가 흘러나오는 시장. 장 보는 사람들 발걸음에 자연스레 박자가 배어 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(킁킁— 중앙 녹음 부스 앞 레코드 상자 더미 사이로 코를 쑥 집어넣더니, 둥근 금속 테이프 릴 하나를 조심스레 물고 나온다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '세리야! 또 남의 물건 물고 왔어? …어, 라벨에 "Take 2 · 보컬"이라고 적혀 있네.' },
        { speaker: '{player}', portrait: 'heroine', text: '(안쪽 녹음 부스에서 누군가 급하게 테이프를 찾는 소리가 들린다.)' },
        { speaker: '세리', portrait: 'seri', text: '(꼬리를 흔들며 부스 문 쪽을 턱으로 가리킨다. 낑!)' },
        { speaker: '{player}', portrait: 'heroine', text: '알았어, 얼른 주인한테 돌려드리자. 중앙 녹음 부스부터 가 보자.' }
      ],

      // ② 마빈 게이 첫 만남 · 잃어버린 테이프 릴 + 시장 심부름 (11줄)
      c4_marvin_1: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(녹음 부스 안에서 테이프 상자를 뒤적이다가 주인과 세리를 보고 눈이 커진다.)' },
        { speaker: MARVIN, portrait: 'npc', text: '어! 거기 강아지가 들고 있는 거, 혹시 "Take 2" 테이프 아니에요? 찾고 있었는데!' },
        { speaker: '{player}', portrait: 'heroine', text: '아, 여기요! 세리가 LP 상자 틈에서 찾아냈어요. 침은 안 묻혔어요!' },
        { speaker: MARVIN, portrait: 'npc', text: '(웃으며 테이프를 받아 기계에 걸다가, 실수로 아까 틀어 둔 Take 1과 동시에 재생 버튼을 누른다.)' },
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(부스 스피커에서 〈What\'s Going On〉의 두 보컬이 겹쳐 흐른다. 마빈이 멈추려다 손을 멈춘다.)' },
        { speaker: MARVIN, portrait: 'npc', text: '…어? 잠깐만요. 두 목소리가 겹치니까 오히려 괜찮지 않아요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(원래는 하나만 고르려던 두 목소리가 겹쳐지니, 서로 말을 걸고 대답하는 것처럼 방 안이 따뜻하게 채워진다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(내 「산책」은 늘 방 안에서 혼자 웅얼거리는 노래였는데… 누군가 같이 따라 부를 자리가 있다면 어떨까.)' },
        { speaker: MARVIN, portrait: 'npc', text: '부탁 하나만 해도 돼요? 시장 건너편 오티스랑 스티비한테 이 테이프 소리 어땠는지 좀 물어보고 와 줄래요? 그동안 믹스 잡아 둘게요.', setFlag: 'c4_gotErrand', addNote: '4장 레코드 시장: 마빈 게이의 〈What\'s Going On〉 더블 보컬 테이프가 우연히 겹쳐 재생되는 순간을 들었다(실제 기록: 두 보컬 트랙이 실수로 동시 재생되어 채택된 일화 · 장면은 ✎ 창작).' },
        { speaker: '세리', portrait: 'seri', text: '(테이프 찾아 준 보람이 있는지 뿌듯하게 꼬리를 한 바퀴 돌린다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 시장 건너편 오티스 씨랑 스티비 씨한테 다녀올게요.' }
      ],
      c4_marvin_wait: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '오티스랑 스티비한테 다녀왔어요? 둘 다 시장 안쪽 부스에 있을 거예요.' }
      ],

      // ③ 오티스 레딩 · 휘파람 사건 (10줄)
      c4_otis_1: [
        { speaker: OTIS, portrait: 'npc', recordId: 'dock_of_the_bay', text: '(멤피스 스택스 쪽 부스. 기타 반주에 맞춰 〈(Sittin\' On) The Dock of the Bay〉를 부르다가 마지막 절에서 가사 종이를 내려놓고 휘파람을 분다.)' },
        { speaker: '세리', portrait: 'seri', text: '(휘파람 소리에 귀를 쫑긋 세우더니 고개를 갸웃— 컹!)' },
        { speaker: OTIS, portrait: 'npc', text: '하하, 강아지가 휘파람 좋아하나 보네! 마빈이 보냈어요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 마빈 씨가 두 목소리 겹친 녹음 얘기 전해 달라고… 그런데 방금 마지막 절, 가사가 아직 비어 있던 건가요?' },
        { speaker: OTIS, portrait: 'npc', text: '응, 아직 못 적었거든. 일단 휘파람으로 불어 둔 거야.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'dock_of_the_bay', text: '(가사를 못 채워서 비워 둔 자리인데, 오히려 그 휘파람이 제일 오래 기억에 남는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(나는 완벽한 한 줄을 못 찾으면 아예 파일을 닫아 버렸는데… 비어 있는 채로 진심을 실어도 후렴이 되는구나.)' },
        { speaker: OTIS, portrait: 'npc', text: '마빈한테 전해 줘요. 두 목소리가 서로 안아 주는 느낌이면 무조건 남기라고!', setFlag: 'c4_metOtis', addNote: '4장: 오티스 레딩이 〈(Sittin\' On) The Dock of the Bay〉의 미완성 마지막 절을 휘파람으로 채우는 장면을 들었다(실제 기록: 1967년 12월 녹음 · 장면은 ✎ 창작).' },
        { speaker: '세리', portrait: 'seri', text: '(오티스 발치에서 한 번 더 고개를 갸웃한다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 스티비 원더 씨 부스에도 들러 보자.)' }
      ],
      c4_otis_after: [
        { speaker: OTIS, portrait: 'npc', recordId: 'dock_of_the_bay', text: '(부스 난간에 기대어 느긋하게 휘파람을 한 번 더 불어 준다.)' }
      ],

      // ④ 스티비 원더 · 다악기 & 반주 비우기 체험 (10줄)
      c4_stevie_1: [
        { speaker: STEVIE, portrait: 'npc', recordId: 'temptations_way', text: '(건반에서 톡톡 튀는 리프를 치다가 벌떡 일어나 드럼 의자로, 다시 베이스 쪽으로 오가며 신나게 웃는다.)' },
        { speaker: STEVIE, portrait: 'npc', text: '안녕! 강아지 발소리 들리네. 마빈 녹음실 쪽에서 왔어요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 혼자서 악기를 다 연주하고 계세요? 대단해요… 그런데 악기가 많은데도 소리가 하나도 안 복잡해요.' },
        { speaker: STEVIE, portrait: 'npc', text: '건반 한번 쳐 볼래요? 내가 드럼 한 박 비워 줄게, 거기 얹어 봐!' },
        { speaker: '{player}', portrait: 'heroine', text: '(스티비가 드럼 손을 잠깐 떼자, 그 틈 사이로 내 건반 소리가 또렷하게 앞으로 튀어나온다.)' },
        { speaker: '세리', portrait: 'seri', text: '(건반이 톡 튀어나오는 순간 앞발로 바닥을 톡톡! ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'temptations_way', text: '(후렴이 잘 들리게 하려면 소리를 크게 지르는 게 아니라, 후렴 직전에 다른 악기가 잠깐 자리를 비워 주면 되는구나.)' },
        { speaker: STEVIE, portrait: 'npc', text: '잘했어요! 마빈한테 가서 이제 당신 후렴도 같이 녹음해 보라고 해요!', setFlag: 'c4_metStevie', addNote: '4장: 스티비 원더의 부스에서 반주가 자리를 비워 줄 때 주선율이 또렷해지는 편곡 감각을 체험했다(장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (오티스 씨와 스티비 씨 얘기를 마빈 씨한테 전하러 돌아가자.)' }
      ],
      c4_stevie_after: [
        { speaker: STEVIE, portrait: 'npc', recordId: 'temptations_way', text: '(신나게 건반 리프를 치며 손 흔들어 준다.) 편하게 또 놀러 와요!' }
      ],

      // ⑤ 마빈 게이 재방문 · 후렴 선택 & 소절 획득 (11줄)
      c4_marvin_jam: [
        { speaker: '{player}', portrait: 'heroine', text: '마빈 씨! 오티스 씨는 두 목소리가 서로 안아 주는 느낌이면 무조건 남기래요. 스티비 씨도 응원해 주셨고요!' },
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(환하게 웃으며 마이크 스탠드 높이를 살짝 낮춰 준다.)' },
        { speaker: MARVIN, portrait: 'npc', text: '고마워요. 답례로 테이프 남은 칸, 당신 곡에 써 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(〈What\'s Going On〉의 그 주고받는 감각처럼, 「산책」에도 시장 사람들이 다 같이 따라 부를 후렴 한 줄을 얹어 보자.)', munan: true, choices: [
          { label: '부르고 바로 받아 주는 후렴', next: 'c4_jam_done', setFlag: 'bar_c4=주고받는 후렴', sound: 'c4_hook_call' },
          { label: '한 옥타브 가까이 열어 올리는 후렴', next: 'c4_jam_done', setFlag: 'bar_c4=위로 열리는 후렴', sound: 'c4_hook_lift' }
        ] }
      ],
      c4_jam_done: [
        { speaker: MARVIN, portrait: 'npc', text: '(헤드폰 한쪽을 살짝 떼며 고개를 끄덕인다. 부스 밖 상인 몇 명도 방금 멜로디를 작게 흥얼거린다.)' },
        { speaker: MARVIN, portrait: 'npc', text: '좋아요. 그 줄, 귀에 딱 남네요.' },
        { speaker: '세리', portrait: 'seri', text: '(사람들이 따라 부르자 자기도 한 번 작게 컹! 해 보지만 아무도 안 따라 한다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(혼자 방에서 끝나는 노래가 아니라, 옆 사람도 한 줄쯤 얹을 수 있는 자리가 생겼다.)', onShow: 'barGained:c4', setFlag: 'c4_doorOpen', addNote: '「산책」 소절 4: 마빈 게이의 1971년 〈What\'s Going On〉 더블 보컬 현장에서 만든 함께 부르는 후렴 마디 (4장 · 레코드 시장 ✎).' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 멜로디와 후렴은 자라나고 있는데… 정작 거기에 얹을 내 가사가 아직 비어 있다.)' }
      ],
      c4_marvin_after: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(테이프가 천천히 돌아가는 소리에 맞춰 손가락을 두드린다.)' }
      ],

      // ⑥ 떠나기 (4줄)
      c4_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 끝에서 풀냄새가 실린 선선한 바람을 향해 코를 높이 든다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '오, 시원한 언덕 바람 소리 들린다.' },
        { speaker: '세리', portrait: 'seri', text: '(리드줄을 한 번 살짝 당기며 앞장선다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '응, 5장 바람언덕으로 가자, 세리야.' }
      ]
    });

    Object.assign(ST.route, {
      c4_marvin: (f) => (!f.c4_gotErrand ? 'c4_marvin_1' : (!f.c4_metOtis || !f.c4_metStevie) ? 'c4_marvin_wait' : !f.bar_c4 ? 'c4_marvin_jam' : 'c4_marvin_after'),
      c4_otis:   (f) => (!f.c4_metOtis ? 'c4_otis_1' : 'c4_otis_after'),
      c4_stevie: (f) => (!f.c4_metStevie ? 'c4_stevie_1' : 'c4_stevie_after')
    });
    Object.assign(ST.onEnd, {
      c4_jam_done: 'seriToLeave',
      c4_leave: 'diaryGo:c4|wind_c5|2040,1580'
    });
  }

  // =========================================================================
  // 5장 · 바람언덕 (포크 · 싱어송라이터) · 장면 wind_c5
  //   사건: 남의 가사만 쓰던 주인이 우디(사물 관찰)·조니(화자와 튜닝)를 거쳐 캐럴 킹 앞에서 첫 자기 가사를 적음.
  //   가사 입력: 엔진 추가 UI 없이도 바로 작동하도록 선택지 3종(기획 기본 문장 「찾아와줘서 고마워」 포함)으로 구성.
  //   목표: 50~60줄 (현재 56줄)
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
      // ① 도착 해프닝 (6줄)
      c5_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(언덕 위로 선선한 풀바람이 불어온다. 작은 나무 공연장에서 담담한 피아노 반주와 목소리가 흘러나온다.)' },
        { speaker: '세리', portrait: 'seri', text: '(돌풍에 주인 주머니에서 빠진 빨간 리드줄 끝이 펄럭— 세리가 잽싸게 뛰어올라 입으로 낚아챈다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '헉, 나이스 캐치 세리야! 여기 바람이 장난 아니네.' },
        { speaker: '{player}', portrait: 'heroine', text: '(리드줄을 다시 챙기며 노트를 편다. 멜로디도 후렴도 생겼는데, 가사 칸만 여전히 하얗게 비어 있다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(프롤로그에선 남이 쓴 가사에 멜로디만 붙였지. 내 얘기를 적으려니 왠지 낯간지럽고… 또 "무난하다"는 소리 들을까 봐 손이 안 떨어져.)' },
        { speaker: '세리', portrait: 'seri', text: '(풀숲 냄새를 한 번 맡더니 작은 공연장 피아노 소리 쪽으로 총총 걸어간다.)' }
      ],

      // ② 캐럴 킹 첫 만남 · 가사 노트 부탁 (10줄)
      c5_carole_1: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '(오랫동안 다른 가수들에게 히트곡을 써 주던 캐럴 킹이, 오늘은 자기 앨범 《Tapestry》의 〈It\'s Too Late〉를 직접 피아노로 치며 부르고 있다.)' },
        { speaker: CAROLE, portrait: 'npc', text: '어서 와요. 강아지가 빨간 리드줄을 꼭 물고 있네요? 아주 얌전하네.' },
        { speaker: '{player}', portrait: 'heroine', text: '안녕하세요… 아까 노래 너무 좋았어요. 혹시 원래 다른 가수분들 곡을 쓰시던 분 아니세요?' },
        { speaker: CAROLE, portrait: 'npc', text: '맞아요. 근데 오늘은 내 목소리로 불러 보려고요. 조금 떨리네요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(화려하게 꾸민 말이 아닌데도, 피아노 앞에 앉아 자기 목소리로 부르니까 한 줄 한 줄이 그대로 가슴에 닿는다.)' },
        { speaker: CAROLE, portrait: 'npc', text: '노트가 비어 있네요? 가사 쓸 말 찾는 중이에요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네… 머릿속으로 멋진 말을 찾으려는데 한 줄도 못 적겠어요.' },
        { speaker: CAROLE, portrait: 'npc', text: '그럼 언덕 벤치의 우디랑 창가의 조니한테 잠깐 산책 다녀와요. 여기 바람 쐬고 오면 말이 먼저 따라올 거예요.', setFlag: 'c5_metCarole', addNote: '5장 바람언덕: 히트곡 작곡가에서 자신의 노래를 부르는 싱어송라이터로 선 캐럴 킹(1971 《Tapestry》)을 만났다(장면은 ✎ 창작).' },
        { speaker: '세리', portrait: 'seri', text: '(산책이라는 말에 귀가 바짝 서더니 언덕 벤치 쪽으로 앞장선다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '산책이래, 세리야. 우디 씨랑 조니 씨한테 다녀오자.' }
      ],
      c5_carole_wait: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '언덕 벤치의 우디랑 창가의 조니 만나고 왔어요? 천천히 둘러보고 와요.' }
      ],

      // ③ 우디 거스리 · 구체적 사물 관찰 (10줄)
      c5_woody_1: [
        { speaker: WOODY, portrait: 'npc', recordId: 'gracias_a_la_vida', text: '(낡은 기타를 무릎에 올려 두고, 지나가는 사람들의 신발과 길가 벤치를 구경하며 흥얼거린다.)' },
        { speaker: '세리', portrait: 'seri', text: '(벤치 아래 놓인 양철 물그릇 냄새를 킁킁 맡더니 꼬리를 흔든다.)' },
        { speaker: WOODY, portrait: 'npc', text: '안녕! 강아지가 물그릇부터 찾네. 목마른가 보다.' },
        { speaker: '{player}', portrait: 'heroine', text: '안녕하세요! 혹시 가사는 보통 어디서 찾으세요? 저는 자꾸 거창한 말만 쓰려다 막혀서요.' },
        { speaker: WOODY, portrait: 'npc', text: '거창한 건 어렵지. 지금 눈앞에 보이는 거 하나만 말해 봐요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(눈앞에 보이는 것… 세리의 빨간 리드줄, 낡은 밥그릇, 밤 11시 40분에 켜 두던 스탠드 불빛.)' },
        { speaker: WOODY, portrait: 'npc', text: '강아지 밥그릇도 노래가 될걸요? 진짜로 본 건 거짓말을 안 하니까.' },
        { speaker: '세리', portrait: 'seri', text: '(밥그릇이라는 단어에 귀가 번쩍! 컹!)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'gracias_a_la_vida', text: '(멋진 시를 지으려 애쓰지 않아도 되는구나. 내가 매일 보는 작은 풍경 하나가 이미 내 이야기였어.)', setFlag: 'c5_metWoody', addNote: '5장: 우디 거스리 옆에서 추상적인 말 대신 눈앞의 구체적인 사물과 일상에서 첫 문장을 찾는 법을 깨달았다(장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 창가 집의 조니 미첼 씨한테도 가 보자.)' }
      ],
      c5_woody_after: [
        { speaker: WOODY, portrait: 'npc', recordId: 'gracias_a_la_vida', text: '(기타를 툭툭 두드리며 세리에게 손을 흔든다.) 밥그릇 노래, 기대할게요!' }
      ],

      // ④ 조니 미첼 (& 밥 딜런) · 화자와 변칙 조율 (10줄)
      c5_dylan_joni_1: [
        { speaker: JONI, portrait: 'npc', recordId: 'a_case_of_you', text: '(창가에서 〈A Case of You〉를 준비하며 기타 줄을 보통과 다른 음높이로 조율하다가 손을 흔든다.)' },
        { speaker: JONI, portrait: 'npc', text: '어서 와요. 방금 들은 화음, 조금 낯설죠? 줄 조율을 바꿨거든요.' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 익숙한 기타인데 갑자기 다른 악기 같아요. 가사도… 누군가한테 편지 쓰듯 적으시네요.' },
        { speaker: JONI, portrait: 'npc', text: '줄 조율만 조금 바꿔도 집 안 공기가 달라지죠. 누구한테 하는 말인지 떠올리면 숨 길이도 저절로 정해져요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'a_case_of_you', text: '(누구한테 하는 말일까. 내 「산책」은… 밤늦게 잠든 내 옆에서 리드줄을 물고 기다려 준 세리에게, 그리고 망설이던 나에게 건네는 말이다.)' },
        { speaker: '세리', portrait: 'seri', text: '(창가 햇살 아래 주인 발등 위에 턱을 가만히 얹는다. 💛)' },
        { speaker: JONI, portrait: 'npc', text: '표정이 달라졌네요. 지금 떠오른 그 말, 식기 전에 캐럴한테 가서 적어 봐요.', setFlag: 'c5_metJoni', addNote: '5장: 조니 미첼이 《Blue》의 〈A Case of You〉를 앞두고 변칙 조율과 고백적 화자로 노래의 호흡을 빚는 장면을 봤다(장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 캐럴 킹 씨 피아노 옆으로 돌아가서 내 첫 가사 한 줄을 적어 보자.)' }
      ],
      c5_dylan_joni_after: [
        { speaker: JONI, portrait: 'npc', recordId: 'a_case_of_you', text: '(창가 바람을 맞으며 맑은 화음을 천천히 울린다.)' }
      ],

      // ⑤ 캐럴 킹 재방문 · 내 첫 가사 한 줄 선택 (11줄)
      c5_carole_jam: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '돌아왔네요! 바람 좀 쐬니까 한 줄 떠올랐어요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네… 멋지게 꾸미지 않고, 내가 진짜로 본 장면과 전하고 싶은 말로 적어 보려고요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(「산책」에 처음 넣을 내 가사 한 줄. 어떤 문장으로 시작할까?)', munan: true, choices: [
          { label: '「찾아와줘서 고마워」 (세리와 내게 건네는 말)', next: 'c5_jam_done', setFlag: 'bar_c5=찾아와줘서 고마워', sound: 'c5_lyric_thanks' },
          { label: '「현관 앞 빨간 리드줄과 발소리」 (매일 보던 풍경)', next: 'c5_jam_done', setFlag: 'bar_c5=빨간 리드줄과 발소리', sound: 'c5_lyric_plain' },
          { label: '「밤 11시 40분, 식어 가는 스탠드 불빛」 (작업실의 밤)', next: 'c5_jam_done', setFlag: 'bar_c5=밤 11시 40분의 불빛', sound: 'c5_lyric_warm' }
        ] }
      ],
      c5_jam_done: [
        { speaker: CAROLE, portrait: 'npc', text: '(노트 위 한 줄을 같이 보며 따뜻하게 웃더니, 피아노로 부드럽게 코드를 얹어 준다.)' },
        { speaker: CAROLE, portrait: 'npc', text: '그거면 충분해요. 진짜로 본 거잖아요.' },
        { speaker: '세리', portrait: 'seri', text: '(자기 이야기가 들어간 줄 알았는지 귀를 쫑긋 세우고 빙글 한 바퀴 돈다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(거창한 말보다 내가 매일 보는 작은 풍경 하나, 고맙다는 솔직한 말 한 줄이 노래를 움직인다.)', onShow: 'barGained:c5', setFlag: 'c5_doorOpen', addNote: '「산책」 소절 5: 캐럴 킹의 1971년 《Tapestry》·〈It\'s Too Late〉 피아노 옆에서 처음으로 직접 적은 내 가사 한 줄 (5장 · 바람언덕 ✎).' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 내 이름도, 내 가사도 적었다. …어쩐지 무대 위에 서 보고 싶다는 마음이 처음으로 올라온다.)' }
      ],
      c5_carole_after: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '또 한 줄 떠올랐어요? 천천히 적어요.' }
      ],

      // ⑥ 떠나기 (4줄)
      c5_leave: [
        { speaker: '세리', portrait: 'seri', text: '(언덕 아래로 붉은 네온 불빛이 반짝이는 골목 쪽을 한참 바라본다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '저 아래… 공연장 불빛인가 봐. 전깃불거리.' },
        { speaker: '세리', portrait: 'seri', text: '(평소보다 조금 진지한 얼굴로 주인 옆에 바짝 붙어 선다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '응, 같이 내려가 보자.' }
      ]
    });

    Object.assign(ST.route, {
      c5_carole:     (f) => (!f.c5_metCarole ? 'c5_carole_1' : (!f.c5_metWoody || !f.c5_metJoni) ? 'c5_carole_wait' : !f.bar_c5 ? 'c5_carole_jam' : 'c5_carole_after'),
      c5_woody:      (f) => (!f.c5_metWoody ? 'c5_woody_1' : 'c5_woody_after'),
      c5_dylan_joni: (f) => (!f.c5_metJoni ? 'c5_dylan_joni_1' : 'c5_dylan_joni_after')
    });
    Object.assign(ST.onEnd, {
      c5_jam_done: 'seriToLeave',
      c5_leave: 'diaryGo:c5|electric_c6|1860,1460'
    });
  }

  // =========================================================================
  // 6장 · 전깃불거리 (록 · 1967 런던) · 장면 electric_c6 · **가장 큰 고비**
  //   흐름: ① 첫 클럽 무대 도전 → ② 실수 & 연주 중단 & "무난하다" 트라우마 폭발
  //         → ③ 세리 침묵 구간(짖지도 뛰지도 않고 발목에 조용히 붙어 있음)
  //         → ④ 비틀스·빌리 프레스턴(긴장을 푸는 합주) & 존 레논(장식 뺀 진심)으로 회복
  //         → ⑤ 지미 헨드릭스 옆 무대 재도전, 끊긴 자리에서 끝까지 쳐 냄 (bar_c6)
  //   규칙: 이큐현 절대 미등장! (6장 실패·침묵 구간)
  //   목표: 60~70줄 (현재 66줄)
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
      // ① 도착 (5줄)
      c6_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(진공관 앰프가 뜨겁게 데워지는 냄새. 비 젖은 런던 골목 아래 지하 공연장에서 거친 일렉트릭 기타 소리가 올라온다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(5장까지 모은 소절들… 오늘은 처음으로 관객 앞에서 「산책」을 쳐 보고 싶다. 오픈 마이크 명단에 내 이름도 적혀 있어.)' },
        { speaker: '세리', portrait: 'seri', text: '(소리가 커서인지 귀를 살짝 뒤로 눕힌 채, 평소보다 차분하게 주인 발걸음에 맞춰 걷는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '괜찮아, 세리야. 나도 조금 떨리긴 한데… 해 볼 수 있을 거야.' },
        { speaker: '{player}', portrait: 'heroine', text: '(먼저 아래쪽 지하 공연장 무대로 가 보자. 지미 헨드릭스 순서 다음이 내 차례야.)' }
      ],

      // ② 첫 무대 실패 & 세리 침묵 구간 (18줄)
      c6_hendrix_fail: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(지하 공연장 작은 무대. 막 〈Purple Haze〉의 찌그러진 기타 리프를 점검하던 지미 헨드릭스 다음으로 내 이름이 불렸다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '(기타를 내려놓으며 무대 쪽으로 고개를 까딱한다.) 다음 순서예요? 편하게 가요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(조명이 눈앞을 찌른다. 객석 사람들이 이쪽을 본다. 피아노 의자에 앉자마자 손끝이 차갑게 굳는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(하나, 둘… 첫 마디는 나갔다. 그런데 두 번째 마디에서 손가락이 미끄러지고— 삐끗, 거친 불협화음이 터진다.)', onShow: 'sound:c6_miss_stop' },
        { speaker: '{player}', portrait: 'heroine', text: '(소리가 뚝 멈췄다. 머리가 하얘진다. 손이 건반 위에서 떨려서 다음 음을 못 누르겠다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(객석의 짧은 정적, 그리고 웅성거림. 머릿속에 또 그 단어가 커다랗게 울린다. "무난하다." …아니, 무난하지도 못했어. 완전히 망쳤어.)', munan: true },
        { speaker: '{player}', portrait: 'heroine', text: '죄, 죄송합니다…! (건반 뚜껑을 닫지도 못한 채 무대 아래로 내려와 버렸다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(손을 쥐었다 펴 봐도 계속 떨린다. 남들 앞에서 내 이름으로 노래하는 건 역시 나한테 무리였나 봐…)' },
        { speaker: '세리', portrait: 'seri', text: '(……)' },
        { speaker: '{player}', portrait: 'heroine', text: '(세리가 짖지도, 꼬리를 흔들지도 않는다. 평소처럼 장난치며 달려들지도 않는다.)' },
        { speaker: '세리', portrait: 'seri', text: '(그저 무대 옆 어두운 벽 쪽으로 조용히 다가와, 주인의 발목에 따뜻한 옆구리를 꼭 기대고 앉는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '…세리야. 나 망쳤지. 방에서 혼자 칠 땐 괜찮았는데, 왜 여기선 두 마디도 못 갔을까.' },
        { speaker: '세리', portrait: 'seri', text: '(아무 소리도 내지 않는다. 다만 발목에 닿은 체온이 조금도 물러나지 않고 그대로 머문다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '(무대 뒤편으로 와 물병 하나를 슬쩍 건네며 말한다.) 괜찮아요. 바람 좀 쐬고 와요. 무대는 안 도망가니까.' },
        { speaker: '{player}', portrait: 'heroine', text: '(물병을 받아 들자 차가운 물방울이 손바닥에 맺힌다. 아까까지 얼어붙어 있던 손끝이 조금씩 돌아온다.)' },
        { speaker: '세리', portrait: 'seri', text: '(여전히 아무 소리도 내지 않는다. 다만 주인이 일어서자 발목에서 한 뼘도 떨어지지 않고 나란히 선다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(세리도 알고 있구나. 지금은 억지로 웃어 달라는 말보다, 그저 옆에 있어 주는 게 필요하다는 걸.)' },
        { speaker: '{player}', portrait: 'heroine', text: '…감사합니다. 잠깐 골목 좀 걷고 올게요.', setFlag: 'c6_failed', addNote: '6장 전깃불거리: 첫 클럽 무대에서 두 번째 마디에 실수해 연주를 멈추고 내려왔다. 세리는 짖지 않고 조용히 발목 옆에 붙어 앉아 있었다.' },
        { speaker: '{player}', portrait: 'heroine', text: '(골목 안쪽 녹음실이랑 하얀 피아노 방에 불이 켜져 있다. 잠깐 숨 좀 고르고 와야겠어.)' }
      ],
      c6_hendrix_wait: [
        { speaker: HENDRIX, portrait: 'npc', recordId: 'purple_haze', text: '(앰프 옆에서 기타 줄을 만지며 고개를 끄덕인다.) 천천히 숨 돌리고 와요. 골목 안쪽 녹음실도 구경해 보고.' }
      ],

      // ③ 비틀스 & 빌리 프레스턴 · 긴장 풀기 (12줄)
      c6_beatles_1: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'get_back', text: '(1969년 애플 스튜디오. 문틈으로 보니 녹음실 공기가 얼음장처럼 굳어 있다. 서로 눈도 잘 안 마주치고 있다.)' },
        { speaker: PRESTON, portrait: 'npc', recordId: 'get_back', text: '(그때 빌리 프레스턴이 앰프를 살짝 옮겨 의자를 놓고, 〈Get Back〉에 따뜻한 일렉트릭 피아노를 한 줄 얹는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(…어? 방금까지 굳어 있던 밴드 네 사람의 어깨가 스르르 풀리면서, 서로 쳐다보고 웃기 시작했다.)' },
        { speaker: PRESTON, portrait: 'npc', text: '어, 문 앞에 서 계셨네! 같이 치면 훨씬 재밌죠? 여기 앉아요!' },
        { speaker: '{player}', portrait: 'heroine', text: '저… 방금 무대에서 틀려서 내려왔거든요. 남들 앞이 너무 무서워서요.' },
        { speaker: PRESTON, portrait: 'npc', text: '하하, 여기도 아까까지 분위기 살벌했어요. 한 번 같이 맞춰 볼래요? 부담 없이.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'get_back', text: '(빌리의 건반 옆에서 작은 코드 하나를 얹어 본다. 틀릴까 봐 잔뜩 힘 들어가 있던 손목이 조금 풀린다.)' },
        { speaker: '세리', portrait: 'seri', text: '(문턱에 조용히 앉아 주인 손끝을 바라보다가, 꼬리를 아주 작게 한 번 흔든다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(완벽해서 풀리는 게 아니구나. 같이 숨 쉬는 사람이 옆에 있으면 공기가 바뀌는 거야.)', setFlag: 'c6_metBeatles', addNote: '6장: 1969년 애플 스튜디오에서 빌리 프레스턴이 비틀즈 〈Get Back〉 녹음에 합류해 얼어붙은 긴장을 푸는 장면을 봤다(실제 기록 · 장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(건너편 작은 방에서 맑은 피아노 소리가 들린다. 거기도 잠깐 들러 볼까.)' }
      ],
      c6_beatles_after: [
        { speaker: PRESTON, portrait: 'npc', recordId: 'get_back', text: '(일렉트릭 피아노를 신나게 치며 손을 흔든다.) 훨씬 표정 좋아졌어요!' }
      ],

      // ④ 존 레논 · 장식 덜어낸 진심 (10줄)
      c6_lennon_1: [
        { speaker: LENNON, portrait: 'npc', text: '(하얀 피아노 앞에 혼자 앉아 단순하고 맑은 화음 두 개를 천천히 짚고 있다.)' },
        { speaker: LENNON, portrait: 'npc', text: '어서 와요. 차가 식기 전에 한 번만 더 쳐 볼게요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(거대한 밴드도, 화려한 효과도 없다. 피아노 하나와 정직한 목소리 한 줄뿐인데 방이 꽉 찬다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(아까 무대에서 내가 왜 무너졌는지 조금 알 것 같아. 잘 보이려고, 안 틀리려고만 하다가 정작 내 노래를 놓쳐 버렸어.)' },
        { speaker: LENNON, portrait: 'npc', text: '(잔잔하게 웃으며 피아노 옆 빈자리를 가리킨다.) 그 강아지, 아주 든든하네요.' },
        { speaker: '세리', portrait: 'seri', text: '(주인 손등에 따뜻한 코끝을 조용히 한 번 대어 본다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(응, 세리야. 아까 무대에 두고 온 마디… 다시 가서 끝까지 쳐 보고 싶어.)', setFlag: 'c6_metLennon', addNote: '6장: 존 레논의 소박한 피아노 앞에서 화려한 장식보다 정직한 진심이 먼저라는 걸 느꼈다(장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(지하 공연장, 지미 헨드릭스 씨 옆 무대로 다시 돌아가자.)' }
      ],
      c6_lennon_after: [
        { speaker: LENNON, portrait: 'npc', text: '(찻잔을 들며 짧게 고개를 끄덕인다.) 이번엔 끝까지 가 봐요.' }
      ],

      // ⑤ 지미 헨드릭스 재도전 · 끝까지 친 마디 (15줄)
      c6_hendrix_retry: [
        { speaker: HENDRIX, portrait: 'npc', recordId: 'purple_haze', text: '(앰프 옆에서 기타 피드백 소리를 다듬던 지미가 돌아온 주인을 보고 씩 웃는다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '돌아왔네. 처음부터 말고, 아까 끊긴 데서 다시 가 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네… 이번엔 안 도망치고 끝까지 쳐 볼게요.' },
        { speaker: '세리', portrait: 'seri', text: '(무대 계단 아래에 앉아 주인과 눈을 딱 맞춘다. 꼬리가 천천히, 단단하게 한 번 흔들린다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(〈Purple Haze〉에서 앰프의 거친 잡음마저 자기 소리로 끌어안은 사람처럼— 흔들려도 멈추지 않고 끝까지 밀고 나가자.)', choices: [
          { label: '틀린 음 그대로 안고 끝까지 치기', next: 'c6_jam_done', setFlag: 'bar_c6=흔들려도 끝까지 친 마디', sound: 'c6_finish_steady' },
          { label: '박자를 힘 있게 밀어 끝까지 치기', next: 'c6_jam_done', setFlag: 'bar_c6=힘 있게 끝까지 친 마디', sound: 'c6_finish_bold' }
        ] }
      ],
      c6_jam_done: [
        { speaker: '{player}', portrait: 'heroine', text: '(중간에 살짝 흔들렸다. 그래도 손을 떼지 않았다. 마지막 화음이 울리고, 객석에서 따뜻한 박수가 터진다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '(피크를 손가락 사이로 돌리며 환하게 웃는다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '거 봐, 끝까지 갔잖아. 멋졌어요.' },
        { speaker: '세리', portrait: 'seri', text: '(그제야 깡총 뛰어올라 주인 손등에 코를 톡— 톡— 대고 꼬리를 세차게 흔든다! ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(안 틀리려고 움츠리는 것보다, 흔들려도 끝까지 밀고 가는 마디가 훨씬 크구나. 손이 다시 따뜻해졌어.)', onShow: 'barGained:c6', setFlag: 'c6_doorOpen', addNote: '「산책」 소절 6: 지미 헨드릭스(1967 〈Purple Haze〉)의 앰프 옆 작은 무대에서 실패를 딛고 끝까지 쳐 낸 마디 (6장 · 전깃불거리 ✎).' },
        { speaker: '{player}', portrait: 'heroine', text: '(지하 공연장 계단을 올라오니 런던 밤공기가 코끝에 닿는다. 방금 전까지 그토록 무거웠던 무대가 이제는 조금 가까워졌다.)' },
        { speaker: '세리', portrait: 'seri', text: '(주인 치마 끝을 코로 살짝 건드리고는, 평소처럼 활기차게 꼬리를 붕붕 흔든다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(무너지지 않으려고 버티는 것보다, 무너진 자리에서 다시 손 올리는 법을 배운 밤이었다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '고마워, 세리야. 아까 조용히 옆에 있어 줘서 정말 고마워.' }
      ],
      c6_hendrix_after: [
        { speaker: HENDRIX, portrait: 'npc', recordId: 'purple_haze', text: '(앰프 옆에 기대어 기타 줄을 가볍게 튕기며 엄지를 척 들어 보인다.)' }
      ],

      // ⑥ 떠나기 (4줄)
      c6_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 골목 너머에서 따뜻한 바닷바람 냄새를 맡고 가볍게 앞장선다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '밤공기가 아까보다 훨씬 가볍다.' },
        { speaker: '세리', portrait: 'seri', text: '(주인을 한 번 돌아보며 작게 컹!)' },
        { speaker: '{player}', portrait: 'heroine', text: '응, 다음 항구로 가자. 7장 리듬 교역항이야.' }
      ]
    });

    Object.assign(ST.route, {
      c6_hendrix: (f) => (!f.c6_failed ? 'c6_hendrix_fail' : (!f.c6_metBeatles || !f.c6_metLennon) ? 'c6_hendrix_wait' : !f.bar_c6 ? 'c6_hendrix_retry' : 'c6_hendrix_after'),
      c6_beatles: (f) => (!f.c6_metBeatles ? 'c6_beatles_1' : 'c6_beatles_after'),
      c6_lennon:  (f) => (!f.c6_metLennon ? 'c6_lennon_1' : 'c6_lennon_after')
    });
    Object.assign(ST.onEnd, {
      c6_jam_done: 'seriToLeave',
      c6_leave: 'diaryGo:c6|global_c7|1480,1560'
    });
  }

  // =========================================================================
  // 7장 · 리듬 교역항 (킹스턴 · 라고스 · 자메이카) · 장면 global_c7
  //   사건: 믹싱 데스크 페이더 체험(소리 빼기) → 펠라(리듬 겹치기) & 말리(뒷박과 한 줄 지키기) 비교 → 빈 박 완성.
  //   목표: 50~60줄 (현재 56줄)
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
      // ① 도착 해프닝 (6줄)
      c7_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(뜨거운 햇살과 묵직한 저음이 항구 바닥까지 둥둥 울린다. 정박한 배마다 세계 각지의 다른 리듬이 실려 들어온다.)' },
        { speaker: '세리', portrait: 'seri', text: '(대형 스피커 앞 나무 바닥이 진동하자 발바닥이 간지러운지 앞발을 번갈아 톡톡 든다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '하하, 바닥이 울려서 신기하지? 6장 무대 끝나고 나니까 귀가 좀 더 열린 기분이야.' },
        { speaker: '{player}', portrait: 'heroine', text: '(그런데 「산책」 악보를 보니까… 6장에서 끝까지 밀어붙인 뒤로 소리가 너무 빽빽해졌어. 숨통이 좀 막힌 느낌이야.)' },
        { speaker: '세리', portrait: 'seri', text: '(오른쪽 믹싱 데크 쪽에서 메아리가 길게 퍼지자 귀를 쫑긋 세우고 그쪽으로 걷는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '어, 저기선 오히려 소리가 툭툭 비어 있네? 오른쪽 킹 터비 씨 스튜디오로 가 보자.' }
      ],

      // ② 킹 터비 첫 만남 · 소리 빼기 체험 & 항구 심부름 (11줄)
      c7_tubby_1: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '(〈King Tubby Meets Rockers Uptown〉을 믹싱하며 음량 조절 막대(페이더)를 과감히 툭 내린다. 보컬과 드럼이 사라지고 베이스와 쇠 용수철 울림만 크게 남는다.)' },
        { speaker: TUBBY, portrait: 'npc', text: '어, 구경 왔어요? 강아지도 저음 잘 듣네. 이쪽 막대 한번 내려 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', text: '제가요? …어, 보컬이랑 기타를 뺐는데 방이 갑자기 두 배로 넓어진 것 같아요!' },
        { speaker: TUBBY, portrait: 'npc', text: '재밌죠? 뭘 더 넣을지보다 뭘 뺄지 고르는 게 믹싱이에요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(악기를 더하는 게 아니라 과감히 빼 버렸는데, 오히려 그 빈자리가 춤추게 만든다. 현대 리믹스의 시초가 된 킹스턴의 ‘덥(Dub)’ 방식!)' },
        { speaker: TUBBY, portrait: 'npc', text: '부두 쪽에 펠라랑 밥도 와 있어요. 그쪽 리듬도 한 번씩 듣고 와 봐요. 그럼 뭘 비울지 딱 감이 올 거예요.', setFlag: 'c7_metTubby', addNote: '7장 리듬 교역항: 킹 터비의 믹싱 콘솔에서 페이더를 내려 소리를 덜어내는 ‘덥(Dub)’ 방식을 체험했다(실제 기록: 1976 〈King Tubby Meets Rockers Uptown〉 · 장면은 ✎ 창작).' },
        { speaker: '세리', portrait: 'seri', text: '(스피커 앞 진동에 맞춰 꼬리를 느긋하게 흔든다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '(페이더 하나를 내렸을 뿐인데, 빽빽해서 숨 막히던 소리가 갑자기 시원하게 열렸다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(1장에서 베시 씨가 가르쳐 준 ‘쉼’이 노래의 숨구멍이었다면, 여기 킹스턴의 ‘빈 박’은 공간 자체를 춤추게 만드는 기술이구나.)' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 펠라 쿠티 씨 합주랑 밥 말리 씨 쪽 부두도 다녀올게요.' }
      ],
      c7_tubby_wait: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '부두 쪽 펠라랑 밥 보고 왔어요? 듣고 오면 여기서 같이 막대 내려 봐요.' }
      ],

      // ③ 펠라 쿠티 · 아프로비트 리듬 겹치기 (10줄)
      c7_fela_1: [
        { speaker: FELA, portrait: 'npc', recordId: 'water_no_get_enemy', text: '(〈Water No Get Enemy〉 합주 중. 드러머 토니 앨런의 드럼 위로 색소폰, 기타, 셰이커가 각기 다른 주기로 겹겹이 쌓인다.)' },
        { speaker: FELA, portrait: 'npc', text: '거기 서 있지 말고 발부터 굴러 봐요! 발이 먼저 움직이면 제대로 들은 거야!' },
        { speaker: '세리', portrait: 'seri', text: '(셰이커 소리에 맞춰 앞발을 리드미컬하게 톡, 톡 구른다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(악기가 엄청 많은데도 부딪치지 않는다. 저마다 자기 차례가 아닐 땐 딱 비워 두고, 맞물릴 때만 들어온다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'water_no_get_enemy', text: '(작은 리듬 패턴 여러 개가 서로 자리를 양보하며 하나의 큰 물결이 되는 아프로비트구나.)' },
        { speaker: FELA, portrait: 'npc', text: '하하, 강아지가 박자 제일 잘 타네! 킹 터비한테 이 열기 그대로 가져가요!', setFlag: 'c7_metFela', addNote: '7장: 펠라 쿠티와 토니 앨런의 〈Water No Get Enemy〉 합주에서 여러 리듬이 서로 비켜서며 겹치는 아프로비트를 들었다(장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(한 악기가 쉬는 동안 다른 악기가 그 빈칸을 채우고, 다시 자리를 넘겨 준다. 혼자 다 짊어지지 않아도 리듬은 굴러간다.)' },
        { speaker: '세리', portrait: 'seri', text: '(부두 쪽으로 향하며 꼬리로 가볍게 박자를 맞춘다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 부두 끝 밥 말리 씨 쪽으로 가 보자.)' }
      ],
      c7_fela_after: [
        { speaker: FELA, portrait: 'npc', recordId: 'water_no_get_enemy', text: '(색소폰을 흔들며 유쾌하게 웃는다.) 계속 흔들어요!' }
      ],

      // ④ 밥 말리 · 뒷박과 버리기 싫은 한 줄 (10줄)
      c7_marley_1: [
        { speaker: MARLEY, portrait: 'npc', text: '(부두 끝 햇살 아래, ‘하나-둘-셋-넷’의 강한 첫 박을 비우고 그 사이 뒷박만 기타로 가볍게 쪼개 치며 미소 짓는다.)' },
        { speaker: MARLEY, portrait: 'npc', text: '어서 와요. 강아지도 뒷박을 타네.' },
        { speaker: '세리', portrait: 'seri', text: '(뒷박마다 고개를 까딱, 까딱. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(첫 박을 꾹 누르지 않고 살짝 비워 두니까, 오히려 몸이 저절로 앞으로 기울며 출렁인다.)' },
        { speaker: MARLEY, portrait: 'npc', text: '노래 고치는 중이에요? 다 덜어내도 딱 하나, 제일 버리기 싫은 줄만 남기면 돼요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(제일 버리기 싫은 한 줄… 5장에서 적은 내 가사, 그리고 6장에서 끝까지 쳐 낸 그 마음. 나머지는 과감히 비워도 괜찮아.)' },
        { speaker: MARLEY, portrait: 'npc', text: '자, 이제 터비한테 가서 빈자리 한번 열어 봐요.', setFlag: 'c7_metMarley', addNote: '7장: 부두 끝 밥 말리 앞에서 첫 박을 비우는 레게 뒷박과 핵심 한 줄을 지키는 법을 배웠다(장면은 ✎ 창작).' },
        { speaker: '세리', portrait: 'seri', text: '(바닷바람에 귀를 펄럭이며 부두 끝에서 한 번 크게 기지개를 켠다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(덜어내는 건 포기하는 게 아니라, 진짜 남기고 싶은 한 줄을 더 또렷하게 세우는 일이었구나.)' },
        { speaker: '{player}', portrait: 'heroine', text: '고맙습니다! (킹 터비 씨 믹싱 데스크로 돌아가서 「산책」의 빈 박을 열어 보자.)' }
      ],
      c7_marley_after: [
        { speaker: MARLEY, portrait: 'npc', text: '(바닷바람 속에서 느긋하게 뒷박 기타를 튕긴다.)' }
      ],

      // ⑤ 킹 터비 재방문 · 빈 박 선택 & 소절 획득 (11줄)
      c7_tubby_jam: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '다녀왔네요! 표정 보니까 뭘 뺄지 정한 것 같은데요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 다 채워 넣으려 하지 않고, 제일 소중한 줄이 숨 쉴 수 있게 과감히 비워 보려고요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(믹싱 데스크 페이더 위에 손을 얹는다. 「산책」의 어떤 박을 비워 공간을 열어 볼까?)', munan: true, choices: [
          { label: '둘째 박을 툭 비워 베이스만 남기기', next: 'c7_jam_done', setFlag: 'bar_c7=둘째 박을 비운 그루브', sound: 'c7_dub_drop' },
          { label: '울림이 퍼질 빈 공간을 길게 두기', next: 'c7_jam_done', setFlag: 'bar_c7=잔향을 남긴 빈 박', sound: 'c7_dub_space' }
        ] }
      ],
      c7_jam_done: [
        { speaker: TUBBY, portrait: 'npc', text: '(페이더를 다시 살짝 올리며 엄지를 척 들어 보인다.)' },
        { speaker: TUBBY, portrait: 'npc', text: '오, 공간이 딱 열렸네요. 훨씬 살아나죠?' },
        { speaker: '세리', portrait: 'seri', text: '(비어 있는 박자마다 꼬리를 바닥에 한 번씩 툭— ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(1장의 쉼표가 숨 쉬는 자리였다면, 7장의 빈 박은 몸이 저절로 흔들리는 자리구나.)', onShow: 'barGained:c7', setFlag: 'c7_doorOpen', addNote: '「산책」 소절 7: 킹 터비의 1976년 〈King Tubby Meets Rockers Uptown〉 덥 믹싱에서 소리를 덜어내 공간을 연 빈 박 (7장 · 리듬 교역항 ✎).' },
        { speaker: '{player}', portrait: 'heroine', text: '(소리가 가벼워지니 오히려 멀리까지 뻗어 나간다. 다음 마을엔 어떤 빛이 기다릴까.)' }
      ],
      c7_tubby_after: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '(스프링 리버브의 긴 울림에 맞춰 고개를 천천히 끄덕인다.)' }
      ],

      // ⑥ 떠나기 (4줄)
      c7_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 너머, 푸르게 반짝이는 유리 공방 불빛을 향해 걸어간다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '우와, 밤하늘 별처럼 반짝이는 소리가 들려.' },
        { speaker: '세리', portrait: 'seri', text: '(신기한 듯 귀를 앞뒤로 쫑긋거린다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '8장 빛의 공방으로 가 보자.' }
      ]
    });

    Object.assign(ST.route, {
      c7_tubby:  (f) => (!f.c7_metTubby ? 'c7_tubby_1' : (!f.c7_metFela || !f.c7_metMarley) ? 'c7_tubby_wait' : !f.bar_c7 ? 'c7_tubby_jam' : 'c7_tubby_after'),
      c7_fela:   (f) => (!f.c7_metFela ? 'c7_fela_1' : 'c7_fela_after'),
      c7_marley: (f) => (!f.c7_metMarley ? 'c7_marley_1' : 'c7_marley_after')
    });
    Object.assign(ST.onEnd, {
      c7_jam_done: 'seriToLeave',
      c7_leave: 'diaryGo:c7|light_c8|1860,1620'
    });
  }

  // =========================================================================
  // 8장 · 빛의 공방 (전자음악 · 신시사이저) · 장면 light_c8
  //   사건: 세리가 엉킨 테이프 조각을 발견 → 델리아(테이프 손편집) & 웬디(음색 설계) → 도나 서머(기계 박자 vs 사람 숨) 완성.
  //   목표: 50~60줄 (현재 56줄)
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
      // ① 도착 해프닝 (6줄)
      c8_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(유리 공방 안팎으로 푸른 LED 불빛이 깜빡이고, 전자 악기의 규칙적인 박자가 한 치의 오차도 없이 뛴다.)' },
        { speaker: '세리', portrait: 'seri', text: '(바닥에 뱀처럼 늘어진 패치 케이블 사이를 킁킁거리다, 반짝이는 갈색 자기 테이프 조각 하나를 발로 톡 건드린다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '어, 세리야 그건 씹으면 안 돼! …어라, 테이프 끝에 "BBC · 1963"이라고 작게 적혀 있네.' },
        { speaker: '{player}', portrait: 'heroine', text: '(기계 소리가 너무 칼같이 정확해서 왠지 조금 차갑게 느껴진다. 내가 작업실 노트북 앞에서 메트로놈만 켜 두고 막막해하던 밤이랑 닮았어.)' },
        { speaker: '세리', portrait: 'seri', text: '(깜빡이는 불빛을 보며 고개를 갸웃하더니 공방 안쪽 작업대 쪽으로 걷는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '일단 이 테이프 주인부터 찾아 주자. 안쪽 공방에 델리아 씨랑 웬디 씨, 그리고 야간 데크에 도나 씨가 있대.' }
      ],

      // ② 델리아 더비셔 · 테이프 손편집 심부름 (11줄)
      c8_delia_1: [
        { speaker: DELIA, portrait: 'npc', recordId: 'doctor_who_theme', text: '(1963년 BBC 공방. 〈Doctor Who Theme〉를 만들기 위해 자와 면도날로 녹음 테이프를 밀리미터 단위로 잘라 이어 붙이고 있다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '저기, 혹시 바닥에 떨어진 이 테이프 조각… 델리아 씨 건가요?' },
        { speaker: DELIA, portrait: 'npc', text: '아! 세상에, 그 저음 조각 찾고 있었어요! 강아지가 물어 오지 않아서 다행이네요, 고마워요!' },
        { speaker: '세리', portrait: 'seri', text: '(안 씹었다는 듯 당당하게 가슴을 펴고 앉는다. 🐾)' },
        { speaker: DELIA, portrait: 'npc', text: '조금만 기다려요, 테이프 풀 마르면 바로 틀어 줄게요.' },
        { speaker: DELIA, portrait: 'npc', recordId: 'doctor_who_theme', text: '(이어 붙인 테이프가 돌아가자, 신비롭게 일렁이는 전자 멜로디가 공방에 가득 울린다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'doctor_who_theme', text: '(신시사이저도 없던 1963년에, 손으로 테이프를 자르고 붙여서 이런 미래의 소리를 만들었다니… 기계 소리에도 결국 사람 손끝이 담겨 있었어.)' },
        { speaker: DELIA, portrait: 'npc', text: '이 테이프 음색 메모, 옆방 웬디한테도 보여 줄래요? 신시사이저로 비교해 보면 재밌을 거예요.', setFlag: 'c8_metDelia', addNote: '8장 빛의 공방: 1963년 BBC 공방에서 델리아 더비셔가 테이프를 손으로 잘라 붙여 〈Doctor Who Theme〉를 만드는 작업을 봤다(실제 기록 · 장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(면도날로 테이프를 자르는 손끝이 마치 악기를 다루는 연주자 같았다. 전자음악이 차갑기만 한 건 내 편견이었어.)' },
        { speaker: '세리', portrait: 'seri', text: '(델리아 작업대 밑에서 한 번 킁킁거리더니, 옆방 신시사이저 불빛 쪽으로 걸어간다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 옆방 웬디 카를로스 씨한테 전해 드릴게요.' }
      ],
      c8_delia_after: [
        { speaker: DELIA, portrait: 'npc', recordId: 'doctor_who_theme', text: '(자를 대고 다음 테이프 길이를 재며 미소 짓는다.) 또 구경 와요!' }
      ],

      // ③ 웬디 카를로스 · 무그 신시사이저 음색 설계 (10줄)
      c8_wendy_1: [
        { speaker: WENDY, portrait: 'npc', recordId: 'behind_the_mask', text: '(거대한 벽 같은 무그 신시사이저 앞에서 패치 케이블을 꽂아 소리의 밝기와 첫 어택을 조절하고 있다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '안녕하세요! 델리아 씨가 테이프 메모 전해 달라고 하셨어요.' },
        { speaker: WENDY, portrait: 'npc', text: '오, 델리아가 보냈군요. 잠깐 들어 볼래요? 이 선 하나만 옮겨 꽂아 봐요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(케이블을 한 칸 옮겨 꽂고 같은 ‘도’ 음을 눌렀다. 날카롭던 소리가 갑자기 따뜻한 플루트처럼 부드러워진다!)' },
        { speaker: '세리', portrait: 'seri', text: '(소리가 부드러워지자 귀를 쫑긋 세우고 꼬리를 흔든다. ♪)' },
        { speaker: WENDY, portrait: 'npc', text: '같은 음도 선 하나만 바꾸면 전혀 다른 악기가 돼요. 마음에 든 설정은 꼭 노트에 적어 둬요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'behind_the_mask', text: '(음표만 고르는 게 아니라, 내 노래가 어떤 온도와 질감으로 들릴지 ‘소리 색깔’을 정하는 일도 작곡이구나.)', setFlag: 'c8_metWendy', addNote: '8장: 웬디 카를로스의 무그 신시사이저에서 패치 케이블로 같은 음의 질감과 온도를 바꾸는 음색 설계를 체험했다(장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(노트에 방금 찾은 따뜻한 신스 음색 설정을 꼼꼼히 적어 둔다. 나중에 작업실에 돌아가도 내 손으로 다시 꺼낼 수 있게.)' },
        { speaker: '세리', portrait: 'seri', text: '(노트 귀퉁이에 코를 살짝 대고 확인하듯 킁킁거린다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 야간 데크에서 노래하는 도나 서머 씨한테 가 보자.)' }
      ],
      c8_wendy_after: [
        { speaker: WENDY, portrait: 'npc', recordId: 'behind_the_mask', text: '(노브를 천천히 돌리며 따뜻한 신스 음색을 들려준다.)' }
      ],

      // ④ 도나 서머 · 기계 박자 위 사람 숨 (15줄)
      c8_donna_wait: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(헤드폰을 고쳐 쓰며 손을 흔든다.) 곧 녹음 들어가요! 안쪽 델리아랑 웬디 공방 먼저 보고 와요.' }
      ],
      c8_donna_1: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(조르조 모로더의 자동 반복 신시사이저가 한 치의 흔들림 없이 달리는 〈I Feel Love〉 비트 위에서, 도나 서머가 숨을 길게 실어 노래를 뻗는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(깜짝 놀랐다. 기계 박자는 똑같이 반복되는데, 도나 씨 목소리가 들어오는 순간 방 안 전체가 뜨겁게 살아난다.)' },
        { speaker: DONNA, portrait: 'npc', text: '기계 박자가 빠르죠? 그래도 숨은 내 속도대로 쉬면 돼요.' },
        { speaker: '{player}', portrait: 'heroine', text: '기계에 맞춰서 숨까지 똑같이 쪼개야 하는 줄 알았어요… 작업실 메트로놈 앞에서도 늘 쫓기는 기분이었거든요.' },
        { speaker: DONNA, portrait: 'npc', text: '아니에요. 기계가 흔들림 없이 바닥을 잡아 주니까, 나는 오히려 마음 놓고 길게 숨 쉴 수 있어요. 한번 얹어 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(기계가 흔들림 없이 반복할수록, 그 위에 얹는 내 호흡의 길이가 더 또렷해진다. 〈I Feel Love〉 세션 옆에서 내 숨의 길이를 정해 보자.)', munan: true, choices: [
          { label: '한 숨 가득 길게 뻗어 얹기', next: 'c8_jam_done', setFlag: 'bar_c8=한 숨 길게 뻗은 마디', sound: 'c8_pulse_breath' },
          { label: '반복 박자 위로 가볍게 띄워 흘리기', next: 'c8_jam_done', setFlag: 'bar_c8=반복 위로 띄운 마디', sound: 'c8_pulse_float' }
        ] }
      ],
      c8_jam_done: [
        { speaker: DONNA, portrait: 'npc', text: '(마이크 너머로 환하게 웃으며 손을 흔든다.)' },
        { speaker: DONNA, portrait: 'npc', text: '지금 그 숨, 아주 예뻤어요.' },
        { speaker: '세리', portrait: 'seri', text: '(신시사이저 불빛이 깜빡일 때마다 눈을 천천히 깜빡이며 숨을 맞춘다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(차가운 기계 소리라도, 내 호흡을 얹으면 금세 사람 온도가 스며드는구나. 이제 노트북 메트로놈도 덜 무서울 것 같아.)', onShow: 'barGained:c8', setFlag: 'c8_doorOpen', addNote: '「산책」 소절 8: 도나 서머·조르조 모로더의 1977년 〈I Feel Love〉 신스 시퀀서 위에서 숨으로 길이를 정한 마디 (8장 · 빛의 공방 ✎).' },
        { speaker: '{player}', portrait: 'heroine', text: '(기계 박자가 흔들림 없이 바닥을 지켜 주니까, 그 위에서 내 목소리가 오히려 더 자유롭게 숨 쉴 수 있었다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(프롤로그에서 노트북 메트로놈 소리만 들어도 숨이 막히던 내가… 이제는 그 박자 위에서 노래를 띄울 수 있구나.)' },
        { speaker: '세리', portrait: 'seri', text: '(유리 공방 창문에 비친 주인을 올려다보며 뿌듯하게 꼬리를 흔든다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 남은 마을은 단 두 곳. 「산책」이 점점 진짜 한 곡의 모양을 갖춰 가고 있다.)' }
      ],
      c8_donna_after: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(일정한 전자 박자 위로 가볍게 허밍을 얹는다.)' }
      ],

      // ⑤ 떠나기 (4줄)
      c8_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 끝에서 힘찬 드럼 리듬과 사람들 웃음소리가 들리자 꼬리를 쫑긋 세운다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '어, 저쪽엔 동네 파티라도 열렸나 봐!' },
        { speaker: '세리', portrait: 'seri', text: '(신나서 앞발을 톡톡 구른다. 컹!)' },
        { speaker: '{player}', portrait: 'heroine', text: '(유리 공방을 나서는데도 방금 맞춘 내 호흡이 가슴 안에서 따뜻하게 남아 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 끝을 향해 가볍게 깡총 뛰어오른다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '9장 비트 야드다. 가 보자, 세리야!' }
      ]
    });

    Object.assign(ST.route, {
      c8_delia: (f) => (!f.c8_metDelia ? 'c8_delia_1' : 'c8_delia_after'),
      c8_wendy: (f) => (!f.c8_metWendy ? 'c8_wendy_1' : 'c8_wendy_after'),
      c8_donna: (f) => ((!f.c8_metDelia || !f.c8_metWendy) ? 'c8_donna_wait' : !f.bar_c8 ? 'c8_donna_1' : 'c8_donna_after')
    });
    Object.assign(ST.onEnd, {
      c8_jam_done: 'seriToLeave',
      c8_leave: 'diaryGo:c8|hiphop_c9|1920,1460'
    });
  }

  // =========================================================================
  // 9장 · 비트 야드 (1973 브롱크스 힙합 · 샘플링) · 장면 hiphop_c9
  //   사건: 블록 파티 준비 중 빠진 LP 한 장을 세리가 크레이트에서 찾아냄 → 제이 딜라(손맛 스윙) & 실비아 로빈슨(녹음 구조) → 쿨 허크와 브레이크 완성.
  //   목표: 50~60줄 (현재 56줄)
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
      // ① 도착 해프닝 (6줄)
      c9_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(1973년 브롱크스 공원. 가로등에 연결한 대형 스피커 앞에서 동네 사람들이 의자를 옮기며 파티를 준비하고 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(레코드 크레이트 사이를 킁킁거리더니, 빨간 스티커가 붙은 LP 봉투 앞을 앞발로 톡톡 친다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '어, 왜 그래 세리야? 똑같은 판이 한 장 더 들어 있네? 똑같은 음반을 왜 두 장씩 들고 있지?' },
        { speaker: '{player}', portrait: 'heroine', text: '(턴테이블 두 대 앞에서 DJ가 한쪽 판을 찾으며 두리번거리고 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(꼬리를 신나게 흔들며 DJ 부스 쪽으로 앞장선다. 컹!)' },
        { speaker: '{player}', portrait: 'heroine', text: '아, 저분 판인가 보다! 얼른 갖다 드리자.' }
      ],

      // ② DJ 쿨 허크 첫 만남 · 두 번째 판 전달 & 파티 준비 (10줄)
      c9_herc_1: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(주인이 내민 빨간 스티커 LP를 보고 활짝 웃는다.)' },
        { speaker: HERC, portrait: 'npc', text: '아, 그 판 거기 있었네! 고마워요, 강아지가 찾았어요? 센스 있네!' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 근데 똑같은 레코드를 왜 두 장이나 올려놓으시는 거예요?' },
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(노래에서 보컬이 빠지고 드럼만 신나게 터지는 10초짜리 간주— ‘브레이크’— 가 끝나자마자, 반대쪽 턴테이블의 같은 구간으로 매끄럽게 넘긴다!)' },
        { speaker: '{player}', portrait: 'heroine', text: '(와…! 10초 만에 끝날 드럼 구간이 두 판을 번갈아 돌리니까 끝없이 이어진다. 앞사람들이 환호하며 춤추기 시작한다!)' },
        { speaker: HERC, portrait: 'npc', text: '사람들 제일 신나는 부분만 계속 이어 주는 거예요. 잠깐 저쪽 딜라랑 실비아한테도 들러 보고 올래요? 이따 내 옆에서 넘길 타이밍 같이 봐 줘요!', setFlag: 'c9_metHerc', addNote: '9장 비트 야드: 1973년 브롱크스 파티에서 DJ 쿨 허크가 같은 LP 두 장으로 드럼 ‘브레이크’를 끊임없이 이어 붙이는 장면을 봤다(실제 기록 · 장면은 ✎ 창작).' },
        { speaker: '세리', portrait: 'seri', text: '(춤추는 사람들 사이에서 꼬리가 살짝살짝 흔들린다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '(의자를 치우고 사람들이 춤출 자리를 먼저 만든 다음, 제일 신나는 10초만 끝없이 이어 주는 발상… 음악이 책상 위가 아니라 사람들 발밑에서 태어나는 순간이다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(누구에게나 열려 있는 공원 파티 한가운데서, 나도 모르게 어깨가 들썩인다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 저쪽 제이 딜라 씨랑 실비아 로빈슨 씨도 만나 보고 올게요.' }
      ],
      c9_herc_wait: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '딜라랑 실비아 만나고 왔어요? 돌아오면 턴테이블 타이밍 같이 맞춰 봐요!' }
      ],

      // ③ 제이 딜라 · 언퀀타이즈 손맛 스윙 (10줄)
      c9_dilla_1: [
        { speaker: DILLA, portrait: 'npc', recordId: 'dont_cry', text: '(《Donuts》의 〈Don\'t Cry〉를 만들며 옛 소울 음반의 짧은 보컬 조각을 샘플러 패드로 두드린다. 기계 격자에서 아주 미세하게 어긋난 드럼이 묘하게 살아 숨 쉰다.)' },
        { speaker: DILLA, portrait: 'npc', text: '어, 들어와 봐요. 방금 드럼 좀 흔들리는 거 들렸어요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 정확히 박자선에 안 맞추고 일부러 살짝 늦추신 건가요? 이상하게 그게 훨씬 편하게 들려요.' },
        { speaker: DILLA, portrait: 'npc', text: '기계처럼 칼같이 맞는 것보다… 사람 손맛이 좋잖아.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'dont_cry', text: '(옛 소울 노래 한 조각을 잘게 썰어 완전히 새로운 멜로디로 엮고, 살짝 흔들리는 박자에 심장 소리를 불어넣었다.)' },
        { speaker: '세리', portrait: 'seri', text: '(느긋하게 출렁이는 비트에 맞춰 고개를 까딱거린다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(지금까지 내가 지나온 1장~8장의 기억 조각들도… 전부 내 노래 안에서 자연스럽게 이어 붙일 수 있겠구나.)', setFlag: 'c9_metDilla', addNote: '9장: 제이 딜라가 〈Don\'t Cry〉에서 옛 소울 보컬을 잘게 썰고 미세한 인간적 스윙을 만드는 비트메이킹을 봤다(실제 기록 · 장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(기계처럼 완벽하게 정렬된 박자보다, 사람 숨결이 깃든 미세한 어긋남이 마음을 흔든다는 걸 몸으로 알았다.)' },
        { speaker: '세리', portrait: 'seri', text: '(느긋한 스윙 비트에 맞춰 꼬리를 좌우로 천천히 흔든다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 1979년 녹음 부스의 실비아 로빈슨 씨한테 가 보자.)' }
      ],
      c9_dilla_after: [
        { speaker: DILLA, portrait: 'npc', recordId: 'dont_cry', text: '(샘플러 패드를 가볍게 두드리며 고개를 끄덕인다.)' }
      ],

      // ④ 실비아 로빈슨 · 파티에서 음반으로 (9줄)
      c9_1979_1: [
        { speaker: SYLVIA, portrait: 'npc', recordId: 'rappers_delight', text: '(1979년 별도 녹음 문 안. 슈거힐 갱의 〈Rapper\'s Delight〉 부스 창 너머로 녹음 버튼을 누르며 미소 짓는다.)' },
        { speaker: SYLVIA, portrait: 'npc', text: '어서 와요. 밖은 1973년 파티고, 여긴 1979년 녹음실이에요.' },
        { speaker: '{player}', portrait: 'heroine', text: '거리에서 즉흥으로 끝없이 이어지던 파티 음악을… 음반 한 장 안에 시작과 끝으로 담고 계시네요!' },
        { speaker: SYLVIA, portrait: 'npc', text: '거리 파티의 노래도 음반에 담으면 온 세상이 듣게 돼요. 끝맺음을 정해 줘야 남한테 건넬 수 있거든요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(내 「산책」도 마찬가지다. 언젠가 끝맺음을 찍어야 비로소 남에게 건넬 수 있어.)', setFlag: 'c9_metSylvia', addNote: '9장: 1979년 실비아 로빈슨이 프로듀싱한 슈거힐 갱의 〈Rapper\'s Delight〉 녹음 현장에서 거리 음악이 음반으로 완성되는 순간을 봤다(장면은 ✎ 창작).' },
        { speaker: '{player}', portrait: 'heroine', text: '(그동안 「산책_최종_진짜최종_v7」이라고 이름만 바꾸며 끝맺음을 미뤄 왔는데… 이제는 정말 끝을 맺고 남에게 건넬 때가 왔어.)' },
        { speaker: '세리', portrait: 'seri', text: '(녹음 부스 창문 너머를 보며 귀를 쫑긋 세운다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 쿨 허크 씨 턴테이블 앞으로 돌아가서 브레이크 루프를 이어 보자.)' }
      ],
      c9_1979_after: [
        { speaker: SYLVIA, portrait: 'npc', recordId: 'rappers_delight', text: '(녹음 레벨 미터를 보며 환하게 웃는다.) 좋은 마무리 기대할게요!' }
      ],

      // ⑤ DJ 쿨 허크 재방문 · 브레이크 선택 & 소절 획득 (11줄)
      c9_herc_jam: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '마침 잘 왔어요! 이제 다음 턴테이블 넘길 타이밍 같이 봐 줘요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(이미 나온 레코드의 한 조각을 이어 새 노래의 심장을 만드는 브레이크. 「산책」의 리듬 루프는 어떤 느낌으로 이어 볼까?)', munan: true, choices: [
          { label: '박자가 딱 떨어지게 이어 붙인 루프', next: 'c9_jam_done', setFlag: 'bar_c9=딱 떨어지는 브레이크 루프', sound: 'c9_break_loop' },
          { label: '살짝 뒤로 당겨 흔들리는 스윙 루프', next: 'c9_jam_done', setFlag: 'bar_c9=살짝 당긴 스윙 브레이크', sound: 'c9_break_swing' }
        ] }
      ],
      c9_jam_done: [
        { speaker: HERC, portrait: 'npc', text: '(크로스페이더를 매끄럽게 밀고 헤드폰을 고쳐 쓰며 씩 웃는다.)' },
        { speaker: HERC, portrait: 'npc', text: '오, 타이밍 딱 맞았어! 사람들 좀 봐요!' },
        { speaker: '세리', portrait: 'seri', text: '(드럼 구간이 딱 이어지는 순간 앞발을 한 번 폴짝! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(지금까지 걸어온 아홉 마을의 소리가 내 노래 안에서 하나로 이어지기 시작한다.)', onShow: 'barGained:c9', setFlag: 'c9_doorOpen', addNote: '「산책」 소절 9: 1973년 브롱크스 DJ 쿨 허크의 두 턴테이블 ‘브레이크’ 이어 붙이기에 맞춰 만든 루프 마디 (9장 · 비트 야드 ✎).' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 딱 한 마디 남았어, 세리야. 마지막 마을로 가자.)' }
      ],
      c9_herc_after: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(크로스페이더를 좌우로 밀며 고개를 끄덕인다.) 멋진 파티였어요!' }
      ],

      // ⑥ 떠나기 (4줄)
      c9_leave: [
        { speaker: '세리', portrait: 'seri', text: '(남쪽 길 너머 별빛처럼 반짝이는 방송국 지붕을 보며 킁킁거린다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '우와… 저기가 마지막 마을, 10장 별빛 방송도시야.' },
        { speaker: '세리', portrait: 'seri', text: '(주인 손을 한 번 쳐다보고 힘차게 꼬리를 흔든다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(공원 스피커에서 흘러나오던 드럼 브레이크가 등 뒤에서 힘차게 우리를 밀어 주는 기분이다.)' },
        { speaker: '세리', portrait: 'seri', text: '(리드줄 끝이 팽팽해질 만큼 신나게 앞장선다. 컹!)' },
        { speaker: '{player}', portrait: 'heroine', text: '가자, 세리야. 우리 노래 끝까지 완성하러.' }
      ]
    });

    Object.assign(ST.route, {
      c9_herc:  (f) => (!f.c9_metHerc ? 'c9_herc_1' : (!f.c9_metDilla || !f.c9_metSylvia) ? 'c9_herc_wait' : !f.bar_c9 ? 'c9_herc_jam' : 'c9_herc_after'),
      c9_dilla: (f) => (!f.c9_metDilla ? 'c9_dilla_1' : 'c9_dilla_after'),
      c9_1979:  (f) => (!f.c9_metSylvia ? 'c9_1979_1' : 'c9_1979_after')
    });
    Object.assign(ST.onEnd, {
      c9_jam_done: 'seriToLeave',
      c9_leave: 'diaryGo:c9|pop_c10|1860,1520'
    });
  }

  // =========================================================================
  // 10장 · 별빛 방송도시 (1982 LA 팝 · 최종장) · 장면 pop_c10
  //   흐름: 도착 → 프린스(자기 기준: 베이스를 뺄지 남길지) → 마이클 잭슨·퀸시 존스(1~9장 소절 총합 + 최종 리듬 결정)
  //         → 「산책」 8마디 완성 연주 → 마지막 쉼표에서 세리 할짝! → 작업실 냄새 → 현실로 돌아가는 문 해금(epilogueUnlocked)
  //   규칙: 이큐현은 방송국 대기실 안 절대 미등장! 바깥 거리(cam001_c10)에서만.
  //   목표: 60~70줄 (현재 64줄)
  // =========================================================================
  const c10 = S.pop_c10;
  if (c10) {
    c10.arrive = { flag: 'c10_arrived', seriTo: { x: 3020, y: 1400 }, dialogueId: 'c10_arrive' };
    c10.leavePoint = { x: 1860, y: 2200 };

    const MJ = '마이클 잭슨 ✎';
    const QUINCY = '퀸시 존스 ✎';
    const PRINCE = '프린스 ✎';

    Object.assign(D, {
      // ① 도착 & 긴 여정의 회상 (8줄)
      c10_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(별빛처럼 수많은 조명이 켜진 LA의 야외 방송 무대. 밤하늘 아래 거대한 스튜디오와 전광판이 반짝인다.)' },
        { speaker: '세리', portrait: 'seri', text: '(야외 무대 쪽에서 익숙한 냄새와 낯선 불빛이 동시에 느껴지는지, 꼬리를 크게 흔들며 주인을 올려다본다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(가방에서 「산책」 노트를 꺼내 본다. 1967년 비 오는 런던에서 젖었던 종이 귀퉁이가 이제 열 장 가까이 빼곡해졌다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(1장의 쉼표, 2장에 처음 적은 내 이름, 3장의 즉흥, 4장의 후렴, 5장의 첫 가사…)' },
        { speaker: '{player}', portrait: 'heroine', text: '(6장에서 떨리던 손을 붙잡고 끝까지 쳐 낸 마디, 7장의 빈 박, 8장의 숨, 9장의 이어 붙인 브레이크까지.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 딱 마지막 한 칸만 남았다. 이 마지막 리듬을 내가 정하면… 정말 현실로 돌아가게 되는 걸까?)' },
        { speaker: '세리', portrait: 'seri', text: '(주인의 손을 코로 톡 밀어 올린다. 괜찮다는 듯 눈을 천천히 깜빡인다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '응, 마지막까지 제대로 듣고 정하자. 옥상 무대의 프린스 씨, 그리고 야외 무대의 마이클·퀸시 씨한테 가 보자.' }
      ],

      // ② 프린스 · 자기 기준 세우기 (13줄)
      c10_prince_1: [
        { speaker: PRINCE, portrait: 'npc', recordId: 'when_doves_cry', text: '(1984년 미니애폴리스 문 너머 옥상 무대. 〈When Doves Cry〉를 최종 믹싱하다가, 베이스 트랙 스위치를 통째로 꺼 버리고 씨익 웃는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '어?! 잠깐만요, 댄스곡에서 베이스를 아예 빼 버리시면 어떡해요?!' },
        { speaker: PRINCE, portrait: 'npc', text: '(스피커를 가리키며 눈썹을 살짝 올린다.) 한번 들어 봐요. 비어 보여요?' },
        { speaker: '{player}', portrait: 'heroine', text: '(망설이며 스피커 앞에 귀를 기울인다. 드럼 머신의 마른 타격음 위로 기타와 보컬이 선명하게 솟아오른다.)' },
        { speaker: '세리', portrait: 'seri', text: '(베이스가 없는데도 귀를 쫑긋 세우고 리듬에 맞춰 고개를 까딱거린다. ♪)' },
        { speaker: PRINCE, portrait: 'npc', text: '봐요, 강아지도 리듬 안 놓치잖아.' },
        { speaker: '{player}', portrait: 'heroine', text: '(다들 당연히 있어야 한다고 믿는 걸 빼 버렸는데, 오히려 곡의 얼굴이 백 배는 또렷해졌다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'when_doves_cry', text: '(…이상하다. 베이스가 없는데도 드럼과 신스, 보컬이 서로 빈자리를 채우면서 오히려 소름 돋게 강렬하게 꽂힌다!)' },
        { speaker: PRINCE, portrait: 'npc', text: '없어도 들리면, 빼는 게 더 세지. 다들 있어야 한다고 해서 그냥 두는 게 제일 심심한 거야.' },
        { speaker: '{player}', portrait: 'heroine', text: '(…아. "무난하다"는 말이 왜 그렇게 아팠는지 이제 완전히 알겠다. 남들이 다 넣는 걸 불안해서 그대로 따라 넣었기 때문이었어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(남길지 뺄지, 정답을 남한테 묻지 않고 내가 이유를 알면 그게 내 기준이 된다.)' },
        { speaker: PRINCE, portrait: 'npc', text: '강아지가 눈빛 좋네. 자, 퀸시랑 마이클 기다리겠다. 가서 네 곡 기준을 네 손으로 찍고 와요.', setFlag: 'c10_metPrince', addNote: '10장 별빛 방송도시: 1984년 프린스가 〈When Doves Cry〉에서 베이스 트랙을 통째로 덜어낸 과감한 선택을 보고 자기 기준을 세웠다(실제 기록 · 장면은 ✎ 창작).' },
        { speaker: '세리', portrait: 'seri', text: '(프린스 앞에서 꼬리를 한 번 멋지게 휘두르고 야외 무대 쪽으로 달려간다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(옥상 난간 너머로 별빛 방송도시의 수많은 불빛이 반짝인다. 프롤로그 밤 11시 40분, 노트북 불빛 하나만 켜져 있던 내 방과는 전혀 다른 풍경이다.)' },
        { speaker: '세리', portrait: 'seri', text: '(옥상 바람을 맞으며 주인 옆에 늠름하게 앉는다. 빨간 리드줄이 밤빛 아래 따뜻하게 빛난다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(세리야, 처음엔 네가 노트북 버튼을 눌러서 억지로 끌려 나온 줄 알았는데… 사실은 네가 날 이 무대까지 데려다 준 거였구나.)' },
        { speaker: '세리', portrait: 'seri', text: '(주인의 손등에 코를 톡 대며 작게 낑— 소리를 낸다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 마이클 잭슨 씨와 퀸시 존스 씨가 있는 야외 무대로 가자.)' }
      ],
      c10_prince_after: [
        { speaker: PRINCE, portrait: 'npc', recordId: 'when_doves_cry', text: '(기타 넥을 가볍게 짚으며 씩 웃는다.) 네 기준대로 가.' }
      ],

      // ③ 마이클 잭슨 & 퀸시 존스 · 1~9장 총합 클라이맥스 + 최종 리듬 선택 (24줄)
      c10_mj_wait: [
        { speaker: QUINCY, portrait: 'npc', recordId: 'billie_jean', text: '(악보대를 정리하며 따뜻하게 웃는다.) 어서 와요. 마지막 정리 전에 옥상 무대의 프린스도 꼭 만나고 와요!' }
      ],
      c10_mj_1: [
        { speaker: MJ, portrait: 'npc', recordId: 'billie_jean', text: '(〈Billie Jean〉의 29초짜리 드럼·베이스 도입부에 맞춰, 입으로 리듬을 먼저 흥얼거리며 발끝으로 박자를 짚는다.)' },
        { speaker: QUINCY, portrait: 'npc', text: '(악보대에 놓인 주인의 「산책」 노트를 천천히 넘겨 보더니 환하게 웃는다.)' },
        { speaker: QUINCY, portrait: 'npc', text: '와, 여기까지 진짜 많은 마을을 걸어왔네요. 베시의 쉼표부터 브롱크스의 브레이크까지 다 들어 있어요.' },
        { speaker: MJ, portrait: 'npc', text: '(반짝이는 눈으로 노트를 가리킨다.) 입으로 흥얼거린 리듬이 벌써 들리는데요? 마지막 한 마디, 직접 정해 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', text: '(그동안 만난 모든 사람들의 소리가 한 자리에 모였다. 쉼표, 이름, 즉흥, 후렴, 가사, 끝까지 친 마디, 빈 박, 숨, 브레이크…)' },
        { speaker: '{player}', portrait: 'heroine', text: '(1967년 비 오는 런던에서 낯선 가사 위에 처음 허밍을 얹었던 순간이 떠오른다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(베시의 쉼표, 릴과 빌리 옆에서 처음으로 적은 내 이름, 소니와 마일스의 즉흥, 마빈과 오티스의 후렴, 캐럴 앞에서 처음 꺼낸 내 가사…)' },
        { speaker: '{player}', portrait: 'heroine', text: '(6장 지하 공연장에서 떨리던 손목을 붙잡아 준 세리의 체온, 킹 터비의 빈 박, 도나의 숨, 쿨 허크의 브레이크, 프린스의 단호한 기준까지.)' },
        { speaker: '세리', portrait: 'seri', text: '(무대 가장자리에 앉아 반짝이는 눈으로 주인의 손끝만 가만히 바라본다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 누구의 흉내도 아니다. 이 모든 걸 받아서— 마지막 리듬을 내 손으로 정할 차례다!)', munan: true, choices: [
          { label: '발걸음처럼 단단히 걷는 정박 리듬(포켓)', next: 'c10_jam_done', setFlag: 'bar_c10=단단히 걷는 포켓 리듬', sound: 'c10_groove_pocket' },
          { label: '반 박 살짝 당겨 어깨가 들썩이는 리듬(싱코페이션)', next: 'c10_jam_done', setFlag: 'bar_c10=가볍게 들썩이는 리듬', sound: 'c10_groove_sync' }
        ] }
      ],
      c10_jam_done: [
        { speaker: MJ, portrait: 'npc', text: '(손가락을 딱 튕기며 발끝으로 리듬을 받아 환하게 웃는다.)' },
        { speaker: MJ, portrait: 'npc', text: '바로 그거예요! 지금 무대에 올려도 되겠는데요!' },
        { speaker: QUINCY, portrait: 'npc', text: '(지휘봉 대신 연필로 악보 맨 끝에 겹세로줄을 그어 준다.) 끝까지 한 번 쳐 봐요. 처음부터 끝까지.' },
        { speaker: '{player}', portrait: 'heroine', text: '(겹세로줄. 곡이 끝났다는 표시. 한 번도 그려 본 적 없던 그 두 줄이 지금 내 악보 끝에 선명하게 찍혀 있다.)' },
        { speaker: MJ, portrait: 'npc', text: '(조명이 피아노 위로 모이는 걸 보며 작게 고개를 끄덕인다.) 준비됐어요? 하나, 둘, 셋—' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '(심호흡을 크게 한 번. 건반 위에 손을 올린다. 밤 11시 40분마다 네 마디에서 뚝 끊기던 내 노래— 「산책」.)', onShow: 'barGained:c10', setFlag: 'epilogueUnlocked', addNote: '「산책」 소절 10(완성): 마이클 잭슨·퀸시 존스의 〈Billie Jean〉 세션 옆에서 열 개의 마을을 지나 내 손으로 리듬을 정했다. 현실로 돌아가는 문이 열렸다!' },
        { speaker: '{player}', portrait: 'heroine', text: '(첫 마디가 흐른다. 2마디, 3마디, 그리고 늘 멈추던 4마디— 이번엔 멈추지 않고 숨을 쉬며 후렴으로 날아오른다!)', onShow: 'sound:sanchaek_full' },
        { speaker: '{player}', portrait: 'heroine', text: '(5마디, 6마디, 7마디… 그동안 지나온 열 개의 마을과 사람들의 웃음소리가 한 줄의 선율 위로 반짝이며 지나간다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(마지막 8마디, 끝음 직전의 짧은 쉼표. 온 무대가 숨을 죽인 바로 그 한 박의 고요 속에서—)' },
        { speaker: '세리', portrait: 'seri', text: '(피아노 옆으로 다가온 세리가, 주인의 왼손 등을 따뜻하고 촉촉하게— 할짝! 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(피식 웃음이 터졌다. 그리고 마지막 화음이 부드럽게 내려앉으며 「산책」이 완전히 끝맺어졌다.)' },
        { speaker: '세리', portrait: 'seri', text: '(꼬리를 힘차게 흔들며 야외 무대 남쪽 끝을 바라본다. 킁킁— 익숙한 작업실의 나무 냄새와 커피 향이 불어온다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(노트북 앞에서 혼자 움츠려 있던 밤이 아주 멀게 느껴진다. 그 음악, 그 사람들과 나도 같은 시간을 이어 살아가고 있었구나.)' },
        { speaker: QUINCY, portrait: 'npc', text: '남쪽 문이 열렸어요. 이제 진짜 당신의 무대로 갈 시간이에요.' },
        { speaker: MJ, portrait: 'npc', text: '(모자 챙을 살짝 내리며 손을 흔든다.) 멋진 데뷔 무대 만들어요!' },
        { speaker: '{player}', portrait: 'heroine', text: '(악보를 가슴에 꼭 안는다. 더 이상 ‘무난하다’는 한 줄에 숨지 않아도 돼. 이건 내가 걸어온 시간이고, 내가 정한 리듬이니까.)' },
        { speaker: '세리', portrait: 'seri', text: '(남쪽 끝 빛나는 문 앞에서 주인을 돌아보며 꼬리를 프로펠러처럼 돌린다. 컹! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(문 너머에서 들려오는 건 빗소리도, 앰프 소리도 아닌— 익숙한 우리 집 작업실의 밤공기와, 내일 설 작은 무대의 설렘이다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(세리야, 긴 산책 같이 걸어 줘서 정말 고마워. 이제 돌아가서 진짜로 들려주자.)' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다, 정말로…! (남쪽 끝 ‘현실로 돌아가는 문’으로 가자, 세리야!)' }
      ],
      c10_mj_after: [
        { speaker: QUINCY, portrait: 'npc', text: '이제 진짜 무대로 갈 시간이에요. 남쪽 끝 현실로 돌아가는 문이 열려 있어요.' },
        { speaker: MJ, portrait: 'npc', text: '(무대 뒤편에서 손을 흔들며 웃는다.) 오늘 밤, 최고였어요!' },
        { speaker: '세리', portrait: 'seri', text: '(남쪽 문 쪽을 보며 꼬리를 힘차게 흔든다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '(응, 이제 정말 돌아갈 시간이야. 남쪽 끝 현실로 돌아가는 문으로 가자.)' }
      ]
    });

    Object.assign(ST.route, {
      c10_prince: (f) => (!f.c10_metPrince ? 'c10_prince_1' : 'c10_prince_after'),
      c10_mj:     (f) => (!f.c10_metPrince ? 'c10_mj_wait' : !f.bar_c10 ? 'c10_mj_1' : 'c10_mj_after')
    });
    Object.assign(ST.onEnd, {
      c10_jam_done: 'diary:c10'
    });
  }

  // =========================================================================
  // 이큐현 카메오 전면 보강 (장당 7~9줄 · 누적 떡밥: '4박자 쉼표 엄지 접기' + '검은 수첩')
  //   규칙:
  //   - ✎ 표시 없음 (실존 아티스트 아님)
  //   - 6장(electric_c6) 실패·침묵 구간 미등장 → cam001_c6 비활성 권장(가이드 참고)
  //   - 10장(pop_c10) 방송국 대기실 안 미등장 → 바깥 거리에서만 등장
  //   - 퇴장 시 반드시 onShow: 'triggerCameoExit'
  // =========================================================================
  Object.assign(D, {
    cam001_c3_eqhyun: [
      { speaker: '이큐현', portrait: 'npc', text: '(다리 난간에 기대어 색소폰 소리를 듣더니, 허공에 네 박자를 짚다가 네 번째 박자에서 엄지를 톡 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말로 중얼중얼) 음… 방금 건 너무 좋아서 적으면 반칙이지. 한 번만 더 듣고 외워야겠다.' },
      { speaker: '{player}', portrait: 'heroine', text: '어, 저기요… 혹시 1장·2장에서도 뵀던 분 아니세요?' },
      { speaker: '이큐현', portrait: 'npc', text: '(깜짝 놀란 듯 검은 가죽 수첩을 급히 주머니에 넣으며 웃는다.) 아, 저요? 에이, 이사님, 다리 바람 때문에 닮아 보이신 걸 겁니다.' },
      { speaker: '세리', portrait: 'seri', text: '(킁킁— 낯익은 냄새가 나는지 꼬리를 한 번 까딱한다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '어이쿠, 모퉁이에 잠깐 대 놓은 차 빼야 해서요! 이사님, 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_c3' },
      { speaker: '{player}', portrait: 'heroine', text: '(실버 BMW E30 쪽으로 총총 걸어가 사라졌다. …방금 네 번째 박자에서 엄지 접던 저 손동작, 어디서 본 것 같은데?)' }
    ],
    cam001_c4: [
      { speaker: '이큐현', portrait: 'npc', text: '(레코드 상자 앞에서 LP 봉투를 뒤집어 보며, 상자 모서리에 네 박자를 짚다가 마지막 박자에서 엄지를 톡 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말) 타이틀곡보다 수록곡이 더 좋은 음반이 진짜지… 어, 저 강아지 또 왔네.' },
      { speaker: '{player}', portrait: 'heroine', text: '어! 아까 뉴욕 다리 위에서도 그 손동작 하셨잖아요!' },
      { speaker: '이큐현', portrait: 'npc', text: '(자기 오른손을 슬쩍 보며 멋쩍게 웃는다.) 아, 들켰네요, 이사님. 오래된 버릇이라서요. 네 번째 박자 비우는 게 마음이 편하더라고요.' },
      { speaker: '이큐현', portrait: 'npc', text: '(검은 가죽 수첩 귀퉁이에 짧게 뭔가를 적고 접는다.) 어이쿠, 시장 입구 단속 떴다— 이사님, 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_c4' },
      { speaker: '세리', portrait: 'seri', text: '(실버 벤츠 W211 쪽으로 빠르게 사라지는 뒷모습을 보고 고개를 갸웃한다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(분명 같은 분인데… 왜 매번 차 빼러 간다고 사라지시지? 검은 수첩에 뭘 적으시는 걸까.)' }
    ],
    cam001_c5: [
      { speaker: '이큐현', portrait: 'npc', text: '(언덕 벤치에 앉아 바람을 맞으며 흥얼흥얼) 바람이 불어오는 곳~ 그곳으로 가네~ ♪ …아, 여긴 진짜 바람이 너무 세서 모자 날아가겠네.' },
      { speaker: '{player}', portrait: 'heroine', text: '안녕하세요! 이번엔 또 여기 계시네요?' },
      { speaker: '이큐현', portrait: 'npc', text: '(검은 수첩을 무릎 위에 덮으며 반갑게 고개를 끄덕인다.) 안녕하세요, 이사님! 여기 바람이 참 좋네요. 노래 가사는 좀 풀리셨어요?' },
      { speaker: '{player}', portrait: 'heroine', text: '어… 제가 가사 쓰고 있는 건 어떻게 아셨어요?' },
      { speaker: '이큐현', portrait: 'npc', text: '(무릎 위에서 네 번째 박자에 엄지를 살짝 접으며 웃는다.) 눈빛 보면 딱 알죠, 이사님. 오늘 아주 좋은 한 줄 나오실 것 같은데요.' },
      { speaker: '이큐현', portrait: 'npc', text: '(언덕 아래를 보고 화들짝) 어, 저 아래 랜드크루저 비상등 깜빡이네… 이사님, 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_c5' },
      { speaker: '{player}', portrait: 'heroine', text: '(국방색 랜드크루저를 타고 언덕 아래로 사라졌다. …네 번째 박자 엄지 버릇, 이제 확실히 기억해 뒀어!)' }
    ],
    // 6장은 실패·침묵 구간이므로 이큐현 등장 금지 (안전용 빈 fallback 유지 안 함, 씬 배치 제거 권장)
    cam001_c7: [
      { speaker: '이큐현', portrait: 'npc', text: '(항구 담장에 기대어 덥 리버브 메아리를 듣더니, 담장 위에서 네 박자째 엄지를 톡 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말) 다 채우는 것보다 쓱 비워 놓으니까 여운이 훨씬 기네… (이쪽을 보고 반갑게) 어, 이사님! 지난번 그 언덕 지나서 여기까지 오셨네요!' },
      { speaker: '{player}', portrait: 'heroine', text: '네! 지난번 전깃불거리에서는 안 보이시던데요?' },
      { speaker: '이큐현', portrait: 'npc', text: '(잠깐 미소가 부드러워지며 고개를 끄덕인다.) 거긴… 혼자 건너야 하는 구간이었으니까요. 정말 잘 건너오셨습니다, 이사님.' },
      { speaker: '세리', portrait: 'seri', text: '(이큐현의 신발 코끝에 코를 살짝 대고 꼬리를 한 번 흔든다. ♪)' },
      { speaker: '이큐현', portrait: 'npc', text: '(검은 수첩에 체크 표시를 하나 긋고 열쇠를 꺼낸다.) 어, 항구 화물차 들어오네… 이사님, 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_c7' },
      { speaker: '{player}', portrait: 'heroine', text: '(담장 뒤 국방색 지프 TJ를 타고 항구 밖으로 사라졌다. …대체 정체가 뭐지, 저분?)' }
    ],
    cam001_c8: [
      { speaker: '이큐현', portrait: 'npc', text: '(공방 유리창에 비친 불빛을 보며 손가락으로 박자를 맞추다 네 번째 박자에 엄지를 톡 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말) 똑같은 루프가 계속 도는데 왜 들을 때마다 다르게 들리지… 신기하네. (이쪽을 보며) 아, 이사님! 여기도 오셨군요.' },
      { speaker: '{player}', portrait: 'heroine', text: '안녕하세요! 이번엔 또 무슨 차 세워 두셨어요?' },
      { speaker: '이큐현', portrait: 'npc', text: '(피식 웃으며 열쇠를 살짝 들어 보인다.) 하하, 이제 차부터 물어보시네요, 이사님? 오늘은 저쪽 실버 포르쉐입니다.' },
      { speaker: '이큐현', portrait: 'npc', text: '(검은 수첩을 톡톡 두드린다.) 기계가 아무리 칼같이 정확해도, 결국 사람 숨결이 들어가야 기억에 남더라고요.' },
      { speaker: '이큐현', portrait: 'npc', text: '(멀리서 들리는 소리에 화들짝) 어이쿠, 저기 견인차 소리 난다— 이사님, 얼른 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_c8' },
      { speaker: '{player}', portrait: 'heroine', text: '(실버 포르쉐 911 쪽으로 빠르게 퇴장했다. …왠지 나보다 내 노래를 더 잘 아는 분 같다.)' }
    ],
    cam001_c9: [
      { speaker: '이큐현', portrait: 'npc', text: '(공원 담장 밖에서 턴테이블 브레이크에 맞춰 고개를 까딱거리다 네 박자째 엄지를 톡 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말) 오, 방금 그 구간 또 돌아오네. 맛있는 반찬은 몇 번 리필해도 안 질리지… (이쪽을 보며) 아, 이사님! 비트 꽤 신나죠?' },
      { speaker: '{player}', portrait: 'heroine', text: '저기… 혹시 성함이라도 여쭤봐도 돼요? 거의 매 마을마다 뵀잖아요.' },
      { speaker: '이큐현', portrait: 'npc', text: '(살짝 웃으며 검은 수첩을 덮는다.) 여기선 그냥 지나가는 이큐현이라고 불러 주세요, 이사님. 진짜 인사는… 나중에 훨씬 가까운 데서 드리게 될 겁니다.' },
      { speaker: '세리', portrait: 'seri', text: '(무슨 뜻인지 안다는 듯 작게 컹! 하고 꼬리를 흔든다. 🐾)' },
      { speaker: '이큐현', portrait: 'npc', text: '(공원 앞을 보고 깜짝) 아, 공원 앞 이중주차! 이사님, 실버 BMW 얼른 빼고 오겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_c9' },
      { speaker: '{player}', portrait: 'heroine', text: '(담장 밖 실버 BMW E30을 타고 사라졌다. "훨씬 가까운 데서 진짜 인사"라니… 무슨 말씀일까?)' }
    ],
    cam001_c10: [
      { speaker: '이큐현', portrait: 'npc', text: '(방송국 바깥 거리, 조명 트럭 옆에서 검은 수첩의 마지막 장을 넘기며 네 박자째 엄지를 톡 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말) 다들 무대 불빛 보는데 난 주차 자리부터 보이네, 직업병인가… (이쪽을 보고 환하게) 어, 이사님! 드디어 마지막 마을까지 오셨네요.' },
      { speaker: '{player}', portrait: 'heroine', text: '네! 대기실 안에는 안 계시더니 바깥 거리에 계셨네요?' },
      { speaker: '이큐현', portrait: 'npc', text: '(환하게 웃으며 손을 흔든다.) 대기실은 주인공 자리죠. 저는 바깥에서 박수 칠 사람이고요.' },
      { speaker: '이큐현', portrait: 'npc', text: '이사님, 오늘 노래 끝까지 잘 마치세요. 그럼 조만간 커피 한 잔 앞에서 제대로 인사드리겠습니다.' },
      { speaker: '이큐현', portrait: 'npc', text: '(트럭 경적 소리에 화들짝) 아, 장비 트럭 들어온다! 이사님, 다크그린 재규어 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_c10' },
      { speaker: '{player}', portrait: 'heroine', text: '(다크그린 재규어를 타고 별빛 거리 너머로 사라졌다. …진짜로 어딘가에서 다시 만날 것 같은 기분이 든다.)' }
    ],
    cam001_x1: [
      { speaker: '이큐현', portrait: 'npc', text: '(역 회랑 기둥에 기대어 시타르 울림을 듣다가 네 번째 박자에서 엄지를 천천히 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말) 끝난 줄 알았는데, 쿠키 영상처럼 이야기가 더 남았네… (이쪽을 보며) 어, 이사님! 여기까지 찾아오셨군요.' },
      { speaker: '{player}', portrait: 'heroine', text: '여기에도 계실 줄 알았어요! 이번엔 국방색 크루저죠?' },
      { speaker: '이큐현', portrait: 'npc', text: '(소리 내어 웃는다.) 하하, 이사님 이제 제 차종까지 다 외우셨네요! 세리랑 같이 여행 정말 많이 하셨나 봅니다.' },
      { speaker: '이큐현', portrait: 'npc', text: '여긴 박자를 재촉하지 않아서 참 좋죠? 천천히 듣고 가세요, 이사님. 저는 차 빼러 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_x1' },
      { speaker: '{player}', portrait: 'heroine', text: '(회랑 옆길의 국방색 랜드크루저를 타고 여유롭게 사라졌다.)' }
    ],
    cam001_x2: [
      { speaker: '이큐현', portrait: 'npc', text: '(레코드 가게 진열창 앞에서 유리 너머 반사된 자기 차를 확인하며 네 박자째 엄지를 톡 접는다.)' },
      { speaker: '이큐현', portrait: 'npc', text: '(혼잣말) 이 골목, 왠지 나중에 또 오게 될 것 같은데… (이쪽을 보고 미소) 어, 이사님! 여긴 우리말 노래가 들리니까 확실히 더 반갑죠?' },
      { speaker: '{player}', portrait: 'heroine', text: '맞아요! 한국 록이랑 90년대 노래들 들으니까 집 근처에 온 기분이에요.' },
      { speaker: '이큐현', portrait: 'npc', text: '(검은 수첩을 주머니에 쏙 넣으며 미소 짓는다.) 진짜 집도 이제 코앞이에요. 이사님, 오늘 하루도 정말 고생 많으셨습니다.' },
      { speaker: '이큐현', portrait: 'npc', text: '(유리창 너머를 보고 화들짝) 어, 저기 블랙 티뷰론 앞에 배달 오토바이 왔다— 이사님, 차 빼야 해서 먼저 가 보겠습니다!', onShow: 'triggerCameoExit', setFlag: 'cam_seen_x2' },
      { speaker: '{player}', portrait: 'heroine', text: '(블랙 1세대 티뷰론을 타고 골목을 빠져나갔다. 이제 정말 익숙한 뒷모습이다.)' }
    ]
  });

  // =========================================================================
  // D13 · 현실 에필로그 (동네 작은 공연장 → 서울시립대 대학원 복도 → 학생회관 카페)
  //   목표: 30~40줄 (현재 36줄)
  //   규칙: 현실에서는 본명 '이규현'으로 첫인사 + 1~10장 카메오 떡밥(4박자 엄지 접기·검은 수첩·주차) 회수!
  // =========================================================================
  Object.assign(D, {
    // D13-1 · 동네 작은 라이브 공연장 데뷔 무대 (12줄)
    d13_venue_look: [
      { speaker: '{player}', portrait: 'heroine', text: '(며칠 뒤 저녁, 동네 작은 라이브 공연장. 나무 의자 몇 줄, 따뜻한 전구 조명, 그리고 입구 칠판에 분필로 적힌 내 이름.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(피아노 보면대 위 악보. 파일 이름은 더 이상 「산책_최종_진짜최종_v7」이 아니다. 그냥, 「산책」 — 작곡: {player}.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(6장 지하 공연장 때처럼 손이 살짝 떨린다. 하지만 이번엔 도망치지 않는다. 흔들려도 끝까지 치면 된다는 걸 아니까.)' },
      { speaker: '세리', portrait: 'seri', text: '(무대 옆 계단에 얌전히 앉아 주인과 눈을 맞춘다. 꼬리가 천천히, 단단하게 한 번 흔들린다. 💛)' },
      { speaker: '{player}', portrait: 'heroine', text: '(숨을 길게 들이쉬고 첫 음을 누른다. 1장의 쉼표, 3장의 즉흥, 4장의 후렴, 5장의 가사, 7장의 빈 박, 10장의 리듬까지—)', onShow: 'sound:sanchaek_full' },
      { speaker: '{player}', portrait: 'heroine', text: '(네 마디에서 끊기지 않고, 여덟 마디 끝까지 한 번에 이어진다. 객석에서 몇 사람이 마지막 후렴을 작게 따라 흥얼거린다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(마지막 화음이 사라지고, 작은 공연장을 가득 채우는 따뜻한 박수 소리. "무난하다"가 아니라, "너무 좋았어요"라는 목소리.)' },
      { speaker: '세리', portrait: 'seri', text: '(무대 계단 아래에서 기쁜 듯 앞발을 톡톡 구른다. ♪)' },
      { speaker: '{player}', portrait: 'heroine', text: '감사합니다…! 오늘 첫 곡 「산책」 들려드린 {player}였습니다.', setFlag: 'd13_debuted', addNote: '현실 에필로그 D13-1: 동네 작은 라이브 공연장에서 완성한 「산책」으로 첫 데뷔 무대를 끝까지 마쳤다.' },
      { speaker: '{player}', portrait: 'heroine', text: '(무대 인사를 마치고 내려오니 손이 기분 좋게 따뜻하다. 며칠 뒤면 새 학기 개강이다. 대학원으로 가 볼까.)' }
    ],

    // D13-2 · 서울시립대학교 대학원 복도 (6줄)
    d13_hallway_look: [
      { speaker: '{player}', portrait: 'heroine', text: '(며칠 뒤 오후, 햇살이 창문 너머로 길게 들어오는 서울시립대학교 대학원 복도.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(복도 게시판에 새 학기 대중음악 세미나 공지가 붙어 있다. 첫 수업 전, 학생회관 카페에서 동기들과 인사를 나누기로 했다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(가방 안에는 데뷔 무대 때 썼던 「산책」 악보와 새 노트가 들어 있다. 왠지 이번 학기는 즐거운 일이 많을 것 같아.)' },
      { speaker: '세리', portrait: 'seri', text: '(건물 바깥 잔디밭 쪽 창문 너머로 세리가 반갑게 꼬리를 흔드는 게 보인다. 🐾)' },
      { speaker: '{player}', portrait: 'heroine', text: '(잠깐만 기다려 세리야, 동기들한테 인사만 하고 바로 산책 가자! 아래쪽 학생회관 카페로 내려가 보자.)' }
    ],

    // D13-3 · 서울시립대학교 학생회관 카페 · 본명 '이규현' 첫인사 & 떡밥 회수 (20줄)
    d13_cafe_kyuhyun: [
      { speaker: '{player}', portrait: 'heroine', text: '(학생회관 카페 안쪽 창가 자리. 커피 향이 은은하게 퍼지고, 테이블 앞에 낯선 듯 익숙한 누군가가 앉아 있다.)' },
      { speaker: '이규현', portrait: 'npc', text: '(검은 가죽 수첩을 테이블 옆에 내려놓고, 커피잔을 잡기 전 손가락으로 테이블 위에 네 박자를 짚다가— 네 번째 박자에서 엄지를 톡 접는다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(…어?! 잠깐. 방금 테이블 위에서 네 번째 박자에 엄지 접던 저 손동작, 그리고 저 검은 가죽 수첩…!)' },
      { speaker: '이규현', portrait: 'npc', text: '(고개를 들고 부드럽게 웃으며 살짝 인사한다.)' },
      { speaker: '이규현', portrait: 'npc', text: '안녕하세요. 이규현입니다. 이번 학기 같은 수업 듣게 됐네요.', setFlag: 'metKyuhyunReal', addNote: '현실 에필로그 D13-2: 서울시립대학교 학생회관 카페에서 대학원 동기 이규현과 첫인사를 나눴다.' },
      { speaker: '{player}', portrait: 'heroine', text: '안, 안녕하세요! {player}입니다. 반갑습니다! …혹시 저기, 예전에 어디서 뵌 적 있나요?' },
      { speaker: '이규현', portrait: 'npc', text: '(잠깐 눈을 깜빡이더니 피식 웃는다.) 저요? 음… 글쎄요, 음악 들으러 다니다가 어딘가에서 스쳤을 수도 있겠네요.' },
      { speaker: '{player}', portrait: 'heroine', text: '(말투도, 표정도, 저 검은 수첩까지… 정말 이상하다. 꿈속 열 개의 마을마다 스쳐 지나갔던 그 사람 같아.)' },
      { speaker: '이규현', portrait: 'npc', text: '아, 혹시 가방에 든 거 악보예요? 지난주 동네 작은 공연장에서 「산책」 치신 분 맞으시죠?' },
      { speaker: '{player}', portrait: 'heroine', text: '헉, 그 무대를 보셨어요?!' },
      { speaker: '이규현', portrait: 'npc', text: '네, 지나가다 소리 좋아서 잠깐 들어갔거든요. 특히 마지막 쉼표가… 아주 오래 남더라고요.' },
      { speaker: '{player}', portrait: 'heroine', text: '(가슴이 몽글몽글 따뜻해진다. "무난하다"가 아니라, 마지막 쉼표가 오래 남았다는 말.)' },
      { speaker: '이규현', portrait: 'npc', text: '(그때 카페 스피커에서 주차 안내 방송이 작게 흘러나온다. 이규현이 창밖 주차장 쪽을 힐끗 보더니 멋쩍게 웃는다.)' },
      { speaker: '이규현', portrait: 'npc', text: '어이쿠, 저 잠깐만요. 아까 입구 쪽에 세워 둔 차 좀 빼고 올게요!' },
      { speaker: '{player}', portrait: 'heroine', text: '…푸흣! 하하하, 네! 다녀오세요, 규현 씨!' },
      { speaker: '이규현', portrait: 'npc', text: '(잠깐 어리둥절하다가 따라 웃으며 손을 흔든다.) 금방 올게요! 커피 식기 전에 얘기 더 해요.' },
      { speaker: '세리', portrait: 'seri', text: '(카페 유리창 밖에서 이쪽을 보며 꼬리를 딱 한 번, 그리고 신나게 세 번 더 흔든다. ♪🐾💛)' },
      { speaker: '{player}', portrait: 'heroine', text: '(창밖으로 햇살이 쏟아진다. 이제 더 이상 노트북 앞에서 혼자 멈춰 서 있지 않아도 돼.)', onShow: 'sound:sanchaek_full' },
      { speaker: '{player}', portrait: 'heroine', text: '(웃음이 난다. 세리야, 우리 정말로 데뷔했나 봐. 이제 진짜 산책 가자!)' }
    ]
  });

  Object.assign(ST.onEnd, {
    d13_cafe_kyuhyun: 'diary:d13'
  });
})();
