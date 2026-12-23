// 《우리 주인 데뷔시키기》 사이드 퀘스트 & 대중음악사 현장 에피소드 (C3 ~ C10 · X1 · X2)
// 읽는 순서: data/story_chapters_3_10.js 다음, engine/motion_patch.js 앞.
//
// 설계 원칙 (동기 · 서사 · 개연성 · 참여 · 결과 · 성장)
//  - 모든 사이드 퀘스트는 단순 물건 줍기가 아니라, 현장 인물의 구체적인 음악적 고민을
//    직접 듣고 → 단서를 찾아 → 실제 작곡·편곡·믹싱 선택(미리듣기 + 이론 피드백)으로 해결하는
//    하나의 짧은 음악 에피소드로 구성해요.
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
    sq_c5_folk:     { bpm: 102, notes: [[60, 0.5], [64, 0.5], [67, 1], [65, 0.5], [64, 0.5], [62, 1]] },
    sq_c6_overdub:  { bpm: 110, notes: [[60, 0.5], [64, 0.5], [67, 0.5], [71, 0.5], [72, 1], [67, 1]] },
    sq_c7_reverb:   { bpm: 86,  notes: [[50, 0.5], [0, 1.5], [57, 0.5], [0, 1], [62, 0.5], [0, 1]] },
    sq_c8_moog:     { bpm: 126, notes: [[60, 0.25], [64, 0.25], [67, 0.25], [72, 0.25], [67, 0.25], [64, 0.25], [60, 0.5]] },
    sq_c9_merry:    { bpm: 98,  notes: [[48, 0.5], [48, 0.5], [55, 0.5], [0, 0.5], [48, 0.5], [48, 0.5], [55, 0.5], [53, 0.5]] },
    sq_c10_nobass:  { bpm: 118, notes: [[69, 0.5], [72, 0.5], [74, 0.5], [72, 0.5], [69, 1], [67, 1]] },
    sq_x1_drone:    { bpm: 72,  notes: [[50, 2], [57, 1], [62, 1], [64, 1], [62, 2]] },
    sq_x2_synthpop: { bpm: 124, notes: [[64, 0.5], [67, 0.5], [71, 0.5], [74, 0.5], [72, 0.5], [69, 0.5], [64, 1]] }
  });

  // =========================================================================
  // C3 · 즉흥의 정원 사이드 에피소드: 〈숨 막히는 화음 속에서 길을 찾는 법〉
  // =========================================================================
  if (S.ny_street_1959 && S.c3_club_jim_hall) {
    addItem(S.ny_street_1959, {
      id: 'q_c3_memo', type: 'object', x: 2960, y: 1460, radius: 130,
      prompt: '[E] 다리 아래 색소폰 연습생의 1959년 메모 살펴보기',
      action: 'dialogue', dialogueId: 'sq_c3_pickup',
      hideIf: 'sq_c3_hasMemo', highlightColor: '#ffe08a'
    });
    addItem(S.c3_club_jim_hall, {
      id: 'q_c3_compare', type: 'object', x: 960, y: 545, radius: 110,
      prompt: '[E] [에피소드] 짐 홀과 1959 모달 vs 1962 무피아노 편성 실험하기',
      action: 'dialogue', dialogueId: 'sq_c3_deliver',
      showIf: 'sq_c3_hasMemo', hideIf: 'sq_c3_done', highlightColor: '#e9c46a'
    });
    Object.assign(D, {
      sq_c3_pickup: [
        { speaker: '세리', portrait: 'seri', text: '(다리 난간 아래 벤치에서 쭈그려 앉아 한숨 쉬는 젊은 색소폰 연주자 옆에 떨어진 메모를 톡 건드린다. 🐾)' },
        { speaker: '다리 아래 연주자 ✎', portrait: 'npc', recordId: 'so_what', text: '아, 고마워요… 사실 오늘 밤 클럽 오디션인데, 피아노가 두 박자마다 코드를 막 바꿔 버리니까 제 솔로가 숨을 못 쉬겠어요. 그래서 소니 롤린스 씨 연습 메모를 베껴 왔는데…' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'so_what', text: '(메모엔 "1959년 《Kind of Blue》 — 코드를 빨리 바꾸지 말고 한 음계(모드)에 오래 머물기 / 혹은 피아노 없이 열어 두기"라고 적혀 있다.)' },
        { speaker: '{player}', portrait: 'heroine', text: '이 메모, 반지하 클럽에 계신 짐 홀 씨랑 같이 소리 내서 비교해 보고 답을 찾아올게요. 잠깐만 기다려 봐요!', setFlag: 'sq_c3_hasMemo' }
      ],
      sq_c3_deliver: [
        { speaker: '짐 홀 ✎', portrait: 'npc', recordId: 'without_a_song', text: '오, 다리 아래 그 친구 메모군요? 솔로가 답답하게 막힐 때 해결법은 딱 두 갈래예요. 화음 변화를 확 줄이거나, 아예 피아노를 빼서 화성 울타리를 치워 버리거나.' },
        { speaker: '짐 홀 ✎', portrait: 'npc', recordId: 'without_a_song', text: '당신이 프로듀서라면 그 친구 오디션 편성을 어느 쪽으로 잡아 주고 싶어요? 두 소리부터 비교해 봐요.', onShow: 'sound:sq_c3_modal', choices: [
          { label: '화음 변화를 줄이고 한 음계에 머무는 모달 재즈(1959)로 잡기', next: 'sq_c3_finish' },
          { label: '피아노를 빼고 색소폰·기타·베이스로 여는 편성(1962)으로 잡기', next: 'sq_c3_finish' }
        ] }
      ],
      sq_c3_finish: [
        { speaker: '짐 홀 ✎', portrait: 'npc', recordId: 'without_a_song', text: '좋아요, 지금 바로 그 친구한테 이 편성으로 맞춰 보자고 부를게요. 오디션에서 숨통이 확 트이겠는데요?' },
        { speaker: '세리', portrait: 'seri', text: '(메모 위에 앞발을 톡 얹고 기분 좋게 꼬리를 흔든다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(내 데뷔곡 「안녕, 파랑」에서도 멜로디가 답답할 때 반주를 덜어 내거나 코드를 길게 잡아 주면 숨 쉴 공간이 열리겠구나!)', setFlag: 'sq_c3_done', addNote: '[에피소드 완료 · C3] 다리 아래 연주자의 솔로 막힘을 해결하며 1959 모달 재즈(《Kind of Blue》)와 1962 무피아노 편성(《The Bridge》)의 공간 설계 원리를 체득했다.' }
      ]
    });
  }

  // =========================================================================
  // C4 · 레코드 시장 사이드 에피소드: 〈두 스튜디오, 두 개의 소울〉
  // =========================================================================
  if (S.market_c4) {
    addItem(S.market_c4, {
      id: 'q_c4_45rpm', type: 'object', x: 1620, y: 1260, radius: 135,
      prompt: '[E] 가판대 앞 신인 소울 가수의 디트로이트 45회전 데모 듣기',
      action: 'dialogue', dialogueId: 'sq_c4_pickup',
      hideIf: 'sq_c4_hasDisc', highlightColor: '#ffe08a'
    });
    addItem(S.market_c4, {
      id: 'q_c4_compare', type: 'object', x: 3120, y: 1020, radius: 135,
      prompt: '[E] [에피소드] 스택스 엔지니어와 모타운 vs 스택스 편곡 결정하기',
      action: 'dialogue', dialogueId: 'sq_c4_deliver',
      showIf: 'sq_c4_hasDisc', hideIf: 'sq_c4_done', highlightColor: '#f4a261'
    });
    Object.assign(D, {
      sq_c4_pickup: [
        { speaker: '신인 소울 가수 ✎', portrait: 'npc', recordId: 'temptations_way', text: '저기, 잠깐 제 데모 45회전 판 좀 들어 봐 주실래요? 디트로이트 모타운식으로 탬버린이랑 코러스를 매끈하게 깔아 볼지, 아니면 여기 멤피스 스택스처럼 거칠게 원테이크로 갈지 도무지 못 정하겠어요.' },
        { speaker: '세리', portrait: 'seri', text: '(45회전 판 냄새를 킁킁 맡더니 오른쪽 멤피스 스택스 스튜디오 문 쪽을 향해 멍! 하고 고개를 든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', text: '두 스튜디오가 소리 만드는 방식 자체가 다르니까, 이 시험 판 들고 스택스 엔지니어한테 가서 직접 비교해 보고 골라 드릴게요!', setFlag: 'sq_c4_hasDisc' }
      ],
      sq_c4_deliver: [
        { speaker: '스택스 엔지니어 ✎', portrait: 'npc', recordId: 'dock_of_the_bay', text: '호오, 디트로이트 45회전 데모군요? 모타운은 라디오 차트를 뚫는 정교한 팝 분업이고, 우리 스택스는 옛 영화관 경사 바닥에서 관악기랑 한 방에 부딪혀 녹음하는 날것의 힘이에요.' },
        { speaker: '스택스 엔지니어 ✎', portrait: 'npc', recordId: 'dock_of_the_bay', text: '그 신인 가수 목소리에 어떤 프로덕션이 더 맞을지 직접 들어 보고 결정해 주실래요?', choices: [
          { label: '디트로이트 모타운식 (정교한 탬버린·팝 편곡)으로 추천하기', next: 'sq_c4_finish', sound: 'sq_c4_motown' },
          { label: '멤피스 스택스식 (거친 원테이크·관악 응답)으로 추천하기', next: 'sq_c4_finish', sound: 'sq_c4_stax' }
        ] }
      ],
      sq_c4_finish: [
        { speaker: '스택스 엔지니어 ✎', portrait: 'npc', recordId: 'dock_of_the_bay', text: '명쾌하네요! 가수가 자기 색깔을 딱 정했으니 오늘 저녁 녹음이 훨씬 단단해질 거예요. 고마워요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'dock_of_the_bay', text: '(같은 소울이라도 ‘매끈한 팝 정리’냐 ‘현장감 있는 원테이크’냐에 따라 곡의 인상이 완전히 달라지는구나. 내 데뷔곡 녹음 방식도 목적에 맞게 골라야지.)', setFlag: 'sq_c4_done', addNote: '[에피소드 완료 · C4] 신인 가수의 데모 방향을 함께 정하며 디트로이트 모타운(분업 팝 편곡) vs 멤피스 스택스(원테이크·관악 응답)의 프로덕션 차이를 비교 정리했다.' }
      ]
    });
  }

  // =========================================================================
  // C5 · 바람언덕 사이드 에피소드: 〈찌그러진 밥그릇과 첫 1인칭 가사〉
  // =========================================================================
  if (S.wind_c5) {
    addItem(S.wind_c5, {
      id: 'q_c5_bowl', type: 'object', x: 1620, y: 980, radius: 135,
      prompt: '[E] 풀숲의 찌그러진 밥그릇과 고민하는 작사가 살펴보기',
      action: 'dialogue', dialogueId: 'sq_c5_pickup',
      hideIf: 'sq_c5_hasBowl', highlightColor: '#c3f0ca'
    });
    addItem(S.wind_c5, {
      id: 'q_c5_observe', type: 'object', x: 960, y: 640, radius: 135,
      prompt: '[E] [에피소드] 정자 식탁에서 1인칭 가사·리듬 편곡 돕기',
      action: 'dialogue', dialogueId: 'sq_c5_deliver',
      showIf: 'sq_c5_hasBowl', hideIf: 'sq_c5_done', highlightColor: '#a8d5ff'
    });
    Object.assign(D, {
      sq_c5_pickup: [
        { speaker: '세리', portrait: 'seri', text: '(풀숲에서 찌그러진 양은 밥그릇을 코로 툭 밀어 벤치 옆 청년 발앞에 가져다 놓는다. 🐾)' },
        { speaker: '브릴 빌딩 신인 작사가 ✎', portrait: 'npc', recordId: 'its_too_late', text: '어, 강아지가 이걸 왜…? 사실 저, 여태 남의 곡에 “영원한 사랑, 눈물의 밤” 같은 뻔한 가사만 쓰다가 처음 제 노래를 쓰려니 한 줄도 못 적겠어요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '세리가 힌트를 준 것 같아요! 거창한 말 대신 방금 본 “찌그러진 밥그릇”처럼 진짜 눈앞의 사물 하나로 시작해 볼까요? 우디 정자 식탁에서 멜로디랑 같이 맞춰 봐요.', setFlag: 'sq_c5_hasBowl' }
      ],
      sq_c5_deliver: [
        { speaker: '브릴 빌딩 신인 작사가 ✎', portrait: 'npc', recordId: 'a_case_of_you', text: '세상에… “찌그러진 그릇에 담긴 어젯밤 물”이라고 적으니까 갑자기 진짜 제 방 풍경이 떠올랐어요! 이제 이 첫 줄을 어떤 반주 리듬 위에 얹으면 제일 솔직하게 들릴까요?' },
        { speaker: '브릴 빌딩 신인 작사가 ✎', portrait: 'npc', recordId: 'a_case_of_you', text: '작곡 전공하신 눈으로 두 가지 반주 방식 중에 하나를 골라 주세요!', onShow: 'sound:sq_c5_folk', choices: [
          { label: '담백한 8비트 어쿠스틱 스트럼 위에 또렷하게 얹기', next: 'sq_c5_finish' },
          { label: '박자를 늦춘 자유 리듬(루바토)으로 말하듯 풀어내기', next: 'sq_c5_finish' }
        ] }
      ],
      sq_c5_finish: [
        { speaker: '브릴 빌딩 신인 작사가 ✎', portrait: 'npc', recordId: 'a_case_of_you', text: '와… 남의 옷을 빌려 입은 느낌이 싹 사라졌어요! 오늘 밤에 1절 끝까지 써 볼게요. 세리도 정말 고마워!' },
        { speaker: '세리', portrait: 'seri', text: '(칭찬에 신나서 밥그릇 옆에서 꼬리를 살랑살랑 흔든다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'a_case_of_you', text: '(추상적인 미사여구보다 구체적인 사물 하나, 그리고 그 문장의 호흡에 맞는 반주 밀도… 내 가사도 이렇게 써야겠다!)', setFlag: 'sq_c5_done', addNote: '[에피소드 완료 · C5] 브릴 빌딩 작사가의 첫 1인칭 가사를 함께 완성하며, 구체적 일상 이미지와 반주 리듬(규칙적 8비트 vs 말투 루바토)의 결합 원리를 익혔다.' }
      ]
    });
  }

  // =========================================================================
  // C6 · 전깃불거리 사이드 에피소드: 〈마지막 4번째 트랙의 선택〉
  // =========================================================================
  if (S.electric_c6) {
    addItem(S.electric_c6, {
      id: 'q_c6_reel', type: 'object', x: 2580, y: 1580, radius: 135,
      prompt: '[E] 장비 상자 위 밴드의 4트랙 마스터 테이프 릴 회수하기',
      action: 'dialogue', dialogueId: 'sq_c6_pickup',
      hideIf: 'sq_c6_hasReel', highlightColor: '#ffd27d'
    });
    addItem(S.electric_c6, {
      id: 'q_c6_deliver', type: 'object', x: 1620, y: 940, radius: 135,
      prompt: '[E] [에피소드] 골목 녹음실 엔지니어와 4번째 트랙 오버더빙 결정하기',
      action: 'dialogue', dialogueId: 'sq_c6_deliver',
      showIf: 'sq_c6_hasReel', hideIf: 'sq_c6_done', highlightColor: '#e06d53'
    });
    Object.assign(D, {
      sq_c6_pickup: [
        { speaker: '골목 보조 엔지니어 ✎', portrait: 'npc', recordId: 'riders_on_the_storm', text: '헉, 큰일 날 뻔했어요! 이 4트랙 테이프 릴을 장비 상자에 두고 와서 밴드가 녹음실에서 발만 동동 구르고 있거든요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'riders_on_the_storm', text: '트랙이 딱 네 개뿐이면 드럼·베이스·보컬 넣고 나면 한 트랙밖에 안 남잖아요? 녹음실로 같이 들고 가서 마지막 4번 트랙을 어떻게 쓸지 정해 볼까요!', setFlag: 'sq_c6_hasReel' }
      ],
      sq_c6_deliver: [
        { speaker: '골목 보조 엔지니어 ✎', portrait: 'npc', recordId: 'josie', text: '후우, 살았다! 지금 1~3번 트랙은 꽉 찼고, 남은 4번 트랙에 후렴을 살릴 마지막 오버더빙을 딱 한 번만 얹을 수 있어요.' },
        { speaker: '골목 보조 엔지니어 ✎', portrait: 'npc', recordId: 'purple_haze', text: '소리가 얇아진 후렴에 어떤 오버더빙을 얹으면 제일 멋질까요? 미리 들어 보고 골라 주세요!', onShow: 'sound:sq_c6_overdub', choices: [
          { label: '기타를 두 겹으로 겹쳐(더블 트래킹) 벽 같은 음압 만들기', next: 'sq_c6_finish' },
          { label: '전기 피아노를 반대편 팬(Pan)에 얇게 깔아 공간감 열기', next: 'sq_c6_finish' }
        ] }
      ],
      sq_c6_finish: [
        { speaker: '골목 보조 엔지니어 ✎', portrait: 'npc', recordId: 'purple_haze', text: '우와, 방금 플레이백 들었어요? 4트랙짜리 데모가 갑자기 거대한 스튜디오 음반처럼 변했어요! 밴드 애들이 엄청 좋아하겠는데요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'josie', text: '(트랙이 무한정 많을 때보다 “딱 한 트랙만 더 쓸 수 있다”고 제한할 때 편곡의 의도가 훨씬 또렷해지는구나!)', setFlag: 'sq_c6_done', addNote: '[에피소드 완료 · C6] 4트랙 녹음실의 마지막 오버더빙(기타 더블 트래킹 vs 전기 피아노 좌우 패닝)을 직접 결정하며, 제한된 트랙에서 음압과 공간을 설계하는 법을 배웠다.' }
      ]
    });
  }

  // =========================================================================
  // C7 · 리듬 교역항 사이드 에피소드: 〈고장 난 스프링 리버브와 킹스턴의 밤〉
  // =========================================================================
  if (S.global_c7) {
    addItem(S.global_c7, {
      id: 'q_c7_spring', type: 'object', x: 1960, y: 1220, radius: 135,
      prompt: '[E] 부두 상자 위 여분 스프링 리버브 탱크 확인하기',
      action: 'dialogue', dialogueId: 'sq_c7_pickup',
      hideIf: 'sq_c7_hasSpring', highlightColor: '#e89f3c'
    });
    addItem(S.global_c7, {
      id: 'q_c7_deliver', type: 'object', x: 3020, y: 1560, radius: 135,
      prompt: '[E] [에피소드] 킹스턴 믹싱 데크에서 리버브 샌드 직접 조절하기',
      action: 'dialogue', dialogueId: 'sq_c7_deliver',
      showIf: 'sq_c7_hasSpring', hideIf: 'sq_c7_done', highlightColor: '#90dbf4'
    });
    Object.assign(D, {
      sq_c7_pickup: [
        { speaker: '사운드 시스템 기사 ✎', portrait: 'npc', recordId: 'king_tubby_rockers', text: '아이고, 오늘 밤 거리 파티용 B면 덥(Dub) 믹스를 뽑아야 하는데 믹서 안쪽 스프링 리버브가 끊어졌어요! 마침 부두 상자 위에 여분 스프링 탱크가 도착해 있다던데…' },
        { speaker: '세리', portrait: 'seri', text: '(쇠 용수철이 찰랑— 울리는 상자 위로 앞발을 톡 올려 위치를 알려 준다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '여기 멀쩡한 스프링 탱크 찾았어요! 얼른 킹스턴 믹싱 데크에 연결해서 오늘 밤 쓸 리버브 밸런스까지 같이 잡아 봐요.', setFlag: 'sq_c7_hasSpring' }
      ],
      sq_c7_deliver: [
        { speaker: '사운드 시스템 기사 ✎', portrait: 'npc', recordId: 'king_tubby_rockers', text: '오, 완벽하게 연결됐어요! 자, 이제 보컬을 줄이고 이 스프링 리버브를 어디에 ‘훅’ 던져 넣느냐가 핵심이에요. 페이더를 직접 한 번 올려 보실래요?' },
        { speaker: '사운드 시스템 기사 ✎', portrait: 'npc', recordId: 'king_tubby_rockers', text: '두 가지 덥(Dub) 기법 중 오늘 밤 춤판에 더 어울리는 쪽을 골라 주세요!', onShow: 'sound:sq_c7_reverb', choices: [
          { label: '스네어 한 방에만 깊게 걸어 빈 마디를 잔향으로 채우기', next: 'sq_c7_finish' },
          { label: '보컬 끝 음절에만 짧게 걸어 리듬에 응답하는 메아리 만들기', next: 'sq_c7_finish' }
        ] }
      ],
      sq_c7_finish: [
        { speaker: '사운드 시스템 기사 ✎', portrait: 'npc', recordId: 'king_tubby_rockers', text: '크으, 바깥 사람들 벌써 어깨 들썩이는 거 보여요? 공간 이펙트를 그냥 예쁘게 까는 게 아니라 리듬 악기처럼 쓰니까 판이 확 살았어요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(리버브나 에코도 단순 장식이 아니라 빈 박자를 채우는 또 하나의 악기가 될 수 있구나. 믹싱 단계가 훨씬 재밌어졌어!)', setFlag: 'sq_c7_done', addNote: '[에피소드 완료 · C7] 킹스턴 믹싱 데크에 스프링 리버브를 복구하고 스네어 잔향 vs 보컬 끝 음절 메아리 덥 기법을 직접 테스트했다.' }
      ]
    });
  }

  // =========================================================================
  // C8 · 빛의 공방 사이드 에피소드: 〈차가운 전자음에 생동감과 호흡을 넣는 법〉
  // =========================================================================
  if (S.light_c8) {
    addItem(S.light_c8, {
      id: 'q_c8_tape', type: 'object', x: 1080, y: 720, radius: 135,
      prompt: '[E] 1963 BBC 문 앞 델리아의 편집 테이프 조각 확인하기',
      action: 'dialogue', dialogueId: 'sq_c8_pickup',
      hideIf: 'sq_c8_hasTape', highlightColor: '#ffe08a'
    });
    addItem(S.light_c8, {
      id: 'q_c8_deliver', type: 'object', x: 2620, y: 700, radius: 135,
      prompt: '[E] [에피소드] 공방 견습생과 전자음색 질감(테이프 vs 필터) 설계하기',
      action: 'dialogue', dialogueId: 'sq_c8_deliver',
      showIf: 'sq_c8_hasTape', hideIf: 'sq_c8_done', highlightColor: '#a8d5ff'
    });
    Object.assign(D, {
      sq_c8_pickup: [
        { speaker: '신스 공방 견습생 ✎', portrait: 'npc', recordId: 'doctor_who_theme', text: '휴… 신시사이저로 멜로디를 찍어 봤는데 자꾸 삐— 하는 알람 소리처럼 차갑게만 들려요. 1963년 BBC에서 델리아 더비셔 씨가 테이프를 잘라 붙인 조각을 보면 힌트가 있을까요?' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'doctor_who_theme', text: '(음높이마다 길이를 자로 재고 칼로 비스듬히 잘라 붙인 테이프 조각이다. 소리의 시작과 끝 모양을 손으로 깎은 셈이야!)' },
        { speaker: '{player}', portrait: 'heroine', text: '이 테이프 조각 들고 1968년 패치 케이블 방으로 가요. 무그 필터랑 직접 비교해 보면 차가운 소리를 살리는 법이 바로 보일 거예요!', setFlag: 'sq_c8_hasTape' }
      ],
      sq_c8_deliver: [
        { speaker: '신스 공방 견습생 ✎', portrait: 'npc', recordId: 'i_feel_love', text: '아! 전자음이 차가웠던 건 음색이 처음부터 끝까지 똑같은 밝기로 멈춰 있어서였군요! 그럼 제 신스 리드에 어떤 움직임을 주면 좋을까요?' },
        { speaker: '신스 공방 견습생 ✎', portrait: 'npc', recordId: 'i_feel_love', text: '두 가지 사운드 디자인 방향을 비교해 보고 골라 주세요!', onShow: 'sound:sq_c8_moog', choices: [
          { label: '테이프 편집처럼 날카로운 어택과 짧은 끊김으로 리듬감 살리기', next: 'sq_c8_finish' },
          { label: '무그 로우패스 필터를 천천히 열어 따뜻한 아날로그 호흡 만들기', next: 'sq_c8_finish' }
        ] }
      ],
      sq_c8_finish: [
        { speaker: '신스 공방 견습생 ✎', portrait: 'npc', recordId: 'i_feel_love', text: '우와! 방금까지 경고음 같던 소리가 진짜 악기처럼 숨을 쉬어요! 이제 제 곡에도 자신 있게 신스를 넣을 수 있겠어요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(전자음악에서 생동감을 만드는 건 화려한 프리셋이 아니라, 어택·릴리즈·필터가 시간에 따라 움직이는 ‘호흡’이구나.)', setFlag: 'sq_c8_done', addNote: '[에피소드 완료 · C8] 공방 견습생의 차가운 신스 리드를 테이프형 짧은 어택 vs 무그 로우패스 필터 스윕으로 비교 개선하며 사운드 디자인의 호흡을 익혔다.' }
      ]
    });
  }

  // =========================================================================
  // C9 · 비트 야드 사이드 에피소드: 〈사라진 왁스 크레용과 4마디 브레이크〉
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
      prompt: '[E] [에피소드] 브롱크스 신인 DJ와 4마디 브레이크 연결 연출하기',
      action: 'dialogue', dialogueId: 'sq_c9_deliver',
      showIf: 'sq_c9_hasCrayon', hideIf: 'sq_c9_done', highlightColor: '#a8d5ff'
    });
    Object.assign(D, {
      sq_c9_pickup: [
        { speaker: '브롱크스 신인 DJ ✎', portrait: 'npc', recordId: 'rappers_delight', text: '어, 저 흰색 왁스 크레용 제 거예요! LP 판 위에 드럼 브레이크 시작점을 표시해 둬야 두 장을 번갈아 돌릴 때 박자를 안 놓치는데, 아까 떨어뜨려서 댄서들 흐름이 자꾸 끊겼거든요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '여기 있어요! 마침 1979년 녹음 문 앞 턴테이블에서 연습 중이시죠? 크레용으로 정확히 표시하고, 브레이크 전환 타이밍도 같이 맞춰 볼까요!', setFlag: 'sq_c9_hasCrayon' }
      ],
      sq_c9_deliver: [
        { speaker: '브롱크스 신인 DJ ✎', portrait: 'npc', recordId: 'dont_cry', text: '됐다, 이제 4마디 드럼 브레이크 첫 박이 눈으로 딱 보여요! 그런데 4마디가 끝나는 순간, 다음 판으로 넘길 때 어떤 연출이 관객을 더 미치게 만들까요?' },
        { speaker: '브롱크스 신인 DJ ✎', portrait: 'npc', recordId: 'dont_cry', text: '두 가지 전환을 들어 보고 오늘 파티 메인 패턴을 골라 줘요!', onShow: 'sound:sq_c9_merry', choices: [
          { label: '4마디 끝에서 바로 되감아(백큐) 박자 끊김 없이 몰아붙이기', next: 'sq_c9_finish' },
          { label: '한 박자 뚝 끊어(스톱 타임) MC 목소리가 꽂힐 공간 열기', next: 'sq_c9_finish' }
        ] }
      ],
      sq_c9_finish: [
        { speaker: '브롱크스 신인 DJ ✎', portrait: 'npc', recordId: 'dont_cry', text: '예—! 방금 저 타이밍에 광장 사람들 환호성 들었어요? 크레용 하나랑 전환 판단 하나로 파티 분위기가 완전히 뒤집혔어요!' },
        { speaker: '세리', portrait: 'seri', text: '(리듬에 맞춰 꼬리를 두 번 탁탁 친다. ♪)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'dont_cry', text: '(반복으로 에너지를 쌓고, 딱 한 박자를 멈추거나 이어 붙여 청자의 심장을 당기는 감각 — 내 데뷔곡 브리지 전환에도 써먹을 수 있겠어!)', setFlag: 'sq_c9_done', addNote: '[에피소드 완료 · C9] 브롱크스 신인 DJ의 브레이크 전환(연속 백큐 vs 한 박자 스톱 타임)을 함께 설계하며, 반복과 정지로 관객 에너지를 제어하는 편곡 감각을 익혔다.' }
      ]
    });
  }

  // =========================================================================
  // C10 · 별빛 방송도시 사이드 에피소드: 〈24트랙을 다 채울까, 과감히 뺄까〉
  // =========================================================================
  if (S.pop_c10) {
    addItem(S.pop_c10, {
      id: 'q_c10_cuesheet', type: 'object', x: 2480, y: 1580, radius: 135,
      prompt: '[E] 1982 웨스트레이크 스튜디오 24트랙 큐시트 살펴보기',
      action: 'dialogue', dialogueId: 'sq_c10_pickup',
      hideIf: 'sq_c10_hasCue', highlightColor: '#5688e8'
    });
    addItem(S.pop_c10, {
      id: 'q_c10_deliver', type: 'object', x: 1380, y: 1040, radius: 135,
      prompt: '[E] [에피소드] 신인 프로듀서와 후렴 믹스(풀 편성 vs 베이스 제거) 결단하기',
      action: 'dialogue', dialogueId: 'sq_c10_deliver',
      showIf: 'sq_c10_hasCue', hideIf: 'sq_c10_done', highlightColor: '#c084fc'
    });
    Object.assign(D, {
      sq_c10_pickup: [
        { speaker: '데뷔 앞둔 프로듀서 ✎', portrait: 'npc', recordId: 'billie_jean', text: '으아… 내일이 마스터링 마감인데 후렴에 24트랙을 다 채워 넣었더니 오히려 소리가 뭉개져서 멍멍해요. 1982년 웨스트레이크 스튜디오 큐시트를 보며 공부 중인데도 감이 안 잡혀요.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '퀸시 존스 팀은 24트랙을 주파수별로 칼같이 나눴고, 1984년 옥상의 프린스는 아예 베이스를 통째로 빼 버렸죠. 이 큐시트 들고 옥상 모니터 스피커에서 두 방식을 직접 비교해 봐요!', setFlag: 'sq_c10_hasCue' }
      ],
      sq_c10_deliver: [
        { speaker: '데뷔 앞둔 프로듀서 ✎', portrait: 'npc', recordId: 'when_doves_cry', text: '확실히 여기서 들으니까 문제점이 딱 들리네요! 중저역에서 신스랑 베이스가 서로 부딪히고 있었어요. 마지막 마스터링 직전, 어느 쪽으로 결단을 내릴까요?' },
        { speaker: '데뷔 앞둔 프로듀서 ✎', portrait: 'npc', recordId: 'when_doves_cry', text: '프로듀서의 귀로 둘 중 하나를 선택해 주세요!', onShow: 'sound:sq_c10_nobass', choices: [
          { label: '음역대(주파수)를 칼같이 분리해 24트랙 풀 사운드 살리기', next: 'sq_c10_finish' },
          { label: '베이스 트랙을 과감히 빼고 드럼·보컬·신스 긴장감으로 밀기', next: 'sq_c10_finish' }
        ] }
      ],
      sq_c10_finish: [
        { speaker: '데뷔 앞둔 프로듀서 ✎', portrait: 'npc', recordId: 'when_doves_cry', text: '세상에, 보컬이 안개 밖으로 툭 튀어나온 것처럼 선명해졌어요! “무엇을 넣을까”만큼 “무엇을 정리하고 뺄까”가 중요하군요. 진짜 고마워요!' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'when_doves_cry', text: '(화려하게 쌓는 것도, 과감하게 비우는 것도 결국 곡의 주인공인 목소리가 빛나게 만드는 선택이구나. 내 데뷔곡 최종 믹스 기준이 선명해졌어!)', setFlag: 'sq_c10_done', addNote: '[에피소드 완료 · C10] 마스터링 직전 뭉개진 24트랙 후렴을 음역대 분리(1982 퀸시 모델) vs 베이스 과감 제거(1984 프린스 모델)로 비교 해결하며 최종 믹스 판단력을 키웠다.' }
      ]
    });
  }

  // =========================================================================
  // X1 · 메아리역 사이드 에피소드: 〈코드 진행 없이 마음을 흔드는 법〉
  // =========================================================================
  if (S.echo_x1) {
    addItem(S.echo_x1, {
      id: 'q_x1_film', type: 'object', x: 1860, y: 1240, radius: 135,
      prompt: '[E] 플랫폼 벤치 위 1964년 뭄바이 영화 필름 통 챙기기',
      action: 'dialogue', dialogueId: 'sq_x1_pickup',
      hideIf: 'sq_x1_hasFilm', highlightColor: '#ffd27d'
    });
    addItem(S.echo_x1, {
      id: 'q_x1_deliver', type: 'object', x: 2660, y: 740, radius: 135,
      prompt: '[E] [에피소드] 소극장 영사기사·작곡가와 라가 선율 표현 비교하기',
      action: 'dialogue', dialogueId: 'sq_x1_deliver',
      showIf: 'sq_x1_hasFilm', hideIf: 'sq_x1_done', highlightColor: '#b56576'
    });
    Object.assign(D, {
      sq_x1_pickup: [
        { speaker: '소극장 영사기사 ✎', portrait: 'npc', recordId: 'lag_ja_gale', text: '아이고, 오늘 인도 고전 영화 음악회 상영 10분 전인데 1964년 뭄바이 필름 통을 플랫폼 벤치에 두고 왔네요! 라타 망게슈카르의 〈Lag Ja Gale〉이 들어 있는 귀한 필름인데…' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'lag_ja_gale', text: '여기 안전하게 챙겼어요! 소극장까지 같이 옮겨 드릴게요. 마침 서양식 코드 진행 없이도 어떻게 그렇게 깊은 여운이 나는지 꼭 들어 보고 싶었거든요.', setFlag: 'sq_x1_hasFilm' }
      ],
      sq_x1_deliver: [
        { speaker: '소극장 영사기사 ✎', portrait: 'npc', recordId: 'raga_yaman', text: '덕분에 제시간에 상영하겠어요! 자, 막이 오르기 전에 탄푸라 배경 지속음(드론) 하나만 깔아 볼게요. 코드가 한 번도 안 바뀌는데도 애절함이 확 밀려오죠?' },
        { speaker: '소극장 영사기사 ✎', portrait: 'npc', recordId: 'raga_yaman', text: '이 지속음 위에서 긴장과 감정을 끌어올릴 때, 어떤 표현이 더 강하게 다가오는지 직접 들어 볼래요?', onShow: 'sound:sq_x1_drone', choices: [
          { label: '음 사이를 미끄러지듯(미분음·글리산도) 끌어올려 애절함 살리기', next: 'sq_x1_finish' },
          { label: '일정한 리듬 주기(탈라)가 한 점으로 모이는 해방감으로 몰아가기', next: 'sq_x1_finish' }
        ] }
      ],
      sq_x1_finish: [
        { speaker: '소극장 영사기사 ✎', portrait: 'npc', recordId: 'raga_yaman', text: '객석 숨소리까지 멈춘 거 보세요. 서양 피아노의 12개 건반 바깥에도 이렇게 깊고 정교한 음악 세계가 있답니다.' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'raga_yaman', text: '(코드를 화려하게 바꾸지 않아도, 단 하나의 지속음 위에서 선율의 굴곡과 리듬 주기로 얼마든지 감정의 절정을 만들 수 있구나!)', setFlag: 'sq_x1_done', addNote: '[에피소드 완료 · X1] 1964 인도 영화 필름 상영을 도우며, 서양 기능화성 대신 지속음(드론) 위 미분음 선율 굴곡과 탈라 리듬 주기로 긴장을 만드는 비서구 음악 문법을 체험했다.' }
      ]
    });
  }

  // =========================================================================
  // X2 · 동아시아 레코드 거리 사이드 에피소드: 〈우리말 억양으로 쓰는 팝〉
  // =========================================================================
  if (S.eastasia_x2) {
    addItem(S.eastasia_x2, {
      id: 'q_x2_slip', type: 'object', x: 2560, y: 760, radius: 135,
      prompt: '[E] 도쿄 음반점 앞 1979년 YMO 수입 영수증과 메모 줍기',
      action: 'dialogue', dialogueId: 'sq_x2_pickup',
      hideIf: 'sq_x2_hasSlip', highlightColor: '#e07a9a'
    });
    addItem(S.eastasia_x2, {
      id: 'q_x2_deliver', type: 'object', x: 760, y: 1720, radius: 135,
      prompt: '[E] [에피소드] 서울 송라이터와 한국어 후렴 리듬 편곡하기',
      action: 'dialogue', dialogueId: 'sq_x2_deliver',
      showIf: 'sq_x2_hasSlip', hideIf: 'sq_x2_done', highlightColor: '#90dbf4'
    });
    Object.assign(D, {
      sq_x2_pickup: [
        { speaker: '세리', portrait: 'seri', text: '(도쿄 수입 음반점 앞 바람에 날린 1979년 영수증을 톡 밟아 둔다. 뒷면에 한국어 가사 스케치가 빼곡하다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'behind_the_mask', text: '(1979년 YMO 《Solid State Survivor》 영수증 뒷면에 "영어로 부르면 자연스러운데 한국어 가사를 얹으면 자꾸 뚝뚝 끊겨…"라고 적혀 있어.)' },
        { speaker: '{player}', portrait: 'heroine', text: '한국 음악사 무대 쪽에 계신 송라이터 분 메모인가 봐! 이걸 돌려드리고, 한국어 억양이 팝 비트 위에서 자연스럽게 살아나는 편곡을 같이 찾아보자.', setFlag: 'sq_x2_hasSlip' }
      ],
      sq_x2_deliver: [
        { speaker: '서울 신인 송라이터 ✎', portrait: 'npc', recordId: 'miin', text: '어머, 제 가사 메모를 찾아 주셨네요! 맞아요, 서양 신스팝 비트에 한국어 가사를 그대로 끼워 맞추려니 받침이랑 억양이 자꾸 어색하게 걸려서 고민이었거든요.' },
        { speaker: '서울 신인 송라이터 ✎', portrait: 'npc', recordId: 'i_know', text: '신중현의 한국적 5음계 록부터 서태지의 한국어 리듬 전환까지 떠올려 보면, 제 후렴을 어느 쪽으로 다듬는 게 좋을까요?', onShow: 'sound:sq_x2_synthpop', choices: [
          { label: '한국어 억양에 맞춰 5음계(펜타토닉) 선율을 굵고 담백하게 얹기', next: 'sq_x2_finish' },
          { label: '신스 16비트 위에 짧은 한국어 리듬 구절을 쪼개어 얹기', next: 'sq_x2_finish' }
        ] }
      ],
      sq_x2_finish: [
        { speaker: '서울 신인 송라이터 ✎', portrait: 'npc', recordId: 'i_know', text: '와… 억지로 영어 발음 흉내 내지 않았는데 오히려 훨씬 세련되고 귀에 딱 꽂혀요! 역시 우리말의 리듬을 믿어야 했네요!' },
        { speaker: '세리', portrait: 'seri', text: '(익숙한 고향 냄새와 경쾌한 리듬에 꼬리를 빙글빙글 흔든다. 🐾)' },
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_know', text: '(남의 언어를 흉내 내는 게 아니라 내 말의 호흡과 억양을 리듬의 무기로 삼는 것 — 「안녕, 파랑」을 세상에 내놓을 마지막 자신감이 채워졌어!)', setFlag: 'sq_x2_done', addNote: '[에피소드 완료 · X2] 서울 송라이터의 한국어 후렴 고민을 5음계 담백 선율 vs 16비트 리듬 쪼개기로 함께 해결하며, 모국어 억양을 팝 리듬으로 살리는 감각을 완성했다.' }
      ]
    });
  }
})();
