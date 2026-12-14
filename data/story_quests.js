// 《우리 주인 데뷔시키기》 사이드 퀘스트 & 대중음악사 현장 탐구 (C3 ~ C10 · X1 · X2)
// 읽는 순서: data/story_chapters_3_10.js 다음, engine/motion_patch.js 앞.
//
// 설계 원칙
//  - 1장 로제타 심부름 · 2장 릴 하딘 메모 전달처럼, 3~10장 및 번외 X1·X2에도
//    현장 물건 수집/전달 → 소리·시대 비교 선택 → 실제 음악사 노트(addNote) 획득 루프를 제공해요.
//  - 어려운 음악 용어는 대사 안에서 자연스럽게 풀어 설명하고, 해당 대표곡(recordId)을 대화창에서 바로 들을 수 있게 연결해요.
//  - 세리는 말하지 않아요(행동 지문 · 기호 · 짧은 의성어만).

(function registerStorySideQuests() {
  const S = window.GAME_SCENES;
  const D = window.GAME_DIALOGUES || (window.GAME_DIALOGUES = {});
  const ST = window.STORY;
  if (!S || !ST) return;

  function addItem(scene, item) {
    if (!scene || !scene.interactables) return;
    if (scene.interactables.some((it) => it.id === item.id)) return;
    scene.interactables.push(item);
  }

  // 사이드 퀘스트 비교 체험용 소리
  Object.assign(ST.sounds, {
    sq_c3_modal:    { bpm: 108, notes: [[62, 1], [64, 0.5], [65, 0.5], [69, 1], [67, 0.5], [64, 1.5]] },
    sq_c4_motown:   { bpm: 116, notes: [[53, 0.5], [57, 0.5], [60, 0.5], [62, 0.5], [65, 1], [62, 0.5], [60, 1]] },
    sq_c4_stax:     { bpm: 96,  notes: [[53, 1], [0, 0.5], [58, 0.5], [60, 1], [0, 0.5], [65, 1.5]] },
    sq_c6_overdub:  { bpm: 110, notes: [[60, 0.5], [64, 0.5], [67, 0.5], [71, 0.5], [72, 1], [67, 1]] },
    sq_c7_reverb:   { bpm: 86,  notes: [[50, 0.5], [0, 1.5], [57, 0.5], [0, 1], [62, 0.5], [0, 1]] },
    sq_c8_moog:     { bpm: 126, notes: [[60, 0.25], [64, 0.25], [67, 0.25], [72, 0.25], [67, 0.25], [64, 0.25], [60, 0.5]] },
    sq_c9_merry:    { bpm: 98,  notes: [[48, 0.5], [48, 0.5], [55, 0.5], [0, 0.5], [48, 0.5], [48, 0.5], [55, 0.5], [53, 0.5]] },
    sq_c10_nobass:  { bpm: 118, notes: [[69, 0.5], [72, 0.5], [74, 0.5], [72, 0.5], [69, 1], [67, 1]] },
    sq_x1_drone:    { bpm: 72,  notes: [[50, 2], [57, 1], [62, 1], [64, 1], [62, 2]] },
    sq_x2_synthpop: { bpm: 124, notes: [[64, 0.5], [67, 0.5], [71, 0.5], [74, 0.5], [72, 0.5], [69, 0.5], [64, 1]] }
  });

  // =========================================================================
  // C3 · 즉흥의 정원 사이드 퀘스트: 〈1959 다리 메모 vs 1962 The Bridge〉
  // =========================================================================
  if (S.ny_street_1959 && S.c3_club_jim_hall) {
    addItem(S.ny_street_1959, {
      id: 'q_c3_memo', type: 'object', x: 2960, y: 1460, radius: 130,
      prompt: '[E] 다리 아래 떨어진 1959년 연습 메모 줍기',
      action: 'dialogue', dialogueId: 'sq_c3_pickup',
      hideIf: 'sq_c3_hasMemo', highlightColor: '#ffe08a'
    });
    addItem(S.c3_club_jim_hall, {
      id: 'q_c3_compare', type: 'object', x: 710, y: 500, radius: 115,
      prompt: '[E] [사이드] 1959 메모와 1962 《The Bridge》 비교하기',
      action: 'dialogue', dialogueId: 'sq_c3_deliver',
      showIf: 'sq_c3_hasMemo', hideIf: 'sq_c3_done', highlightColor: '#e9c46a'
    });
    Object.assign(D, {
      sq_c3_pickup: [
        { speaker: '세리', portrait: 'seri', text: '(다리 난간 아래로 날아든 누런 메모지 한 장을 앞발로 꾹 밟아 둔다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(1959년 가을 날짜가 적혀 있다. "화음을 빠르게 바꾸지 말고, 정해진 음계(모드) 하나에 오래 머물며 호흡 길게" — 마일스 데이비스의 《Kind of Blue》가 나온 바로 그해다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(반지하 재즈 클럽 안쪽 [1962 The Bridge] 문에 가져가서, 3년 뒤 녹음과 무엇이 달라졌는지 비교해 볼까?)', setFlag: 'sq_c3_hasMemo' }
      ],
      sq_c3_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(1959년 메모와 1962년 《The Bridge》 편성표를 나란히 놓아 본다. 피아노를 과감히 빼고 색소폰·기타·베이스·드럼만 남긴 4중주다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(화음을 꽉 채우지 않고 비워 둘수록, 즉흥 연주가 갈 수 있는 길이 훨씬 넓어진다.)', onShow: 'sound:sq_c3_modal', choices: [
          { label: '여백을 살린 모달 재즈(1959)를 수첩에 정리하기', next: 'sq_c3_finish' },
          { label: '피아노 없는 열린 편성(1962)을 수첩에 정리하기', next: 'sq_c3_finish' }
        ] }
      ],
      sq_c3_finish: [
        { speaker: '세리', portrait: 'seri', text: '(수첩 귀퉁이에 코를 한 번 톡 댄다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(빠르게 화음이 바뀌던 비밥에서, 여백과 호흡을 살리는 모달 재즈로 넘어가던 1959~62년의 흐름이 이제 귀로 잡힌다.)', setFlag: 'sq_c3_done', addNote: '[사이드 완료 · C3 음악사] 1959년 모달 재즈(《Kind of Blue》·〈So What〉, 화음 변화 대신 한 음계에 집중)와 소니 롤린스의 윌리엄스버그 다리 연습(1959~61) → 1962년 피아노 없는 《The Bridge》·〈Without a Song〉 편성 변화를 비교 정리했다.' }
      ]
    });
  }

  // =========================================================================
  // C4 · 레코드 시장 사이드 퀘스트: 〈디트로이트 모타운 vs 멤피스 스택스 45회전 비교〉
  // =========================================================================
  if (S.market_c4) {
    addItem(S.market_c4, {
      id: 'q_c4_45rpm', type: 'object', x: 1620, y: 1260, radius: 135,
      prompt: '[E] 가판대 위 디트로이트 45회전 시험용 음반 살펴보기',
      action: 'dialogue', dialogueId: 'sq_c4_pickup',
      hideIf: 'sq_c4_hasDisc', highlightColor: '#ffe08a'
    });
    addItem(S.market_c4, {
      id: 'q_c4_compare', type: 'object', x: 3120, y: 1020, radius: 135,
      prompt: '[E] [사이드] 멤피스 스택스 문 앞에서 두 소울 사운드 비교하기',
      action: 'dialogue', dialogueId: 'sq_c4_deliver',
      showIf: 'sq_c4_hasDisc', hideIf: 'sq_c4_done', highlightColor: '#f4a261'
    });
    Object.assign(D, {
      sq_c4_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'temptations_way', text: '(디트로이트 모타운 본사(히츠빌 USA) 라벨이 붙은 45회전 싱글 시험 음반. 탬버린과 정교한 화음, 대중적인 팝 차트를 겨냥한 매끈한 편곡이 특징이다.)' },
        { speaker: '세리', portrait: 'seri', text: '(오른쪽 멤피스 스택스 문 쪽을 바라보며 꼬리를 흔든다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(같은 1960년대 소울 음악인데, 북부 디트로이트의 모타운과 남부 멤피스의 스택스는 소리가 어떻게 다를까? 스택스 문 앞에서 비교해 보자.)', setFlag: 'sq_c4_hasDisc' }
      ],
      sq_c4_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'dock_of_the_bay', text: '(옛 영화관을 개조해 만든 멤피스 스택스 스튜디오. 경사진 바닥 덕분에 관악기(혼)와 드럼이 끊지 않고 한 번에(원테이크) 거칠고 뜨겁게 녹음된다.)', choices: [
          { label: '디트로이트 모타운 (정교한 탬버린·팝 편곡) 들어 보기', next: 'sq_c4_finish', sound: 'sq_c4_motown' },
          { label: '멤피스 스택스 (거친 한 번 녹음·관악 응답) 들어 보기', next: 'sq_c4_finish', sound: 'sq_c4_stax' }
        ] }
      ],
      sq_c4_finish: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'dock_of_the_bay', text: '(같은 R&B·소울의 뿌리에서도, 녹음실 구조와 작업 방식에 따라 전혀 다른 색깔의 명곡이 태어나는구나.)', setFlag: 'sq_c4_done', addNote: '[사이드 완료 · C4 음악사] 1960년대 소울의 양대 축 비교: 디트로이트 모타운(분업 제작·정교한 팝 편곡·〈The Way You Do the Things You Do〉) vs 멤피스 스택스(영화관 개조 스튜디오의 거친 원테이크·관악 응답·〈(Sittin\' On) The Dock of the Bay〉).' }
      ]
    });
  }

  // =========================================================================
  // C5 · 바람언덕 사이드 퀘스트: 〈세리 밥그릇 관찰 노트 · 분업 작곡에서 싱어송라이터로〉
  // =========================================================================
  if (S.wind_c5) {
    addItem(S.wind_c5, {
      id: 'q_c5_bowl', type: 'object', x: 1620, y: 980, radius: 135,
      prompt: '[E] 언덕길 풀숲에 놓인 세리의 찌그러진 밥그릇 보기',
      action: 'dialogue', dialogueId: 'sq_c5_pickup',
      hideIf: 'sq_c5_hasBowl', highlightColor: '#c3f0ca'
    });
    addItem(S.wind_c5, {
      id: 'q_c5_observe', type: 'object', x: 960, y: 640, radius: 135,
      prompt: '[E] [사이드] 우디 거스리 정자 식탁에 관찰 메모 적기',
      action: 'dialogue', dialogueId: 'sq_c5_deliver',
      showIf: 'sq_c5_hasBowl', hideIf: 'sq_c5_done', highlightColor: '#a8d5ff'
    });
    Object.assign(D, {
      sq_c5_pickup: [
        { speaker: '세리', portrait: 'seri', text: '(풀숲에서 찌그러진 양은 밥그릇을 발견하고 코로 툭 밀어 주인 발앞에 가져다 놓는다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(예전 뉴욕의 전문 작곡가 거리(틴 팬 앨리·브릴 빌딩) 시절에는 작사가와 작곡가가 분업해 다른 가수에게 곡을 넘겨주었지. 캐럴 킹도 원래 그런 히트곡 작곡가였고.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(그런데 1940년 우디 거스리의 현장 기록과 1960~70년대 싱어송라이터 시대가 열리면서, 작곡가가 자기 일상의 사물을 직접 노래하기 시작했어. 정자 식탁에 메모해 두자.)', setFlag: 'sq_c5_hasBowl' }
      ],
      sq_c5_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'a_case_of_you', text: '(식탁 위에 메모를 편다. 1940년 우디 거스리의 길 위 기록 → 1965년 밥 딜런의 일렉트릭 포크 전환 → 1971년 캐럴 킹 《Tapestry》와 조니 미첼 《Blue》의 진솔한 1인칭 고백.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'a_case_of_you', text: '(누구에게나 일어나는 평범한 일상 하나를 정직하게 적으면, 시대가 지나도 남는 가사가 된다.)', setFlag: 'sq_c5_done', addNote: '[사이드 완료 · C5 음악사] 전문 작곡가 분업(브릴 빌딩)에서 1인칭 싱어송라이터로의 전환: 1940 우디 거스리 현장 관찰 → 1965 밥 딜런 → 1971 캐럴 킹 〈It\'s Too Late〉·조니 미첼 〈A Case of You〉.' }
      ]
    });
  }

  // =========================================================================
  // C6 · 전깃불거리 사이드 퀘스트: 〈4트랙 테이프 릴 배달 · 스튜디오가 악기가 된 날〉
  // =========================================================================
  if (S.electric_c6) {
    addItem(S.electric_c6, {
      id: 'q_c6_reel', type: 'object', x: 2580, y: 1580, radius: 135,
      prompt: '[E] 골목 장비 상자 위 4트랙 자기 테이프 릴 줍기',
      action: 'dialogue', dialogueId: 'sq_c6_pickup',
      hideIf: 'sq_c6_hasReel', highlightColor: '#ffd27d'
    });
    addItem(S.electric_c6, {
      id: 'q_c6_deliver', type: 'object', x: 1620, y: 940, radius: 135,
      prompt: '[E] [사이드] 1969 골목 녹음실에 4트랙 테이프 릴 전하기',
      action: 'dialogue', dialogueId: 'sq_c6_deliver',
      showIf: 'sq_c6_hasReel', hideIf: 'sq_c6_done', highlightColor: '#e06d53'
    });
    Object.assign(D, {
      sq_c6_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'riders_on_the_storm', text: '(묵직한 멀티트랙 녹음 테이프 릴. 1960년대 중후반부터 록 밴드들은 무대 연주를 그대로 담는 걸 넘어, 여러 소리를 층층이 덧입히는 ‘오버더빙’으로 녹음실 자체를 하나의 악기처럼 쓰기 시작했다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(골목 녹음실 쪽에 갖다 주자.)', setFlag: 'sq_c6_hasReel' }
      ],
      sq_c6_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'josie', text: '(테이프 릴을 녹음기 옆에 올려 두자, 기타와 전기 피아노, 드럼 트랙이 층층이 겹쳐 입체적으로 울린다.)', onShow: 'sound:sq_c6_overdub' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'purple_haze', text: '(앰프 볼륨을 끝까지 올려 소리를 거칠게 찌그러뜨리는 ‘디스토션’도, 스피커와 기타가 울려 퍼지는 ‘피드백’도, 멀티트랙 녹음도 모두 1960년대 록이 새로 발명한 음악 언어가 됐구나.)', setFlag: 'sq_c6_done', addNote: '[사이드 완료 · C6 음악사] 1960년대 록의 스튜디오 혁명: 라이브 기록을 넘어 멀티트랙 오버더빙(〈Riders on the Storm〉·〈Josie〉), 앰프 디스토션과 피드백(〈Purple Haze〉)으로 녹음실 자체를 창작 악기로 확장한 흐름을 기록했다.' }
      ]
    });
  }

  // =========================================================================
  // C7 · 리듬 교역항 사이드 퀘스트: 〈스프링 리버브 부품 · 덥(Dub)과 리믹스의 탄생〉
  // =========================================================================
  if (S.global_c7) {
    addItem(S.global_c7, {
      id: 'q_c7_spring', type: 'object', x: 1960, y: 1220, radius: 135,
      prompt: '[E] 부두 나무 상자 위 스프링 리버브 장치 살펴보기',
      action: 'dialogue', dialogueId: 'sq_c7_pickup',
      hideIf: 'sq_c7_hasSpring', highlightColor: '#e89f3c'
    });
    addItem(S.global_c7, {
      id: 'q_c7_deliver', type: 'object', x: 3020, y: 1560, radius: 135,
      prompt: '[E] [사이드] 킹스턴 믹싱 데크에 스프링 리버브 연결하기',
      action: 'dialogue', dialogueId: 'sq_c7_deliver',
      showIf: 'sq_c7_hasSpring', hideIf: 'sq_c7_done', highlightColor: '#90dbf4'
    });
    Object.assign(D, {
      sq_c7_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(쇠 용수철이 들어 있는 울림 장치(스프링 리버브). 살짝 흔들면 찰랑— 하고 우주 같은 잔향이 퍼진다.)' },
        { speaker: '세리', portrait: 'seri', text: '(용수철 소리에 귀를 쫑긋 세우고 고개를 갸웃한다.)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(1970년대 자메이카 킹스턴의 킹 터비는 이 장치와 믹싱 콘솔로 보컬을 덜어내고 드럼·베이스만 강조한 ‘덥(Dub)’ 버전을 만들었지. 데크에 연결해 보자.)', setFlag: 'sq_c7_hasSpring' }
      ],
      sq_c7_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(보컬 음량을 끄고 작은북(스네어) 한 방에 스프링 리버브를 걸자, 빈 공간이 깊은 메아리로 가득 찬다.)', onShow: 'sound:sq_c7_reverb' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(녹음 엔지니어가 단순한 기술자가 아니라 직접 곡을 재창조하는 작곡가가 된 순간. 이 킹스턴의 덥 기법이 오늘날 힙합·일렉트로닉 리믹스 문화 전체의 뿌리가 된다.)', setFlag: 'sq_c7_done', addNote: '[사이드 완료 · C7 음악사] 1970년대 자메이카 덥(Dub)과 현대 리믹스의 기원: 킹 터비(〈King Tubby Meets Rockers Uptown〉)의 소리 덜어내기와 스프링 리버브·메아리 효과가 프로듀서 중심 리믹스 문화를 열었다.' }
      ]
    });
  }

  // =========================================================================
  // C8 · 빛의 공방 사이드 퀘스트: 〈1963 테이프 가위질 → 1968 무그 패치〉
  // =========================================================================
  if (S.light_c8) {
    addItem(S.light_c8, {
      id: 'q_c8_tape', type: 'object', x: 1080, y: 720, radius: 135,
      prompt: '[E] 1963 BBC 문 앞 잘라 붙인 테이프 조각 보기',
      action: 'dialogue', dialogueId: 'sq_c8_pickup',
      hideIf: 'sq_c8_hasTape', highlightColor: '#ffe08a'
    });
    addItem(S.light_c8, {
      id: 'q_c8_deliver', type: 'object', x: 2620, y: 700, radius: 135,
      prompt: '[E] [사이드] 1968 뉴욕 패치 케이블 방에서 신스 진화 비교하기',
      action: 'dialogue', dialogueId: 'sq_c8_deliver',
      showIf: 'sq_c8_hasTape', hideIf: 'sq_c8_done', highlightColor: '#a8d5ff'
    });
    Object.assign(D, {
      sq_c8_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'doctor_who_theme', text: '(1963년 런던 BBC 라디오포닉 워크숍. 신시사이저가 나오기도 전에 델리아 더비셔는 전자음을 내는 발진기 소리를 테이프에 녹음한 뒤, 자와 면도날로 일일이 잘라 이어 붙여 〈Doctor Who Theme〉를 만들었다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(오른쪽 1968년 뉴욕 웬디 카를로스의 방에 가져가서, 불과 5년 뒤 등장한 무그 신시사이저가 무엇을 바꿨는지 비교해 보자.)', setFlag: 'sq_c8_hasTape' }
      ],
      sq_c8_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(1968년 웬디 카를로스의 《Switched-On Bach》. 건반과 연결선(패치 케이블)으로 소리를 조합하는 무그 신시사이저로 바흐를 연주해 전자음악을 대중 차트까지 끌어올렸다.)', onShow: 'sound:sq_c8_moog' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(1963년 테이프 가위질 → 1968년 무그 건반 → 1977년 도나 서머 〈I Feel Love〉의 자동 반복 전자 댄스 비트까지. 전자음악의 계보가 한눈에 이어진다.)', setFlag: 'sq_c8_done', addNote: '[사이드 완료 · C8 음악사] 전자음악 3단계 진화: 1963 BBC 델리아 더비셔(〈Doctor Who Theme〉 테이프 수작업 편집) → 1968 웬디 카를로스(무그 신시사이저 대중화) → 1977 모로더·도나 서머(〈I Feel Love〉 시퀀서 일렉트로닉 댄스).' }
      ]
    });
  }

  // =========================================================================
  // C9 · 비트 야드 사이드 퀘스트: 〈LP 브레이크 표시 크레용 · 1973 파티 vs 1979 녹음〉
  // =========================================================================
  if (S.hiphop_c9) {
    addItem(S.hiphop_c9, {
      id: 'q_c9_crayon', type: 'object', x: 1620, y: 1120, radius: 135,
      prompt: '[E] 턴테이블 옆 떨어진 흰색 왁스 크레용 줍기',
      action: 'dialogue', dialogueId: 'sq_c9_pickup',
      hideIf: 'sq_c9_hasCrayon', highlightColor: '#ffd27d'
    });
    addItem(S.hiphop_c9, {
      id: 'q_c9_deliver', type: 'object', x: 3120, y: 1960, radius: 135,
      prompt: '[E] [사이드] 1979 녹음 문 앞에서 힙합 탄생 계보 정리하기',
      action: 'dialogue', dialogueId: 'sq_c9_deliver',
      showIf: 'sq_c9_hasCrayon', hideIf: 'sq_c9_done', highlightColor: '#a8d5ff'
    });
    Object.assign(D, {
      sq_c9_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(LP 판 위에 드럼 간주(브레이크) 시작점을 표시하던 흰색 왁스 크레용. 1973년 8월 11일 뉴욕 브롱크스 파티에서 DJ 쿨 허크가 똑같은 판 두 장으로 드럼 구간만 끊임없이 이어 붙인 ‘메리고라운드’ 기법의 도구다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(남동쪽 1979년 녹음 분리 문에 가져가서, 거리 파티 문화가 어떻게 첫 상업 힙합 음반이 되었는지 확인해 보자.)', setFlag: 'sq_c9_hasCrayon' }
      ],
      sq_c9_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'dont_cry', text: '(1973년 브롱크스의 현장 파티 문화가 1979년 슈거힐 갱의 〈Rapper\'s Delight〉로 첫 상업 히트 싱글이 되었고, 훗날 제이 딜라의 드럼 패드형 샘플러(MPC) 비트메이킹으로 이어졌다.)', onShow: 'sound:sq_c9_merry' },
        { speaker: '세리', portrait: 'seri', text: '(리듬에 맞춰 꼬리를 두 번 탁탁 친다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'dont_cry', text: '(기존 음반에서 가장 빛나는 4마디를 찾아내 새 노래의 심장으로 만드는 것 — 그것이 샘플링과 힙합의 핵심이구나.)', setFlag: 'sq_c9_done', addNote: '[사이드 완료 · C9 음악사] 힙합의 탄생과 진화: 1973년 브롱크스 DJ 쿨 허크(두 턴테이블 브레이크 이어 붙이기) → 1979년 〈Rapper\'s Delight〉 첫 상업 음반화 → 제이 딜라 〈Don\'t Cry〉의 인간적인 샘플러 스윙.' }
      ]
    });
  }

  // =========================================================================
  // C10 · 별빛 방송도시 사이드 퀘스트: 〈1982 스튜디오 큐시트 · 분업 팝 vs 1인 제작〉
  // =========================================================================
  if (S.pop_c10) {
    addItem(S.pop_c10, {
      id: 'q_c10_cuesheet', type: 'object', x: 2480, y: 1580, radius: 135,
      prompt: '[E] 1982 LA 웨스트레이크 스튜디오 진행표(큐시트) 줍기',
      action: 'dialogue', dialogueId: 'sq_c10_pickup',
      hideIf: 'sq_c10_hasCue', highlightColor: '#5688e8'
    });
    addItem(S.pop_c10, {
      id: 'q_c10_deliver', type: 'object', x: 1380, y: 1040, radius: 135,
      prompt: '[E] [사이드] 1984 옥상 무대에서 두 팝 제작 방식 비교하기',
      action: 'dialogue', dialogueId: 'sq_c10_deliver',
      showIf: 'sq_c10_hasCue', hideIf: 'sq_c10_done', highlightColor: '#c084fc'
    });
    Object.assign(D, {
      sq_c10_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '(1982년 LA 웨스트레이크 스튜디오의 녹음 진행표(큐시트). 프로듀서 퀸시 존스, 엔지니어 브루스 스웨디언, 최정상 세션 밴드와 마이클 잭슨이 완벽한 팀 분업으로 《Thriller》와 〈Billie Jean〉을 빚어낸 기록이다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(왼쪽 위 1984년 프린스의 옥상 무대로 가져가서, 정반대의 1인 제작 방식과 비교해 보자.)', setFlag: 'sq_c10_hasCue' }
      ],
      sq_c10_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'when_doves_cry', text: '(1984년 미니애폴리스. 프린스는 거의 모든 악기를 혼자 연주해 녹음했고, 〈When Doves Cry〉에서는 댄스곡의 필수 요소 같던 베이스 트랙을 통째로 빼 버렸다.)', onShow: 'sound:sq_c10_nobass' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'when_doves_cry', text: '(최고의 팀 분업도, 과감한 1인 제작도 결국 "이 곡에 무엇이 꼭 필요한가"를 스스로 판단할 때 명곡이 되는구나.)', setFlag: 'sq_c10_done', addNote: '[사이드 완료 · C10 음악사] 1980년대 현대 팝 제작의 양대 모델: 1982 마이클 잭슨·퀸시 존스 〈Billie Jean〉(최고 팀 분업·MTV 시대) vs 1984 프린스 〈When Doves Cry〉(1인 멀티 연주·베이스 트랙 제거 실험).' }
      ]
    });
  }

  // =========================================================================
  // X1 · 메아리역 사이드 퀘스트: 〈1964 영화 필름 통 · 비서구권 대중음악 문법〉
  // =========================================================================
  if (S.echo_x1) {
    addItem(S.echo_x1, {
      id: 'q_x1_film', type: 'object', x: 1860, y: 1240, radius: 135,
      prompt: '[E] 플랫폼 벤치 위 1964년 인도 영화 필름 통 살펴보기',
      action: 'dialogue', dialogueId: 'sq_x1_pickup',
      hideIf: 'sq_x1_hasFilm', highlightColor: '#ffd27d'
    });
    addItem(S.echo_x1, {
      id: 'q_x1_deliver', type: 'object', x: 2660, y: 740, radius: 135,
      prompt: '[E] [사이드] 역 구내 소극장에 필름 통 전하고 라가·영화음악 듣기',
      action: 'dialogue', dialogueId: 'sq_x1_deliver',
      showIf: 'sq_x1_hasFilm', hideIf: 'sq_x1_done', highlightColor: '#b56576'
    });
    Object.assign(D, {
      sq_x1_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'lag_ja_gale', text: '(1964년 뭄바이 영화 필름 통. 인도 영화음악은 배우가 화면에서 연기하고, 전문 가수인 ‘플레이백 싱어’가 노래를 따로 녹음하는 독자적인 문화를 키웠다. 〈Lag Ja Gale〉을 부른 라타 망게슈카르가 그 상징이다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(역 구내 소극장에 전해 주자.)', setFlag: 'sq_x1_hasFilm' }
      ],
      sq_x1_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'raga_yaman', text: '(현악기 탄푸라가 깔아 주는 길고 일정한 배경음(드론) 위로, 인도 고전 음계(라가)의 선율이 피아노 반음보다 더 미세한 음(미분음)으로 미끄러져 올라간다. 서양 피아노의 12개 건반 체계와는 전혀 다른 시간 감각이다.)', onShow: 'sound:sq_x1_drone' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'raga_yaman', text: '(대중음악사는 영미권만의 이야기가 아니다. 아랍권의 고유 음계(마캄), 인도의 라가와 영화음악까지 세계 곳곳에 거대한 뿌리가 뻗어 있다.)', setFlag: 'sq_x1_done', addNote: '[사이드 완료 · X1 음악사] 비서구권 대중음악의 독자적 문법: 인도 고전 라가(라비 샹카르 〈Raga Yaman Kalyan〉)의 배경 지속음(드론)과 미분음, 인도 영화의 플레이백 싱어(라타 망게슈카르 〈Lag Ja Gale〉), 아랍권 음계(마캄)의 흐름을 기록했다.' }
      ]
    });
  }

  // =========================================================================
  // X2 · 동아시아 레코드 거리 사이드 퀘스트: 〈1979 수입 음반 영수증 · 동아시아 팝과 한국어 리듬〉
  // =========================================================================
  if (S.eastasia_x2) {
    addItem(S.eastasia_x2, {
      id: 'q_x2_slip', type: 'object', x: 2560, y: 760, radius: 135,
      prompt: '[E] 도쿄 수입 음반점 앞 1979년 영수증 줍기',
      action: 'dialogue', dialogueId: 'sq_x2_pickup',
      hideIf: 'sq_x2_hasSlip', highlightColor: '#e07a9a'
    });
    addItem(S.eastasia_x2, {
      id: 'q_x2_deliver', type: 'object', x: 760, y: 1720, radius: 135,
      prompt: '[E] [사이드] 한국 음악사 별도 무대에서 동아시아 팝 계보 정리하기',
      action: 'dialogue', dialogueId: 'sq_x2_deliver',
      showIf: 'sq_x2_hasSlip', hideIf: 'sq_x2_done', highlightColor: '#90dbf4'
    });
    Object.assign(D, {
      sq_x2_pickup: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'behind_the_mask', text: '(1979년 도쿄 음반점 영수증. 옐로 매직 오케스트라(YMO)의 《Solid State Survivor》. 일본에서 만든 전자음악(테크노팝)이 오히려 미국 힙합과 디트로이트 테크노에 역으로 큰 영향을 주었다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '(한국 음악사 별도 무대로 가져가서, 우리말 리듬과 동아시아 팝이 어떻게 세계와 만나 왔는지 정리해 보자.)', setFlag: 'sq_x2_hasSlip' }
      ],
      sq_x2_deliver: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'miin', text: '(1974년 신중현과 엽전들 〈미인〉의 한국적 5음계 록 → 1992년 서태지와 아이들 〈난 알아요〉의 한국어 랩·뉴잭스윙 전환 → 2010년대 이후 K-POP의 글로벌 팝 문법까지.)', onShow: 'sound:sq_x2_synthpop' },
        { speaker: '세리', portrait: 'seri', text: '(익숙한 고향 냄새가 났는지 꼬리를 빙글빙글 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_know', text: '(서양 장르를 그대로 따라 하기만 한 게 아니라, 자기 언어의 억양과 호흡으로 새 스타일을 만들어 낸 역사구나.)', setFlag: 'sq_x2_done', addNote: '[사이드 완료 · X2 음악사] 동아시아 대중음악의 독자적 진화: 1978~79 도쿄 YMO(〈Behind the Mask〉 테크노팝의 서구 역수출) + 한국 음악사(1974 신중현 〈미인〉 → 1992 서태지와 아이들 〈난 알아요〉 → 글로벌 K-POP).' }
      ]
    });
  }
})();
