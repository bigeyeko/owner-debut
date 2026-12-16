// research/2단계 아티스트와 작품별 청취 배정.md + 챕터별(C1~C10, X1~X2) 공식 인게임 음반장 데이터
// 각 곡은 공식 YouTube IFrame Player 재생 + 핵심 구간 점프 + YouTube Music 바로가기를 지원합니다.

window.GAME_RECORDS = [
  // ── C1 · 뿌리의 교차로 (블루스 · 가스펠 · 초기 R&B) ──
  {
    id: 'st_louis_blues',
    townCode: 'C1',
    townName: '뿌리의 교차로',
    artist: '베시 스미스 (코넷 루이 암스트롱)',
    title: 'St. Louis Blues',
    year: '1925 · Columbia 녹음',
    youtubeId: 'cwRbsULaQIo',
    cues: [
      { label: '보컬 & 코넷 응답 (0:00)', sec: 0 },
      { label: '중반 블루스 호흡 (1:25)', sec: 85 }
    ],
    point: '베시 스미스가 한 줄을 부르고 숨을 비우면 루이 암스트롱의 코넷이 곧바로 대답하는 콜 앤 리스폰스를 들어 보세요.'
  },
  {
    id: 'down_by_the_riverside',
    townCode: 'C1',
    townName: '뿌리의 교차로',
    artist: '시스터 로제타 사프',
    title: 'Down by the Riverside',
    year: '1944 · Decca 녹음',
    youtubeId: '4o1KAKEGxbk',
    cues: [
      { label: '기타 도입 & 보컬 (0:00)', sec: 0 },
      { label: '기타 솔로 브레이크 (1:15)', sec: 75 }
    ],
    point: '가스펠 찬송가 선율 위에 일렉트릭 기타의 스윙 리듬과 거친 피킹이 얹히며 초기 로큰롤의 씨앗이 되는 순간을 확인해 보세요.'
  },
  {
    id: 'hound_dog',
    townCode: 'C1',
    townName: '뿌리의 교차로',
    artist: '빅 마마 손턴',
    title: 'Hound Dog',
    year: '1952 · Peacock 싱글',
    youtubeId: 'Vr51BN3m67U',
    cues: [
      { label: '12마디 블루스 도입 (0:00)', sec: 0 },
      { label: '기타 솔로 & 포효 (1:18)', sec: 78 }
    ],
    point: '엘비스 프레슬리보다 4년 앞선 원곡입니다. 느긋하면서도 묵직한 셔플 그루브와 목소리 자체의 타악기적 힘을 들어 보세요.'
  },
  {
    id: 'ball_and_chain',
    townCode: 'C1',
    townName: '뿌리의 교차로',
    artist: '빅 마마 손턴',
    title: 'Ball and Chain',
    year: '1968 · 자작곡 대표 무대',
    youtubeId: '-Otvhv4bmGw',
    cues: [
      { label: '도입 기타 & 첫 목소리 (0:00)', sec: 0 }
    ],
    point: '빅 마마 손턴이 직접 가사와 멜로디를 쓴 곡입니다. 나중에 록 가수 재니스 조플린이 불러 세계적으로 유명해졌지만, 원곡 특유의 묵직한 한과 호흡을 들어 보세요.'
  },
  {
    id: 'taurus',
    townCode: 'C1',
    townName: '뿌리의 교차로',
    artist: '메리 루 윌리엄스',
    title: 'Taurus',
    year: '1945 · 《Zodiac Suite》',
    youtubeId: 'HbF68cga9BI',
    cues: [
      { label: '첫 주제 (0:00)', sec: 0 },
      { label: '마지막 15초 귀환 (2:20)', sec: 140 }
    ],
    point: '처음 주제가 2:20 마지막 15초에 그대로 돌아오는 수미상관 구조를 들어 보세요.'
  },

  // ── C2 · 푸른 항구 (초기 재즈 · 스윙 · 빅밴드) ──
  {
    id: 'struttin_with_some_barbecue',
    townCode: 'C2',
    townName: '푸른 항구',
    artist: '루이 암스트롱 & 핫 파이브 (작곡·피아노 릴 하딘)',
    title: "Struttin' with Some Barbecue",
    year: '1927 · Okeh 녹음',
    youtubeId: '3gXm_xZZ3vo',
    cues: [
      { label: '집단 즉흥 주제 (0:00)', sec: 0 },
      { label: '트럼펫 스톱타임 솔로 (1:45)', sec: 105 }
    ],
    point: '여러 관악기가 동시에 얽히는 뉴올리언스 합주에서 솔로 트럼펫이 앞으로 튀어나오는 전환을 들어 보세요.'
  },
  {
    id: 'take_the_a_train',
    townCode: 'C2',
    townName: '푸른 항구',
    artist: '듀크 엘링턴 오케스트라 (작곡 빌리 스트레이혼)',
    title: 'Take the "A" Train',
    year: '1941 · Victor 녹음',
    youtubeId: 'r2G1fKYFgVU',
    cues: [
      { label: '피아노 도입 & 색소폰 섹션 (0:00)', sec: 0 },
      { label: '트럼펫 솔로 & 빅밴드 합주 (1:00)', sec: 60 }
    ],
    point: '지하철이 미끄러지듯 출발하는 피아노 인트로 뒤, 관악 섹션 전체가 하나의 악기처럼 호흡하는 빅밴드 편곡을 들어 보세요.'
  },
  {
    id: 'autumn_leaves',
    townCode: 'C2',
    townName: '푸른 항구',
    artist: '캐넌볼 애덜리 & 마일스 데이비스',
    title: 'Autumn Leaves',
    year: '1958 · 《Somethin’ Else》',
    youtubeId: 'CpB7-8SGlJ0',
    cues: [
      { label: '도입부 & 트럼펫 주제 (0:00)', sec: 0 }
    ],
    point: '트럼펫이 주제를 부를 때 행크 존스의 피아노가 3음·7음으로 여백을 살려 받쳐 주는 반주를 들어 보세요.'
  },

  // ── C3 · 즉흥의 정원 (모던 재즈 · 비밥 · 모달) ──
  {
    id: 'without_a_song',
    townCode: 'C3',
    townName: '즉흥의 정원',
    artist: '소니 롤린스 & 짐 홀',
    title: 'Without a Song',
    year: '1962 · 《The Bridge》',
    youtubeId: '7k2gO5VJzo4',
    cues: [
      { label: '첫 주제 (0:00)', sec: 0 },
      { label: '짐 홀 기타 솔로 (4:00)', sec: 240 }
    ],
    point: '첫 여덟 마디 뒤에서 받쳐 주는 기타와 4:00부터 앞으로 나오는 기타 솔로의 역할 차이를 비교해 보세요.'
  },
  {
    id: 'st_thomas',
    townCode: 'C3',
    townName: '즉흥의 정원',
    artist: '소니 롤린스',
    title: 'St. Thomas',
    year: '1956 · 《Saxophone Colossus》',
    youtubeId: '_MpC6WC_nuU',
    cues: [
      { label: '드럼 도입 (0:00)', sec: 0 },
      { label: '첫 색소폰 솔로 (0:49)', sec: 49 }
    ],
    point: '카리브 리듬의 주제 붙임새와 0:49 솔로에서 짧은 음형이 반복되는 박을 귀로 짚어 보세요.'
  },
  {
    id: 'freddie_freeloader',
    townCode: 'C3',
    townName: '즉흥의 정원',
    artist: '마일스 데이비스 (피아노 윈턴 켈리)',
    title: 'Freddie Freeloader',
    year: '1959 · 《Kind of Blue》',
    youtubeId: 'F-SuJ3bLkLI',
    cues: [
      { label: '12마디 주제 (0:00)', sec: 0 },
      { label: '윈턴 켈리 피아노 솔로 (0:45)', sec: 45 }
    ],
    point: '베이스가 박을 지키는 동안 0:45부터 윈턴 켈리가 8분음표를 스윙감 있게 눕히는 호흡을 들어 보세요.'
  },
  {
    id: 'so_what',
    townCode: 'C3',
    townName: '즉흥의 정원',
    artist: '마일스 데이비스',
    title: 'So What',
    year: '1959 · 《Kind of Blue》',
    youtubeId: '9rD3zdscDRQ',
    cues: [
      { label: '도입 & 베이스 응답 (0:00)', sec: 0 }
    ],
    point: '베이스가 주제를 내면 피아노와 관악이 두 화음으로 답하는 모달 여백을 느껴 보세요.'
  },

  // ── C4 · 레코드 시장 (소울 · 모타운 · R&B) ──
  {
    id: 'temptations_way',
    townCode: 'C4',
    townName: '레코드 시장',
    artist: '템테이션스',
    title: 'The Way You Do the Things You Do',
    year: '1964 · Gordy 싱글',
    youtubeId: '7IZy0rTXbYg',
    cues: [
      { label: '첫 보컬 (0:08)', sec: 8 },
      { label: '2절 관악 등장 (0:53)', sec: 53 },
      { label: '색소폰 구간 (1:37)', sec: 97 }
    ],
    point: '여러 목소리의 화음과 리드 보컬이 주고받는 콜 앤 리스폰스를 확인해 보세요.'
  },
  {
    id: 'whats_going_on',
    townCode: 'C4',
    townName: '레코드 시장',
    artist: '마빈 게이 (베이스 제임스 제머슨)',
    title: "What's Going On",
    year: '1971 · 《What’s Going On》',
    youtubeId: 'o5TmORitlKk',
    cues: [
      { label: '파티 웅성거림 & 색소폰 도입 (0:00)', sec: 0 },
      { label: '보컬 멀티트랙 겹침 (0:45)', sec: 45 }
    ],
    point: '마빈 게이가 본인 목소리를 두 겹으로 겹쳐 부르는 텍스처 아래에서, 제임스 제머슨의 베이스가 노래하듯 흐르는 라인을 따라가 보세요.'
  },
  {
    id: 'superstition',
    townCode: 'C4',
    townName: '레코드 시장',
    artist: '스티비 원더',
    title: 'Superstition',
    year: '1972 · 《Talking Book》',
    youtubeId: 'RNLDnSr7ThI',
    cues: [
      { label: '드럼 & 클라비넷 리프 (0:00)', sec: 0 },
      { label: '보컬 진입 & 펑크 그루브 (0:25)', sec: 25 }
    ],
    point: '스티비 원더가 드럼·신스 베이스·클라비넷 건반까지 직접 연주해 쌓아 올린 곡입니다. 악기가 여러 개 겹치는데도 각자 자리를 비워 줘서 귀에 쏙 꽂히는 리듬을 들어 보세요.'
  },
  {
    id: 'dock_of_the_bay',
    townCode: 'C4',
    townName: '레코드 시장',
    artist: '오티스 레딩',
    title: "(Sittin' On) The Dock of the Bay",
    year: '1968 · Volt/Stax 싱글',
    youtubeId: 'rTVjnBo96Ug',
    cues: [
      { label: '파도 소리 & 기타 도입 (0:00)', sec: 0 },
      { label: '마지막 휘파람 아웃트로 (2:15)', sec: 135 }
    ],
    point: '뜨거운 남부 소울의 대명사였던 오티스 레딩이 여백과 포크 감성을 품은 순간, 그리고 미완성 구절을 채운 휘파람을 들어 보세요.'
  },
  {
    id: 'the_beat_goes_on',
    townCode: 'C4',
    townName: '레코드 시장',
    artist: '소니 앤 셰어 (세션 베이스 캐럴 케이)',
    title: 'The Beat Goes On',
    year: '1967 · Atco 녹음',
    youtubeId: 'mlgzbUnCG_o',
    cues: [
      { label: '캐럴 케이 베이스 라인 (0:00)', sec: 0 }
    ],
    point: '첫 보컬이 나오기 전부터 곡 전체를 끌고 가는 캐럴 케이의 선율적 베이스 리프가 어떻게 편곡의 뼈대가 되는지 들어 보세요.'
  },

  // ── C5 · 바람언덕 (포크 · 싱어송라이터) ──
  {
    id: 'its_too_late',
    townCode: 'C5',
    townName: '바람언덕',
    artist: '캐럴 킹',
    title: "It's Too Late",
    year: '1971 · 《Tapestry》',
    youtubeId: 'VkKxmnrRVHo',
    cues: [
      { label: '일렉트릭 피아노 도입 (0:00)', sec: 0 },
      { label: '후렴 보컬 감정선 (1:05)', sec: 65 }
    ],
    point: '히트곡 작곡가에서 자신의 목소리를 가진 싱어송라이터로 선 순간입니다. 절제된 건반과 과장 없는 보컬의 설득력을 들어 보세요.'
  },
  {
    id: 'a_case_of_you',
    townCode: 'C5',
    townName: '바람언덕',
    artist: '조니 미첼',
    title: 'A Case of You',
    year: '1971 · 《Blue》',
    youtubeId: 'qAZp5JfDmz4',
    cues: [
      { label: '덜시머 도입 & 1절 (0:00)', sec: 0 },
      { label: '후렴 고음 도약 (1:18)', sec: 78 }
    ],
    point: '변칙 조율과 애팔래치아 덜시머의 맑은 울림 위에서, 일기장 같은 고백적 가사가 선율과 함께 출렁이는 호흡을 들어 보세요.'
  },
  {
    id: 'gracias_a_la_vida',
    townCode: 'C5',
    townName: '바람언덕',
    artist: '비올레타 파라',
    title: 'Gracias a la vida',
    year: '1966 · 《Las últimas composiciones》',
    youtubeId: 'PLJxelCflIA',
    cues: [
      { label: '기타 & 1절 (0:00)', sec: 0 },
      { label: '2절 같은 말의 변주 (0:55)', sec: 55 }
    ],
    point: '단순한 어쿠스틱 반주 위에서 같은 첫 구절(“Gracias a la vida”)이 매 절마다 다른 감정의 무게로 변하는 힘을 느껴 보세요.'
  },

  // ── C6 · 전깃불거리 (록 · 스튜디오 프로덕션) ──
  {
    id: 'get_back',
    townCode: 'C6',
    townName: '전깃불거리',
    artist: '비틀즈 feat. 빌리 프레스턴',
    title: 'Get Back',
    year: '1969 · Apple 싱글',
    youtubeId: '7mGkt1z-cIQ',
    cues: [
      { label: '기타 커팅 & 리듬 도입 (0:00)', sec: 0 },
      { label: '빌리 프레스턴 일렉트릭 피아노 솔로 (1:22)', sec: 82 }
    ],
    point: '스튜디오의 긴장을 단숨에 풀어 준 빌리 프레스턴의 로즈 일렉트릭 피아노가 밴드 그루브에 어떤 숨통을 틔우는지 들어 보세요.'
  },
  {
    id: 'purple_haze',
    townCode: 'C6',
    townName: '전깃불거리',
    artist: '지미 헨드릭스 익스피리언스',
    title: 'Purple Haze',
    year: '1967 · 《Are You Experienced》',
    youtubeId: 'WGoDaYjdfSg',
    cues: [
      { label: '트라이톤 도입 & 퍼즈 리프 (0:00)', sec: 0 },
      { label: '옥타비아 기타 솔로 (1:25)', sec: 85 }
    ],
    point: '퍼즈와 옥타비아 이펙터, 앰프 피드백 자체를 악기 음색으로 끌어올려 일렉트릭 기타의 언어를 바꾼 사운드를 들어 보세요.'
  },
  {
    id: 'riders_on_the_storm',
    townCode: 'C6',
    townName: '전깃불거리',
    artist: '더 도어스',
    title: 'Riders on the Storm',
    year: '1971 · 《L.A. Woman》',
    youtubeId: '2-jahWYRQi4',
    cues: [
      { label: '빗소리 & 로즈 피아노 (0:00)', sec: 0 },
      { label: '중반 건반 즉흥 구간 (2:30)', sec: 150 }
    ],
    point: '빗소리 효과음과 레이 맨저렉의 로즈 일렉트릭 피아노, 속삭이는 더블 보컬이 하나의 영화적 공간을 만드는 스튜디오 연출을 들어 보세요.'
  },
  {
    id: 'josie',
    townCode: 'C6',
    townName: '전깃불거리',
    artist: '스틸리 댄 (프로듀서 게리 캐츠)',
    title: 'Josie',
    year: '1977 · 《Aja》',
    youtubeId: 'qwZ_u_UKb0Q',
    cues: [
      { label: '기타 도입 & 스테레오 배치 (0:00)', sec: 0 },
      { label: '두 번째 후렴 (1:59)', sec: 119 }
    ],
    point: '최정상 세션 연주자들의 앙상블이 좌우 스테레오 공간에 티끌 하나 없이 정밀하게 배치된 70년대 스튜디오 사운드의 정점을 확인해 보세요.'
  },

  // ── C7 · 리듬 교역항 (레게 · 덥 · 아프로비트 · 라틴) ──
  {
    id: 'king_tubby_rockers',
    townCode: 'C7',
    townName: '리듬 교역항',
    artist: '오거스터스 파블로 & 킹 터비',
    title: 'King Tubby Meets Rockers Uptown',
    year: '1976 · Clocktower/Rockers',
    youtubeId: 'NoXYJkOeYSM',
    cues: [
      { label: '드럼·베이스와 스프링 리버브 (0:00)', sec: 0 },
      { label: '멜로디카 & 에코 공간감 (0:50)', sec: 50 }
    ],
    point: '믹싱 콘솔의 페이더와 딜레이·리버브를 악기처럼 연주해 ‘리믹스’의 시초를 연 자메이카 덥(Dub)의 공간감을 들어 보세요.'
  },
  {
    id: 'water_no_get_enemy',
    townCode: 'C7',
    townName: '리듬 교역항',
    artist: '펠라 쿠티 & 아프리카 70 (드럼 토니 앨런)',
    title: 'Water No Get Enemy',
    year: '1975 · 《Expensive Shit》',
    youtubeId: 'IQBC5URoF0s',
    cues: [
      { label: '토니 앨런 아프로비트 그루브 (0:00)', sec: 0 },
      { label: '관악 & 보컬 콜 앤 리스폰스 (4:20)', sec: 260 }
    ],
    point: '드럼, 퍼커션, 베이스, 기타가 서로 다른 주기로 맞물리는 폴리리듬 위에서 천천히 끓어오르는 아프로비트의 호흡을 느껴 보세요.'
  },
  {
    id: 'chan_chan',
    townCode: 'C7',
    townName: '리듬 교역항',
    artist: '부에나 비스타 소셜 클럽',
    title: 'Chan Chan',
    year: '1997 · 하바나 세션',
    youtubeId: 'o5cELP06Mik',
    cues: [
      { label: '도입 기타 패턴 (0:00)', sec: 0 }
    ],
    point: '같은 저음 화성 패턴 위에서 보컬과 트럼펫이 자연스럽게 바통을 넘기는 쿠바 손(Son)의 흐름을 들어 보세요.'
  },
  {
    id: 'a_minha_menina',
    townCode: 'C7',
    townName: '리듬 교역항',
    artist: '오스 무탄치스 & 조르지 벤',
    title: 'A Minha Menina',
    year: '1968 · 《Os Mutantes》',
    youtubeId: 'XIbJylD_c84',
    cues: [
      { label: '삼바 리듬 & 퍼즈 기타 충돌 (0:00)', sec: 0 }
    ],
    point: '브라질 삼바 리듬과 사이키델릭 퍼즈 기타가 유쾌하게 부딪치며 태어난 트로피칼리아의 혼종 사운드를 확인해 보세요.'
  },
  {
    id: 'girl_from_ipanema',
    townCode: 'C7',
    townName: '리듬 교역항',
    artist: '주앙·아스트루지 지우베르투 & 스탠 게츠',
    title: 'The Girl from Ipanema',
    year: '1964 · 《Getz/Gilberto》',
    youtubeId: 'v5DZ5clg-bg',
    cues: [
      { label: '포르투갈어 도입 (0:00)', sec: 0 }
    ],
    point: '같은 선율 위에서 포르투갈어와 영어 가사의 강세와 호흡이 어떻게 달라지는지 보사노바의 섬세한 리듬과 함께 비교해 보세요.'
  },

  // ── C8 · 빛의 공방 (전자음악 · 신스팝 · 사운드 디자인) ──
  {
    id: 'doctor_who_theme',
    townCode: 'C8',
    townName: '빛의 공방',
    artist: '델리아 더비셔 & 론 그레이너 (BBC 라디오포닉 워크숍)',
    title: 'Doctor Who Theme',
    year: '1963 · BBC 오리지널 오프닝',
    youtubeId: 'sjDFvoRNpOM',
    cues: [
      { label: '테이프 루프 저음 & 전자 주선율 (0:00)', sec: 0 }
    ],
    point: '신시사이저도 없던 1963년, 발진기 음과 현 튕기는 소리를 자기 테이프에 녹음해 가위로 잘라 이어 붙여 만든 전자음악의 기원을 들어 보세요.'
  },
  {
    id: 'i_feel_love',
    townCode: 'C8',
    townName: '빛의 공방',
    artist: '도나 서머 & 조르조 모로더',
    title: 'I Feel Love',
    year: '1977 · 《I Remember Yesterday》',
    youtubeId: 'yEbaeLv-aOo',
    cues: [
      { label: '무그 시퀀서 베이스 도입 (0:00)', sec: 0 },
      { label: '전자 비트 위 보컬 부유 (0:48)', sec: 48 }
    ],
    point: '모듈러 신시사이저 시퀀서가 한 치의 흔들림 없이 달리는 전자 댄스 비트 위에 뜨거운 디스코 보컬이 얹히며 EDM의 미래를 연 순간입니다.'
  },
  {
    id: 'behind_the_mask',
    townCode: 'C8',
    townName: '빛의 공방',
    artist: '옐로 매직 오케스트라 (YMO)',
    title: 'Behind the Mask',
    year: '1979 · 《Solid State Survivor》',
    youtubeId: '02IvYUAJbtY',
    cues: [
      { label: '신스 리프 & 보코더 (0:00)', sec: 0 }
    ],
    point: '반복 신스 리프 속에서 보코더 자음이 또렷하게 들리는 음색 설계를 확인해 보세요.'
  },

  // ── C9 · 비트 야드 (힙합 · 샘플링 · 트립합) ──
  {
    id: 'rappers_delight',
    townCode: 'C9',
    townName: '비트 야드',
    artist: '슈거힐 갱',
    title: "Rapper's Delight (12\" Long)",
    year: '1979 · Sugar Hill',
    youtubeId: 'ZjRi-S7J70Y',
    cues: [
      { label: '베이스 브레이크 도입 (0:00)', sec: 0 }
    ],
    point: '시크(Chic)의 디스코 베이스 브레이크가 끊기지 않고 돌아가는 동안 래퍼가 마이크를 넘기는 초기 힙합의 파티 호흡을 들어 보세요.'
  },
  {
    id: 'dont_cry',
    townCode: 'C9',
    townName: '비트 야드',
    artist: 'J 딜라 (J Dilla)',
    title: "Don't Cry",
    year: '2006 · 《Donuts》',
    youtubeId: 'x-23FpWsTKk',
    cues: [
      { label: '소울 보컬 찹(Chop) 도입 (0:00)', sec: 0 },
      { label: '비트 드롭 & 언퀀타이즈 스윙 (0:25)', sec: 25 }
    ],
    point: '옛 소울 음반의 짧은 보컬 조각을 잘게 썰어(Chop) 새 선율처럼 엮고, 격자에서 살짝 어긋난 인간적인 드럼 스윙을 만든 비트메이킹의 정수를 들어 보세요.'
  },
  {
    id: 'unfinished_sympathy',
    townCode: 'C9',
    townName: '비트 야드',
    artist: '매시브 어택 (보컬 샤라 넬슨)',
    title: 'Unfinished Sympathy',
    year: '1991 · 《Blue Lines》',
    youtubeId: 'JuA-YPatiHU',
    cues: [
      { label: '타악기 루프 & 첫 보컬 (0:00)', sec: 0 },
      { label: '현악 오케스트라 고조 (3:25)', sec: 205 }
    ],
    point: '힙합 드럼 브레이크와 샘플링 질감 위에 대규모 현악 편곡과 소울 보컬이 결합하는 트립합 사운드를 느껴 보세요.'
  },

  // ── C10 · 별빛 방송도시 (팝 슈퍼스타 · 현대 프로덕션) ──
  {
    id: 'billie_jean',
    townCode: 'C10',
    townName: '별빛 방송도시',
    artist: '마이클 잭슨 (프로듀서 퀸시 존스)',
    title: 'Billie Jean',
    year: '1982 · 《Thriller》',
    youtubeId: 'Zi_XLOBDo_Y',
    cues: [
      { label: '드럼 & 베이스 29초 인트로 (0:00)', sec: 0 },
      { label: '첫 후렴 폭발 (1:34)', sec: 94 }
    ],
    point: '29초 동안 드럼과 베이스 리프만으로 긴장을 쌓아 올린 뒤, 최소한의 악기로 최대의 흡인력을 끌어낸 팝 프로덕션의 교과서입니다.'
  },
  {
    id: 'when_doves_cry',
    townCode: 'C10',
    townName: '별빛 방송도시',
    artist: '프린스 (Prince)',
    title: 'When Doves Cry',
    year: '1984 · 《Purple Rain》',
    youtubeId: 'UG3VcCAlUgE',
    cues: [
      { label: '기타 도입 & 린드럼 진입 (0:00)', sec: 0 },
      { label: '베이스 없는 후렴 구조 (1:05)', sec: 65 }
    ],
    point: '댄스 팝에서 과감히 베이스 트랙 전체를 들어내고 린드럼(LinnDrum)과 신스, 보컬 화음만으로 텅 빈 듯 꽉 찬 그루브를 만든 발상을 들어 보세요.'
  },
  {
    id: 'love_story',
    townCode: 'C10',
    townName: '별빛 방송도시',
    artist: '테일러 스위프트',
    title: 'Love Story',
    year: '2008 · 《Fearless》',
    youtubeId: 'aZ1hziFhj1o',
    cues: [
      { label: '첫 후렴 (1:05)', sec: 65 },
      { label: '편성 축소 후 전조 클라이맥스 (3:03)', sec: 183 }
    ],
    point: '3:03에 반주 편성을 확 줄여 숨을 고른 뒤, 한 키 올려(전조) 터뜨리는 현대 팝 서사 구조의 교과서적인 카타르시스를 확인해 보세요.'
  },
  {
    id: 'bad_guy',
    townCode: 'C10',
    townName: '별빛 방송도시',
    artist: '빌리 아일리시 & 피니어스',
    title: 'bad guy',
    year: '2019 · 《WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?》',
    youtubeId: 'ZD6rXLXZOEI',
    cues: [
      { label: '도입 & 첫 훅 (0:00)', sec: 0 }
    ],
    point: '보컬이 멈추는 짧은 순간(“duh”) 뒤에 신스 리프가 새 훅으로 이어지는 침실 프로덕션의 미니멀 구성을 들어 보세요.'
  },

  // ── X1 · 메아리역 (남아시아 · 인도 클래식 & 필름 송) ──
  {
    id: 'lag_ja_gale',
    townCode: 'X1',
    townName: '메아리역',
    artist: '라타 망게슈카르 (작곡 마단 모한)',
    title: 'Lag Ja Gale',
    year: '1964 · 영화 《Woh Kaun Thi?》',
    youtubeId: 'cXOTIyu0NF8',
    cues: [
      { label: '현악 도입 & 첫 제목 구절 (0:00)', sec: 0 },
      { label: '첫 간주 뒤 새 가사 진입 (1:18)', sec: 78 }
    ],
    point: '인도 고전 라가의 섬세한 장식음과 서양 현악 편곡이 어우러진 1960년대 발리우드 플레이백 보컬의 호흡을 들어 보세요.'
  },
  {
    id: 'raga_yaman',
    townCode: 'X1',
    townName: '메아리역',
    artist: '라비 샹카르 & 알라 라카',
    title: 'Raga Yaman Kalyan',
    year: '1974 · Music Festival From India',
    youtubeId: 'Dy3cnSKtgcA',
    cues: [
      { label: '알랍(Alap) 무박 도입 (0:00)', sec: 0 },
      { label: '타블라 진입 & 리듬 대화 (6:00)', sec: 360 }
    ],
    point: '박자 없이 시타르가 음계(라가)의 표정을 천천히 열어 가는 알랍에서, 타블라의 순환 장단(탈라)이 합류하며 빨라지는 전개를 들어 보세요.'
  },

  // ── X2 · 동아시아 레코드 거리 (한국 대중음악) ──
  {
    id: 'miin',
    townCode: 'X2',
    townName: '동아시아 레코드 거리',
    artist: '신중현과 엽전들',
    title: '미인',
    year: '1974 · 《신중현과 엽전들 1집》',
    youtubeId: '4YSMGlz7IM0',
    cues: [
      { label: '5음계 기타 리프 도입 (0:00)', sec: 0 },
      { label: '기타 솔로 브레이크 (1:25)', sec: 85 }
    ],
    point: '서양 사이키델릭 록의 굵은 일렉트릭 기타 톤 위에 한국 전통 5음계 가락을 심어 탄생한 한국 록의 이정표를 들어 보세요.'
  },
  {
    id: 'i_know',
    townCode: 'X2',
    townName: '동아시아 레코드 거리',
    artist: '서태지와 아이들',
    title: '난 알아요',
    year: '1992 · 《서태지와 아이들 1집》',
    youtubeId: 'OEDHEzs5kyk',
    cues: [
      { label: '뉴잭스윙 비트 & 랩 도입 (0:00)', sec: 0 },
      { label: '메탈 기타 브레이크 (1:45)', sec: 105 }
    ],
    point: '뉴잭스윙 리듬, 랩, 샘플링, 헤비메탈 기타 솔로를 한 곡 안에 엮어 한국 대중음악의 패러다임을 바꾼 순간을 확인해 보세요.'
  }
];
