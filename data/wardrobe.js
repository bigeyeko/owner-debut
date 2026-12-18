// 주인공 외형 · 헤어/의상 독립 선택 · 공통 소지품 · 세리 공식 외형 기준 데이터

window.GAME_CHARACTER_SPEC = {
  heroine: {
    baseLook: '실제 사용자 사진 기반 어리고 아티스틱한 수채화 감성 여성 싱어송라이터 (앞머리 없는 가르마, 햇빛 받아 반짝이는 조명)',
    defaultHair: 'loose_long_wave',
    defaultOutfit: 'flowy_white_shirt_jeans',
    hairOptions: [
      { id: 'loose_long_wave', label: '단정한 긴 웨이브', desc: '자연스럽고 윤기 있게 흐르는 단정한 굵은 웨이브 (기본)' },
      { id: 'long_straight', label: '찰랑이는 긴 생머리', desc: '햇빛을 받아 맑게 빛나는 자연스러운 긴 생머리' },
      { id: 'updo', label: '내추럴 올림머리', desc: '잔머리가 여리여리하게 흘러내리는 자연스러운 번 스타일' }
    ],
    outfitOptions: [
      { id: 'flowy_white_shirt_jeans', label: '하늘하늘 화이트 셔츠 & 청바지', topColor: '#fffdf9', bottomColor: '#769bc4', desc: '바람에 살짝 날리는 싱어송라이터 무드 화이트 셔츠와 청바지 (기본)' },
      { id: 'cozy_cardigan', label: '코지 가디건 & 체크 스커트', topColor: '#f5e8d6', bottomColor: '#7a5c4a', desc: '포근한 크림 니트 가디건과 따뜻한 브라운 체크 롱스커트' },
      { id: 'brown_onepiece', label: '브라운 원피스', topColor: '#8a624a', bottomColor: '#73503c', desc: '차분하고 여성스러운 분위기의 감성 브라운 원피스' },
      { id: 'hoodie_jeans', label: '후드 & 청바지', topColor: '#e8e0dc', bottomColor: '#769bc4', desc: '편안하고 산뜻한 데일리 후드와 청바지' },
      { id: 'black_stage_dress', label: '블랙 레이스 연주 원피스', topColor: '#262326', bottomColor: '#1d1a1d', desc: '우아한 레이스 디테일이 돋보이는 무대 연주용 블랙 원피스' },
      { id: 'artist_style', label: '아티스트 스타일', topColor: '#3a3438', bottomColor: '#4c464a', desc: '작업실과 무대에 어울리는 세련된 싱어송라이터 룩' },
      { id: 'pajamas', label: '핑크 토끼 잠옷', topColor: '#f8d2d8', bottomColor: '#f4c4cc', desc: '토끼 인형과 슬리퍼가 함께하는 포근한 핑크 잠옷' }
    ],
    signatureItems: [
      { id: 'watch', name: '은색 작은 사각 카시오 디지털시계', slot: 'left_wrist' },
      { id: 'shoes', name: '크림색·연분홍 스트라이프 운동화', slot: 'feet' },
      { id: 'bag', name: '검정 가죽 플랩 크로스백 (브라스 오브 장식)', slot: 'crossbody' }
    ]
  },
  seri: {
    coatMain: '짧은 크림·모래색 털',
    coatWhiteAccents: ['가슴털', '발끝', '꼬리 끝'],
    ears: '선 귀',
    snoutAndBody: '자연스러운 주둥이·중형견 진돗개 체형',
    noseAndEyes: '갈색 코와 눈',
    collar: '빨간 목줄 (+ SERI 가죽 인식표)'
  }
};
