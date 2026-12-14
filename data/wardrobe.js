// 주인공 외형 · 헤어/의상 독립 선택 · 공통 소지품 · 세리 공식 외형 기준 데이터

window.GAME_CHARACTER_SPEC = {
  heroine: {
    baseLook: '실제 사용자 사진 기반 어리고 아티스틱한 일본 애니풍 여성 싱어송라이터 (앞머리 없는 가르마, 햇빛 받아 반짝이는 조명)',
    defaultHair: 'loose_long_wave',
    defaultOutfit: 'flowy_white_shirt_jeans',
    hairOptions: [
      { id: 'long_straight', label: '찰랑이는 긴 생머리', desc: '햇빛을 받아 반짝이는 가슴 아래~허리 기장의 자연스러운 긴 생머리' },
      { id: 'loose_long_wave', label: '자연스러운 긴 굵은 웨이브', desc: '덜 꼬불거리고 느슨하게 흐르는 긴 기장의 자연스러운 굵은 웨이브 (대표 키아트 기본)' }
    ],
    outfitOptions: [
      { id: 'flowy_white_shirt_jeans', label: '하늘하늘 화이트 셔츠 & 청바지', topColor: '#fffdf9', bottomColor: '#769bc4', desc: '바람에 살짝 날리는 싱어송라이터 무드 화이트 셔츠·블라우스 (대표 키아트 기본)' },
      { id: 'onepiece', label: '원피스', topColor: '#f6ebe0', bottomColor: '#dfc8b2', desc: '햇살 아래 산뜻하게 흐르는 감성 원피스' },
      { id: 'cozy_cardigan', label: '코지 가디건', topColor: '#f5e8d6', bottomColor: '#5c5352', desc: '포근하고 아티스틱한 니트 가디건' }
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
