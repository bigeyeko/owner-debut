// 《우리 주인 데뷔시키기》 본편 이야기 데이터 — 3장 ~ 10장 · 이큐현 카메오 보강 · D13 현실 에필로그
// (2026-12-15 Gemini 전면 보강 납품본 — GEMINI_요청서_3-10장.md + 다현 확정 결정 3가지 반영)
//
// 반영된 다현 확정 결정:
//  1) 「안녕, 파랑」 멜로디 작곡 (F Major / 88 BPM · 4마디 끊김 버전 + 8마디 완성 버전 + 허밍 3종)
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

  // ── 공통 도우미: 다음 장 이동 수단(잠김→해방) 추가 ──────────────────────
  function addNextDoor(scene, opts) {
    if (!scene) return;
    if (scene.interactables.some((it) => it.id === opts.id)) return;
    scene.interactables.push({
      id: opts.id,
      type: 'door',
      transitKind: opts.transitKind || 'portal',
      unlockFlag: opts.unlockFlag || opts.showIf,
      lockedPrompt: opts.lockedPrompt || opts.prompt,
      openPrompt: opts.openPrompt || opts.prompt,
      x: opts.x,
      y: opts.y,
      radius: 140,
      prompt: opts.lockedPrompt || opts.prompt,
      action: 'dialogue',
      dialogueId: opts.dialogueId,
      highlightColor: opts.color || '#ffe8a3'
    });
  }

  // ── 「안녕, 파랑」 오리지널 멜로디 (F Major, 88 BPM) + 허밍 3종 + 3~10장 선택음 ──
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
      text: '「안녕, 파랑」이 이제 뚝 끊기지 않는다.\n마지막 쉼표에서 주인 손등을 한 번 할짝 핥았다.\n집 냄새가 난다. 주인아, 이제 진짜 무대로 가자.'
    },
    d13: {
      title: '세리의 산책 일기 · 현실',
      text: '주인이 진짜 무대에서 끝까지 노래했다.\n카페 창밖에서 보니 어디서 많이 본 사람이 손가락으로 박자를 짚고 있었다.\n우리 주인, 드디어 데뷔했다. 🐾'
    }
  });

  // =========================================================================
  // 3장 · 즉흥의 정원 (1959 뉴욕 · 모던 재즈) · 장면 ny_street_1959
  // =========================================================================
  const c3 = S.ny_street_1959;
  if (c3) {
    c3.arrive = { flag: 'c3_arrived', seriTo: { x: 3100, y: 1200 }, dialogueId: 'c3_arrive' };
    c3.leavePoint = { x: 1860, y: 1920 };
    c3.interactables.forEach((it) => {
      if (it.id === 'c3_to_c4') {
        it.action = 'dialogue';
        it.dialogueId = 'c3_gate';
        it.transitKind = 'bus';
        it.unlockFlag = 'c3_doorOpen';
        it.lockedPrompt = '🔒 [E] 잠긴 뉴욕 장거리 버스 정류장';
        it.openPrompt = '🚌 [E] 열린 장거리 버스 정류장 (4장 · 레코드 시장행)';
        it.prompt = it.lockedPrompt;
        delete it.showIf;
      }
    });

    const SONNY = '소니 롤린스 ✎';
    const MILES = '마일스 데이비스 ✎';
    const EVANS = '빌 에반스 ✎';
    const JIM = '짐 홀 ✎';

    Object.assign(D, {
      c3_arrive: [
        { speaker: '세리', portrait: 'seri', text: '(가을 강바람을 맞자마자 귀가 양옆으로 펄럭! 철제 다리 쪽 색소폰 소리를 향해 쌩— 달려간다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '세리야, 다리 난간 쪽은 위험해! 잠깐만!' },
        { speaker: '{player}', portrait: 'heroine', text: '(1959년 가을 뉴욕. 2장에서 들은 화려한 댄스홀 빅밴드랑은 분위기가 완전히 다르다. 작고 깊은 클럽에서 4~5명이 치열하게 즉흥 연주를 주고받는 ‘모던 재즈’ 시대야.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(오른쪽 윌리엄스버그 다리 위에서 색소폰 소리가 들린다. 세리가 그쪽으로 뛰어갔어. 따라가 보자.)' }
      ],

      // ② 다리 위 소니 롤린스 · 비밥의 탄생 + 다리 위 2년의 고민
      c3_sonny_1: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(철제 다리 위, 지나가는 지하철 소음 사이로 〈St. Thomas〉의 네 음— 솔, 도, 레, 도— 을 끊임없이 돌려 불고 있다.)' },
        { speaker: '세리', portrait: 'seri', text: '(다리 바닥에 떨어져 날아가려던 색소폰 리드 케이스를 앞발로 톡 눌러 멈춰 세운다. 🐾)' },
        { speaker: SONNY, portrait: 'npc', text: '어이쿠, 강아지가 리드 케이스 잡아 줬네요! 고마워요. 여기 바람이 꽤 세죠?' },
        { speaker: '{player}', portrait: 'heroine', text: '휴, 다행이에요! 그런데 왜 큰 클럽 무대가 아니라, 이렇게 바람 부는 다리 위에서 혼자 연습하세요?' },
        { speaker: SONNY, portrait: 'npc', text: '집에선 이웃한테 미안하니까요. 사실… 이미 최고 스타라는 칭찬을 많이 들었는데, 갑자기 고민이 커져서 2년 동안 아예 무대를 쉬고 다리 위로 올라왔어요.' },
        { speaker: SONNY, portrait: 'npc', text: '1940년대 이후 우리 재즈 연주자들은 “댄스홀 배경음악 말고 진짜 듣는 예술을 하자!”며 엄청나게 빠르고 복잡한 ‘비밥(Bebop)’을 만들었거든요. 근데 어느 순간, 남들보다 빨리 부는 기교 경쟁에만 매달리고 있는 건 아닌가 싶더라고요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'st_thomas', text: '아… 그래서 화려하게 음을 쏟아내는 대신, 딱 네 음(솔, 도, 레, 도)만 가지고 계속 바꿔 불고 계셨군요!' },
        { speaker: SONNY, portrait: 'npc', text: '정확해요! 딱 짧은 음 조각 하나만 가지고도 길이를 바꾸고 쉼표를 넣으면 끝없이 새로운 이야기가 나오거든요. 방금 네 음, 두 가지로 불어 봤는데 어느 쪽이 귀에 남아요?', choices: [
          { label: '테이크 1 · 짧게 끊어 강바람 여백 두기', next: 'c3_sonny_take1', setFlag: 'c3_sonnyPick=짧은 여백', sound: 'c3_sonny_short' },
          { label: '테이크 2 · 길게 늘여 강물 위로 뻗어 내기', next: 'c3_sonny_take2', setFlag: 'c3_sonnyPick=긴 울림', sound: 'c3_sonny_long' }
        ] }
      ],
      c3_sonny_take1: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(짧게 끊은 음 사이로 강바람 소리가 휙 들어온다. 소니가 씩 웃는다.) 오, 귀가 밝네요! 여백이 시원하죠?' },
        { speaker: '{player}', portrait: 'heroine', text: '(화려한 기교를 뽐내지 않아도, 작은 음 조각 하나의 호흡만 바꾸면 완전히 새로운 즉흥이 되는구나!)' },
        { speaker: SONNY, portrait: 'npc', text: '이 악보 메모, 거리 건너 반지하 클럽의 기타리스트 짐 홀한테 좀 전해 줄래요? 피아노 없이 같이 호흡 맞춰 보려는 기타리스트 친구예요. 그다음엔 합주실의 마일스랑 빌도 꼭 만나 봐요!', setFlag: 'c3_metSonny', onShow: 'studyUnlocked:study_c3_bebop_sonny', addNote: '3장(소니): 춤 음악에서 ‘듣는 예술(비밥·모던 재즈)’로 바뀐 배경과, 소니 롤린스가 다리 위에서 네 음만으로 즉흥을 다듬은 고민을 들었다.' }
      ],
      c3_sonny_take2: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(길게 뻗은 ‘도’ 음이 다리 철골을 울리며 멀리까지 퍼진다. 소니가 눈을 찡긋한다.) 오, 따뜻하게 들리죠? 강물 위로 쭉 뻗어 나가네요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(화려한 기교를 뽐내지 않아도, 작은 음 조각의 길이를 내가 정하면 그게 곧 내 호흡이 되는구나!)' },
        { speaker: SONNY, portrait: 'npc', text: '이 악보 메모, 거리 건너 반지하 클럽의 기타리스트 짐 홀한테 좀 전해 줄래요? 피아노 없이 같이 호흡 맞춰 보려는 기타리스트 친구예요. 그다음엔 합주실의 마일스랑 빌도 꼭 만나 봐요!', setFlag: 'c3_metSonny', onShow: 'studyUnlocked:study_c3_bebop_sonny', addNote: '3장(소니): 춤 음악에서 ‘듣는 예술(비밥·모던 재즈)’로 바뀐 배경과, 소니 롤린스가 다리 위에서 네 음만으로 즉흥을 다듬은 고민을 들었다.' }
      ],
      c3_sonny_wait: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '짐 홀은 거리 건너 반지하 클럽에 있어요. 메모 전해 주고 합주실도 꼭 들러 봐요!' }
      ],
      c3_sonny_after: [
        { speaker: SONNY, portrait: 'npc', recordId: 'st_thomas', text: '(솔, 도, 레, 도. 강바람 사이로 경쾌한 색소폰 소리가 한 번 더 돌아온다.)' }
      ],

      // ③ 거리 건너 짐 홀 · 피아노 없는 편성과 여백의 대화
      c3_jim_wait: [
        { speaker: JIM, portrait: 'npc', recordId: 'without_a_song', text: '(어쿠스틱 기타 줄을 천천히 조율하며 고개를 든다.) 어, 안녕하세요. 다리 위에서 소니가 아직 색소폰 불고 있나 보네요? 먼저 들러 보고 오세요.' }
      ],
      c3_jim_1: [
        { speaker: '{player}', portrait: 'heroine', text: '안녕하세요! 다리 위 소니 롤린스 씨가 이 메모 전해 달라고 하셨어요.' },
        { speaker: JIM, portrait: 'npc', recordId: 'without_a_song', text: '(메모를 받아 보며 잔잔하게 웃는다. 기타로 〈Without a Song〉의 도입 화음을 한 번 튕기고, 소리가 사라질 때까지 손을 가만히 둔다.)' },
        { speaker: JIM, portrait: 'npc', text: '고마워요. 우리 팀엔 일부러 피아노를 뺐어요. 피아노가 화음을 꽉 채워 버리면 색소폰이 자유롭게 움직일 여백이 좁아지니까, 내 기타가 딱 필요한 음 몇 개만 조용히 짚어 주는 거죠.' },
        { speaker: '{player}', portrait: 'heroine', text: '(세게 치지 않았는데도 기타 줄의 잔향이 방 안을 천천히 채운다. 방금 소니 씨가 말한 ‘여백의 대화’가 바로 이거구나!)' },
        { speaker: JIM, portrait: 'npc', text: '방금 그 잔향 위에 허밍 한 음만 얹어 볼래요? 너무 세게 안 눌러도 돼요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(기타 울림이 채 식기 전에 작게 한 음을 얹어 본다. 음과 음 사이가 억지로 메워지지 않고 자연스럽게 다리가 놓인다.)' },
        { speaker: '세리', portrait: 'seri', text: '(기타 케이스 옆에 턱을 괴고 눈을 반쯤 감는다. ♪)' },
        { speaker: JIM, portrait: 'npc', text: '딱 좋네요. 이제 합주실에 가 봐요. 마일스랑 빌이 코드 두 개만 펼쳐 두고 기다릴 거예요.', setFlag: 'c3_metJim', addNote: '3장(짐 홀): 피아노를 비우고 기타 잔향으로 여백을 열어 주는 《The Bridge》의 합주 호흡을 체험했다.' }
      ],
      c3_jim_after: [
        { speaker: JIM, portrait: 'npc', recordId: 'without_a_song', text: '(기타 줄의 잔향이 끝날 때까지 가만히 귀를 기울이며 미소 짓는다.)' }
      ],

      // ④ 합주실 · 마일스 데이비스 & 빌 에반스 · 《Kind of Blue》 모달 재즈 혁명
      c3_miles_wait: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(피아노 앞에 앉아 《Kind of Blue》 메모를 넘기고 있다.) 잠깐만요, 아직 워밍업 중이에요. 다리 위 소니랑 거리 건너 짐한테 먼저 다녀오셔도 좋아요.' }
      ],
      c3_miles_1: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(합주실 악보대 위에 《Kind of Blue》 스케치가 놓여 있다. 빌 에반스가 피아노로 〈So What〉의 맑은 화음 두 개만 조용히 눌러 둔다.)' },
        { speaker: MILES, portrait: 'npc', text: '소니가 보냈나 보네. 거기 피아노 옆에 서 봐. 요즘 재즈 클럽 가 보면 다들 1초마다 코드가 바뀌는 비밥만 불어 대잖아. 솔직히 숨 막히지 않아?' },
        { speaker: '{player}', portrait: 'heroine', text: '아… 아까 소니 씨도 비슷한 고민을 하셨어요! 코드가 너무 빨리 바뀌면 따라가기에 바빠서 멜로디가 숨 쉴 틈이 없겠네요.' },
        { speaker: MILES, portrait: 'npc', recordId: 'so_what', text: '그래서 오늘 녹음에선 복잡한 코드 진행을 다 걷어냈어. 곡 전체에 딱 두 가지 분위기(음계)만 길게 깔아 두고, 연주자들한테도 녹음 당일에야 스케치만 나눠 줬지.' },
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(맑고 넓은 두 개의 코드(Dm11 · E♭m11 계열)가 조용히 울리고 긴 여백이 열린다.) 이렇게 한 가지 음계 위에 오래 머물며 자유롭게 그리는 방식을 ‘모달 재즈’라고 불러요. 복잡함을 덜어내니 오히려 누구나 편안하게 빠져들죠.' },
        { speaker: MILES, portrait: 'npc', text: '악보 보지 마. 방금 빌이 짚어 준 두 개의 코드 뒤에, 네 음만 솔직하게 대답해 봐.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(역사상 가장 많이 팔린 재즈 앨범 《Kind of Blue》의 비밀이 바로 ‘복잡함을 비워 낸 여백’이었구나! 내 「안녕, 파랑」의 첫 즉흥, 어느 방향으로 대답할까?)', munan: true, choices: [
          { label: '위로 한 걸음 올라가는 대답', next: 'c3_jam_done', setFlag: 'bar_c3=위로 올라가는 첫 즉흥', sound: 'c3_motive_up' },
          { label: '아래로 차분히 내려오는 대답', next: 'c3_jam_done', setFlag: 'bar_c3=아래로 내려오는 첫 즉흥', sound: 'c3_motive_down' }
        ] }
      ],
      c3_jam_done: [
        { speaker: EVANS, portrait: 'npc', text: '(피아노가 방금 친 마지막 음을 받아 두 개의 코드로 부드럽게 감싼다.) 좋네요. 지금 그 음.' },
        { speaker: MILES, portrait: 'npc', text: '(트럼펫을 다시 들며 짧게 고개를 까딱한다.) 됐어. 그대로 가져가.' },
        { speaker: '세리', portrait: 'seri', text: '(꼬리를 좌우로 두 번 흔들더니 주인 무릎에 코를 톡 댄다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(미리 다 적어 두지 않아도 괜찮구나. 방금 들은 음에 귀 기울여 대답하는 순간, 그게 곧 내 마디가 된다.)', onShow: 'barGained:c3', setFlag: 'c3_doorOpen', addNote: '「안녕, 파랑」 소절 3: 1959년 《Kind of Blue》 〈So What〉 세션에서 모달 재즈의 여백 위에 얹어 본 첫 즉흥 마디.' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 3장 모던 재즈 이야기가 정리됐어! 이제 재즈의 깊은 즉흥을 품고, 1960년대 미국 전역의 라디오와 음반 시장을 뒤흔든 디트로이트·멤피스 소울의 도시로 가 볼 차례야.)', onShow: 'studyUnlocked:study_c3_modal_miles' },
        { speaker: '{player}', portrait: 'heroine', text: '(아까 잠겨 있던 남쪽 뉴욕 장거리 버스 정류장의 빗장이 풀렸어! 거리로 나가 버스를 타고 4장 「레코드 시장」으로 출발하자.)', onShow: 'toast:🔓 뉴욕 장거리 버스 정류장이 열렸어요! (🚌 4장 · 레코드 시장행)' }
      ],
      c3_miles_after: [
        { speaker: EVANS, portrait: 'npc', recordId: 'so_what', text: '(건반 위에 손가락을 얹은 채 잔잔하게 웃는다.) 언제든 다시 맞춰 봐요.' }
      ],

      // ⑤ 잠긴 버스 정류장 / 해방 후 탑승 선택지
      c3_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(남쪽 장거리 버스 정류장 개찰구가 굳게 잠겨 있다. 행선지 팻말엔 흐릿하게 「디트로이트 · 멤피스행」이라 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(아직 1959년 뉴욕의 이야기를 다 못 들었어. 다리 위 소니 롤린스, 반지하 클럽의 짐 홀, 합주실의 마일스·빌 에반스를 모두 만나고 나면 이 정류장이 열릴 것 같아.)' }
      ],
      c3_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 장거리 버스 정류장 앞에서 디트로이트·멤피스행 버스 문이 열리자 꼬리를 붕붕 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(재즈 클럽의 밤을 지나, 이제는 온 나라 사람들이 함께 따라 부른 소울 음악의 심장부로! 4장 「레코드 시장」행 장거리 버스에 탈까?)', choices: [
          { label: '🚌 장거리 버스에 타기 (4장 · 레코드 시장)', next: 'c3_leave_go' },
          { label: '3장 뉴욕을 조금 더 둘러보기', next: 'c3_leave_stay' }
        ] }
      ],
      c3_leave_go: [
        { speaker: '{player}', portrait: 'heroine', text: '버스 출발한다, 세리야! 1960~70년대 소울과 모타운의 도시, 4장 「레코드 시장」으로 가자!' }
      ],
      c3_leave_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(조금 더 1959년 뉴욕을 둘러보고 버스에 타자.)' }
      ]
    });

    Object.assign(ST.route, {
      c3_sonny_bridge: (f) => (!f.c3_metSonny ? 'c3_sonny_1' : !f.c3_metJim ? 'c3_sonny_wait' : 'c3_sonny_after'),
      c3_jim_hall:     (f) => (!f.c3_metSonny ? 'c3_jim_wait' : !f.c3_metJim ? 'c3_jim_1' : 'c3_jim_after'),
      c3_miles_evans:  (f) => (!f.c3_metJim ? 'c3_miles_wait' : !f.bar_c3 ? 'c3_miles_1' : 'c3_miles_after'),
      d03_sonny:       (f) => (!f.c3_metSonny ? 'c3_sonny_1' : 'c3_sonny_after'),
      c3_gate:         (f) => (f.c3_doorOpen ? 'c3_leave' : 'c3_locked')
    });
    Object.assign(ST.onEnd, {
      c3_jam_done: 'seriToLeave',
      c3_leave_go: 'diaryGo:c3|market_c4|1920,1760'
    });
  }

  // =========================================================================
  // 4장 · 레코드 시장 (1960~70년대 디트로이트 모타운 · 멤피스 스택스 소울) · 장면 market_c4
  //   수정: 스티비 원더 순서 꼬임 방지(마빈 이전 가드) + 곡 슈퍼스티션(superstition) 연결 + 2단계 심화 퀘스트
  // =========================================================================
  const c4 = S.market_c4;
  if (c4) {
    c4.arrive = { flag: 'c4_arrived', seriTo: { x: 2420, y: 1320 }, dialogueId: 'c4_arrive' };
    c4.leavePoint = { x: 1920, y: 2220 };
    addNextDoor(c4, {
      id: 'c4_to_c5', x: 1920, y: 2220,
      transitKind: 'train',
      unlockFlag: 'c4_doorOpen',
      lockedPrompt: '🔒 [E] 닫힌 교외 완행 기차역 개찰구',
      openPrompt: '🚂 [E] 열린 교외 완행 기차역 (5장 · 바람언덕행)',
      dialogueId: 'c4_gate', color: '#c3f0ca'
    });

    const MARVIN = '마빈 게이 ✎';
    const OTIS = '오티스 레딩 ✎';
    const STEVIE = '스티비 원더 ✎';

    Object.assign(D, {
      c4_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(LP 상자마다 뜨거운 코러스와 묵직한 베이스 소리가 흘러나오는 시장. 1장에서 배운 교회의 ‘가스펠’과 신나는 ‘R&B’가 합쳐져 탄생한 ‘소울(Soul)’의 거리다!)' },
        { speaker: '세리', portrait: 'seri', text: '(킁킁— 녹음 부스 앞 레코드 상자 더미 사이로 코를 쑥 집어넣더니, 둥근 금속 테이프 릴 하나를 조심스레 물고 나온다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '세리야! 또 남의 물건 물고 왔어? …어, 라벨에 "What\'s Going On · Take 2 보컬"이라고 적혀 있네.' },
        { speaker: '{player}', portrait: 'heroine', text: '(안쪽 녹음 부스에서 누군가 급하게 테이프를 찾는 소리가 들린다. 먼저 마빈 게이 씨 부스부터 가 보자!)' }
      ],

      // ② 마빈 게이 · 소울과 모타운, 사회를 노래하려 싸운 고민 + 우연한 더블 보컬
      c4_marvin_1: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(녹음 부스 안에서 테이프 상자를 뒤적이다가 주인과 세리를 보고 눈이 커진다.) 어! 강아지가 들고 있는 거, 혹시 "Take 2" 테이프 아니에요?!' },
        { speaker: '{player}', portrait: 'heroine', text: '아, 여기요! 세리가 LP 상자 틈에서 찾아냈어요. 그런데 여기 디트로이트 ‘모타운’은 엄청 유명한 음반사잖아요. 왜 분위기가 좀 긴장돼 있어요?' },
        { speaker: MARVIN, portrait: 'npc', text: '우리 모타운은 작곡팀, 연주팀, 가수가 공장처럼 딱딱 분업해서 세련된 소울 히트곡을 쏟아내는 곳이에요. 덕분에 흑인 음악이 미국 전역에서 대유행했죠.' },
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '근데 내 고민은 이거예요. 사장님은 “정치나 사회 얘기는 절대 금지! 잘 팔리는 사랑 노래만 불러!”라고 하거든요. 하지만 베트남 전쟁에서 돌아온 동생의 아픔을 보고 나니 도저히 가만있을 수가 없었어요.' },
        { speaker: MARVIN, portrait: 'npc', text: '그래서 “지금 세상에서 무슨 일이 벌어지고 있는지(What\'s Going On) 노래하게 해 주지 않으면, 난 더 이상 녹음 안 해!” 하고 버티는 중이에요. …잠깐, 방금 찾은 테이프를 걸어 볼게요.' },
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(실수로 Take 1과 Take 2 보컬이 동시에 재생된다! 두 목소리가 서로 말을 걸듯 따뜻하게 겹쳐 흐르자 마빈이 손을 멈춘다.) …어? 두 목소리가 겹치니까 오히려 서로 위로하는 것처럼 들리지 않아요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(우연한 실수에서 명장면이 태어났어! 사랑 노래만 부르던 소울을 넘어, 시대의 아픔과 위로를 한 장의 앨범에 담아낸 걸작 《What\'s Going On》!)' },
        { speaker: MARVIN, portrait: 'npc', text: '부탁 하나만 해도 돼요? 시장 건너편 멤피스 스택스 쪽의 오티스랑, 분수대 광장의 스티비한테 다녀와 줄래요? 둘 다 이 소울 시대의 또 다른 길을 걷고 있거든요. 다녀오면 당신 후렴도 같이 녹음해 봐요!', setFlag: 'c4_gotErrand', addNote: '4장(마빈 1/2): 가스펠+R&B가 만난 소울과 모타운의 분업 시스템, 그리고 시대를 노래하기 위해 싸운 마빈 게이의 〈What\'s Going On〉 일화를 들었다.' }
      ],
      c4_marvin_wait: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '멤피스 부스의 오티스랑 분수대 광장의 스티비한테 다녀왔어요? 둘 다 꼭 만나 보고 와요!' }
      ],

      // ③ 오티스 레딩 · 모타운(세련됨) vs 멤피스 스택스(날것의 진심) + 미완성 휘파람
      c4_otis_pre: [
        { speaker: OTIS, portrait: 'npc', recordId: 'dock_of_the_bay', text: '(기타 반주에 맞춰 잔잔하게 휘파람을 불다가 환하게 웃는다.) 어서 와요! 강아지가 테이프를 물고 있던데, 먼저 위쪽 스튜디오의 마빈한테 전해 주고 다시 놀러 와요!' }
      ],
      c4_otis_1: [
        { speaker: OTIS, portrait: 'npc', recordId: 'dock_of_the_bay', text: '(멤피스 스택스 부스. 기타 반주에 맞춰 〈(Sittin\' On) The Dock of the Bay〉를 부르다가 마지막 절에서 가사 종이를 내려놓고 휘파람을 분다.)' },
        { speaker: '세리', portrait: 'seri', text: '(휘파람 소리에 귀를 쫑긋 세우더니 고개를 갸웃— 컹!)' },
        { speaker: OTIS, portrait: 'npc', text: '하하, 강아지가 휘파람 좋아하네! 북쪽 디트로이트 모타운에서 왔어요? 거긴 깔끔하고 세련됐죠. 근데 우리 남부 멤피스 ‘스택스(Stax)’는 좀 달라요.' },
        { speaker: OTIS, portrait: 'npc', text: '우린 화려하게 꾸미기보다 땀 냄새 나는 거친 진심을 그대로 담아요. 인종차별이 심한 남부인데도, 우리 녹음실 안에선 흑인·백인 연주자가 벽 없이 한 팀으로 연주하거든요.' },
        { speaker: '{player}', portrait: 'heroine', text: '아! 세련된 북부 ‘모타운’이랑, 날것의 진심을 담는 남부 ‘스택스’가 1960년대 소울의 양대 산맥이구나! 그런데 방금 마지막 절은 왜 가사 대신 휘파람을 부셨어요?' },
        { speaker: OTIS, portrait: 'npc', recordId: 'dock_of_the_bay', text: '원래 전 무대에서 목청껏 소리 지르는 노래로 유명했거든요. 근데 이번엔 바닷가에 앉아 쉬는 잔잔한 노래를 쓰고 싶었어요. 마지막 가사를 아직 못 적어서 일단 휘파람으로 채워 둔 거예요. 이상한가요?', choices: [
          { label: '아니요! 비워 둔 휘파람이라서 오히려 제일 오래 기억에 남아요', next: 'c4_otis_1_b' },
          { label: '힘을 빼고 진심을 담으니 마음이 훨씬 편안해져요', next: 'c4_otis_1_b' }
        ] }
      ],
      c4_otis_1_b: [
        { speaker: OTIS, portrait: 'npc', text: '하하, 고마워요! 마빈한테 전해 줘요. 두 목소리가 서로 안아 주는 느낌이면 무조건 남기라고!', setFlag: 'c4_metOtis', onShow: 'studyUnlocked:study_c4_otis_stax', addNote: '4장(오티스): 세련된 모타운과 대비되는 남부 스택스 소울의 특징과, 오티스 레딩 〈Dock of the Bay〉의 미완성 휘파람 일화를 들었다.' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 분수대 광장의 스티비 원더 씨도 만나러 가 보자!)' }
      ],
      c4_otis_after: [
        { speaker: OTIS, portrait: 'npc', recordId: 'dock_of_the_bay', text: '(부스 난간에 기대어 느긋하게 휘파람을 한 번 더 불어 준다.)' }
      ],

      // ④ 스티비 원더 (순서 가드 + 2단계 심화 퀘스트 + Superstition 연결!)
      c4_stevie_pre: [
        { speaker: STEVIE, portrait: 'npc', recordId: 'superstition', text: '(톡톡 튀는 전기 건반 리프를 치다가 밝게 웃는다.) 안녕! 귀여운 강아지 발소리가 들리네. 마빈이 지금 테이프 찾느라 정신없을 텐데, 위쪽 마빈 스튜디오부터 들러 주고 와요! 그다음에 제 음악 얘기 제대로 들려드릴게요.' }
      ],
      c4_stevie_1: [
        { speaker: STEVIE, portrait: 'npc', recordId: 'superstition', text: '(분수대 앞, 톡톡 튀는 전기 건반(클라비넷)을 신나게 치다가 벌떡 일어나 드럼 의자로, 다시 신시사이저 쪽으로 오가며 웃는다.)' },
        { speaker: STEVIE, portrait: 'npc', text: '안녕! 마빈 녹음실 다녀왔어요? 마빈도 회사랑 크게 부딪쳤지. 나도 똑같은 고민을 했어요.' },
        { speaker: '{player}', portrait: 'heroine', text: '어? 스티비 원더 씨도요?! 열한 살 때부터 모타운의 천재 아역 스타셨잖아요!' },
        { speaker: STEVIE, portrait: 'npc', text: '맞아요, ‘리틀 스티비 원더’로 불렸죠. 근데 어른이 되면서 너무 답답한 거예요. 모타운 공장 시스템에선 회사가 골라 준 곡만 불러야 했거든요. 나는 내가 쓰고 싶은 이야기, 내가 고른 악기 소리, 프로듀싱까지 전부 내 손으로 하고 싶었어요.' },
        { speaker: STEVIE, portrait: 'npc', text: '그래서 스물한 살 생일에 계약을 끝내고, 아예 새 계약을 맺기 전까지 1년 동안 버티며 내 돈으로 신시사이저를 배우고 직접 앨범을 만들었죠. 결국 모타운 역사상 처음으로 ‘완벽한 창작 자유’를 따냈어요!' },
        { speaker: '{player}', portrait: 'heroine', text: '(와… 단순히 노래 잘하는 가수가 아니라, 거대한 음반사의 공장형 분업을 깨고 ‘가수가 직접 작곡·편곡·프로듀싱을 다 해내는 시대’를 연 사람이 스티비 원더였구나!)' },
        { speaker: STEVIE, portrait: 'npc', text: '자, 이제 내가 왜 〈Superstition〉에서 혼자 악기를 다 치는데도 소리가 안 복잡한지 직접 귀로 체험해 볼래요? 한 번 더 말 걸어 줘요!', setFlag: 'c4_stevie_step1', addNote: '4장(스티비 1/2): 모타운의 분업 시스템을 깨고 21살에 창작 자유를 따내 ‘1인 프로듀서’ 시대를 연 스티비 원더의 고민을 들었다.' }
      ],
      c4_stevie_2: [
        { speaker: STEVIE, portrait: 'npc', recordId: 'superstition', text: '(스티비가 1972년 〈Superstition〉의 톡톡 튀는 전기 건반 리프를 들려준다.) 이 쫀득한 소리, 1970년대 전기 건반 ‘클라비넷’이에요. 드럼, 신시사이저 베이스, 건반까지 전부 내가 혼자 녹음했죠.' },
        { speaker: '{player}', portrait: 'heroine', text: '혼자서 드럼이랑 베이스랑 건반을 다 쳤는데도 소리가 하나도 안 엉키고 몸이 저절로 흔들려요! 비결이 뭐예요?' },
        { speaker: STEVIE, portrait: 'npc', recordId: 'superstition', text: '건반 한번 쳐 볼래요? 악기가 많을 때 소리를 크게 지르면 오히려 안 들려요. 내가 드럼 한 박을 살짝 비워 줄 테니까, 그 빈 틈에 얹어 봐요!' },
        { speaker: '{player}', portrait: 'heroine', text: '(스티비가 드럼 손을 잠깐 떼자, 그 틈 사이로 내 건반 소리가 또렷하게 앞으로 튀어나온다!)' },
        { speaker: '세리', portrait: 'seri', text: '(건반이 톡 튀어나오는 순간 앞발로 바닥을 톡톡! ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'superstition', text: '(아!! 후렴이나 리프가 돋보이게 하려면 소리를 키우는 게 아니라, 다른 악기가 잠깐 자리를 비워 주면 되는구나! 소울·펑크·재즈·전자 건반을 하나로 엮은 스티비 원더가 왜 마이클 잭슨과 프린스, 현대 프로듀서들의 우상인지 완전히 알겠어!)' },
        { speaker: STEVIE, portrait: 'npc', text: '완벽해요! 이제 마빈한테 돌아가서 당신만의 후렴도 멋지게 녹음하고 와요!', setFlag: 'c4_metStevie', onShow: 'studyUnlocked:study_c4_stevie', addNote: '4장(스티비 2/2): 〈Superstition〉의 클라비넷·신스·드럼 1인 연주와, 서로 자리를 비워 주며 그루브를 만드는 편곡 감각을 체험했다.' }
      ],
      c4_stevie_after: [
        { speaker: STEVIE, portrait: 'npc', recordId: 'superstition', text: '(신나게 〈Superstition〉 리프를 치며 손 흔들어 준다.) 편하게 또 놀러 와요!' }
      ],

      // ⑤ 마빈 게이 재방문 · 후렴 선택 & 소절 획득
      c4_marvin_jam: [
        { speaker: '{player}', portrait: 'heroine', text: '마빈 씨! 오티스 씨는 두 목소리가 서로 안아 주는 느낌이면 무조건 남기래요. 스티비 씨도 창작 자유랑 편곡 비결을 알려 주셨어요!' },
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(환하게 웃으며 마이크 스탠드 높이를 살짝 낮춰 준다.) 고마워요. 답례로 테이프 남은 칸, 당신 곡에 써 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(〈What\'s Going On〉의 따뜻한 합창처럼, 「안녕, 파랑」에도 사람들이 다 같이 따라 부를 후렴 한 줄을 얹어 보자!)', munan: true, choices: [
          { label: '부르고 바로 받아 주는 주고받는 후렴', next: 'c4_jam_done', setFlag: 'bar_c4=주고받는 후렴', sound: 'c4_hook_call' },
          { label: '한 옥타브 가까이 시원하게 열리는 후렴', next: 'c4_jam_done', setFlag: 'bar_c4=위로 열리는 후렴', sound: 'c4_hook_lift' }
        ] }
      ],
      c4_jam_done: [
        { speaker: MARVIN, portrait: 'npc', text: '(헤드폰 한쪽을 살짝 떼며 고개를 끄덕인다. 부스 밖 상인 몇 명도 방금 멜로디를 작게 흥얼거린다.) 좋아요. 방금 부른 후렴 멜로디, 귀에 딱 남네요.' },
        { speaker: '세리', portrait: 'seri', text: '(사람들이 따라 부르자 자기도 한 번 작게 컹! 해 보지만 아무도 안 따라 한다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'whats_going_on', text: '(혼자 방에서 끝나는 노래가 아니라, 옆 사람도 한 줄쯤 얹을 수 있는 자리가 생겼다.)', onShow: 'barGained:c4', setFlag: 'c4_doorOpen', addNote: '「안녕, 파랑」 소절 4: 마빈 게이의 1971년 〈What\'s Going On〉 더블 보컬 현장에서 만든 함께 부르는 후렴 마디.' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 4장 소울·모타운·스택스·스티비 원더 이야기가 다 모였어! 거대한 음반사 공장을 넘어 “내 이야기를 내 말로 쓰고 부른다”는 흐름— 이제 그 솔직한 가사가 태어난 포크와 싱어송라이터의 언덕으로 갈 차례야.)', onShow: 'studyUnlocked:study_c4_soul_marvin' },
        { speaker: '{player}', portrait: 'heroine', text: '(철커덕— 남쪽 교외 완행 기차역 개찰구가 열렸어! 완행 열차를 타고 5장 「바람언덕」으로 출발하자.)', onShow: 'toast:🔓 교외 완행 기차역이 열렸어요! (🚂 5장 · 바람언덕행)' }
      ],
      c4_marvin_after: [
        { speaker: MARVIN, portrait: 'npc', recordId: 'whats_going_on', text: '(테이프가 천천히 돌아가는 소리에 맞춰 손가락을 두드린다.)' }
      ],

      // ⑥ 잠긴 기차역 / 해방 후 탑승 선택지
      c4_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(교외 완행 기차역 개찰구가 굳게 닫혀 있다. 시간표엔 「바람언덕행 · 통기타와 가사의 마을」이라 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(마빈 게이, 오티스 레딩, 스티비 원더와 함께 4장의 후렴 소절을 완성하면 개찰구가 열릴 거야.)' }
      ],
      c4_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 교외 완행 기차역 승강장에서 풀냄새가 실린 바람을 맡고 꼬리를 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(후렴은 만들었으니 이제 내 진심을 담은 가사를 찾을 차례! 5장 「바람언덕」행 완행 기차에 탈까?)', choices: [
          { label: '🚂 완행 기차에 타기 (5장 · 바람언덕)', next: 'c4_leave_go' },
          { label: '4장 레코드 시장을 조금 더 둘러보기', next: 'c4_leave_stay' }
        ] }
      ],
      c4_leave_go: [
        { speaker: '{player}', portrait: 'heroine', text: '기차 출발한다! 5장 「바람언덕」으로 가자, 세리야!' }
      ],
      c4_leave_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(조금 더 레코드 시장을 둘러보고 기차에 타자.)' }
      ]
    });

    Object.assign(ST.route, {
      c4_marvin: (f) => (!f.c4_gotErrand ? 'c4_marvin_1' : (!f.c4_metOtis || !f.c4_metStevie) ? 'c4_marvin_wait' : !f.bar_c4 ? 'c4_marvin_jam' : 'c4_marvin_after'),
      c4_otis:   (f) => (!f.c4_gotErrand ? 'c4_otis_pre' : !f.c4_metOtis ? 'c4_otis_1' : 'c4_otis_after'),
      c4_stevie: (f) => (!f.c4_gotErrand ? 'c4_stevie_pre' : !f.c4_stevie_step1 ? 'c4_stevie_1' : !f.c4_metStevie ? 'c4_stevie_2' : 'c4_stevie_after'),
      c4_gate:   (f) => (f.c4_doorOpen ? 'c4_leave' : 'c4_locked')
    });
    Object.assign(ST.onEnd, {
      c4_jam_done: 'seriToLeave',
      c4_leave_go: 'diaryGo:c4|wind_c5|2040,1580'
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
      transitKind: 'airport',
      unlockFlag: 'c5_doorOpen',
      lockedPrompt: '🔒 [E] 잠긴 대서양 횡단 공항 탑승구',
      openPrompt: '✈️ [E] 열린 대서양 횡단 공항 (6장 · 1967 런던행)',
      dialogueId: 'c5_gate', color: '#f4a261'
    });

    const CAROLE = '캐럴 킹 ✎';
    const WOODY = '우디 거스리 ✎';
    const JONI = '조니 미첼 ✎';

    Object.assign(D, {
      // ① 도착 해프닝
      c5_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(언덕 위로 선선한 풀바람이 불어온다. 1960~70년대 ‘포크(Folk)’와 ‘싱어송라이터’의 시대! 화려한 반주 대신 통기타나 피아노 하나로 자기 이야기를 직접 부르는 거리다.)' },
        { speaker: '세리', portrait: 'seri', text: '(돌풍에 주인 주머니에서 빠진 빨간 리드줄 끝이 펄럭— 세리가 잽싸게 뛰어올라 입으로 낚아챈다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '헉, 나이스 캐치 세리야! 여기 바람이 장난 아니네.' },
        { speaker: '{player}', portrait: 'heroine', text: '(리드줄을 다시 챙기며 노트를 편다. 멜로디도 후렴도 생겼는데, 가사 칸만 여전히 하얗게 비어 있다. 내 얘기를 직접 적으려니 왠지 낯간지럽고… 또 "무난하다"는 소리 들을까 봐 손이 안 떨어져.)' },
        { speaker: '세리', portrait: 'seri', text: '(풀숲 냄새를 한 번 맡더니 작은 공연장 피아노 소리 쪽으로 총총 걸어간다.)' }
      ],

      // ② 캐럴 킹 첫 만남 · 작곡가와 가수가 분리됐던 시대 + 싱어송라이터의 고민
      c5_carole_1: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '(작은 나무 공연장. 캐럴 킹이 자기 앨범 《Tapestry》의 〈It\'s Too Late〉를 직접 피아노로 치며 담담하게 부르고 있다.)' },
        { speaker: CAROLE, portrait: 'npc', text: '어서 와요. 강아지가 빨간 리드줄을 꼭 물고 있네요? 아주 얌전하네.' },
        { speaker: '{player}', portrait: 'heroine', text: '안녕하세요… 아까 노래 너무 좋았어요! 근데 저, 캐럴 킹 씨는 원래 다른 유명 가수들한테 히트곡을 써 주던 천재 작곡가로 알고 있었거든요.' },
        { speaker: CAROLE, portrait: 'npc', text: '맞아요. 1960년대 뉴욕 ‘브릴 빌딩’에선 작곡가는 작은 방에 앉아 곡만 쓰고, 무대에선 예쁘고 노래 잘하는 가수가 대신 부르는 게 당연했거든요. 나도 내 목소리는 평범하다며 10년 넘게 무대 뒤에만 숨어 있었어요.' },
        { speaker: '{player}', portrait: 'heroine', text: '어… 저랑 똑같은 고민을 하셨네요! 저도 계속 남의 곡 뒤에 숨어 있다가 내 얘기를 직접 적으려니 너무 떨리거든요. 어떻게 무대 앞으로 나오신 거예요?' },
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '이혼하고 힘든 시기를 겪으면서 깨달았어요. 남의 입을 빌려선 도저히 못 꺼낼 내 진짜 이야기가 있더라고요. 기교가 화려하지 않아도, 직접 겪은 사람이 자기 목소리로 부를 때 가장 큰 울림이 온다는 걸 1971년 《Tapestry》로 증명해 보고 싶었어요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(아… 그때부터 ‘곡 쓰는 사람’과 ‘부르는 사람’이 하나가 되는 ‘싱어송라이터’ 시대가 활짝 열렸구나!)' },
        { speaker: CAROLE, portrait: 'npc', text: '노트가 아직 비어 있네요? 먼저 언덕 벤치의 우디랑 창가의 조니한테 다녀와 봐요. 포크가 왜 태어났는지, 자기 목소리를 어떻게 찾는지 들으면 말이 먼저 따라올 거예요.', setFlag: 'c5_metCarole', addNote: '5장(캐럴 1/2): 작곡가와 가수가 분리됐던 시대를 넘어, 자기 이야기를 직접 부르는 ‘싱어송라이터’ 시대를 연 캐럴 킹(《Tapestry》)의 고민을 들었다.' }
      ],
      c5_carole_wait: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '언덕 벤치의 우디랑 창가의 조니 만나고 왔어요? 천천히 둘러보고 와요.' }
      ],

      // ③ 우디 거스리 · 포크 음악의 탄생(대공황·민중의 노래)과 솔직한 가사
      c5_woody_1: [
        { speaker: WOODY, portrait: 'npc', recordId: 'gracias_a_la_vida', text: '(낡은 통기타를 무릎에 올려 두고, 지나가는 사람들의 신발과 길가 벤치를 구경하며 흥얼거린다.)' },
        { speaker: '세리', portrait: 'seri', text: '(벤치 아래 놓인 양철 물그릇 냄새를 킁킁 맡더니 꼬리를 흔든다.)' },
        { speaker: WOODY, portrait: 'npc', text: '안녕! 강아지가 물그릇부터 찾네. 근데 왜 그렇게 인상을 쓰고 노트를 노려보고 있어요?' },
        { speaker: '{player}', portrait: 'heroine', text: '가사를 쓰려는데 자꾸 멋지고 거창한 시처럼 써야 할 것 같아서 한 줄도 못 적겠어요… 그런데 선생님, ‘포크(Folk) 음악’이 정확히 뭐예요?' },
        { speaker: WOODY, portrait: 'npc', text: '어려운 말 아니에요! ‘포크’는 그냥 ‘보통 사람들’이란 뜻이에요. 1930년대 대공황 때 집과 일자리를 잃은 사람들이 기차를 타고 떠돌면서, 화려한 악기 대신 낡은 통기타 하나 들고 서로의 삶과 아픔을 노래로 주고받은 게 시작이죠.' },
        { speaker: WOODY, portrait: 'npc', text: '그래서 포크 가사엔 거창한 꾸밈이 없어요. 내가 직접 본 먼지 바람, 굶주린 이웃, 그리고 지금 눈앞에 있는 작은 사물 하나를 거짓말 없이 적는 거예요. 꾸밈없는 가사 한 줄이 세상을 흔들 수 있거든요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(아, 이렇게 눈앞의 현실을 담백하게 쓰는 포크 형식이 나중에 밥 딜런 같은 후배들한테 이어졌구나… 내 눈앞의 진짜 풍경은 세리의 빨간 리드줄, 낡은 밥그릇, 밤 11시 40분의 스탠드 불빛!)' },
        { speaker: WOODY, portrait: 'npc', text: '강아지 밥그릇도 훌륭한 노래가 될걸요? 진짜로 본 건 절대 거짓말을 안 하니까요.', setFlag: 'c5_metWoody', onShow: 'studyUnlocked:study_c5_folk_woody', addNote: '5장(우디): 1930년대 보통 사람들의 삶을 통기타로 노래하며 탄생한 ‘포크(Folk)’의 기원과, 꾸밈없이 진짜 본 것을 적는 가사 철학을 배웠다.' },
        { speaker: '세리', portrait: 'seri', text: '(밥그릇이라는 단어에 귀가 번쩍! 컹!)' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 창가 집의 조니 미첼 씨한테도 가 보자.)' }
      ],
      c5_woody_after: [
        { speaker: WOODY, portrait: 'npc', recordId: 'gracias_a_la_vida', text: '(기타를 툭툭 두드리며 세리에게 손을 흔든다.) 밥그릇 노래, 기대할게요!' }
      ],

      // ④ 조니 미첼 · 소아마비의 한계를 ‘나만의 기타 튜닝’으로 바꾼 고백적 예술
      c5_dylan_joni_1: [
        { speaker: JONI, portrait: 'npc', recordId: 'a_case_of_you', text: '(창가에서 〈A Case of You〉를 준비하며 기타 줄을 보통과 전혀 다른 음높이로 조율하다가 손을 흔든다.)' },
        { speaker: JONI, portrait: 'npc', text: '어서 와요. 방금 들은 화음, 조금 신비롭고 낯설죠? 줄 조율을 아예 바꿔 놨거든요.' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 익숙한 기타인데 갑자기 다른 악기 같아요. 왜 굳이 어려운 조율을 새로 만드신 거예요?' },
        { speaker: JONI, portrait: 'npc', text: '사실 어릴 때 소아마비를 앓아서 왼손 힘이 약해요. 남들처럼 표준 기타 코드를 꽉 잡기가 너무 힘들었거든요. 처음엔 그게 큰 약점이라 고민이 많았어요.' },
        { speaker: JONI, portrait: 'npc', recordId: 'a_case_of_you', text: '그래서 발상을 바꿨죠. “내 손에 맞게 기타 줄 음높이를 아예 새로 맞추자!” 그렇게 수십 가지 나만의 튜닝(변칙 조율)을 만들었더니, 세상 어디에도 없는 투명한 화음이 태어났어요. 가사도 누군가에게 비밀 편지를 쓰듯 내 진짜 감정을 솔직하게 털어놓았고요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(약점을 숨기려고 남들을 억지로 따라 하는 대신, 내 손에 맞게 규칙을 새로 바꾼 거구나! 그래서 조니 미첼의 《Blue》가 역사상 가장 솔직하고 독창적인 싱어송라이터 명반으로 꼽히는 거였어.)' },
        { speaker: '세리', portrait: 'seri', text: '(창가 햇살 아래 주인 발등 위에 턱을 가만히 얹는다. 💛)' },
        { speaker: JONI, portrait: 'npc', text: '눈빛이 반짝이네요. 지금 마음속에 떠오른 ‘전하고 싶은 말’, 식기 전에 캐럴한테 가서 적어 봐요.', setFlag: 'c5_metJoni', addNote: '5장(조니): 소아마비로 약해진 왼손의 한계를 독창적인 변칙 조율로 바꾸고, 편지처럼 솔직한 고백을 담은 조니 미첼(《Blue》)의 이야기를 들었다.' }
      ],
      c5_dylan_joni_after: [
        { speaker: JONI, portrait: 'npc', recordId: 'a_case_of_you', text: '(창가 바람을 맞으며 맑은 화음을 천천히 울린다.)' }
      ],

      // ⑤ 캐럴 킹 재방문 · 내 첫 가사 한 줄 선택
      c5_carole_jam: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '돌아왔네요! 우디랑 조니 얘기 들으니까 한 줄 떠올랐어요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 멋지게 꾸미지 않고, 내가 매일 보는 풍경과 정말 전하고 싶은 말로 적어 보려고요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(「안녕, 파랑」에 처음 넣을 내 가사 한 줄. 어떤 문장으로 시작할까?)', munan: true, choices: [
          { label: '「찾아와줘서 고마워」 (세리와 내게 건네는 말)', next: 'c5_jam_done', setFlag: 'bar_c5=찾아와줘서 고마워', sound: 'c5_lyric_thanks' },
          { label: '「현관 앞 빨간 리드줄과 발소리」 (매일 보던 풍경)', next: 'c5_jam_done', setFlag: 'bar_c5=빨간 리드줄과 발소리', sound: 'c5_lyric_plain' },
          { label: '「밤 11시 40분, 식어 가는 스탠드 불빛」 (작업실의 밤)', next: 'c5_jam_done', setFlag: 'bar_c5=밤 11시 40분의 불빛', sound: 'c5_lyric_warm' }
        ] }
      ],
      c5_jam_done: [
        { speaker: CAROLE, portrait: 'npc', text: '(노트 위 한 줄을 같이 보며 따뜻하게 웃더니, 피아노로 부드럽게 코드를 얹어 준다.) 그거면 충분해요. 진짜로 본 거잖아요.' },
        { speaker: '세리', portrait: 'seri', text: '(자기 이야기가 들어간 줄 알았는지 귀를 쫑긋 세우고 빙글 한 바퀴 돈다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(거창한 말보다 내가 매일 보는 작은 풍경 하나, 고맙다는 솔직한 말 한 줄이 노래를 움직인다.)', onShow: 'barGained:c5', setFlag: 'c5_doorOpen', addNote: '「안녕, 파랑」 소절 5: 캐럴 킹의 《Tapestry》 피아노 옆에서 처음으로 직접 적은 내 가사 한 줄.' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 5장 포크·싱어송라이터 이야기가 정리됐어! 통기타와 피아노에 내 가사까지 얹었으니, 이제는 대서양을 건너 전깃불과 앰프가 터지는 1967년 런던 록 무대에 직접 올라가 볼 차례야!)', onShow: 'studyUnlocked:study_c5_singer_songwriter' },
        { speaker: '{player}', portrait: 'heroine', text: '(딩동— 남쪽 대서양 횡단 공항 탑승구의 불빛이 켜지며 문이 열렸어! 비행기를 타고 6장 「전깃불거리 (1967 런던)」로 출발하자.)', onShow: 'toast:🔓 대서양 횡단 공항 탑승구가 열렸어요! (✈️ 6장 · 1967 런던행)' }
      ],
      c5_carole_after: [
        { speaker: CAROLE, portrait: 'npc', recordId: 'its_too_late', text: '또 한 줄 떠올랐어요? 천천히 적어요.' }
      ],

      // ⑥ 잠긴 공항 / 해방 후 탑승 선택지
      c5_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(대서양 횡단 공항 탑승구가 굳게 잠겨 있다. 안내판엔 「런던 1967 · 전깃불거리행」이라 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(캐럴 킹, 우디 거스리, 조니 미첼과 함께 내 첫 가사 한 줄을 완성하고 나면 탑승구가 열릴 거야.)' }
      ],
      c5_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 대서양 횡단 공항 탑승구 앞에서 런던행 비행기를 바라보며 꼬리를 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(내 가사도 생겼으니, 이제 대서양 건너 비틀스와 지미 헨드릭스의 도시 1967년 런던으로! 비행기에 탑승할까?)', choices: [
          { label: '✈️ 런던행 비행기 탑승하기 (6장 · 전깃불거리)', next: 'c5_leave_go' },
          { label: '5장 바람언덕을 조금 더 둘러보기', next: 'c5_leave_stay' }
        ] }
      ],
      c5_leave_go: [
        { speaker: '{player}', portrait: 'heroine', text: '대서양 건너 1967년 런던으로 출발하자, 세리야!' }
      ],
      c5_leave_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(언덕 바람을 조금 더 쐬고 탑승하자.)' }
      ]
    });

    Object.assign(ST.route, {
      c5_carole:     (f) => (!f.c5_metCarole ? 'c5_carole_1' : (!f.c5_metWoody || !f.c5_metJoni) ? 'c5_carole_wait' : !f.bar_c5 ? 'c5_carole_jam' : 'c5_carole_after'),
      c5_woody:      (f) => (!f.c5_metWoody ? 'c5_woody_1' : 'c5_woody_after'),
      c5_dylan_joni: (f) => (!f.c5_metJoni ? 'c5_dylan_joni_1' : 'c5_dylan_joni_after'),
      c5_gate:       (f) => (f.c5_doorOpen ? 'c5_leave' : 'c5_locked')
    });
    Object.assign(ST.onEnd, {
      c5_jam_done: 'seriToLeave',
      c5_leave_go: 'diaryGo:c5|electric_c6|1860,1460'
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
      transitKind: 'ferry',
      unlockFlag: 'c6_doorOpen',
      lockedPrompt: '🔒 [E] 닫힌 런던 항구 여객선 부두',
      openPrompt: '⛴️ [E] 열린 런던 항구 부두 (7장 · 리듬 교역항행)',
      dialogueId: 'c6_gate', color: '#e89f3c'
    });

    const HENDRIX = '지미 헨드릭스 ✎';
    const PRESTON = '빌리 프레스턴 ✎';
    const LENNON = '존 레논 ✎';

    Object.assign(D, {
      // ① 도착 (5줄)
      c6_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(진공관 앰프가 뜨겁게 데워지는 냄새. 비 젖은 런던 골목 아래 지하 공연장에서 거친 일렉트릭 기타 소리가 올라온다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(5장까지 모은 소절들… 오늘은 처음으로 관객 앞에서 「안녕, 파랑」을 쳐 보고 싶다. 오픈 마이크 명단에 내 이름도 적혀 있어.)' },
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

      // ③ 비틀스 & 빌리 프레스턴 · 밴드 록의 시대와 녹음실 혁명
      c6_beatles_1: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'get_back', text: '(1969년 런던 애플 스튜디오. 1장에서 배운 흑인 블루스와 로큰롤이 바다를 건너 영국 젊은이들을 만나 ‘록(Rock)’ 밴드로 폭발했고, 그 중심에 비틀스가 있다.)' },
        { speaker: PRESTON, portrait: 'npc', recordId: 'get_back', text: '(긴장으로 얼어붙어 있던 녹음실에 빌리 프레스턴이 앰프를 옮겨 앉아, 〈Get Back〉에 따뜻한 일렉트릭 피아노를 한 줄 얹는다. 그러자 굳어 있던 밴드 네 사람의 어깨가 스르르 풀리며 웃음이 터진다!)' },
        { speaker: PRESTON, portrait: 'npc', text: '어, 문 앞에 서 계셨네! 같이 치면 훨씬 재밌죠? 방금까지 여기도 분위기 살벌했어요.' },
        { speaker: '{player}', portrait: 'heroine', text: '저… 방금 무대에서 틀려서 내려왔거든요. 근데 비틀스처럼 전 세계가 열광하는 밴드도 녹음실에서 이렇게 고민이 많나요?' },
        { speaker: PRESTON, portrait: 'npc', text: '당연하죠! 비틀스는 원래 무대에서 떼창을 부르던 아이돌 밴드였는데, 어느 날 투어를 접고 녹음실에 틀어박혔어요. “녹음실 자체를 하나의 거대한 악기로 쓰자!”고 결심했거든요. 테이프를 거꾸로 돌리고 오케스트라까지 섞으며 록을 ‘앨범 예술’로 끌어올렸죠.' },
        { speaker: PRESTON, portrait: 'npc', recordId: 'get_back', text: '지금 〈Get Back〉은 다시 초심으로 돌아가 넷이 얼굴 보고 합주하는 중이에요. 한 번 같이 코드 얹어 볼래요? 부담 없이!' },
        { speaker: '{player}', portrait: 'heroine', text: '(빌리의 건반 옆에서 작은 코드 하나를 얹어 본다. 틀릴까 봐 잔뜩 힘 들어가 있던 손목이 조금 풀린다.)' },
        { speaker: '세리', portrait: 'seri', text: '(문턱에 조용히 앉아 주인 손끝을 바라보다가, 꼬리를 아주 작게 한 번 흔든다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(완벽해서 풀리는 게 아니구나. 같이 숨 쉬는 사람이 옆에 있으면 공기가 바뀌는 거야.)', setFlag: 'c6_metBeatles', addNote: '6장(비틀스·빌리): 라이브 밴드를 넘어 ‘녹음실 자체를 악기’로 만든 비틀스의 혁신과, 〈Get Back〉에서 긴장을 녹인 빌리 프레스턴의 합주를 봤다.' }
      ],
      c6_beatles_after: [
        { speaker: PRESTON, portrait: 'npc', recordId: 'get_back', text: '(일렉트릭 피아노를 신나게 치며 손을 흔든다.) 훨씬 표정 좋아졌어요!' }
      ],

      // ④ 존 레논 · 거대한 명성과 장식을 덜어낸 정직한 진심
      c6_lennon_1: [
        { speaker: LENNON, portrait: 'npc', text: '(하얀 피아노 앞에 혼자 앉아 단순하고 맑은 화음 두 개를 천천히 짚고 있다.)' },
        { speaker: LENNON, portrait: 'npc', text: '어서 와요. 차가 식기 전에 한 번만 더 쳐 볼게요. 아까 무대 때문에 속상했나 보네요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네… 완벽하게 잘 쳐야 한다는 생각에 사로잡혀서 두 마디 만에 멈춰 버렸어요.' },
        { speaker: LENNON, portrait: 'npc', text: '나도 한때는 세상에서 제일 큰 밴드 이름 뒤에 숨어 화려한 소리만 쌓아 올렸죠. 근데 결국 사람 마음을 울리는 건 완벽한 기교가 아니더라고요. 장식을 다 덜어내고 피아노 하나에 내 솔직한 진심을 담을 때 제일 큰 힘이 나와요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(거대한 밴드도, 화려한 효과도 없다. 피아노 하나와 정직한 목소리 한 줄뿐인데 방이 꽉 찬다. 잘 보이려고만 하다가 내 노래를 놓쳐 버렸구나.)' },
        { speaker: '세리', portrait: 'seri', text: '(주인 손등에 따뜻한 코끝을 조용히 한 번 대어 본다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(응, 세리야. 아까 무대에 두고 온 마디… 다시 가서 끝까지 쳐 보고 싶어.)', setFlag: 'c6_metLennon', onShow: 'studyUnlocked:study_c6_beatles_studio', addNote: '6장(존 레논): 화려한 스튜디오 장식을 덜어내고 정직한 진심을 노래한 존 레논의 이야기를 들었다.' }
      ],
      c6_lennon_after: [
        { speaker: LENNON, portrait: 'npc', text: '(찻잔을 들며 짧게 고개를 끄덕인다.) 이번엔 끝까지 가 봐요.' }
      ],

      // ⑤ 지미 헨드릭스 재도전 · 왜 록이 폭발했는지 + 잡음(디스토션·피드백)을 예술로 바꾼 고민
      c6_hendrix_retry: [
        { speaker: HENDRIX, portrait: 'npc', recordId: 'purple_haze', text: '(앰프 볼륨을 한껏 높여 윙— 울리는 피드백 소리를 다루던 지미가 돌아온 주인을 보고 씩 웃는다.)' },
        { speaker: HENDRIX, portrait: 'npc', text: '돌아왔네! 아까 내 기타 소리 듣고 깜짝 놀랐죠? 사실 옛날엔 앰프가 찢어지는 ‘디스토션(찌그러진 소리)’이나 스피커에서 삐— 울리는 ‘피드백’은 전부 고장 난 잡음 취급받았어요.' },
        { speaker: '{player}', portrait: 'heroine', text: '어? 정말요?! 지금 들으면 그게 제일 록(Rock)답고 짜릿한 소리인데요!' },
        { speaker: HENDRIX, portrait: 'npc', recordId: 'purple_haze', text: '맞아요! 나는 그 잡음을 숨기는 대신 아예 끌어안아 버렸죠. 1960년대 젊은이들이 억눌린 자유를 외칠 때, 얌전한 소리론 부족했거든요. 거친 전깃불 소리마저 내 감정으로 바꾸니까 〈Purple Haze〉가 태어난 거예요.' },
        { speaker: HENDRIX, portrait: 'npc', text: '실수도 똑같아요. 삐끗한 음을 부끄러워하며 멈추지 말고, 그 떨림까지 안고 끝까지 밀어붙여 봐요. 아까 끊긴 데서 다시 가 볼래요?' },
        { speaker: '세리', portrait: 'seri', text: '(무대 계단 아래에 앉아 주인과 눈을 딱 맞춘다. 꼬리가 천천히, 단단하게 한 번 흔들린다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(앰프의 거친 잡음마저 자기 소리로 끌어안은 지미 헨드릭스처럼— 흔들려도 멈추지 않고 끝까지 밀고 나가자!)', choices: [
          { label: '틀린 음 그대로 안고 끝까지 치기', next: 'c6_jam_done', setFlag: 'bar_c6=흔들려도 끝까지 친 마디', sound: 'c6_finish_steady' },
          { label: '박자를 힘 있게 밀어 끝까지 치기', next: 'c6_jam_done', setFlag: 'bar_c6=힘 있게 끝까지 친 마디', sound: 'c6_finish_bold' }
        ] }
      ],
      c6_jam_done: [
        { speaker: '{player}', portrait: 'heroine', text: '(중간에 살짝 흔들렸다. 그래도 손을 떼지 않았다. 마지막 화음이 울리고, 객석에서 따뜻한 박수가 터진다!)' },
        { speaker: HENDRIX, portrait: 'npc', text: '(피크를 손가락 사이로 돌리며 환하게 웃는다.) 거 봐, 끝까지 갔잖아. 멋졌어요.' },
        { speaker: '세리', portrait: 'seri', text: '(그제야 깡총 뛰어올라 주인 손등에 코를 톡— 톡— 대고 꼬리를 세차게 흔든다! ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(안 틀리려고 움츠리는 것보다, 흔들려도 끝까지 밀고 가는 마디가 훨씬 크구나. 손이 다시 따뜻해졌어.)', onShow: 'barGained:c6', setFlag: 'c6_doorOpen', addNote: '「안녕, 파랑」 소절 6: 지미 헨드릭스(〈Purple Haze〉)의 앰프 옆 무대에서 실패를 딛고 끝까지 쳐 낸 마디.' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 6장 록·비틀스·지미 헨드릭스 이야기가 정리됐어! 고마워, 세리야. 록의 뜨거운 폭풍을 끝까지 버텨 냈으니, 이제는 런던 항구에서 배를 타고 자메이카와 서아프리카의 리듬이 모이는 바다 건너 교역항으로 가 볼 차례야.)', onShow: 'studyUnlocked:study_c6_rock_hendrix' },
        { speaker: '{player}', portrait: 'heroine', text: '(뱃고동 소리와 함께 닫혀 있던 런던 항구 여객선 부두가 열렸어! 여객선을 타고 7장 「리듬 교역항」으로 떠나자.)', onShow: 'toast:🔓 런던 항구 여객선 부두가 열렸어요! (⛴️ 7장 · 리듬 교역항행)' }
      ],
      c6_hendrix_after: [
        { speaker: HENDRIX, portrait: 'npc', recordId: 'purple_haze', text: '(앰프 옆에 기대어 기타 줄을 가볍게 튕기며 엄지를 척 들어 보인다.)' }
      ],

      // ⑥ 잠긴 부두 / 해방 후 승선 선택지
      c6_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(런던 항구 여객선 부두의 철문이 굳게 닫혀 있다. 출항 안내판엔 「킹스턴 · 라고스 리듬 교역항행」이라 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(아직 런던 무대의 고비를 넘지 못했어. 비틀스·존 레논을 만나고 지미 헨드릭스 무대에서 끝까지 쳐 내면 이 부두가 열릴 거야.)' }
      ],
      c6_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 런던 항구 부두에서 따뜻한 남쪽 바닷바람 냄새를 맡고 앞장선다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(흔들려도 끝까지 쳐 낸 밤을 지나, 이제 미국·영국 밖에서 전 세계 리듬을 바꾼 항구로! 7장 「리듬 교역항」행 여객선에 오를까?)', choices: [
          { label: '⛴️ 여객선에 승선하기 (7장 · 리듬 교역항)', next: 'c6_leave_go' },
          { label: '6장 전깃불거리를 조금 더 둘러보기', next: 'c6_leave_stay' }
        ] }
      ],
      c6_leave_go: [
        { speaker: '{player}', portrait: 'heroine', text: '출항한다, 세리야! 7장 「리듬 교역항」으로 가자!' }
      ],
      c6_leave_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(런던 밤거리를 조금 더 둘러보고 승선하자.)' }
      ]
    });

    Object.assign(ST.route, {
      c6_hendrix: (f) => (!f.c6_failed ? 'c6_hendrix_fail' : (!f.c6_metBeatles || !f.c6_metLennon) ? 'c6_hendrix_wait' : !f.bar_c6 ? 'c6_hendrix_retry' : 'c6_hendrix_after'),
      c6_beatles: (f) => (!f.c6_metBeatles ? 'c6_beatles_1' : 'c6_beatles_after'),
      c6_lennon:  (f) => (!f.c6_metLennon ? 'c6_lennon_1' : 'c6_lennon_after'),
      c6_gate:    (f) => (f.c6_doorOpen ? 'c6_leave' : 'c6_locked')
    });
    Object.assign(ST.onEnd, {
      c6_jam_done: 'seriToLeave',
      c6_leave_go: 'diaryGo:c6|global_c7|1480,1560'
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
      transitKind: 'airport',
      unlockFlag: 'c7_doorOpen',
      lockedPrompt: '🔒 [E] 잠긴 국제공항 탑승 게이트',
      openPrompt: '✈️ [E] 열린 국제공항 탑승구 (8장 · 빛의 공방행)',
      dialogueId: 'c7_gate', color: '#7b6fd6'
    });

    const TUBBY = '킹 터비 ✎';
    const FELA = '펠라 쿠티 ✎';
    const MARLEY = '밥 말리 ✎';

    Object.assign(D, {
      // ① 도착 해프닝
      c7_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(뜨거운 햇살과 묵직한 저음이 항구 바닥까지 둥둥 울린다. 1960~70년대 자메이카 킹스턴과 서아프리카 나이지리아! 미국·영국 밖에서 태어나 전 세계 팝과 힙합, 일렉트로닉의 뿌리가 된 리듬의 항구다.)' },
        { speaker: '세리', portrait: 'seri', text: '(대형 스피커 앞 나무 바닥이 진동하자 발바닥이 간지러운지 앞발을 번갈아 톡톡 든다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '하하, 바닥이 울려서 신기하지? 근데 「안녕, 파랑」 악보를 보니까 6장에서 끝까지 밀어붙인 뒤로 소리가 너무 빽빽해졌어. 숨통이 좀 막힌 느낌이야.' },
        { speaker: '{player}', portrait: 'heroine', text: '(어, 오른쪽 믹싱 데크 쪽에선 오히려 소리를 툭툭 비우고 있네? 세리가 그쪽으로 걷는다. 킹 터비 씨 스튜디오로 가 보자!)' }
      ],

      // ② 킹 터비 첫 만남 · 자메이카 사운드 시스템과 ‘덥(Dub)’(리믹스의 시초)
      c7_tubby_1: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '(〈King Tubby Meets Rockers Uptown〉을 믹싱하며 믹싱 콘솔의 페이더를 과감하게 툭 내린다. 보컬과 드럼이 사라지고 베이스와 쇠 용수철 메아리만 크게 남는다.)' },
        { speaker: TUBBY, portrait: 'npc', text: '어, 구경 왔어요? 강아지도 저음 잘 듣네. 자메이카 킹스턴 거리에선 왜 이렇게 집채만 한 스피커를 트럭에 싣고 다니는지 알아요?' },
        { speaker: '{player}', portrait: 'heroine', text: '글쎄요… 야외 파티를 크게 열려고 그러는 건가요?' },
        { speaker: TUBBY, portrait: 'npc', text: '맞아요! 비싼 라이브 밴드를 부르기 어려운 동네 사람들이 길거리에서 다 같이 춤추려고 거대한 스피커— ‘사운드 시스템’— 을 만들었죠. 근데 어느 날 내가 실수로 레코드에서 보컬을 빼고 반주만 틀었는데, 사람들이 오히려 더 열광하는 거예요!' },
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '그래서 고민했죠. “믹싱 기계를 악기처럼 연주해서, 노래에서 소리를 과감히 빼고 메아리를 넣으면 완전히 새로운 곡이 되지 않을까?” 이게 바로 ‘덥(Dub)’, 오늘날 전 세계 음악가들이 쓰는 ‘리믹스’의 시초예요! 이쪽 페이더 한번 내려 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', text: '(페이더를 툭 내렸다!) 우와… 보컬이랑 기타를 뺐는데 방이 갑자기 두 배로 넓어진 것 같아요!' },
        { speaker: TUBBY, portrait: 'npc', text: '재밌죠? 뭘 더 넣을지보다 뭘 뺄지 고르는 게 진짜 프로듀싱이에요. 부두 쪽에 펠라랑 밥도 와 있어요. 그쪽 리듬도 듣고 오면 뭘 비울지 딱 감이 올 거예요.', setFlag: 'c7_metTubby', addNote: '7장(킹 터비): 자메이카 사운드 시스템 문화에서 태어나, 소리를 빼고 메아리를 더해 현대 리믹스의 시초가 된 ‘덥(Dub)’을 체험했다.' }
      ],
      c7_tubby_wait: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '부두 쪽 펠라랑 밥 보고 왔어요? 듣고 오면 여기서 같이 페이더 내려 봐요.' }
      ],

      // ③ 펠라 쿠티 · 아프로비트와 폴리리듬(서로 양보하며 겹치는 리듬)
      c7_fela_1: [
        { speaker: FELA, portrait: 'npc', recordId: 'water_no_get_enemy', text: '(나이지리아 라고스에서 온 펠라 쿠티와 드러머 토니 앨런이 〈Water No Get Enemy〉를 합주 중이다. 드럼, 색소폰, 기타, 셰이커가 각기 다른 주기로 겹겹이 쌓인다.)' },
        { speaker: FELA, portrait: 'npc', text: '거기 서 있지 말고 발부터 굴러 봐요! 발이 먼저 움직이면 제대로 들은 거예요!' },
        { speaker: '세리', portrait: 'seri', text: '(셰이커 소리에 맞춰 앞발을 리드미컬하게 톡, 톡 구른다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '우와, 악기가 열 개도 넘게 같이 치는데 하나도 안 시끄럽고 최면처럼 빨려 들어와요! 이게 무슨 장르예요?' },
        { speaker: FELA, portrait: 'npc', recordId: 'water_no_get_enemy', text: '내가 만든 ‘아프로비트(Afrobeat)’예요! 미국 유학 시절 재즈랑 제임스 브라운의 펑크(Funk)를 들으며 고민했죠. “우리 서아프리카 전통 타악기 리듬이랑 이걸 합치면 어떨까?”' },
        { speaker: FELA, portrait: 'npc', text: '비결은 간단해요. 악기마다 서로 다른 박자 주기를 돌리지만, 남이 칠 땐 자기 칸을 딱 비워 줘요. 그렇게 여러 리듬이 부딪치지 않고 톱니바퀴처럼 맞물리는 걸 ‘폴리리듬(복합 리듬)’이라고 하죠. 나는 이 리듬에 독재 정권을 향한 시민들의 목소리까지 담아 노래했어요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(혼자 다 짊어지고 꽉 채우지 않아도, 서로 쉬는 박을 양보하면 열 개의 악기가 하나의 거대한 파도가 되는구나!)', setFlag: 'c7_metFela', onShow: 'studyUnlocked:study_c7_afrobeat', addNote: '7장(펠라 쿠티): 서아프리카 전통 리듬과 재즈·펑크를 결합한 ‘아프로비트’와, 악기들이 서로 빈칸을 양보하며 맞물리는 폴리리듬을 배웠다.' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 부두 끝 밥 말리 씨 쪽으로 가 보자.)' }
      ],
      c7_fela_after: [
        { speaker: FELA, portrait: 'npc', recordId: 'water_no_get_enemy', text: '(색소폰을 흔들며 유쾌하게 웃는다.) 계속 흔들어요!' }
      ],

      // ④ 밥 말리 · 레게(Reggae)의 뒷박과 작은 섬에서 세계로 퍼진 평화의 노래
      c7_marley_1: [
        { speaker: MARLEY, portrait: 'npc', text: '(부두 끝 햇살 아래, ‘하나-둘-셋-넷’ 중 첫 박을 비우고 둘째·넷째 박에 기타를 스타카토로 짧게 끊어 치며 미소 짓는다.)' },
        { speaker: MARLEY, portrait: 'npc', text: '어서 와요. 강아지도 엇박 리듬을 타네.' },
        { speaker: '세리', portrait: 'seri', text: '(엇박마다 고개를 까딱, 까딱. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '어? 보통 노래는 ‘쿵!’ 하고 첫 박을 세게 밟잖아요. 근데 왜 여기 ‘레게(Reggae)’ 음악은 첫 박을 비워 두세요?' },
        { speaker: MARLEY, portrait: 'npc', text: '자메이카의 뜨거운 햇살 아래선 급하게 달릴 필요가 없거든요. 첫 박을 비워 두고 뒤에서 한 박 늦게 밀어 주면, 파도 타듯 몸이 느긋하게 출렁이죠.' },
        { speaker: MARLEY, portrait: 'npc', text: '작은 카리브해 섬나라의 가난한 동네에서 태어난 이 느긋한 리듬이 왜 전 세계에서 사랑받게 됐을까요? 화려한 기교 대신, 누구나 따라 부르며 평화와 위로를 나눌 수 있는 ‘제일 소중한 한 줄’을 지켰기 때문이에요. 다 덜어내도 제일 버리기 싫은 한 줄만 남기면 돼요.' },
        { speaker: '{player}', portrait: 'heroine', text: '(덜어내는 건 포기하는 게 아니라, 진짜 남기고 싶은 한 줄을 더 또렷하게 세우는 일이었구나.)' },
        { speaker: MARLEY, portrait: 'npc', text: '자, 이제 터비한테 가서 빈자리 한번 열어 봐요.', setFlag: 'c7_metMarley', addNote: '7장(밥 말리): 첫 박을 비우고 엇박을 스타카토로 짚는 ‘레게’의 박자감과, 가난한 섬에서 세계의 평화 노래가 된 이유를 배웠다.' }
      ],
      c7_marley_after: [
        { speaker: MARLEY, portrait: 'npc', text: '(바닷바람 속에서 느긋하게 엇박 기타를 짧게 끊어 친다.)' }
      ],

      // ⑤ 킹 터비 재방문 · 빈 박 선택 & 소절 획득
      c7_tubby_jam: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '다녀왔네요! 펠라랑 밥 얘기 듣고 나니까 뭘 뺄지 감이 왔죠?' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 다 채워 넣으려 하지 않고, 제일 소중한 줄이 숨 쉴 수 있게 과감히 비워 보려고요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(믹싱 데스크 페이더 위에 손을 얹는다. 「안녕, 파랑」의 어떤 박을 비워 공간을 열어 볼까?)', munan: true, choices: [
          { label: '둘째 박을 툭 비워 베이스만 남기기', next: 'c7_jam_done', setFlag: 'bar_c7=둘째 박을 비운 그루브', sound: 'c7_dub_drop' },
          { label: '울림이 퍼질 빈 공간을 길게 두기', next: 'c7_jam_done', setFlag: 'bar_c7=잔향을 남긴 빈 박', sound: 'c7_dub_space' }
        ] }
      ],
      c7_jam_done: [
        { speaker: TUBBY, portrait: 'npc', text: '(페이더를 다시 살짝 올리며 엄지를 척 들어 보인다.) 오, 공간이 딱 열렸네요. 훨씬 살아나죠?' },
        { speaker: '세리', portrait: 'seri', text: '(쉼표 자리마다 꼬리를 바닥에 한 번씩 툭— ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(1장의 쉼표가 호흡을 고르는 자리였다면, 7장의 쉼표와 드롭은 리듬의 강약으로 몸을 흔드는 자리구나.)', onShow: 'barGained:c7', setFlag: 'c7_doorOpen', addNote: '「안녕, 파랑」 소절 7: 킹 터비의 덥 믹싱에서 소리를 덜어내 공간을 연 쉼표와 드롭.' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 7장 레게·덥·아프로비트 이야기가 정리됐어! 킹 터비의 믹싱 데스크가 소리를 자유자재로 다루기 시작하면서, 이제는 아예 전기로 세상에 없던 소리를 빚어내는 전자음악의 시대가 열려.)', onShow: 'studyUnlocked:study_c7_reggae_dub' },
        { speaker: '{player}', portrait: 'heroine', text: '(딩동— 닫혀 있던 남쪽 국제공항 탑승 게이트가 열렸어! 비행기를 타고 8장 「빛의 공방」으로 떠나자.)', onShow: 'toast:🔓 국제공항 탑승 게이트가 열렸어요! (✈️ 8장 · 빛의 공방행)' }
      ],
      c7_tubby_after: [
        { speaker: TUBBY, portrait: 'npc', recordId: 'king_tubby_rockers', text: '(스프링 리버브의 긴 울림에 맞춰 고개를 천천히 끄덕인다.)' }
      ],

      // ⑥ 잠긴 공항 게이트 / 해방 후 탑승 선택지
      c7_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(국제공항 탑승 게이트가 굳게 잠겨 있다. 안내 전광판엔 「빛의 공방행 · 전자음악의 탄생지」라 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(킹 터비, 펠라 쿠티, 밥 말리와 함께 7장의 쉼표와 드롭 소절을 완성하면 탑승 게이트가 열릴 거야.)' }
      ],
      c7_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 국제공항 탑승구 앞에서 푸른 불빛이 반짝이는 비행기를 향해 꼬리를 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(믹싱으로 소리를 비우는 법을 익혔으니, 이제 전기로 새 음색을 빚는 8장 「빛의 공방」으로! 비행기에 탑승할까?)', choices: [
          { label: '✈️ 비행기 탑승하기 (8장 · 빛의 공방)', next: 'c7_leave_go' },
          { label: '7장 리듬 교역항을 조금 더 둘러보기', next: 'c7_leave_stay' }
        ] }
      ],
      c7_leave_go: [
        { speaker: '{player}', portrait: 'heroine', text: '이륙한다, 세리야! 8장 「빛의 공방」으로 가자!' }
      ],
      c7_leave_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(항구 바닷바람을 조금 더 쐬고 탑승하자.)' }
      ]
    });

    Object.assign(ST.route, {
      c7_tubby:  (f) => (!f.c7_metTubby ? 'c7_tubby_1' : (!f.c7_metFela || !f.c7_metMarley) ? 'c7_tubby_wait' : !f.bar_c7 ? 'c7_tubby_jam' : 'c7_tubby_after'),
      c7_fela:   (f) => (!f.c7_metFela ? 'c7_fela_1' : 'c7_fela_after'),
      c7_marley: (f) => (!f.c7_metMarley ? 'c7_marley_1' : 'c7_marley_after'),
      c7_gate:   (f) => (f.c7_doorOpen ? 'c7_leave' : 'c7_locked')
    });
    Object.assign(ST.onEnd, {
      c7_jam_done: 'seriToLeave',
      c7_leave_go: 'diaryGo:c7|light_c8|1860,1620'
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
      transitKind: 'subway',
      unlockFlag: 'c8_doorOpen',
      lockedPrompt: '🔒 [E] 닫힌 브롱크스행 지하철 개찰구',
      openPrompt: '🚇 [E] 열린 브롱크스 지하철역 (9장 · 비트 야드행)',
      dialogueId: 'c8_gate', color: '#d65a31'
    });

    const DONNA = '도나 서머 ✎';
    const WENDY = '웬디 카를로스 ✎';
    const DELIA = '델리아 더비셔 ✎';

    Object.assign(D, {
      // ① 도착 해프닝
      c8_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(유리 공방 안팎으로 푸른 불빛이 깜빡이고, 전자 악기의 규칙적인 박자가 한 치의 오차도 없이 뛴다. 나무와 줄로 소리를 내던 시대를 넘어, 전기로 세상에 없던 소리를 빚기 시작한 ‘전자음악’의 탄생지다!)' },
        { speaker: '세리', portrait: 'seri', text: '(바닥에 늘어진 케이블 사이를 킁킁거리다, 반짝이는 갈색 자기 테이프 조각 하나를 발로 톡 건드린다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '어, 세리야 그건 씹으면 안 돼! …어라, 테이프 끝에 "BBC · 1963"이라고 작게 적혀 있네. 기계 소리가 너무 칼같아서 왠지 차갑게 느껴지는데, 일단 주인부터 찾아 주자!' }
      ],

      // ② 델리아 더비셔 · 신시사이저가 없던 1963년, 테이프를 잘라 붙인 전자음악 개척자
      c8_delia_1: [
        { speaker: DELIA, portrait: 'npc', recordId: 'doctor_who_theme', text: '(1963년 BBC 공방. 〈Doctor Who Theme〉를 만들기 위해 자와 면도날로 녹음 테이프를 밀리미터 단위로 잘라 이어 붙이고 있다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '저기, 혹시 바닥에 떨어진 이 테이프 조각… 델리아 씨 건가요? 근데 왜 건반 대신 면도날로 테이프를 자르고 계세요?' },
        { speaker: DELIA, portrait: 'npc', text: '아! 그 저음 조각 찾고 있었어요, 고마워요! 지금은 1963년이라 아직 ‘신시사이저’ 같은 전자 건반이 세상에 없거든요.' },
        { speaker: DELIA, portrait: 'npc', recordId: 'doctor_who_theme', text: '(이어 붙인 테이프가 돌아가자, 신비롭게 일렁이는 전자 멜로디가 공방에 가득 울린다!) 삐— 하는 단순한 전기 신호를 녹음한 뒤, 테이프 속도를 바꿀 때마다 음높이가 달라지는 원리를 이용해 한 음 한 음 손으로 잘라 붙였어요. 방송국 윗분들은 “이건 음악이 아니라 효과음”이라며 무시했지만, 결국 전 세계가 기억하는 미래의 소리가 됐죠.' },
        { speaker: '{player}', portrait: 'heroine', text: '(기계 소리라서 차가울 거라 생각했는데, 사실은 신시사이저조차 없던 시절에 사람 손끝으로 한 땀씩 빚어낸 예술이었어!)' },
        { speaker: DELIA, portrait: 'npc', text: '이 음색 메모, 옆방 웬디한테도 보여 줄래요? 거긴 이제 막 발명된 거대한 신시사이저가 있거든요.', setFlag: 'c8_metDelia', addNote: '8장(델리아): 신시사이저가 없던 1963년, 전기 신호 테이프를 손으로 잘라 붙여 〈Doctor Who Theme〉를 만든 전자음악의 개척자를 만났다.' }
      ],
      c8_delia_after: [
        { speaker: DELIA, portrait: 'npc', recordId: 'doctor_who_theme', text: '(자를 대고 다음 테이프 길이를 재며 미소 짓는다.) 또 구경 와요!' }
      ],

      // ③ 웬디 카를로스 · ‘차가운 기계’라는 편견을 깬 무그 신시사이저와 음색 설계
      c8_wendy_1: [
        { speaker: WENDY, portrait: 'npc', recordId: 'behind_the_mask', text: '(거대한 전화 교환기처럼 생긴 ‘무그 신시사이저’ 앞에서 패치 케이블을 꽂아 소리의 밝기와 질감을 조절하고 있다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '안녕하세요! 델리아 씨가 메모 전해 달라고 하셨어요. 우와, 이 벽만 한 기계가 초기 신시사이저예요?!' },
        { speaker: WENDY, portrait: 'npc', text: '맞아요, 로버트 무그가 막 만든 초기 신시사이저예요. 처음엔 사람들이 “기계가 내는 삐빅 소리엔 감정이 없다, 차가운 실험실 잡음이다”라며 비웃었죠. 나도 그게 제일 큰 고민이었어요.' },
        { speaker: WENDY, portrait: 'npc', text: '그래서 모두가 아는 따뜻한 바흐의 클래식 곡을 이 신시사이저로 연주해 앨범을 냈어요. 이 선 하나만 옆 칸에 옮겨 꽂고 ‘도’를 눌러 볼래요?' },
        { speaker: '{player}', portrait: 'heroine', text: '(케이블을 한 칸 옮겨 꽂고 같은 ‘도’ 음을 눌렀다. 날카롭던 소리가 갑자기 따뜻한 플루트처럼 부드러워진다!)' },
        { speaker: '세리', portrait: 'seri', text: '(소리가 부드러워지자 귀를 쫑긋 세우고 꼬리를 흔든다. ♪)' },
        { speaker: WENDY, portrait: 'npc', text: '어때요? 같은 음표라도 필터와 배음을 어떻게 다듬느냐에 따라 훨씬 따뜻하고 풍부한 음색을 만들 수 있어요. ‘신시사이저도 진짜 악기’라는 걸 증명해 낸 순간이죠.', setFlag: 'c8_metWendy', onShow: 'studyUnlocked:study_c8_tape_synth', addNote: '8장(웬디): 차가운 실험실 기계로 여겨지던 무그 신시사이저로 따뜻한 음색을 빚어내며, ‘소리 색깔 설계’의 시대를 연 웬디 카를로스의 고민을 들었다.' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 야간 데크에서 노래하는 도나 서머 씨한테 가 보자.)' }
      ],
      c8_wendy_after: [
        { speaker: WENDY, portrait: 'npc', recordId: 'behind_the_mask', text: '(노브를 천천히 돌리며 따뜻한 신스 음색을 들려준다.)' }
      ],

      // ④ 도나 서머 & 조르조 모로더 · 1977년 〈I Feel Love〉와 현대 클럽 음악(EDM)의 탄생
      c8_donna_wait: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(헤드폰을 고쳐 쓰며 손을 흔든다.) 곧 녹음 들어가요! 안쪽 델리아랑 웬디 공방 먼저 보고 와요.' }
      ],
      c8_donna_1: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(프로듀서 조르조 모로더의 자동 반복 신시사이저(시퀀서)가 한 치의 흔들림 없이 달리는 〈I Feel Love〉 비트 위에서, 도나 서머가 숨을 길게 실어 노래를 뻗는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '우와…! 1970년대 디스코는 원래 오케스트라랑 밴드가 직접 연주하는 거 아니었어요? 여긴 사람 연주자 없이 기계가 혼자 계속 반복해서 치고 있네요!' },
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '맞아요! 1977년 오늘, 조르조랑 내가 처음으로 “밴드 없이 시퀀서의 반복 박자만으로 댄스곡을 만들어 보자”고 도전한 거예요. 지금껏 아무도 안 가 본 미래의 클럽 사운드죠.' },
        { speaker: DONNA, portrait: 'npc', text: '처음엔 나도 고민했어요. “기계가 너무 칼같이 정확해서, 내 목소리까지 기계처럼 딱딱해지면 어떡하지?” 근데 막상 불러 보니 정반대였어요. 기계가 흔들림 없이 바닥을 꽉 잡아 주니까, 내 목소리는 오히려 마음 놓고 길게 숨 쉬며 날아오를 수 있더라고요!' },
        { speaker: '{player}', portrait: 'heroine', text: '(작업실 노트북 메트로놈 앞에서 늘 쫓기던 내 고민이랑 똑같아…! 기계가 바닥을 지켜 줄수록, 그 위에서 내 호흡은 오히려 더 자유로워지는구나!)' },
        { speaker: DONNA, portrait: 'npc', text: '자, 〈I Feel Love〉의 전자 박자 위에 당신만의 호흡을 한번 얹어 볼래요?', munan: true, choices: [
          { label: '한 숨 가득 길게 뻗어 얹기', next: 'c8_jam_done', setFlag: 'bar_c8=한 숨 길게 뻗은 마디', sound: 'c8_pulse_breath' },
          { label: '반복 박자 위로 가볍게 띄워 흘리기', next: 'c8_jam_done', setFlag: 'bar_c8=반복 위로 띄운 마디', sound: 'c8_pulse_float' }
        ] }
      ],
      c8_jam_done: [
        { speaker: DONNA, portrait: 'npc', text: '(마이크 너머로 환하게 웃으며 손을 흔든다.) 방금 뻗은 호흡, 리듬 위에서 아주 자연스럽게 들렸어요!' },
        { speaker: '세리', portrait: 'seri', text: '(신시사이저 불빛이 깜빡일 때마다 눈을 천천히 깜빡이며 숨을 맞춘다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(차가운 기계 소리라도, 내 호흡과 강약을 얹으면 금세 살아 있는 연주처럼 들리는구나. 이제 노트북 메트로놈도 덜 무서울 것 같아.)', onShow: 'barGained:c8', setFlag: 'c8_doorOpen', addNote: '「안녕, 파랑」 소절 8: 도나 서머·조르조 모로더의 〈I Feel Love〉 신스 시퀀서 위에서 숨으로 길이를 정한 마디.' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 8장 전자음악·신시사이저·EDM 탄생 이야기가 정리됐어! 화려한 디스코 클럽이 불타오르던 바로 그 시절, 뉴욕 북쪽 브롱크스 거리에선 또 다른 혁명— 턴테이블과 힙합이 태어나고 있었어.)', onShow: 'studyUnlocked:study_c8_disco_edm' },
        { speaker: '{player}', portrait: 'heroine', text: '(철커덕— 닫혀 있던 남쪽 브롱크스행 지하철 개찰구가 열렸어! 지하철을 타고 9장 「비트 야드」로 출발하자.)', onShow: 'toast:🔓 브롱크스행 지하철역 개찰구가 열렸어요! (🚇 9장 · 비트 야드행)' }
      ],
      c8_donna_after: [
        { speaker: DONNA, portrait: 'npc', recordId: 'i_feel_love', text: '(일정한 전자 박자 위로 가볍게 허밍을 얹는다.)' }
      ],

      // ⑤ 잠긴 지하철 개찰구 / 해방 후 탑승 선택지
      c8_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(브롱크스행 지하철역 개찰구가 굳게 닫혀 있다. 노선도엔 「1973 브롱크스 · 비트 야드행」이라 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(델리아, 웬디, 도나 서머와 함께 8장의 전자 박자 소절을 완성하면 개찰구가 열릴 거야.)' }
      ],
      c8_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 브롱크스 지하철역 승강장에서 힘찬 드럼 리듬이 울려 오자 꼬리를 쫑긋 세운다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(디스코와 전자 박자를 지나, 이제 1973년 브롱크스의 블록 파티로! 9장 「비트 야드」행 지하철에 탈까?)', choices: [
          { label: '🚇 지하철에 탑승하기 (9장 · 비트 야드)', next: 'c8_leave_go' },
          { label: '8장 빛의 공방을 조금 더 둘러보기', next: 'c8_leave_stay' }
        ] }
      ],
      c8_leave_go: [
        { speaker: '{player}', portrait: 'heroine', text: '브롱크스행 지하철 출발! 9장 「비트 야드」로 가자, 세리야!' }
      ],
      c8_leave_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(빛의 공방을 조금 더 둘러보고 탑승하자.)' }
      ]
    });

    Object.assign(ST.route, {
      c8_delia: (f) => (!f.c8_metDelia ? 'c8_delia_1' : 'c8_delia_after'),
      c8_wendy: (f) => (!f.c8_metWendy ? 'c8_wendy_1' : 'c8_wendy_after'),
      c8_donna: (f) => ((!f.c8_metDelia || !f.c8_metWendy) ? 'c8_donna_wait' : !f.bar_c8 ? 'c8_donna_1' : 'c8_donna_after'),
      c8_gate:  (f) => (f.c8_doorOpen ? 'c8_leave' : 'c8_locked')
    });
    Object.assign(ST.onEnd, {
      c8_jam_done: 'seriToLeave',
      c8_leave_go: 'diaryGo:c8|hiphop_c9|1920,1460'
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
      transitKind: 'airport',
      unlockFlag: 'c9_doorOpen',
      lockedPrompt: '🔒 [E] 잠긴 LA행 대륙횡단 공항 게이트',
      openPrompt: '✈️ [E] 열린 LA행 대륙횡단 공항 (10장 · 별빛 방송도시행)',
      dialogueId: 'c9_gate', color: '#5688e8'
    });

    const HERC = 'DJ 쿨 허크 ✎';
    const DILLA = '제이 딜라 ✎';
    const SYLVIA = '실비아 로빈슨 ✎';

    Object.assign(D, {
      // ① 도착 해프닝
      c9_arrive: [
        { speaker: '{player}', portrait: 'heroine', text: '(1973년 여름, 뉴욕 브롱크스 공원. 가로등 전기를 끌어다 연결한 대형 스피커 앞에서 동네 사람들이 의자를 옮기며 ‘블록 파티’를 준비하고 있다. 오늘날 전 세계를 휩쓴 ‘힙합(Hip-Hop)’이 막 태어나는 현장이다!)' },
        { speaker: '세리', portrait: 'seri', text: '(레코드 상자 사이를 킁킁거리더니, 빨간 스티커가 붙은 LP 봉투 앞을 앞발로 톡톡 친다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '어, 왜 그래 세리야? 똑같은 판이 한 장 더 들어 있네? 똑같은 음반을 왜 두 장씩 들고 있지? 저쪽 DJ 부스 분이 찾고 계신가 봐. 얼른 갖다 드리자!' }
      ],

      // ② DJ 쿨 허크 첫 만남 · 힙합의 탄생(브롱크스, 두 턴테이블과 드럼 브레이크)
      c9_herc_1: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(주인이 내민 빨간 스티커 LP를 보고 활짝 웃는다.) 아, 그 판 거기 있었네! 고마워요, 강아지가 찾았어요? 센스 있네!' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 근데 똑같은 레코드를 왜 두 장이나 올려놓으시는 거예요? 비싼 악기도 없이 턴테이블 두 대만 있네요?' },
        { speaker: HERC, portrait: 'npc', text: '여기 1973년 브롱크스는 가난한 동네라 악기 살 돈도, 비싼 클럽에 갈 돈도 없어요. 그래서 고향 자메이카의 사운드 시스템처럼 동네 공원에 스피커를 꺼내 파티를 열었죠. 근데 지켜보니까 사람들이 노래 전체보다, 보컬이 빠지고 드럼만 신나게 터지는 10초짜리 간주(‘브레이크’)에서 제일 미친 듯이 춤추더라고요!' },
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(한쪽 판의 10초 드럼 구간이 끝나자마자, 반대쪽 턴테이블에 올려 둔 똑같은 판의 드럼 구간으로 매끄럽게 넘긴다!) 그래서 똑같은 판 두 장을 번갈아 돌려서 그 10초짜리 드럼을 5분, 10분 끝없이 늘려 버렸어요. 그 위에서 친구들이 마이크 잡고 리듬에 맞춰 말을 얹기 시작했고— 그게 바로 ‘랩’과 ‘힙합’의 시작이죠!' },
        { speaker: '{player}', portrait: 'heroine', text: '(와…! 악기 살 돈이 없어서 이미 나온 레코드 두 장을 악기처럼 이어 붙인 발상에서, 전 세계를 바꾼 힙합과 ‘샘플링’ 문화가 태어났구나!)' },
        { speaker: HERC, portrait: 'npc', text: '잠깐 저쪽 딜라랑 실비아한테도 들러 보고 올래요? 이따 내 옆에서 턴테이블 넘길 타이밍 같이 봐 줘요!', setFlag: 'c9_metHerc', addNote: '9장(쿨 허크): 1973년 브롱크스에서 똑같은 LP 두 장으로 드럼 ‘브레이크’를 끝없이 이어 붙여 힙합과 샘플링의 문을 연 DJ 쿨 허크를 만났다.' }
      ],
      c9_herc_wait: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '딜라랑 실비아 만나고 왔어요? 돌아오면 턴테이블 타이밍 같이 맞춰 봐요!' }
      ],

      // ③ 제이 딜라 · 샘플링 예술과 ‘사람 손맛 스윙(딜라 스윙)’
      c9_dilla_1: [
        { speaker: DILLA, portrait: 'npc', recordId: 'dont_cry', text: '(전설적인 비트메이커 제이 딜라가 《Donuts》의 〈Don\'t Cry〉를 만들며 옛 소울 음반의 짧은 보컬 조각을 샘플러 패드로 두드린다. 기계 격자에서 미세하게 어긋난 드럼이 묘하게 살아 숨 쉰다.)' },
        { speaker: DILLA, portrait: 'npc', text: '어, 들어와 봐요. 방금 옛날 모타운 소울 레코드에서 1초짜리 목소리 조각을 잘라 내서 새 멜로디로 이어 붙였어요. 이걸 ‘샘플링’이라고 하죠. 근데 내 드럼, 좀 흔들리는 거 들렸어요?' },
        { speaker: '{player}', portrait: 'heroine', text: '네! 컴퓨터로 찍으면 박자가 칼같이 딱딱 맞잖아요. 근데 일부러 살짝 늦추신 건가요? 이상하게 그게 훨씬 사람 숨결 같고 편하게 들려요!' },
        { speaker: DILLA, portrait: 'npc', recordId: 'dont_cry', text: '정확해요! 힙합 기계엔 박자를 칼같이 자동 정렬해 주는 기능(퀀타이즈)이 있는데, 나는 그게 너무 로봇 같아서 고민 끝에 그 기능을 아예 꺼 버렸어요. 대신 손가락으로 직접 두드려 심장 뛰듯 미세하게 어긋난 리듬(‘딜라 스윙’)을 만들었죠.' },
        { speaker: '세리', portrait: 'seri', text: '(느긋하게 출렁이는 비트에 맞춰 고개를 까딱거린다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(옛날 음악 조각을 잘라 새 숨결을 불어넣고, 기계의 완벽함 대신 사람 손맛을 택한 거구나! 지금까지 지나온 1~8장의 기억도 내 노래 안에서 자연스럽게 이어 붙일 수 있겠어.)', setFlag: 'c9_metDilla', onShow: 'studyUnlocked:study_c9_dilla_beat', addNote: '9장(제이 딜라): 옛 소울 음반을 잘라 새 곡을 빚는 ‘샘플링’과, 박자 자동 정렬을 끄고 사람 손맛을 살린 제이 딜라(《Donuts》)의 비트메이킹을 배웠다.' },
        { speaker: '{player}', portrait: 'heroine', text: '감사합니다! (이제 1979년 녹음 부스의 실비아 로빈슨 씨한테 가 보자.)' }
      ],
      c9_dilla_after: [
        { speaker: DILLA, portrait: 'npc', recordId: 'dont_cry', text: '(샘플러 패드를 가볍게 두드리며 고개를 끄덕인다.)' }
      ],

      // ④ 실비아 로빈슨 · 동네 파티 음악을 음반으로 세상에 알린 〈Rapper's Delight〉
      c9_1979_1: [
        { speaker: SYLVIA, portrait: 'npc', recordId: 'rappers_delight', text: '(1979년 녹음실. 프로듀서 실비아 로빈슨이 슈거힐 갱의 〈Rapper\'s Delight〉 부스 창 너머로 녹음 버튼을 누르며 미소 짓는다.)' },
        { speaker: SYLVIA, portrait: 'npc', text: '어서 와요. 밖은 1973년 거리 파티고, 여긴 1979년 녹음실이에요. 다들 “힙합은 공원에서 노는 유행일 뿐, 음반으로 팔릴 리 없다”고 했거든요.' },
        { speaker: '{player}', portrait: 'heroine', text: '거리에서 즉흥으로 끝없이 이어지던 파티 음악을… 음반 한 장 안에 시작과 끝으로 담아서 온 세상에 알리신 거군요!' },
        { speaker: SYLVIA, portrait: 'npc', text: '맞아요! 거리 파티의 노래도 음반에 담아 끝맺음을 정해 줘야 비로소 온 세상이 듣게 되거든요. 당신 노래도 끝을 맺어야 남한테 건넬 수 있어요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(그동안 「안녕, 파랑_최종_진짜최종_v7」이라고 이름만 바꾸며 끝맺음을 미뤄 왔는데… 이제는 정말 끝을 맺고 남에게 건넬 때가 왔어.)', setFlag: 'c9_metSylvia', addNote: '9장(실비아): 1979년 〈Rapper\'s Delight〉를 통해 거리의 파티 음악이던 힙합을 음반으로 세상에 알린 실비아 로빈슨을 만났다.' }
      ],
      c9_1979_after: [
        { speaker: SYLVIA, portrait: 'npc', recordId: 'rappers_delight', text: '(녹음 레벨 미터를 보며 환하게 웃는다.) 좋은 마무리 기대할게요!' }
      ],

      // ⑤ DJ 쿨 허크 재방문 · 브레이크 선택 & 소절 획득
      c9_herc_jam: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '마침 잘 왔어요! 이제 다음 턴테이블 넘길 타이밍 같이 봐 줘요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(이미 나온 레코드의 한 조각을 이어 새 노래의 심장을 만드는 브레이크. 「안녕, 파랑」의 리듬 루프는 어떤 느낌으로 이어 볼까?)', munan: true, choices: [
          { label: '박자가 딱 떨어지게 이어 붙인 루프', next: 'c9_jam_done', setFlag: 'bar_c9=딱 떨어지는 브레이크 루프', sound: 'c9_break_loop' },
          { label: '박자를 살짝 뒤로 밀어 치는 레이백 스윙 루프', next: 'c9_jam_done', setFlag: 'bar_c9=레이백 스윙 브레이크', sound: 'c9_break_swing' }
        ] }
      ],
      c9_jam_done: [
        { speaker: HERC, portrait: 'npc', text: '(크로스페이더를 매끄럽게 밀고 헤드폰을 고쳐 쓰며 씩 웃는다.) 오, 타이밍 딱 맞았어! 사람들 좀 봐요!' },
        { speaker: '세리', portrait: 'seri', text: '(드럼 구간이 딱 이어지는 순간 앞발을 한 번 폴짝! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(지금까지 걸어온 아홉 마을의 소리가 내 노래 안에서 하나로 이어지기 시작한다.)', onShow: 'barGained:c9', setFlag: 'c9_doorOpen', addNote: '「안녕, 파랑」 소절 9: 1973년 브롱크스 DJ 쿨 허크의 두 턴테이블 ‘브레이크’ 이어 붙이기에 맞춰 만든 루프 마디.' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 9장 힙합·샘플링·제이 딜라 이야기가 정리됐어! 이제 블루스·재즈·소울·록·전자음악·힙합까지 모든 장르가 하나로 합쳐지는 1980년대 서부 LA의 팝 스튜디오로 갈 차례야.)', onShow: 'studyUnlocked:study_c9_hiphop_origin' },
        { speaker: '{player}', portrait: 'heroine', text: '(딩동— 닫혀 있던 LA행 대륙횡단 공항 게이트가 열렸어! 비행기를 타고 마지막 마을, 10장 「별빛 방송도시」로 떠나자.)', onShow: 'toast:🔓 LA행 대륙횡단 공항 게이트가 열렸어요! (✈️ 10장 · 별빛 방송도시행)' }
      ],
      c9_herc_after: [
        { speaker: HERC, portrait: 'npc', recordId: 'rappers_delight', text: '(크로스페이더를 좌우로 밀며 고개를 끄덕인다.) 멋진 파티였어요!' }
      ],

      // ⑥ 잠긴 공항 게이트 / 해방 후 탑승 선택지
      c9_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(LA행 대륙횡단 공항 게이트가 굳게 잠겨 있다. 출발 안내판엔 「1982 LA · 별빛 방송도시행」이라 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(DJ 쿨 허크, 제이 딜라, 실비아 로빈슨과 함께 9장의 브레이크 소절을 완성하면 탑승 게이트가 열릴 거야.)' }
      ],
      c9_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 LA행 대륙횡단 공항 게이트 앞에서 꼬리를 힘차게 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 딱 한 마디 남았어! 동부 뉴욕에서 서부 LA로— 마지막 10장 「별빛 방송도시」행 비행기에 탑승할까?)', choices: [
          { label: '✈️ LA행 비행기 탑승하기 (10장 · 별빛 방송도시)', next: 'c9_leave_go' },
          { label: '9장 비트 야드를 조금 더 둘러보기', next: 'c9_leave_stay' }
        ] }
      ],
      c9_leave_go: [
        { speaker: '{player}', portrait: 'heroine', text: '가자, 세리야! 우리 노래 끝까지 완성하러 LA로 출발!' }
      ],
      c9_leave_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(공원 파티를 조금 더 구경하고 탑승하자.)' }
      ]
    });

    Object.assign(ST.route, {
      c9_herc:  (f) => (!f.c9_metHerc ? 'c9_herc_1' : (!f.c9_metDilla || !f.c9_metSylvia) ? 'c9_herc_wait' : !f.bar_c9 ? 'c9_herc_jam' : 'c9_herc_after'),
      c9_dilla: (f) => (!f.c9_metDilla ? 'c9_dilla_1' : 'c9_dilla_after'),
      c9_1979:  (f) => (!f.c9_metSylvia ? 'c9_1979_1' : 'c9_1979_after'),
      c9_gate:  (f) => (f.c9_doorOpen ? 'c9_leave' : 'c9_locked')
    });
    Object.assign(ST.onEnd, {
      c9_jam_done: 'seriToLeave',
      c9_leave_go: 'diaryGo:c9|pop_c10|1860,1520'
    });
  }

  // =========================================================================
  // 10장 · 별빛 방송도시 (1982 LA 팝 · 최종장) · 장면 pop_c10
  //   흐름: 도착 → 프린스(자기 기준: 베이스를 뺄지 남길지) → 마이클 잭슨·퀸시 존스(1~9장 소절 총합 + 최종 리듬 결정)
  //         → 「안녕, 파랑」 8마디 완성 연주 → 마지막 쉼표에서 세리 할짝! → 작업실 냄새 → 현실로 돌아가는 문 해금(epilogueUnlocked)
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
        { speaker: '{player}', portrait: 'heroine', text: '(가방에서 「안녕, 파랑」 노트를 꺼내 본다. 1967년 비 오는 런던에서 젖었던 종이 귀퉁이가 이제 열 장 가까이 빼곡해졌다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(1장의 쉼표, 2장에 처음 적은 내 이름, 3장의 즉흥, 4장의 후렴, 5장의 첫 가사…)' },
        { speaker: '{player}', portrait: 'heroine', text: '(6장에서 떨리던 손을 붙잡고 끝까지 쳐 낸 마디, 7장의 쉼표와 드롭, 8장의 신스 프레이즈, 9장의 이어 붙인 브레이크까지.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(이제 딱 마지막 한 칸만 남았다. 이 마지막 리듬을 내가 정하면… 정말 현실로 돌아가게 되는 걸까?)' },
        { speaker: '세리', portrait: 'seri', text: '(주인의 손을 코로 톡 밀어 올린다. 괜찮다는 듯 눈을 천천히 깜빡인다. 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '응, 마지막까지 제대로 듣고 정하자. 옥상 무대의 프린스 씨, 그리고 야외 무대의 마이클·퀸시 씨한테 가 보자.' }
      ],

      // ② 프린스 · 1인 프로듀서의 자존심과 베이스를 뺀 과감한 기준
      c10_prince_1: [
        { speaker: PRINCE, portrait: 'npc', recordId: 'when_doves_cry', text: '(1984년 미니애폴리스 옥상 무대. 프린스가 〈When Doves Cry〉를 최종 믹싱하다가, 베이스 트랙 스위치를 통째로 꺼 버리고 씨익 웃는다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '어?! 잠깐만요, 댄스곡에서 베이스를 아예 빼 버리시면 어떡해요?! 심지어 이 곡 악기들 전부 혼자 연주하셨다면서요!' },
        { speaker: PRINCE, portrait: 'npc', text: '(스피커를 가리키며 눈썹을 살짝 올린다.) 맞아, 스티비 원더처럼 나도 작곡부터 기타·드럼·신스·프로듀싱까지 혼자 다 했어. 근데 1980년대 팝 시장에선 다들 똑같은 공식대로 베이스 쾅쾅 깔아 놓잖아. 그게 너무 심심해서 고민했지. 한번 들어 봐, 비어 보여?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'when_doves_cry', text: '(스피커 앞에 귀를 기울인다. 베이스가 없는데도 드럼 머신의 마른 타격음 위로 기타와 보컬이 소름 돋게 강렬하게 꽂힌다!)' },
        { speaker: '세리', portrait: 'seri', text: '(베이스가 없는데도 귀를 쫑긋 세우고 리듬에 맞춰 고개를 까딱거린다. ♪)' },
        { speaker: PRINCE, portrait: 'npc', text: '없어도 들리면, 빼는 게 더 세지. 남들이 다 넣는 걸 불안해서 그냥 따라 넣는 게 제일 심심한 거야. 네 곡의 기준은 네가 정해.' },
        { speaker: '{player}', portrait: 'heroine', text: '(…아. "무난하다"는 말이 왜 그렇게 아팠는지 이제 완전히 알겠다. 남들이 다 넣는 걸 불안해서 그대로 따라 넣었기 때문이었어!)' },
        { speaker: PRINCE, portrait: 'npc', text: '강아지가 눈빛 좋네. 자, 퀸시랑 마이클 기다리겠다. 가서 네 곡 기준을 네 손으로 찍고 와.', setFlag: 'c10_metPrince', addNote: '10장(프린스): 1인 프로듀서 프린스가 1984년 〈When Doves Cry〉에서 댄스곡의 상식이던 베이스를 통째로 덜어내며 자기 기준을 세운 이야기를 들었다.' }
      ],
      c10_prince_after: [
        { speaker: PRINCE, portrait: 'npc', recordId: 'when_doves_cry', text: '(기타 넥을 가볍게 짚으며 씩 웃는다.) 네 기준대로 가.' }
      ],

      // ③ 마이클 잭슨 & 퀸시 존스 · 1~9장 모든 장르가 하나로 합쳐진 1980년대 현대 팝(MTV·Thriller) + 최종 리듬 선택
      c10_mj_wait: [
        { speaker: QUINCY, portrait: 'npc', recordId: 'billie_jean', text: '(악보대를 정리하며 따뜻하게 웃는다.) 어서 와요. 마지막 정리 전에 옥상 무대의 프린스도 꼭 만나고 와요!' }
      ],
      c10_mj_1: [
        { speaker: MJ, portrait: 'npc', recordId: 'billie_jean', text: '(〈Billie Jean〉의 29초짜리 드럼·베이스 도입부에 맞춰, 입으로 비트와 베이스를 먼저 흥얼거리며 발끝으로 박자를 짚는다.)' },
        { speaker: QUINCY, portrait: 'npc', text: '(악보대에 놓인 주인의 「안녕, 파랑」 노트를 천천히 넘겨 보더니 환하게 웃는다.) 와, 여기까지 진짜 많은 마을을 걸어왔네요! 1장 블루스·가스펠부터 2장 재즈, 4장 소울, 6장 록, 8장 신시사이저, 9장 힙합까지 다 들어 있어요.' },
        { speaker: '{player}', portrait: 'heroine', text: '그런데 마이클 씨랑 퀸시 씨의 《Thriller》 앨범은 왜 전 세계에서 역사상 가장 많이 팔린 ‘팝(Pop)’의 정점이 된 거예요?' },
        { speaker: QUINCY, portrait: 'npc', text: '그동안 라디오에선 흑인 음악 채널과 백인 록 채널이 벽처럼 나뉘어 있었어요. 우린 그 벽을 다 부수고 싶었죠! 소울 그루브에 록 기타, 신시사이저, 완벽한 스튜디오 편곡을 한 앨범에 다 녹여 냈어요.' },
        { speaker: MJ, portrait: 'npc', recordId: 'billie_jean', text: '거기에 1980년대 ‘MTV’ 뮤직비디오 시대가 열리면서, 이제 음악은 귀로만 듣는 게 아니라 눈으로 보고 춤추는 종합 예술이 됐죠! 난 악보를 쓰지 않고 머릿속 드럼, 베이스, 코러스를 전부 입으로 녹음해서 프로듀서 퀸시랑 완성했어요. 자, 당신의 「안녕, 파랑」 마지막 리듬도 직접 정해 볼래요?' },
        { speaker: '세리', portrait: 'seri', text: '(무대 가장자리에 앉아 반짝이는 눈으로 주인의 손끝만 가만히 바라본다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '(1장부터 9장까지 걸어온 모든 음악사의 뿌리가 지금 내 손끝에서 하나로 모인다. 이제 누구의 흉내도 아닌— 내 마지막 리듬을 정할 차례다!)', munan: true, choices: [
          { label: '드럼과 베이스가 단단히 맞물리는 그루브(포켓)', next: 'c10_jam_done', setFlag: 'bar_c10=단단한 포켓 그루브', sound: 'c10_groove_pocket' },
          { label: '반 박 살짝 당겨 어깨가 들썩이는 리듬(싱코페이션)', next: 'c10_jam_done', setFlag: 'bar_c10=가볍게 들썩이는 리듬', sound: 'c10_groove_sync' }
        ] }
      ],
      c10_jam_done: [
        { speaker: MJ, portrait: 'npc', text: '(손가락을 딱 튕기며 발끝으로 리듬을 받아 환하게 웃는다.) 바로 그거예요! 지금 무대에 올려도 되겠는데요!' },
        { speaker: QUINCY, portrait: 'npc', text: '(지휘봉 대신 연필로 악보 맨 끝에 겹세로줄을 그어 준다.) 끝까지 한 번 쳐 봐요. 처음부터 끝까지.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '(심호흡을 크게 한 번. 건반 위에 손을 올린다. 밤 11시 40분마다 네 마디에서 뚝 끊기던 내 노래— 「안녕, 파랑」.)', onShow: 'barGained:c10', setFlag: 'epilogueUnlocked', addNote: '「안녕, 파랑」 소절 10(완성): 마이클 잭슨·퀸시 존스의 〈Billie Jean〉 세션 옆에서 열 개의 마을을 지나 내 손으로 리듬을 정했다. 현실로 돌아가는 문이 열렸다!' },
        { speaker: '{player}', portrait: 'heroine', text: '(첫 마디가 흐른다. 2마디, 3마디, 그리고 늘 멈추던 4마디— 이번엔 멈추지 않고 숨을 쉬며 후렴으로 날아오른다!)', onShow: 'sound:sanchaek_full' },
        { speaker: '{player}', portrait: 'heroine', text: '(5마디, 6마디, 7마디… 그동안 지나온 열 개의 마을과 사람들의 웃음소리가 한 줄의 선율 위로 반짝이며 지나간다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(마지막 8마디, 끝음 직전의 짧은 쉼표. 온 무대가 숨을 죽인 바로 그 한 박의 고요 속에서—)' },
        { speaker: '세리', portrait: 'seri', text: '(피아노 옆으로 다가온 세리가, 주인의 왼손 등을 따뜻하고 촉촉하게— 할짝! 💛)' },
        { speaker: '{player}', portrait: 'heroine', text: '(피식 웃음이 터졌다. 그리고 마지막 화음이 부드럽게 내려앉으며 「안녕, 파랑」이 완전히 끝맺어졌다.)' },
        { speaker: '세리', portrait: 'seri', text: '(꼬리를 힘차게 흔들며 야외 무대 남쪽 끝을 바라본다. 킁킁— 익숙한 작업실의 나무 냄새와 커피 향이 불어온다! 🐾)' },
        { speaker: QUINCY, portrait: 'npc', text: '남쪽 문이 열렸어요. 이제 진짜 당신의 무대로 갈 시간이에요.' },
        { speaker: MJ, portrait: 'npc', text: '(모자 챙을 살짝 내리며 손을 흔든다.) 멋진 데뷔 무대 만들어요!' },
        { speaker: '{player}', portrait: 'heroine', text: '(수첩의 [🎓 음악사 공부] 탭에 10장 현대 팝·마이클 잭슨·프린스 이야기까지 다 모였어!)', onShow: 'studyUnlocked:study_c10_pop_mj_prince' },
        { speaker: '{player}', portrait: 'heroine', text: '(쏴아— 굳게 닫혀 있던 남쪽 끝 빛의 문이 활짝 열렸어! 이제 진짜 내 데뷔 무대가 기다리는 현실로 돌아가자, 세리야!)', onShow: 'toast:🔓 현실 귀환의 문이 열렸어요! (🌀 D13 · 첫 데뷔 무대)' }
      ],
      c10_mj_after: [
        { speaker: QUINCY, portrait: 'npc', text: '이제 진짜 무대로 갈 시간이에요. 남쪽 끝 현실로 돌아가는 문이 열려 있어요.' },
        { speaker: MJ, portrait: 'npc', text: '(무대 뒤편에서 손을 흔들며 웃는다.) 오늘 밤, 최고였어요!' },
        { speaker: '세리', portrait: 'seri', text: '(남쪽 문 쪽을 보며 꼬리를 힘차게 흔든다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', text: '(응, 이제 정말 돌아갈 시간이야. 남쪽 끝 현실로 돌아가는 문으로 가자.)' }
      ],
      c10_epilogue_locked: [
        { speaker: '{player}', portrait: 'heroine', text: '(남쪽 끝 빛의 문이 굳게 닫혀 있다. 문틈 너머로 어렴풋이 익숙한 작업실과 커피 향이 스쳐 지나가.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(옥상 무대의 프린스, 야외 무대의 마이클·퀸시와 함께 「안녕, 파랑」의 마지막 마디를 완성하면 이 문이 열릴 거야.)' }
      ],
      c10_epilogue_leave: [
        { speaker: '세리', portrait: 'seri', text: '(열린 빛의 문 앞에서 익숙한 작업실 냄새를 맡고 꼬리를 힘차게 흔든다! 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '(10개의 마을을 지나 완성한 「안녕, 파랑」. 이제 현실의 첫 데뷔 무대로 돌아갈까?)', choices: [
          { label: '🌀 현실로 돌아가기 (D13 · 첫 데뷔 무대)', next: 'c10_epilogue_go' },
          { label: '10장 별빛 방송도시를 조금 더 둘러보기', next: 'c10_epilogue_stay' }
        ] }
      ],
      c10_epilogue_go: [
        { speaker: '{player}', portrait: 'heroine', text: '고마워, 세리야. 이제 진짜 우리 무대로 돌아가자!' }
      ],
      c10_epilogue_stay: [
        { speaker: '{player}', portrait: 'heroine', text: '(조금만 더 별빛 방송도시를 둘러보고 돌아가자.)' }
      ]
    });

    Object.assign(ST.route, {
      c10_prince:        (f) => (!f.c10_metPrince ? 'c10_prince_1' : 'c10_prince_after'),
      c10_mj:            (f) => (!f.c10_metPrince ? 'c10_mj_wait' : !f.bar_c10 ? 'c10_mj_1' : 'c10_mj_after'),
      c10_epilogue_gate: (f) => (f.epilogueUnlocked ? 'c10_epilogue_leave' : 'c10_epilogue_locked')
    });
    Object.assign(ST.onEnd, {
      c10_jam_done:    'diary:c10',
      c10_epilogue_go: 'goScene:epilogue_d13_venue|560,630'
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
      { speaker: '{player}', portrait: 'heroine', text: '(피아노 보면대 위 악보. 파일 이름은 더 이상 「안녕, 파랑_최종_진짜최종_v7」이 아니다. 그냥, 「안녕, 파랑」 — 작곡: {player}.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(6장 지하 공연장 때처럼 손이 살짝 떨린다. 하지만 이번엔 도망치지 않는다. 흔들려도 끝까지 치면 된다는 걸 아니까.)' },
      { speaker: '세리', portrait: 'seri', text: '(무대 옆 계단에 얌전히 앉아 주인과 눈을 맞춘다. 꼬리가 천천히, 단단하게 한 번 흔들린다. 💛)' },
      { speaker: '{player}', portrait: 'heroine', text: '(숨을 길게 들이쉬고 첫 음을 누른다. 1장의 쉼표, 3장의 즉흥, 4장의 후렴, 5장의 가사, 7장의 빈 박, 10장의 리듬까지—)', onShow: 'sound:sanchaek_full' },
      { speaker: '{player}', portrait: 'heroine', text: '(네 마디에서 끊기지 않고, 여덟 마디 끝까지 한 번에 이어진다. 객석에서 몇 사람이 마지막 후렴을 작게 따라 흥얼거린다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(마지막 화음이 사라지고, 작은 공연장을 가득 채우는 따뜻한 박수 소리. "무난하다"가 아니라, "너무 좋았어요"라는 목소리.)' },
      { speaker: '세리', portrait: 'seri', text: '(무대 계단 아래에서 기쁜 듯 앞발을 톡톡 구른다. ♪)' },
      { speaker: '{player}', portrait: 'heroine', text: '감사합니다…! 오늘 첫 곡 「안녕, 파랑」 들려드린 {player}였습니다.', setFlag: 'd13_debuted', addNote: '현실 에필로그 D13-1: 동네 작은 라이브 공연장에서 완성한 「안녕, 파랑」으로 첫 데뷔 무대를 끝까지 마쳤다.' },
      { speaker: '{player}', portrait: 'heroine', text: '(무대 인사를 마치고 내려오니 손이 기분 좋게 따뜻하다. 며칠 뒤면 새 학기 개강이다. 대학원으로 가 볼까.)' }
    ],

    // D13-2 · 서울시립대학교 대학원 복도 (6줄)
    d13_hallway_look: [
      { speaker: '{player}', portrait: 'heroine', text: '(며칠 뒤 오후, 햇살이 창문 너머로 길게 들어오는 서울시립대학교 대학원 복도.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(복도 게시판에 새 학기 대중음악 세미나 공지가 붙어 있다. 첫 수업 전, 학생회관 카페에서 동기들과 인사를 나누기로 했다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '(가방 안에는 데뷔 무대 때 썼던 「안녕, 파랑」 악보와 새 노트가 들어 있다. 왠지 이번 학기는 즐거운 일이 많을 것 같아.)' },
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
      { speaker: '이규현', portrait: 'npc', text: '아, 혹시 가방에 든 거 악보예요? 지난주 동네 작은 공연장에서 「안녕, 파랑」 치신 분 맞으시죠?' },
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

  // =========================================================================
  // X1 · 메아리 역 (인도 라가 · 발리우드) & X2 · 동아시아 골목 (일본 YMO · 한국 록·K-POP)
  // =========================================================================
  Object.assign(D, {
    x1_ravi: [
      { speaker: '라비 샹카르 ✎', portrait: 'npc', recordId: 'raga_yaman', text: '(긴 목을 가진 현악기 ‘시타르’의 줄을 옆으로 살짝 밀어 올리자, 서양 피아노 건반에는 없는 신비로운 음정이 흐른다.)' },
      { speaker: '{player}', portrait: 'heroine', text: '우와… 피아노처럼 음이 뚝뚝 끊어지지 않고 물 흐르듯 이어지네요! 이게 인도의 ‘라가(Raga)’인가요?' },
      { speaker: '라비 샹카르 ✎', portrait: 'npc', recordId: 'raga_yaman', text: '맞아요! 서양 음악이 ‘코드 진행’을 중시한다면, 인도 고전음악 ‘라가’는 아침·저녁·비 오는 날처럼 시간대와 감정에 맞는 음계 틀 안에서 길게 즉흥으로 감정을 피워 내요. 비틀스의 조지 해리슨도 이 소리에 반해 내게 직접 시타르를 배워 갔죠.' },
      { speaker: '{player}', portrait: 'heroine', text: '(팝과 록이 인도 전통음악까지 만나면서 세상의 소리가 훨씬 넓어졌구나! 수첩의 [🎓 음악사 공부] 탭에 X1 인도 음악 이야기가 정리됐어.)', setFlag: 'x1_studied', onShow: 'studyUnlocked:study_x1_india_raga', addNote: 'X1(라비 샹카르): 시간과 감정의 음계 ‘라가’와 시타르가 서양 록·팝에 영감을 준 이야기를 들었다.' }
    ],
    x1_lata: [
      { speaker: '라타 망게슈카르 ✎', portrait: 'npc', recordId: 'lag_ja_gale', text: '(〈Lag Ja Gale〉의 맑고 애절한 선율을 부르며 따뜻하게 웃는다.) 어서 와요! 인도 영화 ‘발리우드’에선 배우가 춤추고 연기하면, 나 같은 ‘플레이백 가수’가 노래를 대신 녹음해 숨결을 불어넣어요.' },
      { speaker: '{player}', portrait: 'heroine', text: '수만 곡을 녹음해서 ‘인도의 나이팅게일’로 불리신 분이잖아요! 인도 전통 발성과 오케스트라가 영화 속에서 이렇게 아름답게 어우러지는군요.' },
      { speaker: '라타 망게슈카르 ✎', portrait: 'npc', text: '음악엔 국경이 없어요. 서양 팝만이 아니라 아시아와 세계 곳곳에도 각자의 눈물과 기쁨이 담긴 거대한 대중음악사가 흐르고 있답니다.', setFlag: 'x1_studied', onShow: 'studyUnlocked:study_x1_india_raga', addNote: 'X1(라타 망게슈카르): 인도 영화음악(발리우드)을 대표하는 플레이백 가수의 노래와 동서양 음악의 만남을 들었다.' }
    ],
    x2_ymo: [
      { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', recordId: 'behind_the_mask', text: '(도쿄 골목의 신시사이저 작업실. 〈Behind the Mask〉의 경쾌한 전자 리프가 울려 퍼진다.) 어서 와요! 서양에서 발전한 신시사이저를, 우리 일본의 옐로 매직 오케스트라(YMO)는 아시아의 감각으로 재해석해 봤어요.' },
      { speaker: '{player}', portrait: 'heroine', text: '어?! 이 〈Behind the Mask〉 멜로디, 마이클 잭슨과 에릭 클랩튼도 리메이크했던 곡이잖아요!' },
      { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', recordId: 'behind_the_mask', text: '맞아요. 서양 음악을 받아들이기만 하던 동아시아가, 이제는 거꾸로 전 세계 일렉트로닉·힙합·팝에 영감을 주는 시대를 열었죠. 1980년대 일본의 세련된 ‘시티팝’도 그렇게 세계로 퍼져 나갔고요.', setFlag: 'x2_studied', onShow: 'studyUnlocked:study_x2_eastasia_kpop', addNote: 'X2(YMO·사카모토): 서양 신시사이저를 아시아 감각으로 재해석해 전 세계 팝과 테크노에 영향을 준 일본 전자음악을 배웠다.' }
    ],
    x2_korea: [
      { speaker: '한국 대중음악의 기록 ✎', portrait: 'npc', recordId: 'miin', text: '(골목 레코드 가게. 1974년 신중현과 엽전들의 〈미인〉 기타 리프와, 1992년 서태지와 아이들의 〈난 알아요〉 비트가 나란히 놓여 있다.)' },
      { speaker: '{player}', portrait: 'heroine', recordId: 'miin', text: '(와… 1970년대 신중현 선생님은 서양 록 기타에 한국 특유의 5음계와 가락을 녹여 ‘한국적 록’을 창조하셨어!)' },
      { speaker: '{player}', portrait: 'heroine', recordId: 'i_know', text: '(그리고 1992년 서태지와 아이들의 〈난 알아요〉가 9장에서 배운 힙합·뉴잭스윙을 한국에 가져오면서, 지금 전 세계가 사랑하는 ‘K-POP’의 문이 활짝 열렸구나! 1장 블루스부터 10장 팝까지 모든 역사가 결국 지금 우리가 듣는 K-POP으로 이어지고 있었어!)', setFlag: 'x2_studied', onShow: 'studyUnlocked:study_x2_eastasia_kpop', addNote: 'X2(한국 대중음악): 신중현 〈미인〉과 서태지 〈난 알아요〉를 거쳐, 세계 대중음악사가 오늘날 K-POP으로 이어지는 흐름을 정리했다.' }
    ]
  });
})();
