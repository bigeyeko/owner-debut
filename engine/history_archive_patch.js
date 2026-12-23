// 《우리 주인 데뷔시키기》 스토리·아티스트 연동 역사 아카이브 & 부탁 퀘스트 엔진 (v12)
// 1) 평소 맵은 깔끔하게 유지 (맥락 없는 랜덤 유물·반짝임 표시 X)
// 2) 아티스트 부탁 퀘스트 13종 (프롤로그~X2 각 1종):
//    - 아티스트와 스토리 대화를 마치면 자연스럽게 찾아오기 부탁 발동
//    - 부탁을 받은 순간에만 해당 유물 딱 1개가 실제 도로 위에 나타남
//    - 찾아서 아티스트에게 전달하면 감사 반응 + 2가지 질문 티키타카 대화 후 완료!
// 3) 나머지 스토리·대화 사료 44종:
//    - 맵 바닥에 뿌리지 않고, 아티스트와 대화하거나 스토리를 진행하면 보물함에 자연스럽게 기록
//    - 대화창 아래 [🖼️ 실제 역사 사진·사료] 버튼으로 언제든 사진·이야기 열람 가능
// 4) 도감(codex_ui.js) & 🏛️ 역사 보물함 408명 전 아티스트 실시간 Wikipedia 사진 + 1차 사료 연동

(function () {
  if (window.__HISTORY_ARCHIVE_PATCHED__) return;
  window.__HISTORY_ARCHIVE_PATCHED__ = true;

  const WM_ORIGIN = 'https://commons.wikimedia.org';
  const wmImg = (file) => `${WM_ORIGIN}/wiki/Special:FilePath/${encodeURIComponent(file)}?width=800`;
  const wmPage = (file) => `${WM_ORIGIN}/wiki/File:${encodeURIComponent(file)}`;
  const wmSearch = (q) => `${WM_ORIGIN}/w/index.php?search=${encodeURIComponent(q)}&title=Special:MediaSearch&type=image`;
  const wikiRestEn = (q) => `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q.replace(/\s+/g, '_'))}`;
  const wikiRestKo = (q) => `https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q.replace(/\s+/g, '_'))}`;

  const SYMBOL_META = {
    frame:   { icon: '🖼️', label: '역사 사진·액자' },
    sheet:   { icon: '🎼', label: '자필·리드 악보' },
    pencil:  { icon: '✏️', label: '작곡가의 연필' },
    guitar:  { icon: '🎸', label: '상징 기타' },
    pick:    { icon: '🔺', label: '빈티지 피크' },
    ring:    { icon: '💍', label: '기념 반지·유품' },
    horn:    { icon: '🎺', label: '브라스·나팔' },
    keys:    { icon: '🎹', label: '건반·신스' },
    vinyl:   { icon: '💿', label: '명반 LP·싱글' },
    machine: { icon: '⚙️', label: '역사적 발명품' }
  };

  // =========================================================================
  // 1. 핵심 유물 수채화 소품 스프라이트 (부탁받은 퀘스트 유물이 스폰될 때만 사용)
  // =========================================================================
  const STORY_PROP_SPRITES = {
    arc_rehearsal_reel:  { src: 'assets/props/prop_tape_reel.png?v=2',      size: 74 },
    arc_c1_horn:         { src: 'assets/props/prop_acoustic_horn.png?v=2',  size: 112 },
    arc_c2_armstrong_ad: { src: 'assets/props/prop_vinyl_sleeve.png?v=2',   size: 98 },
    arc_c3_miles:        { src: 'assets/props/prop_vinyl_sleeve.png?v=2',   size: 98 },
    arc_c4_motown:       { src: 'assets/props/prop_framed_photo.png?v=2',   size: 96 },
    arc_c5_brill:        { src: 'assets/props/prop_sheet_pencil.png?v=2',   size: 92 },
    arc_c6_strat:        { src: 'assets/props/prop_vintage_guitar.png?v=2', size: 112 },
    arc_c8_walkman:      { src: 'assets/props/prop_walkman.png?v=2',        size: 96 },
    arc_c9_tr808:        { src: 'assets/props/prop_tr808.png?v=2',          size: 108 },
    arc_x2_808_ymo:      { src: 'assets/props/prop_tr808.png?v=2',          size: 108 },
    arc_d13_cafe:        { src: 'assets/props/prop_vinyl_sleeve.png?v=2',   size: 76 }
  };

  const propImgCache = {};
  function getPropImage(src) {
    if (!src) return null;
    if (!propImgCache[src]) {
      const img = new Image();
      img.src = src;
      propImgCache[src] = img;
    }
    const im = propImgCache[src];
    return im.complete && im.naturalWidth > 0 ? im : null;
  }

  // =========================================================================
  // 2. 아티스트 부탁 → 찾아오기 → 전달 퀘스트 13종 (프롤로그 + C1~C10 + X1~X2)
  //    - triggerFlag가 켜지면 아티스트가 직접 찾아와 달라고 부탁함
  //    - 부탁 받은 순간에만 pickupRel(검증된 도로 좌표)에 딱 1개 스폰!
  // =========================================================================
  const SPARKLE_ERRANDS = [
    {
      id: 'err_p_reggie',
      archiveId: 'arc_p_savile',
      sceneId: 'p_london_1967',
      targetSceneId: 'p_london_1967',
      targetNpcId: 'npc_p0_reggie',
      targetInteractableId: null,
      triggerFlag: 'p_toHall',
      targetName: '레지널드 드와이트',
      targetX: 2050, targetY: 1505,
      pickupRel: [0.76, 0.50],
      itemName: '새빌 로 출판사 데모 주소 메모',
      searchHint: '런던 거리 오른쪽 건물 앞 길가에서 찾아보자!',
      pickupHint: '레지널드 드와이트에게 새빌 로 데모 주소 메모를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · 1967 런던] 레지널드의 첫 자작곡 오디션 주소 메모를 찾아 주고, 데모 테이프 편곡 방향을 함께 고민했다.',
      requestDialogue: [
        { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '큰일 났어요! 오늘 오후에 처음 제 자작곡 데모를 들려주기로 한 새빌 로 출판사 주소 메모를 오른쪽 건물 앞 비 피하다가 흘렸어요. 그 메모 없으면 오디션 시간을 놓쳐요!' },
        { speaker: '세리', portrait: 'seri', text: '(오른쪽 건물 앞 길가를 향해 코를 킁킁거리며 앞장설 준비를 한다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(런던 거리 오른쪽 길가에서 젖기 전에 챙긴 새빌 로 출판사 메모를 레지널드 씨에게 건넨다.)' },
        {
          speaker: '레지널드 드와이트 ✎', portrait: 'npc',
          text: '후우, 살았다! 덕분에 오후 오디션에 제시간에 갈 수 있겠어요. 잠깐, 가기 전에 작곡하시는 분 눈으로 딱 하나만 골라 주세요. 첫 데모 테이프에 어떤 인상을 남기는 게 좋을까요?',
          choices: [
            { label: '“피아노와 목소리만 담백하게 담아 멜로디의 힘을 보여 주세요”', next: '__sparkle_errand_err_p_reggie_a' },
            { label: '“테이프 울림과 방 잔향까지 살려 스튜디오 감각을 보여 주세요”', next: '__sparkle_errand_err_p_reggie_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '맞아요! 출판사 사람들은 화려한 반주보다 피아노 한 대로도 귀에 박히는 멜로디를 먼저 듣죠. 덕분에 마음이 딱 정해졌어요. 언젠가 제 이름으로 꼭 무대에 설게요!' },
          { speaker: '세리', portrait: 'seri', text: '(응원하듯 앞발을 가볍게 톡 들어 올린다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(데모의 본질은 화려한 포장이 아니라 뼈대 멜로디의 힘… 내 데모 작업에도 새겨 둬야지!)' }
        ],
        b: [
          { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '오, 요즘 런던 스튜디오들이 녹음실 자체를 악기처럼 쓰기 시작했거든요! 방 울림까지 신경 쓴 데모라면 프로듀서들 귀가 번쩍 뜨이겠네요. 바로 그렇게 녹음해 볼게요!' },
          { speaker: '세리', portrait: 'seri', text: '(레지널드의 구두 옆에서 꼬리를 살랑살랑 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(1967년 런던의 젊은 피아니스트가 첫 문을 두드리는 순간에 작은 보탬이 됐어!)' }
        ]
      }
    },
    {
      id: 'err_c1_guitarist',
      archiveId: 'arc_c1_tharpe',
      sceneId: 'roots_d01',
      targetSceneId: 'roots_d01',
      targetNpcId: 'npc_c1_stroll',
      targetInteractableId: null,
      triggerFlag: 'c1_bessie1',
      targetName: '교차로 기타리스트',
      targetX: 2050, targetY: 1180,
      pickupRel: [0.68, 0.52],
      itemName: '로제타 사프의 기타 세팅 사진',
      searchHint: '뿌리의 교차로 동쪽 클럽 앞 길목에서 찾아보자!',
      pickupHint: '교차로 기타리스트에게 로제타 사프의 기타 세팅 사진을 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C1] 교차로 기타리스트의 클럽 음량 고민을 로제타 사프의 전기 기타 세팅 사진으로 해결해 주었다.',
      requestDialogue: [
        { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '휴… 시끄러운 클럽에선 제 통기타 소리가 손님 말소리에 다 묻혀 버려요. 시스터 로제타 사프가 앰프랑 픽업을 어떻게 세팅했는지 찍어 둔 사진을 동쪽 클럽 길목에서 놓쳤는데, 혹시 찾아 주실 수 있나요?' },
        { speaker: '세리', portrait: 'seri', text: '(동쪽 클럽 길목을 바라보며 꼬리를 탁탁 친다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(동쪽 길목에서 찾은 시스터 로제타 사프의 전기 기타 세팅 사진을 건넨다.)' },
        {
          speaker: '교차로 기타리스트 ✎', portrait: 'npc',
          text: '오, 바로 이 사진이에요! 픽업을 줄 가까이 대고 앰프 볼륨을 한껏 올렸군요. 그럼 오늘 밤 시끄러운 무대에서 제 기타 톤을 어느 쪽으로 잡아 볼까요?',
          choices: [
            { label: '“앰프를 살짝 밀어 배음이 찌그러지는 거친 톤으로 뚫고 나가요”', next: '__sparkle_errand_err_c1_guitarist_a' },
            { label: '“가스펠처럼 리듬을 쨍하게 끊어 쳐서 박자 윤곽을 살려요”', next: '__sparkle_errand_err_c1_guitarist_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '우와, 방금 살짝 올려 쳐 봤는데 줄이 살짝 찢어지면서 소리가 벽을 뚫고 나가네요! 불량이 아니라 새 무기였구나! 오늘 밤 무대가 기대돼요!' },
          { speaker: '세리', portrait: 'seri', text: '(기타 케이스에 코를 톡 대며 고개를 끄덕인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(현장의 음량 문제를 해결하려다 태어난 찌그러진 소리가 록의 첫 씨앗이 됐구나!)' }
        ],
        b: [
          { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '맞아요! 소리를 길게 끌면 잡음이랑 섞이는데, 가스펠 리듬처럼 쨍하게 끊어 치니 단번에 귀에 꽂히네요! 블루스랑 가스펠의 경계를 깨 봐야겠어요!' },
          { speaker: '세리', portrait: 'seri', text: '(신난 듯 꼬리를 두 번 탁탁 친다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(시끄러운 무대를 이기는 건 무작정 큰 볼륨이 아니라 어택과 리듬의 명료함이구나.)' }
        ]
      }
    },
    {
      id: 'err_c2_lil',
      archiveId: 'arc_c2_armstrong_ad',
      sceneId: 'harbor_d02',
      targetSceneId: 'c2_pier_club',
      targetNpcId: 'npc_c2_lil',
      targetInteractableId: 'c2r_lil',
      triggerFlag: 'c2_memo',
      targetName: '릴 하딘 (부두 클럽)',
      targetX: 420, targetY: 600,
      pickupRel: [0.38, 0.56],
      itemName: '1928 오케이 레코드 광고 교정지',
      searchHint: '푸른 항구 중앙 부두 앞 길가에서 찾아보자!',
      pickupHint: '선착장 재즈 클럽의 릴 하딘에게 오케이 레코드 광고 교정지를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C2] 릴 하딘의 오케이 레코드 광고 교정지를 찾아 작곡가 크레딧과 편곡자의 역할을 함께 지켰다.',
      requestDialogue: [
        { speaker: '릴 하딘 ✎', portrait: 'npc', text: '큰일이에요! 인쇄소로 넘길 「1928 오케이 레코드 광고 교정지」가 바닷바람에 부두 앞 길가로 날아가 버렸어요. 거기 내 작곡 크레딧이 제대로 적혔는지 꼭 확인해야 하거든요!' },
        { speaker: '세리', portrait: 'seri', text: '(부두 쪽 바닷바람 냄새를 맡으며 종이 냄새를 추적한다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(항구 부두 앞 길가에서 바람에 날린 1928 오케이 레코드 광고 교정지를 주워 릴 하딘 씨에게 건넨다.)' },
        {
          speaker: '릴 하딘 ✎', portrait: 'npc',
          text: '휴, 다행히 물에 안 빠졌네요! 고마워요. 보세요— 루이 이름은 대문짝만하게 넣으면서 편곡자 칸은 자꾸 빼먹으려 하잖아요. 다음 녹음 크레딧과 리허설에선 어떤 원칙을 세워 두면 좋을까요?',
          choices: [
            { label: '“작곡·편곡자 이름을 음반과 프로그램 맨 앞에 분명히 적어요”', next: '__sparkle_errand_err_c2_lil_a' },
            { label: '“피아노 편곡 뼈대를 먼저 들려주고 루이의 솔로가 돋보이게 해요”', next: '__sparkle_errand_err_c2_lil_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '릴 하딘 ✎', portrait: 'npc', text: '정확해요! 반주하는 손이라고 내 곡이 아닌 건 아니니까요. 오늘 당장 인쇄소에 전화해서 내 이름 한 글자도 안 빠지게 못 박아 둘게요!' },
          { speaker: '세리', portrait: 'seri', text: '(릴 하딘의 악보 끝을 바라보며 반짝반짝 눈을 빛낸다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(내 음악과 크레딧을 스스로 당당히 지키는 태도… 데뷔할 때 절대 잊지 말아야지.)' }
        ],
        b: [
          { speaker: '릴 하딘 ✎', portrait: 'npc', text: '맞아요, 즉흥 솔로가 하늘 끝까지 날아오르려면 바닥을 받치는 피아노 편곡이 단단해야 하거든요. 그 구조가 들리면 듣는 사람도 편곡자의 손을 자연스레 기억하게 되죠!' },
          { speaker: '세리', portrait: 'seri', text: '(피아노 페달 옆에서 조용히 꼬리를 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(화려한 솔로 뒤에는 늘 치밀하게 설계된 편곡의 뼈대가 받치고 있구나.)' }
        ]
      }
    },
    {
      id: 'err_c3_sonny',
      archiveId: 'arc_c3_ella',
      sceneId: 'ny_street_1959',
      targetSceneId: 'ny_street_1959',
      targetNpcId: 'npc_sonny_bridge',
      targetInteractableId: 'c3_bridge_sonny',
      triggerFlag: 'c3_metSonny',
      targetName: '소니 롤린스',
      targetX: 3250, targetY: 1180,
      pickupRel: [0.62, 0.72],
      itemName: '엘라 피츠제럴드 스캣 채보 악보',
      searchHint: '1959 뉴욕 남동쪽 클럽 골목 길가에서 찾아보자!',
      pickupHint: '다리 위의 소니 롤린스에게 엘라의 스캣 채보 악보를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C3] 소니 롤린스의 숨 가쁜 솔로 호흡 문제를 엘라 피츠제럴드의 스캣 채보로 함께 풀어냈다.',
      requestDialogue: [
        { speaker: '소니 롤린스 ✎', portrait: 'npc', text: '다리 위에서 혼자 불다 보니 자꾸 음표만 많아지고 호흡이 가빠지네요. 엘라 피츠제럴드가 스캣으로 숨 쉬는 지점을 받아 적어 둔 악보를 남동쪽 클럽 골목에 두고 왔는데, 좀 가져다줄래요?' },
        { speaker: '세리', portrait: 'seri', text: '(다리 아래 클럽 골목 쪽을 향해 귀를 쫑긋 세운다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(클럽 골목에서 찾은 엘라 피츠제럴드의 스캣 채보 악보를 소니 롤린스 씨에게 건넨다.)' },
        {
          speaker: '소니 롤린스 ✎', portrait: 'npc',
          text: '오, 바로 이 대목이에요! 엘라 씨는 색소폰보다도 더 기막히게 숨을 끊어 쉬죠. 방금 내가 다리 위에서 막혔던 솔로 구절, 엘라의 감각으로 어떻게 바꿔 불어 볼까요?',
          choices: [
            { label: '“기교 음표를 반으로 줄이고 사람 숨결처럼 쉼표를 넣어요”', next: '__sparkle_errand_err_c3_sonny_a' },
            { label: '“짧은 두 음절 리듬을 반복하며 음색 변화로 스윙을 만들어요”', next: '__sparkle_errand_err_c3_sonny_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '소니 롤린스 ✎', portrait: 'npc', text: '(실제로 쉼표를 넣고 한 구절을 길게 불어 본다.) …아, 지하철 굉음 사이로 음이 훅 뚫고 나가네요! 채워 넣는 게 아니라 비워야 진짜 호흡이 들리는구나!' },
          { speaker: '세리', portrait: 'seri', text: '(강물 너머를 바라보며 조용히 앉는다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(악기 연주도 결국 ‘노래하는 호흡’을 닮을 때 가장 설득력이 생기는구나.)' }
        ],
        b: [
          { speaker: '소니 롤린스 ✎', portrait: 'npc', text: '하하, “두바-다바”처럼 짧은 음절 모티브를 리듬만 바꿔 굴리니까 손가락보다 리듬이 먼저 춤을 추네요! 오늘 다리 연습은 완전히 풀렸어요!' },
          { speaker: '세리', portrait: 'seri', text: '(강바람에 귀를 펄럭이며 꼬리를 흔든다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(복잡한 스케일보다 짧은 음절 리듬 모티브 하나가 훨씬 강한 스윙을 만든다!)' }
        ]
      }
    },
    {
      id: 'err_c4_stevie',
      archiveId: 'arc_c4_clavinet',
      sceneId: 'market_c4',
      targetSceneId: 'market_c4',
      targetNpcId: 'npc_c4_stevie',
      targetInteractableId: 'c4_stevie',
      triggerFlag: 'c4_metStevie',
      targetName: '스티비 원더',
      targetX: 2320, targetY: 680,
      pickupRel: [0.70, 0.58],
      itemName: '클라비넷 D6 조율·픽업 세팅 메모',
      searchHint: '리듬의 시장 동쪽 시장 골목에서 찾아보자!',
      pickupHint: '스티비 원더에게 클라비넷 D6 조율 메모를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C4] 스티비 원더의 클라비넷 D6 세팅 메모를 찾아 주고, 펑크 건반의 타격감과 다중 레이어링 원리를 배웠다.',
      requestDialogue: [
        { speaker: '스티비 원더 ✎', portrait: 'npc', text: '방금 리허설하는데 클라비넷 D6 고음부가 자꾸 둔탁하게 울리네요! 어제 픽업 스위치랑 조율값을 적어 둔 메모를 동쪽 시장 골목 수리점에 두고 왔는데, 좀 가져다 읽어 주실래요?' },
        { speaker: '세리', portrait: 'seri', text: '(시장 동쪽 골목을 향해 앞발을 톡톡 구른다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(동쪽 시장 골목에서 찾은 클라비넷 D6 조율·픽업 세팅 메모를 스티비 원더 씨에게 또박또박 읽어 드린다.)' },
        {
          speaker: '스티비 원더 ✎', portrait: 'npc',
          text: '아하! 픽업 스위치가 브릴리언트(Brilliant)에서 빠져 있었군요! 덕분에 금속 현 때리는 쫀득한 타격감이 확 돌아왔어요. 이 소리로 새 펑크 리프를 녹음한다면 어느 쪽이 더 신날까요?',
          choices: [
            { label: '“16비트 스타카토로 끊어 쳐서 타악기 같은 그루브를 밀어요”', next: '__sparkle_errand_err_c4_stevie_a' },
            { label: '“서로 다른 리듬 패턴으로 서너 트랙을 겹쳐 입체 밴드를 만들어요”', next: '__sparkle_errand_err_c4_stevie_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '스티비 원더 ✎', portrait: 'npc', text: '바로 그거예요! 건반을 화음 악기가 아니라 드럼처럼 툭툭 끊어 치니까 베이스랑 맞물려 어깨가 절로 들썩이죠? 오늘 녹음 끝내주겠는데요!' },
          { speaker: '세리', portrait: 'seri', text: '(16비트 리듬에 맞춰 앞발을 톡톡 구른다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(건반도 연주 방식과 음색에 따라 멜로디 악기에서 퍼커션 리듬 악기로 변신하는구나!)' }
        ],
        b: [
          { speaker: '스티비 원더 ✎', portrait: 'npc', text: '하하, 딱 내 스타일을 꿰뚫어 보셨네요! 한 트랙은 저음 리프, 다른 트랙은 엇박 응답으로 여섯 겹쯤 쌓으면 건반 하나로도 거대한 펑크 밴드가 춤을 추거든요!' },
          { speaker: '세리', portrait: 'seri', text: '(신나서 꼬리를 빙글빙글 돌린다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(같은 악기라도 음역과 리듬 역할을 나눠 겹치면 겹치지 않고 입체감이 커진다!)' }
        ]
      }
    },
    {
      id: 'err_c5_carole',
      archiveId: 'arc_c5_zanzibar',
      sceneId: 'wind_c5',
      targetSceneId: 'wind_c5',
      targetNpcId: 'npc_c5_carole',
      targetInteractableId: 'c5_carole',
      triggerFlag: 'c5_metCarole',
      targetName: '캐럴 킹',
      targetX: 960, targetY: 1380,
      pickupRel: [0.34, 0.42],
      itemName: '작은 커피하우스 첫 솔로 무대 사진',
      searchHint: '바람의 언덕 왼쪽 오두막·커피하우스 근처에서 찾아보자!',
      pickupHint: '캐럴 킹에게 커피하우스 라이브 사진을 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C5] 캐럴 킹의 첫 솔로 무대 사진을 찾아 주며, 무대 울렁증을 이기는 솔직한 호흡의 힘을 배웠다.',
      requestDialogue: [
        { speaker: '캐럴 킹 ✎', portrait: 'npc', text: '사실 오늘 저녁 처음 제 이름으로 무대에 서려니 손이 자꾸 떨려요… 예전 왼쪽 언덕 커피하우스에서 처음 관객 바로 앞에서 노래했을 때 찍은 사진을 챙겨 오면 용기가 날 것 같은데, 가는 길에 봐 주실래요?' },
        { speaker: '세리', portrait: 'seri', text: '(왼쪽 언덕길을 향해 따뜻하게 꼬리를 살랑인다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(언덕길 커피하우스 앞에서 찾은 첫 솔로 무대 사진을 캐럴 킹 씨에게 건넨다.)' },
        {
          speaker: '캐럴 킹 ✎', portrait: 'npc',
          text: '아… 이 작은 무대 사진 보니까 그날 관객들 눈빛이 다시 떠올라요. 고마워요. 무대 위에서 떨릴 때, 오늘 첫 곡을 어떻게 열어 가면 좋을까요?',
          choices: [
            { label: '“완벽한 기교보다 피아노 첫 코드에 숨을 싣고 말을 건네듯 시작해요”', next: '__sparkle_errand_err_c5_carole_a' },
            { label: '“브릴 빌딩 시절 몸에 밴 탄탄한 곡 구조를 믿고 담담히 밀어가요”', next: '__sparkle_errand_err_c5_carole_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '캐럴 킹 ✎', portrait: 'npc', text: '맞아요… 관객들은 화려한 가수가 아니라 자기 하루를 솔직하게 들려주는 친구를 만나러 온 거니까요. 이제 손이 덜 떨려요!' },
          { speaker: '세리', portrait: 'seri', text: '({player}의 손등에 코를 살며시 댄다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(데뷔 무대에서 떨릴 때 나도 완벽함보다 “앞사람에게 말을 건네는 호흡”을 떠올려야지.)' }
        ],
        b: [
          { speaker: '캐럴 킹 ✎', portrait: 'npc', text: '그렇죠! 매일 작은 방 업라이트 피아노 앞에서 다져 온 코드 진행과 멜로디는 절대 나를 배신하지 않아요. 내 곡을 믿고 앉아 볼게요!' },
          { speaker: '세리', portrait: 'seri', text: '(따뜻한 미소에 꼬리를 살랑인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(매일 써 내려간 연습의 시간이 결국 무대 위에서 나를 지켜 주는 가장 든든한 버팀목이구나.)' }
        ]
      }
    },
    {
      id: 'err_c6_beatles',
      archiveId: 'arc_c6_moog',
      sceneId: 'electric_c6',
      targetSceneId: 'electric_c6',
      targetNpcId: 'npc_c6_beatles',
      targetInteractableId: 'c6_beatles',
      triggerFlag: 'c6_metBeatles',
      targetName: '빌리 프레스턴 & 비틀스',
      targetX: 1620, targetY: 840,
      pickupRel: [0.74, 0.48],
      itemName: '무그 신스 케이블 패치 기록표',
      searchHint: '전기의 거리 동쪽 전자 공방 근처에서 찾아보자!',
      pickupHint: '골목 녹음실의 빌리 프레스턴에게 무그 신스 패치 표를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C6] 빌리 프레스턴의 무그 패치 기록표를 찾아 세션을 살리고, 록 밴드 편성에 아날로그 신스를 섞는 법을 익혔다.',
      requestDialogue: [
        { speaker: '빌리 프레스턴 ✎', portrait: 'npc', text: '잠깐, 큰일 났어요! 어제 기가 막힌 신스 음색을 뽑아 놨는데 청소하다가 케이블이 다 뽑혀 버렸어요! 동쪽 전자 공방에 두고 온 「무그 신스 케이블 패치 기록표」를 안 찾으면 녹음을 처음부터 다시 해야 해요!' },
        { speaker: '세리', portrait: 'seri', text: '(동쪽 거리를 향해 귀를 쫑긋 세운다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(동쪽 전자 공방 근처에서 찾은 무그 신시사이저 패치 기록표를 빌리 프레스턴 씨에게 건넨다.)' },
        {
          speaker: '빌리 프레스턴 ✎', portrait: 'npc',
          text: '오, 살았다! 저장 버튼이 없어서 이 종이 없으면 똑같은 소리를 평생 못 찾거든요! 자, 방금 케이블 복구한 따뜻한 아날로그 신스를 거친 록 밴드 사운드 어디에 얹어 볼까요?',
          choices: [
            { label: '“기타랑 안 겹치게 높은 음역대 선율로 얹어 새 공간을 열어요”', next: '__sparkle_errand_err_c6_beatles_a' },
            { label: '“후렴 아래에 따뜻한 저음 패드로 깔아 밴드 울림을 감싸요”', next: '__sparkle_errand_err_c6_beatles_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '빌리 프레스턴 ✎', portrait: 'npc', text: '우와, 거친 일렉 기타 위로 부드러운 아날로그 신스 선율이 딱 뜨니까 곡 전체가 미래로 열린 느낌이에요! 오늘 세션 대박 나겠는데요?' },
          { speaker: '세리', portrait: 'seri', text: '(녹음실 문 앞에서 신나게 한 바퀴 돈다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(서로 다른 질감의 악기를 겹치지 않는 음역대에 배치할 때 새로운 장르 사운드가 열리는구나!)' }
        ],
        b: [
          { speaker: '빌리 프레스턴 ✎', portrait: 'npc', text: '오, 아래에서 오르간처럼 따뜻하게 감싸 주니까 드럼이랑 기타의 거친 모서리가 훨씬 풍성하게 이어지네요! 역시 귀가 남다르세요!' },
          { speaker: '세리', portrait: 'seri', text: '(복잡한 선 그림을 보고 고개를 갸웃하며 꼬리를 흔든다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(전자 악기도 차갑기만 한 게 아니라 어쿠스틱 밴드를 묶어 주는 따뜻한 접착제가 될 수 있구나.)' }
        ]
      }
    },
    {
      id: 'err_c7_tubby',
      archiveId: 'arc_c7_78global',
      sceneId: 'global_c7',
      targetSceneId: 'global_c7',
      targetNpcId: 'npc_c7_tubby',
      targetInteractableId: 'c7_tubby',
      triggerFlag: 'c7_metTubby',
      targetName: '킹 터비',
      targetX: 3120, targetY: 1480,
      pickupRel: [0.64, 0.72],
      itemName: '콩고 룸바 78 RPM 셸락 판',
      searchHint: '세계의 광장 아래쪽 항구 노점 근처에서 찾아보자!',
      pickupHint: '킹 터비에게 콩고 룸바 78 RPM 판을 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C7] 킹 터비에게 콩고 룸바 78 RPM 판을 구해 주고, 교차 리듬 위에 덥 믹싱을 적용하는 실험을 함께했다.',
      requestDialogue: [
        { speaker: '킹 터비 ✎', portrait: 'npc', text: '오늘 밤 새로운 덥(Dub) 실험을 하나 해 보고 싶어요. 쿠바 리듬이 아프리카로 건너가 피어난 「콩고 룸바 78 RPM 판」이 아래쪽 항구 노점에 들어왔다는데, 그 기타 리프에 내 콘솔 에코를 얹어 보고 싶거든요!' },
        { speaker: '세리', portrait: 'seri', text: '(아래쪽 항구 노점 방향을 향해 킁킁거린다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(항구 노점에서 구한 콩고 룸바 78 RPM 판을 킹 터비 씨의 믹싱 데크 옆에 조심스레 올려 둔다.)' },
        {
          speaker: '킹 터비 ✎', portrait: 'npc',
          text: '오, 바로 이 판이에요! 바닷길을 돌고 돌아 섞인 경쾌한 기타 리듬이 살아 있네요. 이 판을 지금 콘솔에 올려서 덥으로 재해석한다면 어디에 포인트를 둘까요?',
          choices: [
            { label: '“경쾌한 기타 리프만 남기고 보컬을 빼서 리듬의 뼈대를 드러내요”', next: '__sparkle_errand_err_c7_tubby_a' },
            { label: '“느린 레게 베이스 위에 이 빠른 기타 쪼개기를 대비시켜요”', next: '__sparkle_errand_err_c7_tubby_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '킹 터비 ✎', portrait: 'npc', text: '크으, 보컬을 싹 빼니까 쿠바랑 아프리카 리듬이 얽힌 기타 줄이 눈앞에 확 튀어나오네요! 엔지니어가 콘솔로 곡을 새로 작곡하는 기분이 바로 이거예요!' },
          { speaker: '세리', portrait: 'seri', text: '(메아리 소리에 귀를 쫑긋 세운다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(기존 곡에서 요소를 빼내고 다시 조합하는 ‘리믹스’ 자체가 하나의 창작이구나!)' }
        ],
        b: [
          { speaker: '킹 터비 ✎', portrait: 'npc', text: '오! 절반 속도의 묵직한 베이스 위로 경쾌한 기타가 춤추니까 묘하게 몸이 끌리는 최면 그루브가 됐어요! 음악은 바다를 건너 섞일수록 더 넓어지네요!' },
          { speaker: '세리', portrait: 'seri', text: '(바닷바람을 맡으며 꼬리를 흔든다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(서로 다른 속도의 리듬 층(하프타임 베이스 + 빠른 상부 리프)을 겹치면 엄청난 입체감이 생긴다!)' }
        ]
      }
    },
    {
      id: 'err_c8_donna',
      archiveId: 'arc_c8_dx7',
      sceneId: 'light_c8',
      targetSceneId: 'light_c8',
      targetNpcId: 'npc_c8_donna',
      targetInteractableId: 'c8_donna',
      triggerFlag: 'c8_metWendy',
      targetName: '도나 서머',
      targetX: 2940, targetY: 1240,
      pickupRel: [0.68, 0.50],
      itemName: '디지털 FM 건반 음색 카드',
      searchHint: '빛의 거리 동쪽 네온 아케이드 근처에서 찾아보자!',
      pickupHint: '야간 데크의 도나 서머에게 디지털 건반 음색 카드를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C8] 도나 서머에게 디지털 FM 음색 카드를 전해 주고, 두툼한 아날로그 신스와 맑은 디지털 음색의 배합을 테스트했다.',
      requestDialogue: [
        { speaker: '도나 서머 ✎', portrait: 'npc', text: '지금 작업 중인 밤거리 신스곡이 아날로그 베이스만으로 채웠더니 고음부가 좀 답답하네요. 동쪽 네온 아케이드에 유리알처럼 맑은 「디지털 FM 건반 음색 카드」가 왔다던데, 가져다주시면 바로 얹어 보고 싶어요!' },
        { speaker: '세리', portrait: 'seri', text: '(반짝이는 동쪽 네온 거리를 바라보며 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(네온 아케이드에서 받아 온 디지털 FM 건반 음색 카드를 도나 서머 씨에게 전해 드린다.)' },
        {
          speaker: '도나 서머 ✎', portrait: 'npc',
          text: '우와, 꽂자마자 유리종처럼 투명한 고음이 터져 나오네요! 두툼한 아날로그 베이스랑 섞을 때 이 맑은 디지털 소리를 어떻게 쓰면 제일 멋질까요?',
          choices: [
            { label: '“후렴 첫 박마다 종소리처럼 짧게 얹어 반짝이는 포인트를 줘요”', next: '__sparkle_errand_err_c8_donna_a' },
            { label: '“아날로그가 비워 둔 고음역에 아르페지오로 깔아 밤공기를 살려요”', next: '__sparkle_errand_err_c8_donna_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '도나 서머 ✎', portrait: 'npc', text: '오! 묵직한 아날로그 펄스 위로 후렴 첫 박마다 반짝하고 터지니까 네온사인이 켜지는 것 같아요! 답답하던 믹스가 단숨에 트였어요!' },
          { speaker: '세리', portrait: 'seri', text: '(네온 불빛 아래에서 리듬에 맞춰 꼬리를 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(따뜻하고 두툼한 아날로그와 맑고 날카로운 디지털을 대비시키면 곡의 입체감이 배가 되는구나!)' }
        ],
        b: [
          { speaker: '도나 서머 ✎', portrait: 'npc', text: '세상에, 위쪽 빈 공간이 반짝이는 별빛처럼 채워지면서 내 목소리랑도 전혀 안 부딪히네요! 아날로그와 디지털이 이렇게 잘 어울릴 줄이야!' },
          { speaker: '세리', portrait: 'seri', text: '(반짝이는 네온을 올려다보며 눈을 깜빡인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(신스 편곡도 오케스트레이션처럼 따뜻한 저·중음과 맑은 고음의 질감을 나눠 배치해야 하는구나.)' }
        ]
      }
    },
    {
      id: 'err_c9_herc',
      archiveId: 'arc_c9_sl1200',
      sceneId: 'hiphop_c9',
      targetSceneId: 'hiphop_c9',
      targetNpcId: 'npc_c9_herc',
      targetInteractableId: 'c9_herc',
      triggerFlag: 'c9_metHerc',
      targetName: 'DJ 쿨 허크',
      targetX: 1120, targetY: 580,
      pickupRel: [0.56, 0.78],
      itemName: '테크닉스 SL-1200 구동 사양서',
      searchHint: '비트의 거리 아래쪽 블록 파티 광장에서 찾아보자!',
      pickupHint: 'DJ 쿨 허크에게 테크닉스 SL-1200 사양서를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C9] DJ 쿨 허크와 다이렉트 드라이브 턴테이블의 즉각적인 토크가 어떻게 턴테이블을 새 악기로 바꿨는지 확인했다.',
      requestDialogue: [
        { speaker: 'DJ 쿨 허크 ✎', portrait: 'npc', text: '지금 쓰는 벨트식 턴테이블은 손으로 판을 잡았다 놓으면 제 속도로 돌아오는 데 반 박자씩 밀려서 브레이크가 자꾸 어긋나요! 광장 아래에 새로 나온 「테크닉스 SL-1200 사양서」가 있다던데, 모터 힘을 좀 확인해 봐 줄래요?' },
        { speaker: '세리', portrait: 'seri', text: '(광장 아래쪽을 향해 신나게 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(블록 파티 광장에서 챙긴 테크닉스 SL-1200 사양서를 쿨 허크 씨에게 보여 드린다.)' },
        {
          speaker: 'DJ 쿨 허크 ✎', portrait: 'npc',
          text: '오! 벨트 없이 모터가 판을 직접 돌리는 다이렉트 드라이브! 손으로 판을 잡았다 놔도 0.7초 만에 제 속도가 나온대요! 이 정밀한 턴테이블 두 대로 파티를 뒤집는다면 어떤 기술부터 써 볼까요?',
          choices: [
            { label: '“가장 신나는 10초 드럼 브레이크만 양쪽 판으로 끝없이 이어 붙여요”', next: '__sparkle_errand_err_c9_herc_a' },
            { label: '“손끝으로 판을 앞뒤로 밀어 타악기 같은 스크래치 리듬을 넣어요”', next: '__sparkle_errand_err_c9_herc_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: 'DJ 쿨 허크 ✎', portrait: 'npc', text: '바로 그거야! 이제 반 박자 밀릴 걱정 없이 10초짜리 드럼 브레이크를 10분짜리 춤판으로 늘릴 수 있겠어! 브롱크스 밤이 훨씬 길어지겠는데!' },
          { speaker: '세리', portrait: 'seri', text: '(비트에 맞춰 고개를 까딱까딱 흔든다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(장비의 작은 물리적 혁신 하나가 힙합이라는 거대한 새 음악 문법을 열어젖혔구나!)' }
        ],
        b: [
          { speaker: 'DJ 쿨 허크 ✎', portrait: 'npc', text: '하하, 턴테이블을 그냥 음악 트는 기계가 아니라 손끝으로 연주하는 진짜 악기로 써 버리는 거지! 가진 게 적어도 상상력이 새 악기를 만드는 거야!' },
          { speaker: '세리', portrait: 'seri', text: '(앞발로 바닥을 톡톡 두드리며 호응한다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(이미 존재하는 소리라도 다루는 방식에 따라 완전히 새로운 악기가 될 수 있구나.)' }
        ]
      }
    },
    {
      id: 'err_c10_mj',
      archiveId: 'arc_c10_cd',
      sceneId: 'pop_c10',
      targetSceneId: 'pop_c10',
      targetNpcId: 'npc_c10_mj',
      targetInteractableId: 'c10_mj_quincy',
      triggerFlag: 'c10_metPrince',
      targetName: '마이클 잭슨 & 퀸시',
      targetX: 3120, targetY: 1380,
      pickupRel: [0.38, 0.64],
      itemName: '1982 신형 콤팩트 디스크(CD) 테스트 판',
      searchHint: '팝의 광장 왼쪽 레코드 타워 앞 광장에서 찾아보자!',
      pickupHint: '마이클 잭슨에게 신형 콤팩트 디스크(CD) 테스트 판을 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · C10] 마이클 잭슨·퀸시와 1982 CD 테스트 판을 청음하며, 매체 변화에 따른 다이내믹과 전주 2초 설계의 중요성을 배웠다.',
      requestDialogue: [
        { speaker: '마이클 잭슨 ✎', portrait: 'npc', text: '퀸시랑 다음 앨범 마스터링을 놓고 토론 중이에요. 바늘 잡음이 아예 없는 새 은빛 디스크, 「1982 콤팩트 디스크(CD) 테스트 판」이 왼쪽 레코드 타워 앞에 도착했다는데, 가져다주시면 바로 비교 청음해 보고 싶어요!' },
        { speaker: '세리', portrait: 'seri', text: '(왼쪽 광장 쪽을 향해 눈을 반짝인다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '(레코드 타워 앞에서 받아 온 1982년 콤팩트 디스크 테스트 판을 마이클 잭슨 씨에게 건넨다.)' },
        {
          speaker: '마이클 잭슨 ✎', portrait: 'npc',
          text: '우와… 잡음이 0이니까 내가 숨 들이쉬는 소리랑 손가락 튕기는 소리까지 현미경처럼 다 들려요! 이렇게 선명한 새 시대의 음반에선 믹싱할 때 무엇을 최우선으로 다듬어야 할까요?',
          choices: [
            { label: '“작은 숨소리와 큰 드럼 사이의 넓은 다이내믹 대비를 살려요”', next: '__sparkle_errand_err_c10_mj_a' },
            { label: '“전주 2초만 들어도 심장이 뛰는 킥·스네어 타격감을 칼같이 잡아요”', next: '__sparkle_errand_err_c10_mj_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '마이클 잭슨 ✎', portrait: 'npc', text: '정확해요! 잡음 바닥이 내려간 덕분에 속삭이는 호흡부터 폭발하는 코러스까지 엄청난 대비를 담을 수 있게 됐어요. 퀸시랑 밤새 믹스를 다시 다듬어야겠는데요!' },
          { speaker: '세리', portrait: 'seri', text: '(무대 불빛 아래서 당당하게 앞발을 든다. ✨)' },
          { speaker: '{player}', portrait: 'heroine', text: '(재생 매체의 다이내믹 레인지가 넓어질수록 작은 숨결의 디테일이 곡의 품격을 가른다!)' }
        ],
        b: [
          { speaker: '마이클 잭슨 ✎', portrait: 'npc', text: '바로 그거예요! 아무리 첨단 디지털 장비가 나와도, 전주 2초에 듣는 사람 어깨를 움직이게 만드는 그루브와 진심이 없으면 소용없죠! 내 데뷔곡도 꼭 그렇게 열어요!' },
          { speaker: '세리', portrait: 'seri', text: '(신난 듯 꼬리를 빠르게 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(전주 2초의 강렬한 시그니처 리듬 — 내 데뷔곡 「안녕, 파랑」의 인트로도 확실히 세워야지!)' }
        ]
      }
    },
    {
      id: 'err_x1_ravi',
      archiveId: 'arc_x1_cbgb',
      sceneId: 'echo_x1',
      targetSceneId: 'echo_x1',
      targetNpcId: 'npc_x1_ravi',
      targetInteractableId: 'x1_ravi',
      triggerFlag: 'x1_studied',
      targetName: '라비 샹카르',
      targetX: 1120, targetY: 880,
      pickupRel: [0.68, 0.62],
      itemName: '뉴욕 CBGB 작은 클럽 라이브 사진',
      searchHint: '메아리의 언덕 오른쪽 승강장 앞 길가에서 찾아보자!',
      pickupHint: '라비 샹카르에게 뉴욕 CBGB 라이브 사진을 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · X1] 라비 샹카르와 뉴욕 작은 클럽 라이브 사진을 보며, 작은 무대의 진정성과 국경을 넘는 음악적 소통을 배웠다.',
      requestDialogue: [
        { speaker: '라비 샹카르 ✎', portrait: 'npc', text: '아까 만난 젊은 여행객이 뉴욕의 아주 비좁은 지하 클럽에서도 인도 살롱 연주회 못지않은 뜨거운 진심이 터져 나온다고 하더군요. 오른쪽 승강장 앞 벤치에 두고 간 「뉴욕 CBGB 라이브 사진」을 꼭 한 번 보고 싶습니다.' },
        { speaker: '세리', portrait: 'seri', text: '(오른쪽 승강장 앞을 향해 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(승강장 앞에서 찾은 뉴욕 CBGB 클럽 라이브 사진을 라비 샹카르 씨에게 보여 드린다.)' },
        {
          speaker: '라비 샹카르 ✎', portrait: 'npc',
          text: '오, 이 비좁은 공간에 꽉 찬 눈빛들 좀 보세요! 인도 고전 살롱이나 뉴욕의 지하 클럽이나 닮은 점이 참 많네요. 당신이 보기에 이 작은 무대를 특별하게 만드는 힘은 무엇 같나요?',
          choices: [
            { label: '“관객 숨소리가 바로 앞에서 들려서 거짓 없이 솔직해진다는 점이요”', next: '__sparkle_errand_err_x1_ravi_a' },
            { label: '“주류 유행 눈치 보지 않고 낯선 소리끼리 과감히 섞을 수 있다는 점이요”', next: '__sparkle_errand_err_x1_ravi_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '라비 샹카르 ✎', portrait: 'npc', text: '맞습니다. 큰 극장의 화려한 조명보다, 바로 앞 한 사람의 눈을 보고 켜는 현 하나가 훨씬 정직하죠. 당신의 첫 데뷔 무대도 그 진심으로 가득 채우시길 바랍니다.' },
          { speaker: '세리', portrait: 'seri', text: '(시타르 울림에 귀를 기울이며 고개를 끄덕인다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(무대의 크기가 아니라, 바로 앞 한 사람에게 닿는 솔직함이 음악을 크게 만드는구나.)' }
        ],
        b: [
          { speaker: '라비 샹카르 ✎', portrait: 'npc', text: '훌륭한 통찰이에요. 서로의 뿌리를 존중하며 귀를 열면, 혼자서는 평생 떠올리지 못했을 새 울림이 태어납니다. 국경은 지도 위에만 있지 소리 위엔 없으니까요.' },
          { speaker: '세리', portrait: 'seri', text: '(따뜻한 눈빛으로 꼬리를 살랑인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(열린 귀로 낯선 음악 문법을 받아들이는 태도가 내 작곡 스펙트럼을 넓혀 줄 거야.)' }
        ]
      }
    },
    {
      id: 'err_x2_ymo',
      archiveId: 'arc_x2_walkman_seoul',
      sceneId: 'eastasia_x2',
      targetSceneId: 'eastasia_x2',
      targetNpcId: 'npc_x2_ymo',
      targetInteractableId: 'x2_ymo',
      triggerFlag: 'x2_studied',
      targetName: '사카모토 류이치 & YMO',
      targetX: 3080, targetY: 520,
      pickupRel: [0.36, 0.72],
      itemName: '서울 밤거리의 자작곡 스케치 악보',
      searchHint: '동아시아의 거리 왼쪽 아래 LP 바 앞 골목에서 찾아보자!',
      pickupHint: '사카모토 류이치 & YMO에게 서울 자작곡 악보를 전해 주자!',
      rewardNote: '[✨ 에피소드 완료 · X2] 사카모토 류이치 & YMO와 서울 밤거리 자작곡 스케치를 함께 보며, 동아시아 특유의 여백과 언어를 현대 팝으로 풀어내는 감각을 완성했다.',
      requestDialogue: [
        { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', text: '아까 한국에서 온 젊은 뮤지션이 들려주려던 「서울 밤거리의 자작곡 스케치 악보」를 왼쪽 아래 LP 바 앞 골목에서 흘렸다고 하네요. 우리도 다음 투어 편곡에 영감을 얻고 싶어서 꼭 찾아 보고 싶어요!' },
        { speaker: '세리', portrait: 'seri', text: '(LP 바 앞 골목을 향해 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'behind_the_mask', text: '(LP 바 골목에서 찾은 서울 밤거리의 자작곡 스케치 악보를 사카모토 류이치 씨에게 보여 드린다.)' },
        {
          speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc',
          text: '오, 찾아 주셨네요! 선율이 참 담백하고 밤공기 같은 여백이 살아 있어요. 이 스케치를 우리 YMO처럼 신스·드럼 머신으로 편곡한다면, 동아시아만의 색깔을 어디에 담는 게 좋을까요?',
          choices: [
            { label: '“서양 팝을 복제하지 말고 우리말의 호흡과 억양을 선율 중심에 둬요”', next: '__sparkle_errand_err_x2_ymo_a' },
            { label: '“기계 비트 속에 여백을 남겨 밤거리의 서정적인 울림이 숨 쉬게 해요”', next: '__sparkle_errand_err_x2_ymo_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', text: '정확해요! 서양 팝을 그대로 베끼면 늘 2등이 되지만, 우리가 어릴 때부터 숨 쉬며 자란 말의 억양을 리듬 위에 얹으면 세상에 하나뿐인 새 팝이 태어나죠.' },
          { speaker: '세리', portrait: 'seri', text: '(따뜻한 여운에 꼬리를 천천히 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(내 언어와 내 호흡으로 쓰는 노래… 이제 정말 내 이름으로 데뷔할 준비가 끝났어!)' }
        ],
        b: [
          { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', text: '멋진 감각이에요. 신시사이저와 드럼 머신은 결국 붓일 뿐이죠. 그 붓으로 동아시아 밤거리의 여백을 그려 낼 때 전 세계 사람들이 오히려 가장 신선하게 반응하더라고요.' },
          { speaker: '세리', portrait: 'seri', text: '({player}의 발밑에 기분 좋게 기대어 앉는다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(어떤 시대의 장비든 결국 그 안에 내 풍경과 여백을 담아낼 때 진짜 내 음악이 되는구나.)' }
        ]
      }
    }
  ];

  // =========================================================================
  // 3. 스토리 진행 시 자동 기록되는 대화·역사 사료 매핑 (바닥 반짝임 X)
  // =========================================================================
  const STORY_AUTO_UNLOCKS = {
    c1_bessie1:    ['arc_c1_horn', 'arc_c1_bessie'],
    c1_bigmama1:   ['arc_c1_chess', 'arc_c7_sun_studio'],
    c2_named:      ['arc_c2_ellington', 'arc_c2_preservation'],
    c2_listened:   ['arc_c2_billie', 'arc_c2_shure55'],
    c3_metSonny:   ['arc_c3_bridge'],
    c3_metJim:     ['arc_jim_hall_sheet', 'arc_c3_lespaul'],
    c3_doorOpen:   ['arc_c3_miles', 'arc_c3_hammond', 'arc_rehearsal_reel'],
    c4_gotErrand:  ['arc_c4_motown'],
    c4_metOtis:    ['arc_c4_stax'],
    c4_doorOpen:   ['arc_c4_pbass', 'arc_c4_apollo'],
    c5_metCarole:  ['arc_c5_brill'],
    c5_metWoody:   ['arc_c1_guthrie'],
    c5_doorOpen:   ['arc_c5_tape_craft', 'arc_c5_wurlitzer'],
    c6_metBeatles: ['arc_p6_cavern', 'arc_c6_strat', 'arc_c6_hendrix'],
    c6_doorOpen:   ['arc_c6_theremin', 'arc_c6_woodstock'],
    c7_metTubby:   ['arc_c7_armstrong_world'],
    c7_doorOpen:   ['arc_c7_hidden_reel'],
    c8_metDelia:   ['arc_c8_linndrum'],
    c8_doorOpen:   ['arc_c8_walkman', 'arc_c8_fairlight'],
    c9_metHerc:    ['arc_c9_sedgwick'],
    c9_metDilla:   ['arc_c9_mpc3000'],
    c9_doorOpen:   ['arc_c9_tr808', 'arc_c9_tb303'],
    c10_doorOpen:  ['arc_c10_console', 'arc_c10_studio_daw'],
    x1_studied:    ['arc_x1_strat_shoegaze', 'arc_x1_diy_tape'],
    x2_studied:    ['arc_x2_808_ymo', 'arc_x2_hidden_cafe']
  };

  const wikiCache = {};

  function getItems() {
    return Array.isArray(window.HISTORY_ARCHIVE) ? window.HISTORY_ARCHIVE : [];
  }

  function getArtists() {
    return Array.isArray(window.GAME_ARTISTS_408) ? window.GAME_ARTISTS_408 : [];
  }

  function getErrandByArchiveId(archiveId) {
    return SPARKLE_ERRANDS.find((e) => e.archiveId === archiveId) || null;
  }

  function isFound(game, id) {
    if (!game || !game.flags) return false;
    return !!(game.flags['arch_' + id] || game.flags['artarch_' + id]);
  }

  function countFound(game) {
    const items = getItems();
    let n = 0;
    for (const it of items) {
      if (game && game.flags && game.flags['arch_' + it.id]) n++;
    }
    return { found: n, total: items.length };
  }

  function countArtistArchives(game) {
    const list = getArtists();
    let n = 0;
    if (game && game.flags) {
      for (const a of list) {
        if (game.flags['artarch_' + a.id]) n++;
      }
    }
    return { found: n, total: list.length };
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================================
  // 아티스트 위치 & 부탁 유물 위치 실시간 계산 (HD 리포지셔닝 100% 연동)
  // =========================================================================
  function resolveErrandTargetPos(sc, er) {
    if (!sc || !er) return { x: er ? er.targetX : 0, y: er ? er.targetY : 0 };
    if (er.targetNpcId && Array.isArray(sc.npcs)) {
      const npc = sc.npcs.find((n) => n && n.id === er.targetNpcId);
      if (npc && Number.isFinite(npc.x) && Number.isFinite(npc.y)) {
        return { x: npc.x, y: npc.y };
      }
    }
    if (er.targetInteractableId && Array.isArray(sc.interactables)) {
      const it = sc.interactables.find((o) => o && o.id === er.targetInteractableId);
      if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) {
        return { x: it.x, y: it.y };
      }
    }
    return { x: er.targetX, y: er.targetY };
  }

  function resolveErrandPickupPos(sc, er, item) {
    if (sc && er && Array.isArray(er.pickupRel) && er.pickupRel.length === 2 && sc.worldWidth && sc.worldHeight) {
      return {
        x: Math.round(sc.worldWidth * er.pickupRel[0]),
        y: Math.round(sc.worldHeight * er.pickupRel[1])
      };
    }
    return { x: item ? item.x : 0, y: item ? item.y : 0 };
  }

  // =========================================================================
  // 부탁 퀘스트 상태 조회 · 부탁 시작 · 완료 처리
  // =========================================================================
  function getErrandStage(game, er) {
    const f = (game && game.flags) || {};
    if (f['err_done_' + er.id]) return 'done';
    if (f['arch_' + er.archiveId]) return 'deliver';
    if (f['err_req_' + er.id]) return 'search';
    if (!er.triggerFlag || f[er.triggerFlag]) return 'ready_to_ask';
    return 'locked';
  }

  function getActiveSearchingErrandsHere(game) {
    if (!game || !game.currentScene) return [];
    const scId = game.currentScene.id;
    return SPARKLE_ERRANDS.filter((er) => er.sceneId === scId && getErrandStage(game, er) === 'search');
  }

  function getDeliverableErrandsHere(game) {
    if (!game || !game.currentScene) return [];
    const scId = game.currentScene.id;
    return SPARKLE_ERRANDS.filter((er) => er.targetSceneId === scId && getErrandStage(game, er) === 'deliver');
  }

  function getReadyToAskErrandsHere(game) {
    if (!game || !game.currentScene) return [];
    const scId = game.currentScene.id;
    return SPARKLE_ERRANDS.filter((er) => er.targetSceneId === scId && getErrandStage(game, er) === 'ready_to_ask');
  }

  function startErrandRequest(game, er) {
    if (!game || !er) return;
    if (!game.flags) game.flags = {};
    if (game.flags['err_req_' + er.id] || game.flags['err_done_' + er.id]) return;

    game.flags['err_req_' + er.id] = true;
    game.flags['err_req_offered_' + er.id] = true;

    if (typeof game.startDialogue === 'function' && Array.isArray(er.requestDialogue)) {
      const dlgId = '__sparkle_errand_req_' + er.id;
      if (!window.GAME_DIALOGUES) window.GAME_DIALOGUES = {};
      window.GAME_DIALOGUES[dlgId] = er.requestDialogue;
      game.startDialogue(dlgId);
    }
    if (typeof game.showToast === 'function') {
      game.showToast(`🔍 ${er.targetName}의 부탁: 「${er.itemName}」 찾아오기`);
    }
    setTimeout(() => updateTopBanner(game), 200);
  }

  function completeSparkleErrand(game, er) {
    if (!game || !er) return;
    if (!game.flags) game.flags = {};
    if (game.flags['err_done_' + er.id]) return;

    game.flags['err_done_' + er.id] = true;
    game.flags['err_req_' + er.id] = true;
    try {
      if (window.gameSynth && typeof window.gameSynth.playPortalChime === 'function') {
        window.gameSynth.playPortalChime();
      }
    } catch (e) {}
    if (typeof game.addNote === 'function') game.addNote(er.rewardNote);
    if (typeof game.setSeriBubble === 'function') game.setSeriBubble('🐾 전달 완료! ✨', 3.0);

    if (typeof game.startDialogue === 'function' && Array.isArray(er.dialogue)) {
      const dlgId = '__sparkle_errand_' + er.id;
      if (!window.GAME_DIALOGUES) window.GAME_DIALOGUES = {};
      window.GAME_DIALOGUES[dlgId] = er.dialogue;
      if (er.branches && typeof er.branches === 'object') {
        Object.entries(er.branches).forEach(([k, lines]) => {
          if (Array.isArray(lines)) window.GAME_DIALOGUES[dlgId + '_' + k] = lines;
        });
      }
      game.startDialogue(dlgId);
    } else if (typeof game.showToast === 'function') {
      game.showToast(`✨ ${er.targetName}에게 "${er.itemName}" 전달 완료!`);
    }
    setTimeout(() => updateTopBanner(game), 200);
  }

  function syncStoryAutoUnlocks(game) {
    if (!game || !game.flags) return;
    const items = getItems();
    for (const [flagName, archIds] of Object.entries(STORY_AUTO_UNLOCKS)) {
      if (!game.flags[flagName]) continue;
      for (const aid of archIds) {
        if (!game.flags['arch_' + aid]) {
          game.flags['arch_' + aid] = true;
          const it = items.find((x) => x.id === aid);
          if (it && typeof game.addNote === 'function') {
            game.addNote(`[📚 역사 사료 기록] ${it.title}${it.year ? ` (${it.year})` : ''}`);
          }
        }
      }
    }
  }

  function checkAutoTriggerErrandRequest(game) {
    if (!game || !game.currentScene || !game.flags || game.dialogueState || game.synthOpen) return;
    const scId = game.currentScene.id;
    const candidate = SPARKLE_ERRANDS.find((er) =>
      er.targetSceneId === scId &&
      er.triggerFlag &&
      game.flags[er.triggerFlag] &&
      !game.flags['err_req_' + er.id] &&
      !game.flags['err_req_offered_' + er.id] &&
      !game.flags['err_done_' + er.id]
    );
    if (candidate) {
      startErrandRequest(game, candidate);
    }
  }

  // =========================================================================
  // 상단 슬림 배너: 오직 진행 중인 아티스트 부탁 퀘스트만 표시!
  // =========================================================================
  function updateTopBanner(game) {
    const banner = document.getElementById('ha-surprise-banner');
    if (!banner) return;
    if (!game || !game.currentScene || game.dialogueState || game.synthOpen) {
      banner.classList.remove('show');
      return;
    }
    const ts = document.getElementById('title-screen');
    if (ts && ts.style.display !== 'none') {
      banner.classList.remove('show');
      return;
    }

    const scId = game.currentScene.id;
    // 1순위: 찾아서 전달하러 가는 중
    const deliver = SPARKLE_ERRANDS.find((er) =>
      (er.targetSceneId === scId || er.sceneId === scId) &&
      getErrandStage(game, er) === 'deliver'
    );
    if (deliver) {
      banner.innerHTML = `
        <span class="ha-sm-tag">📦 부탁 전달</span>
        <span class="ha-sm-title">${escHtml(deliver.targetName)}에게 「${escHtml(deliver.itemName)}」 전해주기</span>
      `;
      banner.dataset.mode = 'errand';
      banner.classList.add('show');
      return;
    }

    // 2순위: 아티스트에게 부탁받아 찾는 중
    const search = SPARKLE_ERRANDS.find((er) =>
      (er.sceneId === scId || er.targetSceneId === scId) &&
      getErrandStage(game, er) === 'search'
    );
    if (search) {
      banner.innerHTML = `
        <span class="ha-sm-tag">🔍 ${escHtml(search.targetName)}의 부탁</span>
        <span class="ha-sm-title">「${escHtml(search.itemName)}」 찾기 · ${escHtml(search.searchHint)}</span>
      `;
      banner.dataset.mode = 'search';
      banner.classList.add('show');
      return;
    }

    banner.classList.remove('show');
  }

  function markFound(game, item, opts = {}) {
    if (!game || !item) return false;
    if (!game.flags) game.flags = {};
    const key = item.isArtist ? ('artarch_' + item.artistId) : ('arch_' + item.id);
    const first = !game.flags[key];
    game.flags[key] = true;
    if (first) {
      const sym = SYMBOL_META[item.visualType] || { icon: '🖼️' };
      const linkedErrand = !item.isArtist ? getErrandByArchiveId(item.id) : null;
      if (linkedErrand) game.flags['err_req_' + linkedErrand.id] = true;

      if (!opts.silent) {
        try {
          if (window.gameSynth && typeof window.gameSynth.playSeriPawNote === 'function') {
            window.gameSynth.playSeriPawNote();
          }
        } catch (e) {}
      }
      if (typeof game.addNote === 'function') {
        game.addNote(`[${sym.icon} 역사 사료] ${item.title}${item.year ? ` (${item.year})` : ''}`);
      }
      if (linkedErrand && !game.flags['err_done_' + linkedErrand.id]) {
        if (typeof game.setSeriBubble === 'function') game.setSeriBubble(`🐾 ${linkedErrand.targetName}한테 가자!`, 3.2);
        if (typeof game.showToast === 'function') game.showToast(`📦 찾았다! ${linkedErrand.targetName}에게 「${linkedErrand.itemName}」 전해 주자`);
      } else if (!opts.silent) {
        if (typeof game.setSeriBubble === 'function') game.setSeriBubble('🐾 보물함에 기록됐어!', 2.4);
        if (typeof game.showToast === 'function') game.showToast(`${sym.icon} 역사 사료 기록! "${item.title}"`);
      }
    }
    setTimeout(() => updateTopBanner(game), 140);
    return first;
  }

  // =========================================================================
  // 4. 408명 아티스트 아카이브 변환 (도감·대화·보물함용)
  // =========================================================================
  function inferArtistVisual(a, idx) {
    const txt = `${a.kind || ''} ${a.trait || ''} ${a.work || ''} ${a.line || ''}`.toLowerCase();
    if (txt.includes('기타') || txt.includes('guitar') || txt.includes('블루스') || txt.includes('록')) return idx % 3 === 0 ? 'pick' : 'guitar';
    if (txt.includes('피아노') || txt.includes('건반') || txt.includes('신스') || txt.includes('오르간')) return 'keys';
    if (txt.includes('작곡') || txt.includes('작사') || txt.includes('송라이터') || txt.includes('가사')) return idx % 2 === 0 ? 'pencil' : 'sheet';
    if (txt.includes('색소폰') || txt.includes('트럼펫') || txt.includes('혼') || txt.includes('재즈')) return idx % 2 === 0 ? 'horn' : 'vinyl';
    if (txt.includes('프로듀서') || txt.includes('엔지니어') || txt.includes('dj') || txt.includes('비트')) return idx % 2 === 0 ? 'machine' : 'vinyl';
    return ['frame', 'ring', 'sheet', 'vinyl', 'pick', 'pencil'][idx % 6];
  }

  let _cachedArtistItems = null;
  function getArtistArchiveItems() {
    if (_cachedArtistItems) return _cachedArtistItems;
    const list = getArtists();
    const curatedItems = getItems();
    _cachedArtistItems = list.map((a, idx) => {
      const ch = String(a.chapter || 'C1').split(' ')[0];
      const visualType = inferArtistVisual(a, idx);
      const sym = SYMBOL_META[visualType] || SYMBOL_META.frame;
      const workClean = String(a.work || '').replace(/^R\d+\s*·\s*/i, '');
      const recMatch = (String(a.work || '').match(/^(R\d+)/i) || [])[1] || null;
      const primarySources = (Array.isArray(a.sources) ? a.sources : []).filter(
        (s) => s && s.url && !String(s.url).includes('chatgpt.com')
      );
      const nmLower = String(a.name || '').trim().toLowerCase();
      const matchedCurated = nmLower.length >= 2 ? curatedItems.find((it) => {
        if (!it || !it.wikiFile) return false;
        const t = `${it.title || ''} ${it.subtitle || ''} ${it.searchQuery || ''}`.toLowerCase();
        const kws = Array.isArray(it.keywords) ? it.keywords.map((k) => String(k || '').toLowerCase()) : [];
        return t.includes(nmLower) || kws.some((k) => k.length >= 3 && (nmLower.includes(k) || k.includes(nmLower)));
      }) : null;

      return {
        id: 'art_' + a.id,
        artistId: a.id,
        isArtist: true,
        chapter: ch,
        mode: 'exhibit',
        visualType,
        year: a.era || ch,
        era: `${ch} · ${a.city || '음악사 현장'}`,
        title: `${a.name} · ${sym.label}`,
        subtitle: `${a.kind || '아티스트'} · ${workClean ? `대표작 〈${workClean}〉` : a.era}`,
        wikiFile: matchedCurated ? matchedCurated.wikiFile : '',
        wikiArtistQuery: a.name,
        searchQuery: `${a.name} ${workClean}`,
        imageCredit: matchedCurated && matchedCurated.imageCredit
          ? matchedCurated.imageCredit
          : `${a.name} · Wikipedia / Wikimedia Commons 아카이브`,
        story: a.line
          ? `${a.name} (${a.era || ch}) — "${a.line}"\n${a.trait ? `특징: ${a.trait}` : ''}`
          : `${a.name} (${a.era || ch}) — ${a.trait || '대중음악사의 중요한 흐름을 남긴 아티스트.'}`,
        trivia: primarySources.length
          ? `공식 사료(${primarySources[0].sourceType || '아카이브'}): ${primarySources[0].evidence || a.work}`
          : (workClean ? `대표작 〈${workClean}〉을 통해 당시 사운드의 결을 직접 들어볼 수 있어.` : ''),
        recordId: recMatch,
        primarySources
      };
    });
    return _cachedArtistItems;
  }

  async function fetchArtistWikiPhoto(artistName) {
    if (!artistName) return null;
    if (wikiCache[artistName] !== undefined) return wikiCache[artistName];
    try {
      let res = await fetch(wikiRestEn(artistName));
      if (!res.ok) res = await fetch(wikiRestKo(artistName));
      if (!res.ok) { wikiCache[artistName] = null; return null; }
      const data = await res.json();
      const thumb = (data.originalimage && data.originalimage.source) || (data.thumbnail && data.thumbnail.source) || null;
      const out = {
        img: thumb,
        pageUrl: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || ''
      };
      wikiCache[artistName] = out;
      return out;
    } catch (e) {
      wikiCache[artistName] = null;
      return null;
    }
  }

  // =========================================================================
  // 스타일 주입
  // =========================================================================
  function injectStyles() {
    if (document.getElementById('history-archive-style')) return;
    const style = document.createElement('style');
    style.id = 'history-archive-style';
    style.textContent = `
      #ha-surprise-banner {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 62px);
        left: 50%; transform: translateX(-50%) translateY(-10px);
        z-index: 4200;
        display: flex; align-items: center; gap: 7px;
        padding: 5px 12px; border-radius: 999px;
        background: rgba(24, 20, 34, 0.68);
        backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
        border: 1px solid rgba(255, 224, 155, 0.44);
        color: #fff6e2; font-size: 11.5px; font-weight: 600;
        cursor: pointer; opacity: 0; pointer-events: none;
        transition: opacity 0.25s ease, transform 0.25s ease;
        max-width: 90vw; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      #ha-surprise-banner.show {
        opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0);
      }
      .ha-sm-tag { color: #ffd77a; font-weight: 800; flex-shrink: 0; }
      .ha-sm-title { overflow: hidden; text-overflow: ellipsis; }

      .ha-modal-backdrop {
        position: fixed; inset: 0; z-index: 12000;
        background: rgba(15, 12, 24, 0.72);
        backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center;
        padding: 14px;
      }
      .ha-modal-backdrop.open { display: flex; }
      .ha-card {
        width: min(640px, 95vw); max-height: 90vh;
        overflow-y: auto; -webkit-overflow-scrolling: touch;
        background: linear-gradient(160deg, #fffdf8 0%, #f6efe2 100%);
        color: #2b221a;
        border: 1.5px solid rgba(186, 152, 98, 0.55);
        border-radius: 18px;
        box-shadow: 0 22px 56px rgba(10, 8, 18, 0.55);
        padding: 18px 18px 20px;
        font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .ha-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
      .ha-badges { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .ha-badge {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 3px 9px; border-radius: 999px;
        font-size: 11px; font-weight: 700;
        border: 1px solid rgba(110, 86, 52, 0.22);
        background: rgba(255, 255, 255, 0.78); color: #473624;
      }
      .ha-close {
        flex-shrink: 0; border: 1px solid rgba(110, 86, 52, 0.28);
        background: #fff; color: #3a2b1d; border-radius: 999px;
        padding: 5px 12px; font-size: 12px; font-weight: 700; cursor: pointer;
      }
      .ha-title { font-family: 'Gowun Batang', serif; font-size: 19px; font-weight: 700; color: #231911; line-height: 1.35; margin: 2px 0 4px; }
      .ha-sub { font-size: 12.5px; color: #705841; margin-bottom: 12px; line-height: 1.45; }
      .ha-photo-wrap {
        position: relative; border-radius: 12px; overflow: hidden;
        background: #221c18; border: 1px solid rgba(150, 120, 76, 0.38);
        margin-bottom: 12px; min-height: 180px;
        display: flex; align-items: center; justify-content: center;
      }
      .ha-photo-wrap img { width: 100%; max-height: 310px; object-fit: contain; display: block; background: #1b1613; }
      .ha-photo-credit {
        position: absolute; right: 8px; bottom: 8px;
        background: rgba(16, 13, 10, 0.72); color: #efe3cc;
        font-size: 10px; padding: 3px 7px; border-radius: 6px;
      }
      .ha-photo-fallback { padding: 28px 18px; text-align: center; color: #eadbc2; }
      .ha-story {
        font-size: 13.5px; line-height: 1.72; color: #2e241b;
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid rgba(186, 152, 98, 0.28);
        border-radius: 12px; padding: 12px 14px; margin-bottom: 10px;
        white-space: pre-line;
      }
      .ha-trivia {
        font-size: 12.5px; line-height: 1.62; color: #4d3b27;
        background: rgba(245, 224, 174, 0.34);
        border-left: 3px solid #d49b38;
        border-radius: 0 10px 10px 0; padding: 9px 12px; margin-bottom: 11px;
      }
      .ha-errand-box {
        font-size: 12.5px; line-height: 1.55; color: #362552;
        background: rgba(156, 122, 232, 0.14);
        border-left: 3px solid #8a63d8;
        border-radius: 0 10px 10px 0; padding: 9px 12px; margin-bottom: 12px;
      }
      .ha-actions { display: flex; flex-wrap: wrap; gap: 7px; }
      .ha-btn {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 7px 12px; border-radius: 999px; font-size: 12px; font-weight: 700;
        text-decoration: none; cursor: pointer;
        border: 1px solid rgba(110, 86, 52, 0.28);
        background: #fff; color: #36281c;
      }
      .ha-btn.primary {
        background: linear-gradient(135deg, #f3c46b 0%, #e5a342 100%);
        border-color: #c98624; color: #261909;
      }

      .hv-card { width: min(860px, 96vw); }
      .hv-progress-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
      .hv-stat {
        flex: 1 1 180px; background: rgba(255,255,255,0.82);
        border: 1px solid rgba(176,144,96,0.34); border-radius: 12px; padding: 9px 12px;
      }
      .hv-stat-label { font-size: 11px; color: #7a624a; font-weight: 600; }
      .hv-stat-val { font-size: 16px; font-weight: 800; color: #2a1f14; margin-top: 2px; }
      .hv-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
      .hv-tab {
        padding: 6px 11px; border-radius: 999px; font-size: 12px; font-weight: 700;
        border: 1px solid rgba(130, 102, 66, 0.28); background: rgba(255,255,255,0.75);
        color: #4f3d2b; cursor: pointer;
      }
      .hv-tab.active { background: #3b2c4e; color: #fff6e5; border-color: #3b2c4e; }
      .hv-search-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; align-items: center; }
      .hv-search {
        flex: 1 1 200px; padding: 7px 12px; border-radius: 999px;
        border: 1px solid rgba(130,102,66,0.35); background: #fff; font-size: 12.5px; color: #2b221a; outline: none;
      }
      .hv-select {
        padding: 7px 10px; border-radius: 999px;
        border: 1px solid rgba(130,102,66,0.35); background: #fff; font-size: 12px; color: #2b221a;
      }
      .hv-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
      .hv-item {
        background: rgba(255,255,255,0.86); border: 1.2px solid rgba(176, 144, 96, 0.35);
        border-radius: 12px; padding: 10px 11px; display: flex; flex-direction: column; gap: 5px;
      }
      .hv-item.found { border-color: rgba(212, 155, 56, 0.72); background: #fffdf7; }
      .hv-item-top { display: flex; justify-content: space-between; align-items: center; font-size: 11px; }
      .hv-item-title { font-size: 13px; font-weight: 700; color: #251c14; line-height: 1.35; }
      .hv-item-meta { font-size: 11px; color: #7c644b; line-height: 1.4; }
      .hv-item-hint {
        font-size: 11.5px; color: #5b446c; background: rgba(156, 122, 232, 0.11);
        border-radius: 8px; padding: 6px 8px; line-height: 1.45;
      }

      .ha-dlg-btn {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 700; cursor: pointer;
        border: 1px solid rgba(156, 122, 232, 0.55);
        background: rgba(246, 240, 255, 0.94); color: #432b6d;
      }
      .ha-codex-box {
        margin-top: 12px; padding: 11px 12px; border-radius: 12px;
        background: rgba(255, 250, 240, 0.10); border: 1px solid rgba(255, 217, 142, 0.35);
      }
      .ha-codex-title {
        font-size: 12.5px; font-weight: 700; color: #ffd98e; margin-bottom: 7px;
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .ha-codex-links { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      .ha-codex-link {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 600;
        text-decoration: none; cursor: pointer;
        background: rgba(255, 255, 255, 0.12); color: #fff4dd;
        border: 1px solid rgba(255, 224, 160, 0.34);
      }
      .ha-codex-collect {
        padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;
        cursor: pointer; border: 1px solid #f5b841;
        background: rgba(245, 184, 65, 0.22); color: #ffe7a8;
      }
      .ha-codex-collect.done { background: #f5b841; color: #241807; }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 5. 모달 & 상단 배너 UI
  // =========================================================================
  function ensureUI() {
    if (!document.getElementById('ha-surprise-banner')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'ha-surprise-banner';
      b.addEventListener('click', () => openArchiveVaultModal('here'));
      document.body.appendChild(b);
    }
    if (!document.getElementById('history-archive-modal')) {
      const m = document.createElement('div');
      m.id = 'history-archive-modal';
      m.className = 'ha-modal-backdrop';
      m.innerHTML = `<div class="ha-card" id="history-archive-card"></div>`;
      m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
      document.body.appendChild(m);
    }
    if (!document.getElementById('archive-vault-modal')) {
      const v = document.createElement('div');
      v.id = 'archive-vault-modal';
      v.className = 'ha-modal-backdrop';
      v.innerHTML = `<div class="ha-card hv-card" id="archive-vault-card"></div>`;
      v.addEventListener('click', (e) => { if (e.target === v) v.classList.remove('open'); });
      document.body.appendChild(v);
    }
  }

  function openArchiveItemModal(item, options = {}) {
    if (!item) return;
    ensureUI();
    const game = window.gameInstance;
    if (options.collect !== false && game) markFound(game, item);

    const linkedErrand = !item.isArtist ? getErrandByArchiveId(item.id) : null;
    const modeInfo = linkedErrand
      ? { icon: '📦', label: '아티스트 부탁', color: '#8a63d8', bg: 'rgba(156, 122, 232, 0.16)' }
      : { icon: '💬', label: '대화·역사 사료', color: '#58b4d1', bg: 'rgba(88, 180, 209, 0.16)' };
    const symInfo = SYMBOL_META[item.visualType] || { icon: '📚', label: '역사 자료' };
    const isLocalImg = !!item.localImg;
    const imgUrl = isLocalImg ? item.localImg : (item.wikiFile ? wmImg(item.wikiFile) : '');
    const imgPage = (!isLocalImg && item.wikiFile) ? wmPage(item.wikiFile) : '';
    const q = item.searchQuery || item.title;
    const linkedRec = item.recordId && Array.isArray(window.GAME_RECORDS)
      ? window.GAME_RECORDS.find((r) => r.id === item.recordId)
      : null;
    const primarySources = Array.isArray(item.primarySources) ? item.primarySources : [];
    const errandDone = linkedErrand && game && game.flags && game.flags['err_done_' + linkedErrand.id];

    const card = document.getElementById('history-archive-card');
    card.innerHTML = `
      <div class="ha-top">
        <div class="ha-badges">
          <span class="ha-badge" style="background:${modeInfo.bg};border-color:${modeInfo.color}">${modeInfo.icon} ${modeInfo.label}</span>
          <span class="ha-badge">${symInfo.icon} ${symInfo.label}</span>
          <span class="ha-badge">📅 ${escHtml(item.year)}</span>
          <span class="ha-badge">${escHtml(item.era)}</span>
        </div>
        <button type="button" class="ha-close" id="ha-close-btn">닫기 ✕</button>
      </div>
      <div class="ha-title">${escHtml(item.title)}</div>
      <div class="ha-sub">${escHtml(item.subtitle)}</div>
      <div class="ha-photo-wrap" id="ha-photo-wrap"${isLocalImg ? ' style="background:radial-gradient(circle at 50% 45%,#3c2f24 0%,#211a14 100%);padding:16px"' : ''}>
        ${imgUrl
          ? `<img id="ha-real-img" src="${imgUrl}" alt="${escHtml(item.title)}" loading="eager" referrerpolicy="no-referrer"${isLocalImg ? ' style="background:transparent;max-height:230px"' : ''} />`
          : `<div class="ha-photo-fallback" id="ha-photo-placeholder"><div style="font-size:30px;margin-bottom:6px">${symInfo.icon}</div><div style="font-size:12.5px;opacity:0.86">${escHtml(item.wikiArtistQuery || item.title)} 아카이브 사진 확인 중…</div></div>`
        }
        <div class="ha-photo-credit" id="ha-photo-credit">${escHtml(item.imageCredit || 'Wikimedia Commons Archive')}</div>
      </div>
      <div class="ha-story">${escHtml(item.story)}</div>
      ${item.trivia ? `<div class="ha-trivia">💡 <b>사료 · 비하인드</b> · ${escHtml(item.trivia)}</div>` : ''}
      ${linkedErrand ? `
        <div class="ha-errand-box">
          ${errandDone
            ? `✅ <b>전달 완료:</b> ${escHtml(linkedErrand.targetName)}에게 「${escHtml(linkedErrand.itemName)}」을(를) 전해 주었어!`
            : `📦 <b>전달하러 가자!</b> ${escHtml(linkedErrand.pickupHint)} (<b>${escHtml(linkedErrand.targetName)}</b> 옆 반짝임에서 <b>[E]</b> 또는 탭!)`
          }
        </div>
      ` : ''}
      <div class="ha-actions" id="ha-actions-row">
        ${linkedRec ? `<button type="button" class="ha-btn primary" id="ha-play-rec-btn">🎧 원곡 듣기 · ${escHtml(linkedRec.title)}</button>` : ''}
        ${primarySources.map((s) => `<a class="ha-btn" href="${escHtml(s.url)}" target="_blank" rel="noopener">🏛️ ${escHtml(s.sourceType || '공식 사료')}</a>`).join('')}
        ${imgPage && !item.isArtist ? `<a class="ha-btn" href="${imgPage}" target="_blank" rel="noopener">🖼️ Wikimedia 원본 사진</a>` : ''}
        <a class="ha-btn" href="${wmSearch(q)}" target="_blank" rel="noopener">📷 관련 역사 사진 더 보기</a>
      </div>
    `;

    const bindImgError = (el) => {
      if (!el) return;
      el.addEventListener('error', () => {
        const wrap = card.querySelector('#ha-photo-wrap');
        if (!wrap) return;
        wrap.innerHTML = `
          <div class="ha-photo-fallback">
            <div style="font-size:36px;margin-bottom:6px">${symInfo.icon}</div>
            <div style="font-weight:700;font-size:14px;margin-bottom:4px">${escHtml(item.title)}</div>
            <div style="font-size:11.5px;opacity:0.8">실제 아카이브 사진은 아래 버튼에서 바로 확인할 수 있어.</div>
          </div>
        `;
      });
    };
    bindImgError(card.querySelector('#ha-real-img'));

    if (item.wikiArtistQuery) {
      fetchArtistWikiPhoto(item.wikiArtistQuery).then((wk) => {
        const modal = document.getElementById('history-archive-modal');
        if (!modal || !modal.classList.contains('open')) return;
        const wrap = card.querySelector('#ha-photo-wrap');
        let liveImg = card.querySelector('#ha-real-img');
        const credit = card.querySelector('#ha-photo-credit');
        if (wk && wk.img) {
          if (!liveImg && wrap) {
            const ph = wrap.querySelector('#ha-photo-placeholder');
            if (ph) ph.remove();
            liveImg = document.createElement('img');
            liveImg.id = 'ha-real-img';
            liveImg.alt = item.title;
            liveImg.referrerPolicy = 'no-referrer';
            bindImgError(liveImg);
            wrap.insertBefore(liveImg, credit || null);
          }
          if (liveImg) liveImg.src = wk.img;
          if (credit) credit.textContent = `Wikipedia / Wikimedia Commons · ${item.wikiArtistQuery}`;
        } else if (!liveImg && wrap) {
          const ph = wrap.querySelector('#ha-photo-placeholder');
          if (ph) ph.innerHTML = `<div style="font-size:34px;margin-bottom:6px">${symInfo.icon}</div><div style="font-weight:700;font-size:14px;margin-bottom:4px">${escHtml(item.title)}</div><div style="font-size:11.5px;opacity:0.8">실제 아카이브 사진은 아래 버튼에서 바로 확인할 수 있어.</div>`;
        }
        if (!wk) return;
        const actions = card.querySelector('#ha-actions-row');
        if (wk.pageUrl && actions && !actions.querySelector('#ha-wiki-live-link')) {
          const a = document.createElement('a');
          a.id = 'ha-wiki-live-link';
          a.className = 'ha-btn';
          a.href = wk.pageUrl;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = '📖 Wikipedia 원문';
          actions.appendChild(a);
        }
      });
    }

    card.querySelector('#ha-close-btn').addEventListener('click', () => {
      document.getElementById('history-archive-modal').classList.remove('open');
    });

    const playBtn = card.querySelector('#ha-play-rec-btn');
    if (playBtn && linkedRec) {
      playBtn.addEventListener('click', () => {
        if (window.gameTurntable && typeof window.gameTurntable.playRecord === 'function') {
          const cue = linkedRec.cues && linkedRec.cues[0] ? linkedRec.cues[0].sec : 0;
          window.gameTurntable.playRecord(linkedRec, cue);
        }
      });
    }

    document.getElementById('history-archive-modal').classList.add('open');
  }

  // =========================================================================
  // 6. 🏛️ 역사 보물함 모달 (실제 스토리·아티스트 부탁 흐름에 맞춘 정확한 안내)
  // =========================================================================
  let currentVaultFilter = 'here';
  let currentArtistChapter = 'ALL';
  let currentArtistQuery = '';

  function buildItemHintText(game, it) {
    const er = getErrandByArchiveId(it.id);
    if (er) {
      const stage = getErrandStage(game, er);
      if (stage === 'search') return `🔍 ${er.targetName}의 부탁! ${er.searchHint}`;
      if (stage === 'deliver') return `📦 찾았다! ${er.targetName}에게 돌아가 「${er.itemName}」을(를) 전해 주자.`;
      if (stage === 'ready_to_ask') return `💬 ${er.targetName}에게 말을 걸어 찾아오기 부탁을 들어봐!`;
      return `💬 ${er.targetName}와(과) 스토리 대화를 나누면 찾아오기 부탁을 받을 수 있어.`;
    }
    return `💬 ${it.era}에서 아티스트들과 대화하면 보물함에 자연스럽게 기록돼.`;
  }

  function openArchiveVaultModal(initialFilter) {
    ensureUI();
    if (initialFilter) currentVaultFilter = initialFilter;
    const game = window.gameInstance;
    syncStoryAutoUnlocks(game);
    const items = getItems();
    const artistItems = getArtistArchiveItems();
    const stat = countFound(game);
    const artStat = countArtistArchives(game);
    const curSceneId = game && game.currentScene ? game.currentScene.id : '';
    const isArtistsTab = currentVaultFilter === 'artists408';

    const activeSearch = SPARKLE_ERRANDS.find((er) =>
      (er.sceneId === curSceneId || er.targetSceneId === curSceneId) && getErrandStage(game, er) === 'search'
    );
    const activeDeliver = SPARKLE_ERRANDS.find((er) =>
      (er.sceneId === curSceneId || er.targetSceneId === curSceneId) && getErrandStage(game, er) === 'deliver'
    );

    const errandIds = new Set(SPARKLE_ERRANDS.map((e) => e.archiveId));
    let filtered = [];
    if (!isArtistsTab) {
      filtered = items.filter((it) => {
        if (currentVaultFilter === 'here') return it.sceneId === curSceneId;
        if (currentVaultFilter === 'errands') return errandIds.has(it.id);
        if (currentVaultFilter === 'story') return !errandIds.has(it.id);
        return true;
      });
    } else {
      const q = currentArtistQuery.trim().toLowerCase();
      filtered = artistItems.filter((it) => {
        if (currentArtistChapter !== 'ALL' && it.chapter !== currentArtistChapter) return false;
        if (q && !`${it.title} ${it.subtitle} ${it.era} ${it.story}`.toLowerCase().includes(q)) return false;
        return true;
      });
    }

    const doneErrands = SPARKLE_ERRANDS.filter((er) => getErrandStage(game, er) === 'done').length;

    const card = document.getElementById('archive-vault-card');
    card.innerHTML = `
      <div class="ha-top">
        <div>
          <div class="ha-title" style="margin:0">🏛️ 대중음악사 보물함 & 아티스트 부탁</div>
          <div class="ha-sub" style="margin:3px 0 0">아티스트와 대화해 사료를 기록하고, 찾아달라는 부탁을 받으면 길가에서 찾아 전해 줘!</div>
        </div>
        <button type="button" class="ha-close" id="hv-close-btn">닫기 ✕</button>
      </div>
      ${activeDeliver ? `
        <div class="ha-errand-box" style="margin-bottom:10px">
          📦 <b>전달할 물건이 있어!</b> ${escHtml(activeDeliver.targetName)}에게 「${escHtml(activeDeliver.itemName)}」을(를) 전해 주자!
        </div>
      ` : (activeSearch ? `
        <div class="ha-errand-box" style="margin-bottom:10px">
          🔍 <b>${escHtml(activeSearch.targetName)}의 부탁:</b> 「${escHtml(activeSearch.itemName)}」 찾기<br/>
          ${escHtml(activeSearch.searchHint)}
        </div>
      ` : '')}
      <div class="hv-progress-row">
        <div class="hv-stat">
          <div class="hv-stat-label">아티스트 부탁 (찾아오기)</div>
          <div class="hv-stat-val">${doneErrands} / ${SPARKLE_ERRANDS.length} 완료</div>
        </div>
        <div class="hv-stat">
          <div class="hv-stat-label">시대 유물 · 대화 사료</div>
          <div class="hv-stat-val">${stat.found} / ${stat.total} 기록</div>
        </div>
        <div class="hv-stat">
          <div class="hv-stat-label">408 아티스트 실제 아카이브</div>
          <div class="hv-stat-val">${artStat.found} / ${artStat.total} 수집</div>
        </div>
      </div>
      <div class="hv-tabs">
        <button type="button" class="hv-tab ${currentVaultFilter === 'here' ? 'active' : ''}" data-f="here">📍 현재 장소 (${items.filter(i => i.sceneId === curSceneId).length})</button>
        <button type="button" class="hv-tab ${currentVaultFilter === 'errands' ? 'active' : ''}" data-f="errands">📦 아티스트 부탁 (${SPARKLE_ERRANDS.length})</button>
        <button type="button" class="hv-tab ${currentVaultFilter === 'story' ? 'active' : ''}" data-f="story">💬 대화·스토리 사료 (${items.length - SPARKLE_ERRANDS.length})</button>
        <button type="button" class="hv-tab ${currentVaultFilter === 'all' ? 'active' : ''}" data-f="all">전체 (${items.length})</button>
        <button type="button" class="hv-tab ${isArtistsTab ? 'active' : ''}" data-f="artists408">🎤 408 아티스트 (${artStat.found}/${artStat.total})</button>
      </div>
      ${isArtistsTab ? `
        <div class="hv-search-row">
          <input id="hv-art-search" class="hv-search" type="text" placeholder="아티스트 이름 · 대표곡 · 악기 검색..." value="${escHtml(currentArtistQuery)}" />
          <select id="hv-art-chapter" class="hv-select">
            <option value="ALL" ${currentArtistChapter === 'ALL' ? 'selected' : ''}>전체 시대 (408)</option>
            ${['P0','C1','C2','C3','C4','C5','C6','C7','C8','C9','C10','X1','X2'].map(c => `<option value="${c}" ${currentArtistChapter === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
      ` : ''}
      <div class="hv-grid">
        ${filtered.length === 0 ? `<div style="grid-column:1/-1;padding:24px;text-align:center;color:#7a624a;font-size:13px">이 장소에 해당하는 항목이 없어. 다른 탭을 확인해 봐!</div>` : filtered.slice(0, isArtistsTab ? 80 : 120).map((it) => {
          const found = isFound(game, it.isArtist ? it.artistId : it.id);
          const er = !it.isArtist ? getErrandByArchiveId(it.id) : null;
          const stage = er ? getErrandStage(game, er) : (found ? 'done' : 'locked');
          const sym = SYMBOL_META[it.visualType] || { icon: '📚', label: '자료' };
          const tagLabel = er ? `📦 ${er.targetName} 부탁` : `💬 대화 사료 · ${it.chapter}`;
          const tagColor = er ? '#7b52c9' : '#3a8aa6';
          const statusText = er
            ? (stage === 'done' ? '✓ 전달 완료' : (stage === 'deliver' ? '📦 전달 중' : (stage === 'search' ? '🔍 찾는 중' : '미수락')))
            : (found ? '✓ 기록됨' : '미기록');
          const statusColor = (stage === 'done' || found) ? '#2c7a4b' : (stage === 'search' || stage === 'deliver' ? '#7b52c9' : '#8a735b');

          return `
            <div class="hv-item ${found ? 'found' : ''}">
              <div class="hv-item-top">
                <span style="font-weight:700;color:${tagColor}">${escHtml(tagLabel)}</span>
                <span style="font-weight:700;color:${statusColor}">${statusText}</span>
              </div>
              <div class="hv-item-title">${(found || isArtistsTab || (er && stage !== 'locked')) ? escHtml(it.title) : `${sym.icon} ${escHtml(it.title)}`}</div>
              <div class="hv-item-meta">${escHtml(it.era)} · ${escHtml(it.year)}</div>
              ${(found || isArtistsTab)
                ? `<button type="button" class="ha-btn primary hv-open-btn" data-id="${it.id}" data-artist="${it.isArtist ? '1' : '0'}" style="margin-top:auto;justify-content:center">🖼️ 실제 사진·사료 보기</button>`
                : `<div class="hv-item-hint">${escHtml(buildItemHintText(game, it))}</div>`
              }
            </div>
          `;
        }).join('')}
      </div>
    `;

    card.querySelector('#hv-close-btn').addEventListener('click', () => {
      document.getElementById('archive-vault-modal').classList.remove('open');
    });
    card.querySelectorAll('.hv-tab').forEach((btn) => {
      btn.addEventListener('click', () => openArchiveVaultModal(btn.dataset.f));
    });

    const searchInput = card.querySelector('#hv-art-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        currentArtistQuery = e.target.value;
        openArchiveVaultModal('artists408');
        const reFocus = document.getElementById('hv-art-search');
        if (reFocus) { reFocus.focus(); reFocus.setSelectionRange(reFocus.value.length, reFocus.value.length); }
      });
    }
    const chSel = card.querySelector('#hv-art-chapter');
    if (chSel) {
      chSel.addEventListener('change', (e) => {
        currentArtistChapter = e.target.value;
        openArchiveVaultModal('artists408');
      });
    }
    card.querySelectorAll('.hv-open-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pool = btn.dataset.artist === '1' ? artistItems : items;
        const it = pool.find((x) => x.id === btn.dataset.id);
        if (it) openArchiveItemModal(it, { collect: !it.isArtist || isFound(game, it.artistId) });
      });
    });

    document.getElementById('archive-vault-modal').classList.add('open');
  }

  // =========================================================================
  // 7. 캔버스 렌더러:
  //    - 평소 맵에는 아무것도 그리지 않음!
  //    - 오직 아티스트가 찾아와 달라고 부탁한 유물 1개만 도로 위에 렌더링
  //    - 찾은 뒤에는 부탁한 아티스트 옆에 전달 반짝임만 렌더링
  // =========================================================================
  function drawAnimeStarlight(ctx, x, y, radius, alpha, tint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = 'screen';

    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 2.3);
    glow.addColorStop(0, `rgba(${tint}, ${alpha * 0.78})`);
    glow.addColorStop(0.45, `rgba(${tint}, ${alpha * 0.24})`);
    glow.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 250, 232, ${alpha * 0.94})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-radius * 1.2, 0); ctx.lineTo(radius * 1.2, 0);
    ctx.moveTo(0, -radius * 1.2); ctx.lineTo(0, radius * 1.2);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 252, 240, ${alpha})`;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.2, radius * 0.25), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawArchivePropsBehindChars(game, worldCtx) {
    if (!game || !game.currentScene) return;
    const sc = game.currentScene;
    const activeSearchErrands = getActiveSearchingErrandsHere(game);
    if (!activeSearchErrands.length) {
      game._activeArchiveItem = null;
      game._activeArchiveErrand = null;
      return;
    }

    const ctx = worldCtx || game.ctx;
    const now = performance.now() * 0.001;
    const isWide = sc.mode === 'wide-roam';
    const scale = isWide ? 1.2 : 0.95;
    const items = getItems();

    let nearestItem = null;
    let nearestErrand = null;
    let nearestDist = Infinity;

    for (const er of activeSearchErrands) {
      const it = items.find((x) => x.id === er.archiveId);
      if (!it) continue;
      const pos = resolveErrandPickupPos(sc, er, it);
      const dist = Math.hypot(pos.x - game.player.x, pos.y - game.player.y);
      const triggerR = isWide ? 165 : 135;

      if (dist < triggerR && dist < nearestDist) {
        nearestDist = dist;
        nearestItem = it;
        nearestErrand = er;
      }

      if (dist < 320 && game.seri && game.seri.bubbleTimer <= 0 && !game.dialogueState) {
        game.setSeriBubble('🐾 부탁받은 게 저기 반짝여!', 2.2);
      }

      const twinkle = 0.58 + 0.42 * Math.sin(now * 2.8);
      const propSpec = STORY_PROP_SPRITES[it.id];

      if (propSpec) {
        const img = getPropImage(propSpec.src);
        if (img) {
          const targetMax = propSpec.size * (isWide ? 1.0 : 0.86);
          const ratio = Math.min(targetMax / img.naturalWidth, targetMax / img.naturalHeight);
          const dw = img.naturalWidth * ratio;
          const dh = img.naturalHeight * ratio;

          ctx.save();
          const sh = ctx.createRadialGradient(pos.x, pos.y + 4, 2, pos.x, pos.y + 4, dw * 0.48);
          sh.addColorStop(0, 'rgba(34, 22, 12, 0.34)');
          sh.addColorStop(1, 'rgba(34, 22, 12, 0)');
          ctx.fillStyle = sh;
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y + 4, dw * 0.48, Math.max(8, dh * 0.16), 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.drawImage(img, pos.x - dw * 0.5, pos.y - dh * 0.84, dw, dh);
          ctx.restore();

          drawAnimeStarlight(ctx, pos.x + dw * 0.25, pos.y - dh * 0.62, 12 * scale, 0.92 * twinkle, '255, 224, 130');
          continue;
        }
      }

      // 은은한 바닥 링 + 금빛 4각 별빛 (아티스트가 부탁한 딱 1개의 유물)
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 130, ${0.55 * twinkle})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 6, 26 * scale, 10 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawAnimeStarlight(ctx, pos.x, pos.y - 8, 16 * scale, 0.95 * twinkle, '255, 222, 132');
    }

    game._activeArchiveItem = nearestItem;
    game._activeArchiveErrand = nearestErrand;
  }

  function drawArchiveOverlayOnTop(game) {
    if (!game || !game.currentScene) return;
    const sc = game.currentScene;
    const errandsDeliver = getDeliverableErrandsHere(game);
    const errandsAsk = getReadyToAskErrandsHere(game);
    const nearestItem = game._activeArchiveItem;
    const nearestErr = game._activeArchiveErrand;

    if (!nearestItem && !errandsDeliver.length && !errandsAsk.length) {
      game._activeSparkleErrand = null;
      game._activeAskErrand = null;
      return;
    }

    const ctx = game.ctx;
    const now = performance.now() * 0.001;
    const isWide = sc.mode === 'wide-roam';
    const scale = isWide ? 1.15 : 0.92;

    ctx.save();
    ctx.scale(game.camera.zoom, game.camera.zoom);
    ctx.translate(-game.camera.x, -game.camera.y);

    // 1) 전달할 유물이 있는 아티스트 비콘
    let nearestDeliver = null;
    let nearestDeliverDist = Infinity;
    for (const er of errandsDeliver) {
      const tpos = resolveErrandTargetPos(sc, er);
      const bx = tpos.x + (isWide ? 48 : 34);
      const by = tpos.y - (isWide ? 42 : 30);
      const twinkle = 0.62 + 0.38 * Math.sin(now * 3.4);
      drawAnimeStarlight(ctx, bx, by, 16 * scale, twinkle, '255, 215, 110');

      const d = Math.hypot(tpos.x - game.player.x, tpos.y - game.player.y);
      if (d < (isWide ? 200 : 160) && d < nearestDeliverDist) {
        nearestDeliverDist = d;
        nearestDeliver = er;
      }
    }
    game._activeSparkleErrand = nearestDeliver;

    // 2) 기존 세이브 등에서 부탁을 아직 안 들은 아티스트 비콘
    let nearestAsk = null;
    let nearestAskDist = Infinity;
    for (const er of errandsAsk) {
      const tpos = resolveErrandTargetPos(sc, er);
      const bx = tpos.x + (isWide ? 44 : 32);
      const by = tpos.y - (isWide ? 56 : 42);
      const twinkle = 0.55 + 0.45 * Math.sin(now * 2.6);
      drawAnimeStarlight(ctx, bx, by, 12 * scale, twinkle, '205, 185, 255');

      const d = Math.hypot(tpos.x - game.player.x, tpos.y - game.player.y);
      if (d < (isWide ? 195 : 155) && d < nearestAskDist) {
        nearestAskDist = d;
        nearestAsk = er;
      }
    }
    game._activeAskErrand = nearestAsk;

    // 상호작용 말풍선 표시
    if (nearestDeliver && !game.dialogueState && !game.synthOpen) {
      const tpos = resolveErrandTargetPos(sc, nearestDeliver);
      const label = `[E] 📦 ${nearestDeliver.targetName}에게 「${nearestDeliver.itemName}」 전달`;
      if (typeof game.drawSpeechPill === 'function') {
        game.drawSpeechPill(ctx, tpos.x, tpos.y - 98 * scale, label, 'rgba(62, 38, 102, 0.92)', '#ffeeb8');
      }
    } else if (nearestItem && nearestErr && !game.dialogueState && !game.synthOpen) {
      const pos = resolveErrandPickupPos(sc, nearestErr, nearestItem);
      const label = `[E] 💎 ${nearestErr.itemName} 줍기`;
      if (typeof game.drawSpeechPill === 'function') {
        game.drawSpeechPill(ctx, pos.x, pos.y - 54 * scale, label, 'rgba(34, 24, 48, 0.90)', '#ffeeb8');
      }
    } else if (nearestAsk && !game.dialogueState && !game.synthOpen) {
      const tpos = resolveErrandTargetPos(sc, nearestAsk);
      const label = `[E] 💬 ${nearestAsk.targetName}의 부탁 듣기`;
      if (typeof game.drawSpeechPill === 'function') {
        game.drawSpeechPill(ctx, tpos.x, tpos.y - 98 * scale, label, 'rgba(54, 42, 86, 0.90)', '#efe6ff');
      }
    }

    ctx.restore();
  }

  function bindCanvasTap(game) {
    const canvas = game.canvas;
    if (!canvas || canvas.__haTapBound) return;
    canvas.__haTapBound = true;

    let downPos = null;
    canvas.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY, t: performance.now() };
    }, true);

    canvas.addEventListener('pointerup', (e) => {
      if (!downPos || !game.currentScene || game.dialogueState || game.synthOpen) return;
      const move = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      const dt = performance.now() - downPos.t;
      downPos = null;
      if (move > 18 || dt > 420) return;

      const sc = game.currentScene;
      const rect = canvas.getBoundingClientRect();
      const wx = (e.clientX - rect.left) / game.camera.zoom + game.camera.x;
      const wy = (e.clientY - rect.top) / game.camera.zoom + game.camera.y;
      const isWide = sc.mode === 'wide-roam';

      // 1순위: 아티스트에게 부탁 유물 전달 탭
      for (const er of getDeliverableErrandsHere(game)) {
        const tpos = resolveErrandTargetPos(sc, er);
        const bx = tpos.x + (isWide ? 48 : 34);
        const by = tpos.y - (isWide ? 42 : 30);
        if (Math.hypot(bx - wx, by - wy) <= (isWide ? 82 : 62)) {
          e.stopPropagation();
          completeSparkleErrand(game, er);
          return;
        }
      }

      // 2순위: 부탁받은 유물(딱 1개) 줍기 탭
      const items = getItems();
      for (const er of getActiveSearchingErrandsHere(game)) {
        const it = items.find((x) => x.id === er.archiveId);
        if (!it) continue;
        const pos = resolveErrandPickupPos(sc, er, it);
        if (Math.hypot(pos.x - wx, pos.y - wy) <= (isWide ? 80 : 60)) {
          e.stopPropagation();
          openArchiveItemModal(it, { collect: true });
          return;
        }
      }

      // 3순위: 부탁 듣기 비콘 탭
      for (const er of getReadyToAskErrandsHere(game)) {
        const tpos = resolveErrandTargetPos(sc, er);
        const bx = tpos.x + (isWide ? 44 : 32);
        const by = tpos.y - (isWide ? 56 : 42);
        if (Math.hypot(bx - wx, by - wy) <= (isWide ? 74 : 58)) {
          e.stopPropagation();
          startErrandRequest(game, er);
          return;
        }
      }
    }, true);
  }

  // =========================================================================
  // 8. 대화 중 역사 키워드 자동 매칭 → 현재 챕터·시대에 맞는 사료만 정확히 연결
  // =========================================================================
  function getChapterForScene(sceneId) {
    const s = String(sceneId || '').toLowerCase();
    if (!s) return '';
    if (s.startsWith('p_') || s.startsWith('p6_') || s.startsWith('p0') || s === 'studio_d00') return 'P';
    if (s.includes('roots') || s.startsWith('c1_') || s === 'afterhours_c1') return 'C1';
    if (s.includes('harbor') || s.startsWith('c2_') || s === 'afterhours_c2') return 'C2';
    if (s.startsWith('ny_') || s.startsWith('c3_') || s === 'afterhours_c3') return 'C3';
    if (s.includes('market') || s.startsWith('c4_') || s === 'afterhours_c4') return 'C4';
    if (s.includes('wind') || s.startsWith('c5_') || s === 'afterhours_c5') return 'C5';
    if (s.includes('electric') || s.startsWith('c6_') || s === 'afterhours_c6') return 'C6';
    if (s.includes('global') || s.startsWith('c7_') || s === 'afterhours_c7') return 'C7';
    if (s.includes('light') || s.startsWith('c8_') || s === 'afterhours_c8') return 'C8';
    if (s.includes('hiphop') || s.startsWith('c9_') || s === 'afterhours_c9') return 'C9';
    if (s.includes('pop_c10') || s.startsWith('c10_') || s === 'afterhours_c10') return 'C10';
    if (s.includes('echo') || s.startsWith('x1_')) return 'X1';
    if (s.includes('eastasia') || s.startsWith('x2_')) return 'X2';
    if (s.includes('epilogue') || s.includes('d13')) return 'D13';
    return '';
  }

  function findMatchingArchiveForText(text, speaker, sceneId) {
    const combined = `${speaker || ''} ${text || ''}`.toLowerCase();
    const curChapter = getChapterForScene(sceneId);
    const items = getItems();
    let best = null;
    let bestScore = 0;

    for (const it of items) {
      // 아티스트가 찾아와 달라고 부탁하는 유물은 대화 키워드로 미리 자동 수집하지 않음
      if (getErrandByArchiveId(it.id)) continue;
      // 다른 시대·챕터의 역사 사료가 엉뚱한 장면에서 튀어나오지 않도록 엄격히 제한
      if (curChapter && it.chapter && it.chapter !== curChapter) continue;
      if (!curChapter && it.sceneId && it.sceneId !== sceneId) continue;
      let score = 0;
      const kws = Array.isArray(it.keywords) ? it.keywords : [];
      for (const kw of kws) {
        if (!kw || kw.length < 2) continue;
        if (combined.includes(kw.toLowerCase())) score += kw.length >= 4 ? 3 : 2;
      }
      if (score > 0 && it.sceneId === sceneId) score += 1.5;
      if (score > bestScore) { bestScore = score; best = it; }
    }
    if (bestScore >= 2) return best;

    const artistItems = getArtistArchiveItems();
    for (const ait of artistItems) {
      if (curChapter && ait.chapter && ait.chapter !== curChapter) continue;
      const nm = (ait.wikiArtistQuery || '').toLowerCase();
      if (nm.length >= 3 && combined.includes(nm)) return ait;
    }
    return null;
  }

  function attachDialogueArchiveButton(game) {
    if (!game || !game.dialogueState) return;
    const line = game.dialogueState.lines[game.dialogueState.index];
    if (!line) return;

    const sceneId = game.currentScene ? game.currentScene.id : '';
    const match = findMatchingArchiveForText(line.text, line.speaker, sceneId);

    const oldBtn = document.getElementById('ha-dialogue-ref-btn');
    if (oldBtn) oldBtn.remove();
    if (!match) return;

    // 대화 중 자연스럽게 언급된 사료는 보물함에 자동 기록!
    if (!match.isArtist) {
      markFound(game, match, { silent: true });
    }

    let bar = document.getElementById('story-media-bar');
    const panel = document.getElementById('dialogue-panel');
    if (!bar && panel) {
      bar = document.createElement('div');
      bar.id = 'story-media-bar';
      bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;';
      const choices = document.getElementById('dialogue-choices');
      if (choices) panel.insertBefore(bar, choices);
      else panel.appendChild(bar);
    }
    if (!bar) return;

    const sym = SYMBOL_META[match.visualType] || { icon: '🖼️' };
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ha-dialogue-ref-btn';
    btn.className = 'ha-dlg-btn';
    btn.textContent = `${sym.icon} 실제 역사 사진·사료 · ${match.title.slice(0, 18)}${match.title.length > 18 ? '…' : ''}`;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      openArchiveItemModal(match, { collect: true });
    });
    bar.appendChild(btn);
  }

  // =========================================================================
  // 9. 도감(codex_ui.js) 408명 아티스트 사료 연동
  // =========================================================================
  function enhanceCodexDetail() {
    const detail = document.getElementById('codex-detail');
    if (!detail || detail.querySelector('.ha-codex-box')) return;

    const titleEl = detail.querySelector('h3, h4, .cd-name, strong');
    if (!titleEl) return;
    const rawName = (titleEl.textContent || '').trim();
    const list = getArtists();
    const artist = list.find((a) => rawName.includes(a.name) || (a.id && rawName.includes(a.id)));
    if (!artist) return;

    const game = window.gameInstance;
    const collected = !!(game && game.flags && game.flags['artarch_' + artist.id]);
    const artItem = getArtistArchiveItems().find((x) => x.artistId === artist.id);
    const primarySources = (Array.isArray(artist.sources) ? artist.sources : []).filter(
      (s) => s && s.url && !String(s.url).includes('chatgpt.com')
    );
    const chapterCode = String(artist.chapter || '').split(' ')[0];
    const eraItems = getItems().filter((it) => it.chapter === chapterCode).slice(0, 3);

    const box = document.createElement('div');
    box.className = 'ha-codex-box';
    box.innerHTML = `
      <div class="ha-codex-title">
        <span>📚 실제 역사 사진 · 아카이브 (${escHtml(artist.era || artist.chapter)})</span>
        <button type="button" class="ha-codex-collect ${collected ? 'done' : ''}" id="ha-art-collect-btn">
          ${collected ? '✓ 보물함 기록됨' : '+ 보물함에 기록'}
        </button>
      </div>
      ${artist.work ? `<div style="font-size:11.5px;color:#eadbc2;margin-bottom:6px">💿 대표작: <b>${escHtml(artist.work)}</b></div>` : ''}
      <div class="ha-codex-links">
        ${artItem ? `<button type="button" class="ha-codex-link" id="ha-art-open-card">🖼️ 실제 사진·사료 카드 열기</button>` : ''}
        ${primarySources.map((s) => `<a class="ha-codex-link" href="${escHtml(s.url)}" target="_blank" rel="noopener">🏛️ ${escHtml(s.sourceType || '공식 사료')}</a>`).join('')}
        <a class="ha-codex-link" href="${wmSearch(artist.name)}" target="_blank" rel="noopener">📷 Wikimedia 실제 사진 찾기</a>
      </div>
      ${eraItems.length ? `
        <div style="margin-top:8px;font-size:11px;color:#d6c7ae">이 시대의 역사 사료 (${escHtml(chapterCode)}):</div>
        <div class="ha-codex-links">
          ${eraItems.map((it) => `<button type="button" class="ha-codex-link ha-era-jump" data-id="${it.id}">🖼️ ${escHtml(it.title)}</button>`).join('')}
        </div>
      ` : ''}
    `;

    const openCardBtn = box.querySelector('#ha-art-open-card');
    if (openCardBtn && artItem) {
      openCardBtn.addEventListener('click', () => openArchiveItemModal(artItem, { collect: true }));
    }

    const collectBtn = box.querySelector('#ha-art-collect-btn');
    if (collectBtn) {
      collectBtn.addEventListener('click', () => {
        if (!game) return;
        if (!game.flags) game.flags = {};
        const key = 'artarch_' + artist.id;
        game.flags[key] = !game.flags[key];
        const nowDone = !!game.flags[key];
        collectBtn.classList.toggle('done', nowDone);
        collectBtn.textContent = nowDone ? '✓ 보물함 기록됨' : '+ 보물함에 기록';
        if (nowDone && typeof game.showToast === 'function') {
          const st = countArtistArchives(game);
          game.showToast(`📚 ${artist.name} 아카이브 기록 완료! (${st.found}/${st.total})`);
        }
      });
    }

    box.querySelectorAll('.ha-era-jump').forEach((b) => {
      b.addEventListener('click', () => {
        const it = getItems().find((x) => x.id === b.dataset.id);
        if (it) openArchiveItemModal(it, { collect: false });
      });
    });

    detail.appendChild(box);
  }

  function watchCodexModal() {
    const attachObserver = () => {
      const detail = document.getElementById('codex-detail');
      if (!detail || detail.__haObserved) return !!detail;
      detail.__haObserved = true;
      const obs = new MutationObserver(() => setTimeout(enhanceCodexDetail, 30));
      obs.observe(detail, { childList: true, subtree: true });
      enhanceCodexDetail();
      return true;
    };
    if (!attachObserver()) {
      const iv = setInterval(() => { if (attachObserver()) clearInterval(iv); }, 600);
    }
  }

  // =========================================================================
  // 10. MENU 드로어 & 음악 수첩 진입 버튼
  // =========================================================================
  function injectVaultEntries() {
    const drawer = document.getElementById('rpg-menu-drawer');
    if (drawer && !document.getElementById('btn-history-vault')) {
      const btn = document.createElement('button');
      btn.id = 'btn-history-vault';
      btn.className = 'drawer-item';
      btn.textContent = '🏛️ 역사 보물함 & 아티스트 부탁';
      btn.addEventListener('click', () => {
        drawer.classList.remove('open');
        openArchiveVaultModal('here');
      });
      const recBtn = document.getElementById('btn-records');
      if (recBtn && recBtn.parentNode) recBtn.parentNode.insertBefore(btn, recBtn.nextSibling);
      else drawer.insertBefore(btn, drawer.firstChild);
    }

    const nbHeader = document.querySelector('#notebook-modal .modal-header');
    if (nbHeader && !document.getElementById('btn-nb-vault')) {
      const btn = document.createElement('button');
      btn.id = 'btn-nb-vault';
      btn.className = 'hud-btn';
      btn.style.marginLeft = 'auto';
      btn.style.marginRight = '8px';
      btn.textContent = '🏛️ 역사 보물함';
      btn.addEventListener('click', () => {
        document.getElementById('notebook-modal').classList.remove('open');
        openArchiveVaultModal('here');
      });
      const closeBtn = nbHeader.querySelector('.close-modal-btn');
      if (closeBtn) nbHeader.insertBefore(btn, closeBtn);
      else nbHeader.appendChild(btn);
    }
  }

  // =========================================================================
  // 11. 엔진 프로토타입 훅 장착
  // =========================================================================
  function installHooks() {
    if (typeof MusicWalkGame === 'undefined') return false;
    const proto = MusicWalkGame.prototype;

    if (!proto.__haRenderWrapped) {
      proto.__haRenderWrapped = true;
      const origDrawChar = proto.drawCharacterSprite;
      proto.drawCharacterSprite = function (ctx) {
        if (!this._haPropsDrawnThisFrame) {
          this._haPropsDrawnThisFrame = true;
          try { drawArchivePropsBehindChars(this, ctx); } catch (e) {}
        }
        return origDrawChar.apply(this, arguments);
      };
      const origAtmo = proto.renderAtmosphericLighting;
      proto.renderAtmosphericLighting = function (ctx, sc) {
        this._haPropsDrawnThisFrame = false;
        try { drawArchiveOverlayOnTop(this); } catch (e) {}
        return origAtmo.call(this, ctx, sc);
      };
    }

    if (!proto.__haInteractWrapped) {
      proto.__haInteractWrapped = true;
      const origInteract = proto.tryInteract;
      proto.tryInteract = function () {
        // 1순위: 부탁받은 유물 전달 완료!
        if (this._activeSparkleErrand && !this.dialogueState && !this.synthOpen) {
          completeSparkleErrand(this, this._activeSparkleErrand);
          return;
        }
        // 2순위: 부탁받은 유물 줍기!
        if (this._activeArchiveItem && this._activeArchiveErrand && !this.dialogueState && !this.synthOpen) {
          openArchiveItemModal(this._activeArchiveItem, { collect: true });
          return;
        }
        // 3순위: 아직 부탁을 안 들은 아티스트에게 부탁 듣기!
        if (this._activeAskErrand && !this.dialogueState && !this.synthOpen) {
          startErrandRequest(this, this._activeAskErrand);
          return;
        }
        return origInteract.call(this);
      };
    }

    if (!proto.__haDialogueWrapped) {
      proto.__haDialogueWrapped = true;
      const origRenderDlg = proto.renderDialogueLine;
      proto.renderDialogueLine = function () {
        const res = origRenderDlg.call(this);
        try {
          updateTopBanner(this);
          setTimeout(() => attachDialogueArchiveButton(this), 20);
        } catch (e) {}
        return res;
      };
    }

    if (!proto.__haAdvanceWrapped) {
      proto.__haAdvanceWrapped = true;
      const origAdv = proto.advanceDialogue;
      proto.advanceDialogue = function () {
        const wasOpen = !!this.dialogueState;
        const res = origAdv.call(this);
        if (wasOpen && !this.dialogueState) {
          setTimeout(() => {
            syncStoryAutoUnlocks(this);
            updateTopBanner(this);
            checkAutoTriggerErrandRequest(this);
          }, 360);
        }
        return res;
      };
    }

    if (!proto.__haLoadSceneWrapped) {
      proto.__haLoadSceneWrapped = true;
      const origLoad = proto.loadScene;
      proto.loadScene = function (sceneId, customSpawn, withFade) {
        const res = origLoad.call(this, sceneId, customSpawn, withFade);
        setTimeout(() => {
          syncStoryAutoUnlocks(this);
          updateTopBanner(this);
        }, 480);
        return res;
      };
    }

    return true;
  }

  function boot() {
    injectStyles();
    ensureUI();
    injectVaultEntries();
    watchCodexModal();
    installHooks();

    const waitGame = setInterval(() => {
      if (window.gameInstance) {
        clearInterval(waitGame);
        bindCanvasTap(window.gameInstance);
        setTimeout(() => {
          syncStoryAutoUnlocks(window.gameInstance);
          updateTopBanner(window.gameInstance);
        }, 600);
      }
    }, 250);

    window.addEventListener('keydown', (e) => {
      const ts = document.getElementById('title-screen');
      if (ts && ts.style.display !== 'none') return;
      if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
      if (e.key.toLowerCase() === 'h' && window.gameInstance && !window.gameInstance.synthOpen) {
        const modal = document.getElementById('archive-vault-modal');
        if (modal && modal.classList.contains('open')) modal.classList.remove('open');
        else openArchiveVaultModal('here');
      }
      if (e.key === 'Escape') {
        const m1 = document.getElementById('history-archive-modal');
        const m2 = document.getElementById('archive-vault-modal');
        if (m1) m1.classList.remove('open');
        if (m2) m2.classList.remove('open');
      }
    });

    window.openHistoryArchiveModal = openArchiveItemModal;
    window.openHistoryArchiveVault = openArchiveVaultModal;
    window.__HA_BRIDGE = {
      getItems,
      getArtistArchiveItems,
      getErrands: () => SPARKLE_ERRANDS,
      getErrandByArchiveId,
      getErrandStage,
      isFound,
      countFound,
      countArtistArchives,
      buildItemHintText,
      syncStoryAutoUnlocks,
      openItem: openArchiveItemModal,
      SYMBOL_META
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
