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
      itemName: '새빌 로 골목 주소 메모',
      searchHint: '런던 거리 오른쪽 건물 앞 길가에서 찾아보자!',
      pickupHint: '레지널드 드와이트에게 새빌 로 골목 메모를 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · 1967 런던] 레지널드 드와이트에게 새빌 로 골목 메모를 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '참, 아까 비를 피해 뛰다가 오른쪽 건물 앞 길가에 「새빌 로 골목 주소 메모」를 떨어뜨린 것 같아요. 가는 길에 보이시면 좀 주워다 주실 수 있을까요?' },
        { speaker: '세리', portrait: 'seri', text: '(오른쪽 건물 앞 길가를 향해 코를 킁킁거리며 귀를 쫑긋 세운다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(런던 거리 오른쪽 건물 앞 길가에서 주운 새빌 로 골목 메모를 레지널드 씨에게 건넨다.)' },
        {
          speaker: '레지널드 드와이트 ✎', portrait: 'npc',
          text: '아, 여기 있었네요! 찾아 줘서 정말 고마워요. 요즘 런던은 새빌 로 골목마다 녹음실이랑 출판사가 빼곡하거든요. 저도 매일 피아노 앞에서 데모 테이프를 만들고 있어요.',
          choices: [
            { label: '“요즘 런던 스튜디오 분위기는 어때요?”', next: '__sparkle_errand_err_p_reggie_a' },
            { label: '“레지널드 씨도 직접 곡을 쓰시나요?”', next: '__sparkle_errand_err_p_reggie_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '예전엔 악보대로 깔끔하게만 녹음했는데, 요즘은 테이프를 거꾸로 돌리거나 방 울림까지 그대로 담아 버려요. 녹음실 자체가 거대한 악기가 된 느낌이랄까요.' },
          { speaker: '세리', portrait: 'seri', text: '(레지널드의 구두 옆에서 꼬리를 살랑살랑 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(1967년 런던의 공기가 바로 이런 거구나… 수첩에 잘 적어 둬야지.)' }
        ],
        b: [
          { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '네, 사실 남의 곡 반주만 하다가 이제 막 제 멜로디를 쓰기 시작했어요. 좋은 작사가 친구만 만나면 언젠가 제 이름을 걸고 무대에 서고 싶어요.' },
          { speaker: '세리', portrait: 'seri', text: '(응원하듯 앞발을 가볍게 톡 들어 올린다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(아직 무명인 젊은 피아니스트의 눈빛이 반짝인다. 꼭 멋진 무대에 서실 거예요!)' }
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
      itemName: '로제타 사프의 기타 사진',
      searchHint: '뿌리의 교차로 동쪽 클럽 앞 길목에서 찾아보자!',
      pickupHint: '교차로 기타리스트에게 로제타 사프의 기타 사진을 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C1] 교차로 기타리스트에게 시스터 로제타 사프의 기타 사진을 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '저기, 혹시 동쪽 클럽 앞 길목 지나가실 일 있어요? 거기서 소중히 간직하던 「로제타 사프의 기타 사진」을 흘렸지 뭐예요. 찾으시면 저한테 좀 전해 주세요!' },
        { speaker: '세리', portrait: 'seri', text: '(동쪽 길목 쪽을 바라보며 꼬리를 탁탁 친다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(동쪽 길목에서 찾은 시스터 로제타 사프의 기타 사진을 전해 드린다.)' },
        {
          speaker: '교차로 기타리스트 ✎', portrait: 'npc',
          text: '세상에, 찾아 주셨군요! 교회 무대에서 저렇게 큰 전기 기타를 앰프에 꽂고 연주하는 모습… 사진만 봐도 소리가 얼마나 거칠고 뜨거울지 상상이 가네요! 정말 고마워요.',
          choices: [
            { label: '“통기타랑 전기 기타 소리가 그렇게 다른가요?”', next: '__sparkle_errand_err_c1_guitarist_a' },
            { label: '“가스펠이랑 블루스는 원래 따로 놀았나요?”', next: '__sparkle_errand_err_c1_guitarist_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '시끄러운 술집이나 큰 예배당에선 통기타 소리가 금방 묻히거든요. 그런데 앰프에 꽂아 볼륨을 확 키우면, 줄이 살짝 찢어지면서 오히려 심장을 때리는 힘이 생겨요.' },
          { speaker: '세리', portrait: 'seri', text: '(기타 케이스에 코를 톡 대며 고개를 끄덕인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(현장의 필요에서 태어난 찌그러진 소리가 새 음악을 열었구나!)' }
        ],
        b: [
          { speaker: '교차로 기타리스트 ✎', portrait: 'npc', text: '토요일 밤엔 술집에서 블루스를 부르고, 일요일 아침엔 교회에서 가스펠을 불렀죠. 로제타 사프처럼 그 경계를 허물어 버리니까 리듬이 훨씬 뜨거워지네요!' },
          { speaker: '세리', portrait: 'seri', text: '(신난 듯 꼬리를 두 번 탁탁 친다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(경계를 넘나드는 용기에서 늘 새로운 장르가 시작되는구나.)' }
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
      itemName: '1928 오케이 레코드 광고 전단',
      searchHint: '푸른 항구 중앙 부두 앞 길가에서 찾아보자!',
      pickupHint: '선착장 재즈 클럽의 릴 하딘에게 오케이 레코드 광고 전단을 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C2] 부두 클럽의 릴 하딘에게 1928년 오케이 레코드 광고 전단을 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '릴 하딘 ✎', portrait: 'npc', text: '아, 혹시 항구로 나가실 때 부두 앞 길가에 바람에 날아간 「1928 오케이 레코드 광고 전단」 좀 찾아다 줄 수 있어요? 우리 핫 파이브 새 음반 광고거든요!' },
        { speaker: '세리', portrait: 'seri', text: '(부두 쪽 바닷바람 냄새를 맡으며 킁킁거린다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(항구 부두 앞 길가에서 찾은 1928년 오케이 레코드 광고 전단을 릴 하딘 씨에게 건넨다.)' },
        {
          speaker: '릴 하딘 ✎', portrait: 'npc',
          text: '어머, 찾아다 주셨네요! 오케이 레코드 신문 광고가 진짜 멋지게 나왔죠? 루이가 트럼펫으로 쭉 치고 나갈 때, 뒤에서 제가 피아노로 얼마나 꽉 받쳐 줬는데요.',
          choices: [
            { label: '“예전 뉴올리언스 재즈랑 뭐가 달라진 거예요?”', next: '__sparkle_errand_err_c2_lil_a' },
            { label: '“녹음실에선 악보 없이 다 즉흥으로 치셨나요?”', next: '__sparkle_errand_err_c2_lil_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '릴 하딘 ✎', portrait: 'npc', text: '예전엔 관악기들이 다 같이 얽혀서 합주하는 게 전부였어요. 그런데 핫 파이브부턴 한 사람이 앞으로 쭉 나와서 자기 이야기를 솔로로 들려주기 시작했죠!' },
          { speaker: '세리', portrait: 'seri', text: '(피아노 페달 옆에서 조용히 꼬리를 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(집단 합주에서 개인 솔로이스트의 시대로 넘어가는 딱 그 순간이구나.)' }
        ],
        b: [
          { speaker: '릴 하딘 ✎', portrait: 'npc', text: '뼈대랑 편곡은 제가 밤새 악보로 잡아 뒀어요! 탄탄한 바탕이 있어야 루이도 마음 놓고 트럼펫을 하늘 끝까지 날려 보낼 수 있거든요.' },
          { speaker: '세리', portrait: 'seri', text: '(릴 하딘의 악보 끝을 바라보며 반짝반짝 눈을 빛낸다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(자유로운 즉흥 뒤에도 늘 보이지 않는 단단한 편곡이 숨어 있구나.)' }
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
      itemName: '엘라 피츠제럴드 스캣 악보',
      searchHint: '1959 뉴욕 남동쪽 클럽 골목 길가에서 찾아보자!',
      pickupHint: '다리 위의 소니 롤린스에게 엘라의 스캣 악보를 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C3] 다리 위의 소니 롤린스에게 엘라의 스캣 악보를 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '소니 롤린스 ✎', portrait: 'npc', text: '참, 아까 남동쪽 클럽 골목을 지나오다 「엘라 피츠제럴드 스캣 악보」를 떨어뜨렸나 봐요. 혹시 내려가는 길에 찾으면 여기 다리 위로 좀 가져다줄래요?' },
        { speaker: '세리', portrait: 'seri', text: '(다리 아래 클럽 골목 쪽을 향해 귀를 쫑긋 세운다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(골목에서 주운 엘라 피츠제럴드의 스캣 악보를 소니 롤린스 씨에게 건넨다.)' },
        {
          speaker: '소니 롤린스 ✎', portrait: 'npc',
          text: '찾아 주셔서 고마워요! 엘라 씨 목소리는 웬만한 색소폰보다도 더 악기 같아요. 가사 없이 호흡만으로 자유롭게 날아다니는 그 선율, 다리 위에서 혼자 불 때마다 늘 떠올려요.',
          choices: [
            { label: '“목소리로 악기처럼 부른다는 게 어떤 느낌이에요?”', next: '__sparkle_errand_err_c3_sonny_a' },
            { label: '“다리 위에서 혼자 연습하면 뭐가 제일 좋아요?”', next: '__sparkle_errand_err_c3_sonny_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '소니 롤린스 ✎', portrait: 'npc', text: '가사 뜻에 묶이지 않고 음색이랑 리듬에만 집중하는 거예요. “두바-다바” 같은 짧은 음절 하나로도 관악기 못지않은 스윙을 만들 수 있거든요.' },
          { speaker: '세리', portrait: 'seri', text: '(강바람에 귀를 펄럭이며 꼬리를 흔든다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(목소리도 결국 가장 자유로운 악기 중 하나구나.)' }
        ],
        b: [
          { speaker: '소니 롤린스 ✎', portrait: 'npc', text: '지하철이 지나가는 굉음 속에선 기교가 소용없어요. 딱 필요한 음 하나를 얼마나 깊이, 진심으로 부느냐만 남거든요. 비워야 진짜 소리가 들리더라고요.' },
          { speaker: '세리', portrait: 'seri', text: '(강물 너머를 바라보며 조용히 앉는다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(나도 내 곡에서 덜어낼 음을 먼저 찾아봐야겠다.)' }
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
      itemName: '클라비넷 D6 조율 메모',
      searchHint: '리듬의 시장 동쪽 시장 골목에서 찾아보자!',
      pickupHint: '스티비 원더에게 클라비넷 D6 조율 메모를 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C4] 스티비 원더에게 호너 클라비넷 D6 조율 메모를 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '스티비 원더 ✎', portrait: 'npc', text: '아, 맞다! 동쪽 시장 골목 쪽에 「클라비넷 D6 조율 메모」를 두고 온 것 같아요. 혹시 지나가는 길에 찾으시면 저한테 좀 가져다주실래요?' },
        { speaker: '세리', portrait: 'seri', text: '(시장 동쪽 골목을 향해 앞발을 톡톡 구른다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(시장 동쪽에서 찾은 호너 클라비넷 D6 조율 메모를 스티비 원더 씨에게 차근차근 읽어 드린다.)' },
        {
          speaker: '스티비 원더 ✎', portrait: 'npc',
          text: '아, 클라비넷 조율 메모를 찾아 오셨군요! 읽어 줘서 고마워요. 그 악기는 건반을 누를 때 안쪽 금속 현을 톡 때리는 타격감이 정말 끝내주거든요.',
          choices: [
            { label: '“피아노가 아니라 기타처럼 쫀득한 이유가 그거였군요?”', next: '__sparkle_errand_err_c4_stevie_a' },
            { label: '“녹음할 때 클라비넷을 한 번만 치시는 게 아니에요?”', next: '__sparkle_errand_err_c4_stevie_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '스티비 원더 ✎', portrait: 'npc', text: '맞아요! 원래 옛날 클래식 악기 구조를 전기로 바꾼 건데, 리듬에 맞춰 스타카토로 툭툭 끊어 치면 어떤 기타보다도 펑키한 그루브가 터져 나와요!' },
          { speaker: '세리', portrait: 'seri', text: '(16비트 리듬에 맞춰 앞발을 톡톡 구른다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(건반이 멜로디뿐 아니라 타악기처럼 리듬을 쪼갤 수도 있구나!)' }
        ],
        b: [
          { speaker: '스티비 원더 ✎', portrait: 'npc', text: '한 트랙만 깔아도 좋지만, 조금씩 다른 리듬으로 여섯, 일곱 겹을 겹쳐 쌓으면 건반 하나로도 거대한 펑크 밴드가 춤추는 소리가 나거든요.' },
          { speaker: '세리', portrait: 'seri', text: '(신나서 꼬리를 빙글빙글 돌린다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(같은 악기라도 겹치는 리듬에 따라 완전히 다른 입체감이 생기는구나!)' }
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
      itemName: '커피하우스 라이브 사진',
      searchHint: '바람의 언덕 왼쪽 오두막·커피하우스 근처에서 찾아보자!',
      pickupHint: '캐럴 킹에게 커피하우스 라이브 사진을 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C5] 캐럴 킹에게 커피하우스 라이브 사진을 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '캐럴 킹 ✎', portrait: 'npc', text: '참, 아까 왼쪽 언덕 커피하우스 근처에 두고 온 「커피하우스 라이브 사진」이 하나 있어요. 우디랑 조니 만나러 가는 길에 보이시면 좀 챙겨다 주실래요?' },
        { speaker: '세리', portrait: 'seri', text: '(왼쪽 언덕길을 향해 꼬리를 살랑인다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'its_too_late', text: '(언덕길에서 찾은 작은 커피하우스 무대 사진을 캐럴 킹 씨에게 전한다.)' },
        {
          speaker: '캐럴 킹 ✎', portrait: 'npc',
          text: '찾아다 주셨네요, 고마워요… 브릴 빌딩 방에서 남을 위해 곡을 쓸 때도 좋았지만, 이렇게 작은 무대에서 관객 바로 앞에서 제 목소리로 부를 때 비로소 노래가 제 것이 되는 기분이에요.',
          choices: [
            { label: '“브릴 빌딩 시절엔 하루에 어떻게 곡을 쓰셨어요?”', next: '__sparkle_errand_err_c5_carole_a' },
            { label: '“직접 부르기로 결심했을 때 안 떨리셨나요?”', next: '__sparkle_errand_err_c5_carole_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '캐럴 킹 ✎', portrait: 'npc', text: '아침마다 작은 방 업라이트 피아노 앞에 출근해서, 옆방 작곡가들 피아노 소리를 들으며 멜로디를 짜냈어요. 그 치열한 훈련 덕분에 지금도 좋은 곡을 짜는 감각이 몸에 배어 있죠.' },
          { speaker: '세리', portrait: 'seri', text: '(따뜻한 미소에 꼬리를 살랑인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(매일 피아노 앞에 앉아 써 내려간 시간들이 결국 자기만의 목소리가 되는구나.)' }
        ],
        b: [
          { speaker: '캐럴 킹 ✎', portrait: 'npc', text: '엄청 떨렸죠! 하지만 화려한 기교보다 제가 겪은 하루를 솔직하게 들려주니까, 오히려 관객들이 자기 이야기처럼 고개를 끄덕여 주더라고요.' },
          { speaker: '세리', portrait: 'seri', text: '({player}의 손등에 코를 살며시 댄다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(나도 완벽하게 부르려 애쓰기보다 내 진심부터 담아 봐야지.)' }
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
      itemName: '무그 신스 패치 표',
      searchHint: '전기의 거리 동쪽 전자 공방 근처에서 찾아보자!',
      pickupHint: '골목 녹음실의 빌리 프레스턴에게 무그 신스 패치 표를 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C6] 빌리 프레스턴에게 무그 신스 패치 표를 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '빌리 프레스턴 ✎', portrait: 'npc', text: '잠깐, 혹시 동쪽 전자 공방 쪽 지나가세요? 아까 신시사이저 케이블 위치를 적어 둔 「무그 신스 패치 표」를 거기 두고 왔거든요. 찾으시면 좀 가져다주세요!' },
        { speaker: '세리', portrait: 'seri', text: '(동쪽 거리를 향해 귀를 쫑긋 세운다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(전자 공방 근처에서 찾은 무그 신시사이저 패치 표를 빌리 프레스턴 씨에게 건넨다.)' },
        {
          speaker: '빌리 프레스턴 ✎', portrait: 'npc',
          text: '오, 찾아 오셨네요! 선을 어디에 꽂느냐에 따라 소리가 확확 달라져서 방금까지 머리 싸매고 있었거든요. 살았다!',
          choices: [
            { label: '“저 많은 케이블을 다 직접 꽂아야 소리가 나나요?”', next: '__sparkle_errand_err_c6_beatles_a' },
            { label: '“록 밴드 사운드에 전자음이 잘 어울릴까요?”', next: '__sparkle_errand_err_c6_beatles_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '빌리 프레스턴 ✎', portrait: 'npc', text: '그럼요! 저장 버튼 같은 게 없어서, 마음에 드는 음색이 나오면 이렇게 종이에 선 위치를 일일이 그려 둬야 해요. 한 번 뽑으면 똑같은 소리를 다시 못 찾거든요.' },
          { speaker: '세리', portrait: 'seri', text: '(복잡한 선 그림을 보고 고개를 갸웃한다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(지금은 클릭 한 번이면 부르는 프리셋을 예전엔 종이에 그려 가며 찾았구나!)' }
        ],
        b: [
          { speaker: '빌리 프레스턴 ✎', portrait: 'npc', text: '거친 기타랑 드럼 위로 따뜻한 아날로그 신스 선율이 딱 얹히면, 듣는 사람 귀에 완전히 새로운 공간이 열려요. 음악엔 정해진 악기 제한 같은 건 없으니까요!' },
          { speaker: '세리', portrait: 'seri', text: '(녹음실 문 앞에서 신나게 한 바퀴 돈다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(록과 전자악기가 처음 손을 맞잡는 순간을 눈앞에서 본 기분이야.)' }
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
      rewardNote: '[✨ 부탁 완료 · C7] 킹 터비에게 콩고 룸바 78 RPM 판을 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '킹 터비 ✎', portrait: 'npc', text: '아, 부두 쪽 가시는 길에 항구 노점 근처에서 「콩고 룸바 78 RPM 셸락 판」 좀 찾아다 줄래요? 오늘 덥 믹싱에 써 보고 싶던 귀한 판이거든요!' },
        { speaker: '세리', portrait: 'seri', text: '(아래쪽 항구 노점 방향을 향해 킁킁거린다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'king_tubby_rockers', text: '(항구 노점에서 찾은 콩고 룸바 78 RPM 판을 믹싱 데크 옆에 올려 둔다.)' },
        {
          speaker: '킹 터비 ✎', portrait: 'npc',
          text: '오, 바로 이거예요! 쿠바 리듬이 바다를 건너 아프리카에서 다시 피어난 소리죠. 찾아다 줘서 정말 고마워요.',
          choices: [
            { label: '“쿠바 음악이 아프리카로 다시 건너갔다고요?”', next: '__sparkle_errand_err_c7_tubby_a' },
            { label: '“이 판으로 덥(Dub) 믹싱을 하면 어떻게 변해요?”', next: '__sparkle_errand_err_c7_tubby_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '킹 터비 ✎', portrait: 'npc', text: '맞아요! 원래 아프리카에서 건너간 리듬이 쿠바에서 음반이 됐고, 그 78회전 판이 배를 타고 콩고 항구로 돌아가 새 기타 연주를 낳았죠. 음악은 늘 돌고 돌아 더 풍성해져요.' },
          { speaker: '세리', portrait: 'seri', text: '(바닷바람을 맡으며 꼬리를 흔든다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(대중음악이 한 나라 안에서만 자란 게 아니라 바다를 건너며 섞였구나!)' }
        ],
        b: [
          { speaker: '킹 터비 ✎', portrait: 'npc', text: '믹싱 콘솔에서 보컬을 싹 빼고 드럼이랑 베이스만 남긴 뒤, 빈 자리에 깊은 울림과 메아리를 훅 던져 넣는 거예요. 엔지니어가 콘솔로 직접 연주하는 셈이죠!' },
          { speaker: '세리', portrait: 'seri', text: '(메아리 소리에 귀를 쫑긋 세운다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(덜어내고 메아리를 채우는 이 감각이 오늘날 리믹스 문화의 시작이구나!)' }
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
      rewardNote: '[✨ 부탁 완료 · C8] 도나 서머에게 디지털 FM 건반 음색 카드를 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '도나 서머 ✎', portrait: 'npc', text: '혹시 동쪽 네온 아케이드 쪽에 떨어져 있다는 「디지털 FM 건반 음색 카드」 좀 찾아다 줄 수 있어요? 유리알처럼 맑은 새 건반 소리가 들어 있다던데 궁금해서요!' },
        { speaker: '세리', portrait: 'seri', text: '(반짝이는 동쪽 네온 거리를 바라보며 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'i_feel_love', text: '(네온 아케이드에서 찾은 디지털 건반 음색 카드를 도나 서머 씨에게 전해 드린다.)' },
        {
          speaker: '도나 서머 ✎', portrait: 'npc',
          text: '어머, 찾아 주셨군요! 유리알처럼 맑은 종소리가 난다고요? 우리가 쓰는 두툼한 아날로그 신스랑은 완전히 다른 결이겠네요!',
          choices: [
            { label: '“기계 비트 위에서 노래하면 차갑지 않나요?”', next: '__sparkle_errand_err_c8_donna_a' },
            { label: '“이런 맑은 전자음은 어떤 곡에 잘 어울릴까요?”', next: '__sparkle_errand_err_c8_donna_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '도나 서머 ✎', portrait: 'npc', text: '오히려 반대예요! 기계가 한 치의 흔들림 없이 심장 박동처럼 비트를 밀어 주면, 그 위에서 제 목소리가 훨씬 더 뜨겁고 자유롭게 날아오를 수 있거든요.' },
          { speaker: '세리', portrait: 'seri', text: '(네온 불빛 아래에서 리듬에 맞춰 꼬리를 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(차가운 기계 리듬과 따뜻한 사람 목소리의 대비가 전자 팝의 매력이구나!)' }
        ],
        b: [
          { speaker: '도나 서머 ✎', portrait: 'npc', text: '밤거리를 달리는 신스 팝이나 감성적인 발라드에 얹으면, 네온 불빛이 반짝이는 것처럼 곡 전체가 단번에 환해질 거예요!' },
          { speaker: '세리', portrait: 'seri', text: '(반짝이는 네온을 올려다보며 눈을 깜빡인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(아날로그의 두툼함과 디지털의 맑음이 나란히 공존하는 시대구나.)' }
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
      itemName: '테크닉스 SL-1200 전단',
      searchHint: '비트의 거리 아래쪽 블록 파티 광장에서 찾아보자!',
      pickupHint: 'DJ 쿨 허크에게 테크닉스 SL-1200 전단을 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C9] DJ 쿨 허크에게 테크닉스 SL-1200 전단을 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: 'DJ 쿨 허크 ✎', portrait: 'npc', text: '아, 저쪽 광장 아래에 새로 나온 「테크닉스 SL-1200 전단」을 떨어뜨렸는데, 혹시 딜라 만나러 가는 길에 주워다 줄 수 있어요? 손으로 긁어도 안 멈추는 턴테이블이라던데!' },
        { speaker: '세리', portrait: 'seri', text: '(광장 아래쪽을 향해 신나게 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'rappers_delight', text: '(블록 파티 광장에서 찾은 테크닉스 SL-1200 전단을 쿨 허크 씨에게 건넨다.)' },
        {
          speaker: 'DJ 쿨 허크 ✎', portrait: 'npc',
          text: '오, 찾아다 줬군요! 다이렉트 드라이브 턴테이블 전단 맞네. 손으로 판을 잡았다 놔도 힘 있게 바로 돌아간다면서요!',
          choices: [
            { label: '“왜 똑같은 레코드판 두 장을 번갈아 트는 거예요?”', next: '__sparkle_errand_err_c9_herc_a' },
            { label: '“턴테이블이 단순한 재생기가 아니라 악기가 됐네요!”', next: '__sparkle_errand_err_c9_herc_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: 'DJ 쿨 허크 ✎', portrait: 'npc', text: '파티에서 춤추는 친구들이 제일 열광하는 건 노래 중간에 드럼만 10초쯤 나오는 ‘브레이크’ 구간이거든요. 판 두 장을 번갈아 돌리면 그 신나는 10초를 10분으로 늘릴 수 있어요!' },
          { speaker: '세리', portrait: 'seri', text: '(비트에 맞춰 고개를 까딱까딱 흔든다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(춤추는 사람들을 위한 작은 아이디어 하나가 힙합 전체를 열었구나!)' }
        ],
        b: [
          { speaker: 'DJ 쿨 허크 ✎', portrait: 'npc', text: '맞아요! 악기 살 돈이 없어도, 이미 있는 레코드 두 장이랑 손끝 감각만 있으면 얼마든지 새 리듬을 연주할 수 있다는 걸 브롱크스가 증명한 셈이죠.' },
          { speaker: '세리', portrait: 'seri', text: '(앞발로 바닥을 톡톡 두드리며 호응한다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(가진 게 적어도 상상력으로 새 악기를 만들어 낸 거구나.)' }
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
      itemName: '1982 신형 콤팩트 디스크(CD)',
      searchHint: '팝의 광장 왼쪽 레코드 타워 앞 광장에서 찾아보자!',
      pickupHint: '마이클 잭슨에게 신형 콤팩트 디스크(CD)를 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · C10] 마이클 잭슨에게 1982년 신형 콤팩트 디스크(CD)를 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '마이클 잭슨 ✎', portrait: 'npc', text: '혹시 광장 왼쪽 레코드 타워 앞에 도착해 있다는 「1982 신형 콤팩트 디스크(CD)」 샘플 좀 가져다줄 수 있어요? 잡음 없는 새 은빛 디스크라던데 꼭 들어 보고 싶거든요!' },
        { speaker: '세리', portrait: 'seri', text: '(왼쪽 광장 쪽을 향해 눈을 반짝인다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'billie_jean', text: '(레코드 타워 앞에서 찾은 은빛 콤팩트 디스크를 마이클 잭슨 씨에게 전해 드린다.)' },
        {
          speaker: '마이클 잭슨 ✎', portrait: 'npc',
          text: '와, 고마워요! 이게 올해 새로 나온 그 은빛 디스크군요? 바늘 잡음 없이 우리가 스튜디오에서 공들여 쌓은 소리가 그대로 담긴다면서요.',
          choices: [
            { label: '“LP보다 잡음이 없으면 사운드 작업 방식도 달라질까요?”', next: '__sparkle_errand_err_c10_mj_a' },
            { label: '“스튜디오에서 소리를 고를 때 제일 중요하게 보는 건 뭐예요?”', next: '__sparkle_errand_err_c10_mj_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '마이클 잭슨 ✎', portrait: 'npc', text: '그럼요! 작은 숨소리나 손가락 튕기는 소리까지 또렷하게 들리니까, 드럼 킥 하나, 코러스 한 겹까지 훨씬 더 정교하게 다듬어야 해요. 퀸시랑 밤새 믹스를 다시 듣게 생겼네요!' },
          { speaker: '세리', portrait: 'seri', text: '(무대 불빛 아래서 당당하게 앞발을 든다. ✨)' },
          { speaker: '{player}', portrait: 'heroine', text: '(매체가 바뀔 때마다 음악을 만드는 디테일도 함께 진화하는구나.)' }
        ],
        b: [
          { speaker: '마이클 잭슨 ✎', portrait: 'npc', text: '전주 2초만 들어도 몸이 저절로 움직이게 만드는 리듬이요! 아무리 첨단 장비가 좋아져도, 결국 듣는 사람의 심장을 뛰게 만드는 건 진심과 그루브예요.' },
          { speaker: '세리', portrait: 'seri', text: '(신난 듯 꼬리를 빠르게 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(전주 2초에 모든 진심을 담는 것… 데뷔곡 작업할 때 꼭 기억해야지!)' }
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
      itemName: '뉴욕 CBGB 라이브 사진',
      searchHint: '메아리의 언덕 오른쪽 승강장 앞 길가에서 찾아보자!',
      pickupHint: '라비 샹카르에게 뉴욕 CBGB 라이브 사진을 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · X1] 라비 샹카르에게 뉴욕 CBGB 라이브 사진을 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '라비 샹카르 ✎', portrait: 'npc', text: '참, 오른쪽 승강장 앞 벤치 쪽에 여행객이 두고 간 「뉴욕 CBGB 라이브 사진」이 있다고 하더군요. 주류 밖 작은 무대의 열기가 담긴 사진이라는데, 찾아다 주실 수 있나요?' },
        { speaker: '세리', portrait: 'seri', text: '(오른쪽 승강장 앞을 향해 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', text: '(승강장 앞에서 찾은 뉴욕 CBGB 클럽 라이브 사진을 라비 샹카르 씨에게 보여 드린다.)' },
        {
          speaker: '라비 샹카르 ✎', portrait: 'npc',
          text: '오, 찾아 주셨군요! 화려한 큰 극장이 아니어도 자기만의 진심을 연주하는 작은 무대가 세상을 바꾸는 건, 인도든 뉴욕이든 똑같네요.',
          choices: [
            { label: '“작은 무대만의 특별한 힘이 있을까요?”', next: '__sparkle_errand_err_x1_ravi_a' },
            { label: '“서로 다른 나라의 음악이 만나면 어떤 일이 생기나요?”', next: '__sparkle_errand_err_x1_ravi_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '라비 샹카르 ✎', portrait: 'npc', text: '관객의 숨소리가 바로 앞에서 들리는 곳에선 거짓말을 할 수가 없어요. 그래서 가장 솔직하고 새로운 소리들이 늘 작은 무대에서 시작되죠.' },
          { speaker: '세리', portrait: 'seri', text: '(시타르 울림에 귀를 기울이며 고개를 끄덕인다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(무대의 크기가 아니라, 그 안에 담긴 진심이 음악을 크게 만드는구나.)' }
        ],
        b: [
          { speaker: '라비 샹카르 ✎', portrait: 'npc', text: '서로의 뿌리를 존중하며 귀를 열면, 혼자서는 평생 떠올리지 못했을 새로운 울림이 태어나요. 국경은 지도 위에만 있지, 소리 위엔 없거든요.' },
          { speaker: '세리', portrait: 'seri', text: '(따뜻한 눈빛으로 꼬리를 살랑인다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(열린 귀로 세상을 듣는 마음이 내 음악도 더 넓혀 줄 거야.)' }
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
      itemName: '서울 밤거리의 자작곡 악보',
      searchHint: '동아시아의 거리 왼쪽 아래 LP 바 앞 골목에서 찾아보자!',
      pickupHint: '사카모토 류이치 & YMO에게 서울 자작곡 악보를 전해 주자!',
      rewardNote: '[✨ 부탁 완료 · X2] 사카모토 류이치 & YMO에게 서울 밤거리의 자작곡 악보를 찾아 전해 주었다.',
      requestDialogue: [
        { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', text: '혹시 왼쪽 아래 LP 바 앞 골목에서 「서울 밤거리의 자작곡 악보」를 보셨나요? 아까 한국 뮤지션 친구가 건네려다 흘렸다고 하던데, 찾으시면 꼭 한 번 보고 싶어요!' },
        { speaker: '세리', portrait: 'seri', text: '(LP 바 앞 골목을 향해 꼬리를 흔든다. 🐾)' }
      ],
      dialogue: [
        { speaker: '{player}', portrait: 'heroine', recordId: 'behind_the_mask', text: '(LP 바 골목에서 찾은 서울 밤거리의 자작곡 악보를 사카모토 류이치 씨에게 보여 드린다.)' },
        {
          speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc',
          text: '어, 찾아 주셨네요! 악보 귀퉁이에 서울 밤거리에서 썼다고 적혀 있어요. 악보만 훑어봐도 선율이 담백하고 묘하게 여운이 남아요.',
          choices: [
            { label: '“서양 장르 안에서 우리만의 색깔을 어떻게 찾을 수 있을까요?”', next: '__sparkle_errand_err_x2_ymo_a' },
            { label: '“전자음악에도 동아시아 특유의 정서가 담길 수 있나요?”', next: '__sparkle_errand_err_x2_ymo_b' }
          ]
        }
      ],
      branches: {
        a: [
          { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', text: '서양 팝을 그대로 복제하려 하면 늘 2등이 돼요. 대신 우리가 어릴 때부터 듣고 자란 말의 억양과 호흡을 리듬 위에 얹으면, 세상에 하나뿐인 새 팝이 태어나죠.' },
          { speaker: '세리', portrait: 'seri', text: '(따뜻한 여운에 꼬리를 천천히 흔든다. ♪)' },
          { speaker: '{player}', portrait: 'heroine', text: '(내 언어와 내 호흡으로 쓰는 노래… 그게 진짜 내 색깔이 되는구나.)' }
        ],
        b: [
          { speaker: '사카모토 류이치 & YMO ✎', portrait: 'npc', text: '그럼요. 신시사이저와 드럼 머신은 그냥 붓일 뿐이에요. 그 붓으로 동아시아 밤거리의 여백과 선율을 그리니까 오히려 서구 뮤지션들이 먼저 열광하더라고요.' },
          { speaker: '세리', portrait: 'seri', text: '({player}의 발밑에 기분 좋게 기대어 앉는다. 🐾)' },
          { speaker: '{player}', portrait: 'heroine', text: '(어느 시대의 장비든 결국 그 안에 무엇을 그리느냐가 가장 중요하구나.)' }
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
