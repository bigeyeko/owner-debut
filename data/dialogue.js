// 프롤로그(D00) · 12개 도시 핵심 만남 · 숨은 이큐현(CAM001_C1~X2) 전체 대사 데이터

window.GAME_DIALOGUES = {
  d00_intro: [
    { speaker: '{player}', portrait: 'heroine', text: '그때도 여기서 밤샜는데… 다시 들으면 좀 좋아질 줄 알았지.' },
    { speaker: '세리', portrait: 'seri', text: '(따뜻한 코끝을 양말에 톡 대며, 책상 위 빛나는 노트북 쪽으로 귀를 쫑긋 세운다.)' },
    { speaker: '{player}', portrait: 'heroine', text: '세리야, 노트북 쪽에 뭐가 있어? 가까이 가서 [E]로 확인해 볼까.' }
  ],
  d00_laptop: [
    { speaker: '{player}', portrait: 'heroine', text: '휴대폰에 조가 보낸 문자가 와 있네. "토요일 한 곡 비었어. 오랜만에 우리 둘이 뭐 할까?"' },
    { speaker: '세리', portrait: 'seri', text: '(세리가 앞발을 들어 노트북 재생 헤드 옆의 작은 빛나는 버튼을 꾹— 누른다! 띠링♪)', onShow: 'playSeriPortalChime' },
    { speaker: '{player}', portrait: 'heroine', text: '어?! 세리야, 방금 뭘 누른 거야? …오른쪽 문 너머에서 환한 낮빛과 음악 소리가 들려!', setFlag: 'portalOpened', addNote: '세리가 노트북 버튼을 눌러 12개 음악 마을의 문을 열었다.' }
  ],
  d00_door_locked: [
    { speaker: '{player}', portrait: 'heroine', text: '아직은 그냥 밤 복도야. 세리가 노트북 쪽을 계속 보고 있네 — 먼저 [E]로 노트북을 확인해 보자.' }
  ],

  // ── C1 뿌리의 교차로 ──
  d01_singer: [
    { speaker: '베시 스미스 (1923)', portrait: 'npc', text: '방금 내가 마지막 단어를 길게 끌었는데 먼저 건반을 덮었지? 노래가 끝나기 전에는 반주로 대답하지 않고 기다려 주는 거야.' },
    { speaker: '{player}', portrait: 'heroine', text: '아… 다음엔 마지막 숨이 다 내려갈 때까지 기다렸다가 짧게 허밍과 피아노로 답해 볼게요!', addNote: 'C1 뿌리의 교차로: 베시 스미스에게 노래 끝의 기다림(S1)을 배웠다.' }
  ],
  c1_rosetta: [
    { speaker: '시스터 로제타 사프', portrait: 'npc', text: '발소리가 울리는 복도와 작은 방은 기타의 응답 길이가 달라. {player}의 허밍에 맞춰 방 크기를 귀로 재어 보자.', addNote: 'C1 가수의 여관·복도: 시스터 로제타 사프와 공간에 맞춘 기타 응답을 시험했다.' }
  ],
  c1_bigmama: [
    { speaker: '빅 마마 손턴', portrait: 'npc', text: '남의 곡을 자기 목소리로 부르는 일과 직접 쓴 일은 분명히 다르지. 안내지의 제목과 작곡 칸을 꼭 따로 보렴.', addNote: 'C1 전기 클럽: 빅 마마 손턴과 해석·자작의 구분을 기록했다.' }
  ],

  // ── C2 푸른 항구 ──
  d02_band: [
    { speaker: '릴 하딘 & 루이 암스트롱', portrait: 'npc', text: '서로 얼굴이 안 보여도 귀로 알아들을 수 있게 첫 박의 신호를 정하고, 곡을 쓴 사람의 이름도 프로그램에 꼭 남겨 줘!', addNote: 'C2 푸른 항구: 릴 하딘·루이와 첫 박 신호 및 작곡자 이름 기록.' }
  ],
  c2_ellington: [
    { speaker: '듀크 엘링턴 & 빌리 스트레이혼', portrait: 'npc', text: '한 선율을 금관과 목관 두 악기군에 나눠 주면 서로 부딪히지 않고 살아나지. 쓴 사람의 이름도 함께 남기자고.', addNote: 'C2 강변 밴드스탠드: 엘링턴·스트레이혼과 악기군 분할 합주.' }
  ],
  c2_billie_ella: [
    { speaker: '빌리 홀리데이 & 엘라 피츠제럴드', portrait: 'npc', text: '빠른 반주 속에서도 첫말과 끝말은 네 호흡 길이로 정해도 돼. 마지막 음절은 객석에 살짝 넘겨 볼까?', addNote: 'C2 작은 공연장: 빌리·엘라와 호흡 및 객석 응답을 맞췄다.' }
  ],

  // ── C3 즉흥의 정원 ──
  c3_sonny_bridge: [
    { speaker: '소니 롤린스 (1959)', portrait: 'sonny', text: '1959년 가을, 이스트강 다리 위에서 짧은 구절 하나를 끝까지 불어 보고 있어요. 1962년 《The Bridge》 녹음은 아직 미래 이야기니까, 오늘은 이 다리 위 소리만 챙겨 둡시다.', addNote: 'C3 열린 화성의 다리(1959): 소니 롤린스와 첫 만남 (1962년 시대문과 구분).' }
  ],
  c3_miles_evans: [
    { speaker: '마일스 데이비스 & 빌 에반스', portrait: 'npc', text: '소리를 덜 낸다는 건 화성 진행을 어느 박에 짚을지 고르는 거야. {player}의 허밍 아래 반주 화음을 정박에 짚을지, 엇박(쉼표 뒤)에 넣을지 골라 봐.', choices: [{ label: 'A. 정박(온비트) 컴핑', action: 'playSonnyTake2', next: 'c3_miles_done' }, { label: 'B. 엇박(오프비트) 컴핑', action: 'playSonnyTake1', next: 'c3_miles_done' }] }
  ],
  c3_miles_done: [
    { speaker: '빌 에반스', portrait: 'npc', text: '좋아요, 그 쉼표와 여백 덕분에 선율이 훨씬 또렷하게 들리네요.', addNote: 'C3 뉴욕 합주실(1959): 마일스·빌 에반스와 화음 위치 선택.' }
  ],
  c3_coltrane: [
    { speaker: '존 콜트레인', portrait: 'npc', text: '화성 진행이 빠르게 바뀌어도 도달할 타겟음(마지막 목표음) 하나만 정하면 길을 잃지 않아요.', addNote: 'C3 뉴욕 합주실 조정실: 존 콜트레인과 타겟음(목표음) 연습.' }
  ],
  c3_jim_hall: [
    { speaker: '짐 홀', portrait: 'npc', text: '마지막 종지 화음을 내 기타의 잔향에 맡겨 볼까요? 안쪽 [1962 The Bridge] 별도 문은 오늘(1959)과 연도가 다르니 꼭 따로 적어 두세요.', addNote: 'C3 거리 건너 클럽(짐의 연습방): 짐 홀과 종지 화음·잔향 호흡 맞추기.' }
  ],
  c3_1962_bridge_door: [
    { speaker: '밥 크랜쇼 & 벤 라일리', portrait: 'npc', recordId: 'without_a_song', text: '어서 와요! 여긴 3년 뒤인 1962년, 소니 롤린스가 다리 위 연습을 마치고 돌아와 《The Bridge》 앨범을 녹음하던 자리예요.' },
    { speaker: '밥 크랜쇼 & 벤 라일리', portrait: 'npc', recordId: 'without_a_song', text: '보통 재즈 밴드엔 꼭 있는 피아노를 과감히 빼고, 색소폰·기타·베이스·드럼 넷만 남겼죠. 피아노가 비워 준 공간 덕분에 우리 베이스와 드럼도 훨씬 자유롭게 호흡을 주고받을 수 있어요.' },
    { speaker: '{player}', portrait: 'heroine', recordId: 'without_a_song', text: '(아, 1959년 다리 위에서 혼자 연습하던 소니가 3년 뒤엔 피아노 없는 4중주로 새 사운드를 열었구나! 악기를 덜어내니 공간이 확 트인다.)', addNote: '3장: 1962년 《The Bridge》 녹음에서 밥 크랜쇼(베이스)·벤 라일리(드럼)와 피아노 없는 4중주의 여백을 들었다.' }
  ],
  c3_joao_jobim: [
    { speaker: '주앙 지우베르투 & 조빙', portrait: 'npc', text: '엄지의 저음, 화음, 그리고 가사 없는 허밍을 한 번에 다 넣지 말고 하나씩 얹어 봐요.', addNote: 'C3 브라질 광장: 주앙 지우베르투·조빙과 보사노바 여백 연습.' }
  ],
  d03_sonny: [
    { speaker: '소니 롤린스', portrait: 'sonny', text: '솔-도-레-도 테이크 1(스타카토 · 쉼표 여백)과 테이크 2(서스테인 · 길게 울림) 중 어느 쪽이 좋았나요?', choices: [{ label: '테이크 1 (스타카토 · 쉼표 여백)', action: 'playSonnyTake1', next: 'd03_sonny_done' }, { label: '테이크 2 (서스테인 · 길게 울림)', action: 'playSonnyTake2', next: 'd03_sonny_done' }] }
  ],
  d03_sonny_done: [
    { speaker: '소니 롤린스', portrait: 'sonny', text: '귀가 아주 밝네요! 왼쪽 피아노에서 한번 같이 맞춰 봅시다.', setFlag: 'metSonny', addNote: 'C3 뉴욕 합주실: 소니 롤린스와 솔-도-레-도 테이크 선택.' }
  ],

  // ── C4 ~ C10 · X1 · X2 핵심 만남 ──
  c4_marvin: [
    { speaker: '마빈 게이 (1971 디트로이트)', portrait: 'npc', text: '이쪽 허밍은 먼저 말을 거네. 저쪽은 대답을 기다리고 있고. 완벽한 점수가 아니라, 네가 정말 남기고 싶은 말을 골라 봐.', addNote: 'C4 레코드 시장: 마빈 게이와 보컬 테이크·강약 방향을 결정했다.' }
  ],
  c4_otis: [
    { speaker: '오티스 레딩 & 스티브 크로퍼 (1967 멤피스)', portrait: 'npc', text: '두 소재 사이에 한 음을 남기거나 한 박을 비워서 우리 공동 후렴을 이어 보자!', addNote: 'C4 멤피스 스택스 별도 문: 오티스·크로퍼와 공동 후렴 완성.' }
  ],
  c4_stevie: [
    { speaker: '스티비 원더', portrait: 'npc', text: '네가 고른 중심이 반주에 묻히지 않게 들어 보자. 들어오기 직전 반주를 비워 줄게.', addNote: 'C4 제작자의 녹음실: 스티비 원더와 악기 밸런스·편곡 선택.' }
  ],
  c5_carole: [
    { speaker: '캐럴 킹 (1971)', portrait: 'npc', text: '남을 위해 만들던 말 말고, 오늘은 {player}가 직접 겪은 한 줄을 네 목소리로 불러 보자.', addNote: 'C5 바람언덕: 캐럴 킹 앞에서 첫 자기 가사와 가창 완성(S5).' }
  ],
  c5_woody: [
    { speaker: '우디 거스리 (1940 뉴욕 문)', portrait: 'npc', text: '세리 밥그릇을 찾으며 골목에서 실제로 본 문·손·식탁 중 하나를 골라 첫 문장을 적어 보자.', addNote: 'C5 우디 거스리(1940 문): 구체적 사물 관찰로 첫 문장 작성.' }
  ],
  c5_dylan_joni: [
    { speaker: '밥 딜런 & 조니 미첼', portrait: 'npc', text: '누구에게 하는 말인지 정하고, 숨이 끊기지 않게 말의 길이를 네 호흡에 맞춰 다듬어 봐.', addNote: 'C5 창가의 집: 밥 딜런·조니 미첼과 화자 및 호흡 다듬기.' }
  ],
  c6_beatles: [
    { speaker: '비틀스 & 빌리 프레스턴 (1969)', portrait: 'npc', text: '조지가 앰프를 옮겨 빌리 의자 자리를 만들었어. 후렴 끝을 기타와 전기피아노에 나눠 맡겨 보자!', addNote: 'C6 골목 녹음실(1969): 비틀스·빌리 프레스턴과 합주 역할 나누기.' }
  ],
  c6_lennon: [
    { speaker: '존 레논 (1971 별도 문)', portrait: 'npc', text: '큰 편성을 다 걷어내고 피아노 하나와 네 문장 한 줄만 남겨서 다시 들어 봐.', addNote: 'C6 [1971 레논 솔로 문]: 작은 편성으로 자기 테이크 듣기.' }
  ],
  c6_hendrix: [
    { speaker: '지미 헨드릭스 (1967 회고 문)', portrait: 'npc', text: '무대 전에 어긋났던 기타 톤과 강약을 직접 골라 봐. 결과와 상관없이 끝까지 친 한 마디는 네 거야.', addNote: 'C6 지하 공연장: 헨드릭스와 음색 선택 및 끝까지 친 한 마디(S6) 보관.' }
  ],
  c7_tubby: [
    { speaker: '킹 터비 & 어거스터스 파블로', portrait: 'npc', text: '페이더를 내려 특정 트랙을 비우면 오히려 쉼표와 공간감이 살아나지. Black Ark의 페리 스튜디오와는 별도 공간이니 둘 다 들러 봐.', addNote: 'C7 킹스턴 터비 믹스실: 소리를 덜어내는 쉼표와 드롭의 공간감(S7) 체득.' }
  ],
  c7_fela: [
    { speaker: '펠라 쿠티 & 토니 앨런 (1975 라고스)', portrait: 'npc', text: '아트 블레이키의 드럼 응답을 기억하지? 여기선 한 파트만 되살려도 충분해.', addNote: 'C7 라고스 합주 문: 펠라 쿠티·토니 앨런과 리듬 응답 회수.' }
  ],
  c7_marley: [
    { speaker: '밥 말리 (1973 자메이카 문)', portrait: 'npc', text: '당장 다 해결되지 않아도 괜찮아. 가장 버리기 싫은 한 줄 옆에 조용히 머물러 보자.', addNote: 'C7 자메이카 가창 문: 밥 말리와 버리기 싫은 한 줄 지키기.' }
  ],
  c8_donna: [
    { speaker: '도나 서머 & 조르조 모로더 (1977 뮌헨)', portrait: 'npc', text: '기계가 똑같이 반복해도 네 들숨 한 곳을 지키면 사람의 노래가 살아나. 4장에서 남겨 둔 테이크도 다시 열어 볼래?', addNote: 'C8 빛의 공방(1977 뮌헨): 도나 서머·모로더와 호흡 회복(S8).' }
  ],
  c8_wendy: [
    { speaker: '웬디 카를로스 (1968 뉴욕 문)', portrait: 'npc', text: '방금 바꾼 어택과 밝기 한 가지를 노트에 적어 둬. 다음에도 네 손으로 다시 꺼낼 수 있게.', addNote: 'C8 [1968 뉴욕 문]: 웬디 카를로스와 재현 가능한 음색 기록.' }
  ],
  c8_delia: [
    { speaker: '델리아 더비셔 (1963 런던 BBC 문)', portrait: 'npc', text: '작곡 아이디어와 테이프를 잘라 소리를 실현하는 일은 둘 다 소중한 창작이야.', addNote: 'C8 [1963 런던 BBC 문]: 델리아 더비셔와 테이프 편집 체험.' }
  ],
  c9_herc: [
    { speaker: 'DJ 쿨 허크 & 신디 캠벨 (1973 브롱크스)', portrait: 'npc', text: '의자를 옮겨 춤출 자리를 먼저 만들고, 몸이 반응하는 브레이크 구간을 두 턴테이블로 이어 주자!', addNote: 'C9 비트 야드(1973 파티): 신디·쿨 허크와 브레이크 연장(S9).' }
  ],
  c9_dilla: [
    { speaker: '그랜드마스터 플래시 & 제이 딜라', portrait: 'npc', text: '모든 박을 기계처럼 맞추기 전에, 네 숨이 살아 있는 미세한 간격을 남겨 봐.', addNote: 'C9 별도 작업 문: 플래시·제이 딜라와 사람의 간격 남기기.' }
  ],
  c9_1979: [
    { speaker: '실비아 로빈슨 & 슈거힐 갱 (1979 문)', portrait: 'npc', text: '1973년 파티와는 다른 1979년 녹음 문이야. 긴 파티의 흐름에 시작과 끝을 만들어 보자.', addNote: 'C9 [1979 녹음 분리 문]: 실비아 로빈슨과 녹음 구조 정리.' }
  ],
  c10_mj: [
    { speaker: '마이클 잭슨 & 퀸시 존스 (1982 LA)', portrait: 'npc', text: '입으로 만든 리듬을 건반과 기타 중 어디에 맡길지 이제 {player}가 직접 결정해 봐. 네 곡의 최종 순서를 들려줘!', addNote: 'C10 별빛 방송도시(1982 LA): 마이클·퀸시와 최종 자기 편성(S10) 확정.' }
  ],
  c10_prince: [
    { speaker: '프린스 (1984 미니애폴리스 문)', portrait: 'npc', text: '저음을 남길지 뺄지 정답은 없어. 네가 이유를 설명할 수 있다면 어느 쪽이든 네 선택이야.', addNote: 'C10 [1984 미니애폴리스 문]: 프린스와 저음 제거/유지 실험.' }
  ],
  x1_ravi: [
    { speaker: '라비 샹카르', portrait: 'npc', text: '드론(지속음) 위에서 선율이 오르내리며 음을 끌어당기는 느낌을 서양 장·단조로 서둘러 옮기지 말고 그대로 들어 보렴.', addNote: 'X1 메아리역: 라비 샹카르와 드론 위 라가 선율 감상.' }
  ],
  x1_lata: [
    { speaker: '라타 망게슈카르 & 마단 모한 (1964)', portrait: 'npc', text: '화면 속 걸음과 녹음된 목소리의 호흡이 만나는 자리를 함께 맞춰 볼까요?', addNote: 'X1 역 구내 소극장(1964): 라타·마단 모한과 영화음악 호흡 맞추기.' }
  ],
  x2_ymo: [
    { speaker: '사카모토 류이치 & YMO (1978~79 도쿄)', portrait: 'npc', text: '작은 피아노 동기에 전자 반복과 잔향을 나누어 얹으면 새로운 공간이 열려요.', addNote: 'X2 도쿄 스튜디오: 사카모토 류이치·YMO와 전자 편성 분리.' }
  ],
  x2_korea: [
    { speaker: '신중현 · 서태지와 아이들 · BTS (한국 음악사 별도 문)', portrait: 'npc', text: '우리 말의 강세와 호흡이 기타 리프·랩·노래 선율 위에서 어떻게 살아나는지 직접 시험해 봐!', addNote: 'X2 한국 음악사 별도 문: 한국어 강세와 호흡의 선율화 체험.' }
  ],

  // ── 숨은 이큐현(CAM001) 12개 도시 대사 (존댓말 · 이사님 호칭) ──
  cam001_c1: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 저기 쉼표 자리가 참 좋네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(모자를 고쳐 쓰고 담장 뒤 브리티시그린 미니로 걸어가 조용히 사라졌다.)' }
  ],
  cam001_c2: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 파도도 꼭 박자에 맞춰야 하는 건 아니네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(기둥 뒤에서 열쇠를 꺼내 항구 골목의 다크그린 재규어를 타고 떠났다.)' }
  ],
  cam001_c3_eqhyun: [
    { speaker: '이큐현', portrait: 'npc', text: '지금 건 적으면 안 되겠네요. 이사님, 한 번 더 들어봐야겠습니다.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(악보를 접고 모퉁이를 돌아 실버 BMW에 탑승해 사라졌다… 어디서 본 손동작인데?)' }
  ],
  cam001_c4: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 이건 앞면보다 뒷면이 더 궁금한데요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(빈 음반 봉투를 접어 들고 실버 벤츠로 걸어가 퇴장했다.)' }
  ],
  cam001_c5: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 이 길 이름 노래 제목으로 괜찮겠네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(벤치에 놓은 열쇠를 되찾아 국방색 크루저를 타고 떠났다.)' }
  ],
  cam001_c6: [
    { speaker: '이큐현', portrait: 'npc', text: '앰프는 껐는데, 아직 울리네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(말없이 열쇠를 쥐고 영국 미니쿠퍼에 타 조용히 골목을 빠져나갔다.)' }
  ],
  cam001_c7: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 소리를 뺐는데 더 오래 남네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(담장 뒤에 둔 국방색 TJ에 타 항구 길 밖으로 사라졌다.)' }
  ],
  cam001_c8: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 똑같이 도는데 매번 다르게 들리네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(박자에 맞춰 열쇠를 돌리는 척하다 실버 포르쉐로 퇴장했다.)' }
  ],
  cam001_c9: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 방금 그 부분 또 돌아오네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(차 키를 찾아 담장 밖 실버 BMW를 타고 사라졌다.)' }
  ],
  cam001_c10: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 큐는 저쪽인데… 저는 주차부터 신경 쓰이네요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(장비 길을 비켜 다크그린 재규어로 이동해 퇴장했다.)' }
  ],
  cam001_x1: [
    { speaker: '이큐현', portrait: 'npc', text: '끝난 줄 알았는데, 아직 이야기가 남았네요, 이사님.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(회랑 옆길의 국방색 크루저에 타 조용히 떠났다.)' }
  ],
  cam001_x2: [
    { speaker: '이큐현', portrait: 'npc', text: '이사님, 이 길 나중에 다시 오게 될까요.', onShow: 'triggerCameoExit' },
    { speaker: '{player}', portrait: 'heroine', text: '(진열창에 비친 차를 확인하고 블랙 1세대 티뷰론으로 퇴장했다.)' }
  ]
};
