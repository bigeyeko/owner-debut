// 《우리 주인 데뷔시키기》 한 장 그림 + 코드 모션 설정
// engine/motion_patch.js 가 읽습니다. 그림만 넣고 싶으면 이 파일은 안 고쳐도 돼요.
//
// ■ 그림 넣는 법 (파일 이름만 맞추면 자동으로 붙어요)
//   주인 옷 한 장      : assets/outfits/<옷 id>.png          (투명 배경 전신, 발이 그림 맨 아래)
//   주인 옷 걷기 시트  : assets/outfits/<옷 id>_walk.png     (가로로 같은 폭 칸, 오른쪽을 보고 걷는 그림)
//   NPC 한 장          : assets/npcs/<NPC id>.png            (예: assets/npcs/npc_c4_marvin.png)
//   숨은 이큐현        : assets/npcs/CAM001.png              (12곳 공통)
//   세리 걷기 시트     : assets/seri_walk.png                (선택, 없으면 sprite_seri.png 한 장으로 움직임)
//
// ■ 옷을 옷장에 새로 추가하려면 아래 outfits 에 한 줄 넣어 주세요.
//   walkFrames 는 걷기 시트 칸 수(없으면 4칸으로 봐요). height 는 화면 키(기본 160).

window.MOTION_SPRITES = {
  bpm: 92, // NPC 박자 흔들림 기본 빠르기 (도시에 bpm 이 있으면 그걸 따름)

  outfits: [
    // 수채화 리디자인 기본 의상 + 인물 폴더 의상 6종 (총 7종, 헤어 3종 지원)
    { id: 'flowy_white_shirt_jeans', walkFrames: 4 },
    { id: 'cozy_cardigan', walkFrames: 4 },
    { id: 'brown_onepiece', walkFrames: 4 },
    { id: 'hoodie_jeans', walkFrames: 4 },
    { id: 'black_stage_dress', walkFrames: 4 },
    { id: 'artist_style', walkFrames: 4 },
    { id: 'pajamas', walkFrames: 4 },
    // 기존 스페셜 의상 유지
    { id: 'onepiece', walkFrames: 4, label: '크림 원피스 (클래식)', desc: '햇살 아래 산뜻하게 흐르는 기존 크림 원피스' },
    { id: 'tiered_dress', walkFrames: 4, label: '티어드 원피스', desc: '프릴이 층층이 흐르는 크림색 롱 원피스' }
  ],

  // 408명 아티스트 만남 대화창에 띄울 그림: { 'NPC001': 'g493' } 처럼 적으면 assets/npcs/gallery/g493.png 를 써요
  artists: {
    // 12-11 다현님 매핑표(g336~g511)를 artists_408.js 이름과 맞춘 것. g347·g506 둘 다 척 베리 → C1 척 베리(NPC210)에는 g347
    // C1
    NPC210: 'g347', // 척 베리
    NPC203: 'g348', // 리틀 리처드
    NPC207: 'g349', // 시스터 로제타 사프
    NPC195: 'g350', // Fats Domino
    NPC198: 'g351', // Jerry Lee Lewis
    NPC209: 'g507', // 엘비스 프레슬리
    // C10
    NPC275: 'g384', // 빌리 아일리시
    NPC280: 'g386', // 케이트 부시
    NPC273: 'g387', // 비요크
    // C2
    NPC006: 'g480', // 듀크 엘링턴
    S016: 'g481', // 카운트 베이시
    NPC007: 'g482', // 루이 암스트롱
    NPC011: 'g483', // 엘라 피츠제럴드
    NPC009: 'g484', // 빌리 홀리데이
    NPC010: 'g485', // 사라 본
    NPC001: 'g493', // Clifford Brown
    // C3
    NPC371: 'g460', // 허비 행콕
    NPC369: 'g463', // 찰스 밍거스
    S004: 'g464', // 오넷 콜먼
    S021: 'g469', // 오스카 피터슨
    S019: 'g470', // 버드 파웰
    NPC364: 'g471', // 아트 블레이키
    NPC313: 'g490', // Stan Getz
    NPC351: 'g491', // Cannonball Adderley
    S023: 'g498', // 호레이스 실버
    // C4
    NPC042: 'g486', // 니나 시몬
    // C5
    NPC212: 'g338', // Hank Williams
    NPC224: 'g342', // 제임스 테일러
    NPC223: 'g346', // 샌디 데니
    NPC220: 'g457', // 메르세데스 소사
    // C6
    NPC120: 'g432', // Santana 밴드 (Carlos Santana 그림)
    NPC175: 'g462', // 웨인 쇼터
    NPC188: 'g508', // 폴 매카트니
    // C7
    S007: 'g425', // 리 스크래치 페리
    NPC319: 'g426', // 밥 말리 (표에서 "또는 Bob Marley", Peter Tosh는 명단에 없음)
    NPC341: 'g429', // 티토 푸엔테
    NPC337: 'g430', // 콤파이 세군도
    NPC322: 'g431', // 아스토르 피아솔라 (표기 차이)
    NPC336: 'g434', // 카에타누 벨로주
    NPC333: 'g435', // 조르지 벤 = Jorge Ben Jor
    NPC331: 'g437', // 요수 은두르 (표기 차이)
    NPC326: 'g438', // 알리 파르카 투레
    NPC339: 'g439', // 토니 앨런
    NPC318: 'g440', // 미리엄 마케바 (표기 차이)
    NPC328: 'g450', // 엑토르 라보에
    // C8
    NPC232: 'g397', // Massive Attack
    NPC252: 'g404', // 프랭키 너클스
    NPC254: 'g405', // 후안 앳킨스
    NPC247: 'g410', // 웬디 카를로스
    NPC236: 'g411', // 델리아 더비셔
    // C9
    NPC304: 'g377', // 켄드릭 라마
    NPC298: 'g378', // 미시 엘리엇
    NPC301: 'g380', // 어 트라이브 콜드 퀘스트
    NPC288: 'g381', // Dr. Dre
    NPC291: 'g382', // OutKast
    NPC305: 'g383', // 퍼블릭 에너미
    // 12-11 다현님 결정: 밴드 대표 그림
    NPC135: 'g509', // The Rolling Stones ← 믹 재거 그림
    NPC110: 'g511', // Led Zeppelin ← 지미 페이지 그림
    // 12-11 다현님 요청: assets/npcs/ 에 원래 있던 그림 15장 + g433 (경로를 통째로 적으면 갤러리 밖 그림도 돼요)
    NPC205: 'assets/npcs/npc_c1_bessie.png', // 베시 스미스
    NPC008: 'assets/npcs/npc_c2_lil.png?v=3', // 릴 하딘 암스트롱
    NPC366: 'assets/npcs/npc_coltrane_static.png', // 존 콜트레인
    NPC334: 'assets/npcs/npc_joao_static.png', // 주앙 지우베르투
    NPC357: 'assets/npcs/npc_miles_static.png', // 마일스 데이비스
    NPC058: 'assets/npcs/npc_c4_marvin.png', // 마빈 게이
    NPC072: 'assets/npcs/npc_c4_stevie.png', // 스티비 원더
    NPC227: 'assets/npcs/npc_c5_carole.png', // 캐럴 킹
    NPC165: 'assets/npcs/npc_c6_beatles.png', // 비틀스
    NPC338: 'assets/npcs/npc_c7_tubby.png', // 킹 터비
    NPC237: 'assets/npcs/npc_c8_donna.png', // 도나 서머
    NPC287: 'assets/npcs/npc_c9_herc.png', // DJ 쿨 허크
    NPC271: 'assets/npcs/npc_c10_mj.png', // 마이클 잭슨
    NPC256: 'assets/npcs/npc_x1_ravi.png', // 라비 샹카르
    NPC349: 'assets/npcs/npc_x2_ymo.png', // 옐로 매직 오케스트라
    NPC335: 'g433', // 지우베르투 지우 (= 질베르투 질, 마을 현장 NPC에서는 뺐어요)
    // 12-11 2차: 새 그림 n206~n486 (다현님 매핑표). 밴드는 대표 멤버 그림.
    NPC363: 'n209', // 소니 롤린스
    NPC367: 'n210', // 짐 홀
    NPC325: 'n212', // 안토니우 카를루스 조빙
    NPC361: 'n215', // 빌 에반스
    NPC201: 'n216', // 로버트 존슨
    NPC204: 'n217', // 머디 워터스
    NPC362: 'n226', // 셀로니어스 몽크
    NPC368: 'n227', // 찰리 파커
    NPC315: 'n228', // 디지 길레스피
    NPC075: 'n232', // 아레사 프랭클린
    NPC088: 'n233', // 제임스 브라운
    NPC221: 'n234', // 밥 딜런
    NPC225: 'n235', // 조니 미첼
    S010: 'n238', // 지미 헨드릭스
    NPC129: 'n238', // The Jimi Hendrix Experience ← 지미 헨드릭스 그림
    NPC266: 'n239', // 데이비드 보위
    NPC179: 'n240', // 존 레논
    NPC182: 'n241', // 퀸 ← 프레디 머큐리 그림
    NPC342: 'n243', // 펠라 쿠티
    NPC320: 'n244', // 셀리아 크루스
    NPC250: 'n246', // 크라프트베르크
    NPC243: 'n247', // 브라이언 이노
    NPC249: 'n248', // 조르조 모로더
    NPC296: 'n251', // 그랜드마스터 플래시
    NPC302: 'n252', // 제이 딜라
    NPC297: 'n253', // 로린 힐
    NPC284: 'n255', // 프린스
    NPC285: 'n256', // 휘트니 휴스턴
    NPC270: 'n257', // 마돈나
    NPC261: 'n258', // 움 쿨숨
    NPC255: 'n260', // 누스라트 파테 알리 칸
    NPC262: 'n261', // 페이루즈
    NPC348: 'n262', // 사카모토 류이치
    NPC345: 'n263', // Haruomi Hosono
    S031: 'n264', // 신중현
    NPC347: 'n265', // 사카모토 규
    NPC257: 'n266', // 라타 망게슈카르
    NPC258: 'n267', // 마단 모한
    NPC259: 'n268', // 마이클 브룩
    NPC260: 'n269', // 사다나
    NPC346: 'n270', // 마쓰타케 히데키
    S032: 'n272', // 서태지와 아이들
    S033: 'n273', // BTS
    NPC002: 'n274', // Frank Sinatra
    NPC004: 'n277', // Judy Garland
    S001: 'n279', // 빌리 스트레이혼
    NPC003: 'n281', // Harry James
    NPC005: 'n282', // Victor Young
    S017: 'n283', // 패츠 월러
    S002: 'n287', // 젤리 롤 모턴
    S006: 'n292', // 우디 거스리
    NPC200: 'n319', // The Crickets ← 버디 홀리 그림
    NPC206: 'n324', // 빅 마마 손턴
    NPC051: 'n325', // 레이 찰스
    NPC193: 'n331', // Big Joe Turner
    NPC194: 'n332', // Bill Haley
    NPC196: 'n333', // Gene Vincent
    NPC197: 'n334', // Jackie Brenston
    NPC199: 'n335', // Pine Top Smith
    NPC211: 'n336', // 클래런스 윌리엄스
    NPC293: 'n339', // Run-DMC
    NPC104: 'n481', // Cream ← 에릭 클랩튼 그림
    NPC178: 'n482', // 조지 해리슨
    NPC190: 'n484', // 핑크 플로이드 ← 데이비드 길모어 그림
    NPC138: 'n486', // The Who ← 피트 타운젠드 그림
    // 1211_235453 자동 투입 (tools/add_artist_images.py)
    S008: 'S008', // 엘튼 존
    S009: 'S009', // 버니 토핀
    NPC202: 'NPC202', // 로비 오스틴
    NPC208: 'NPC208', // 앨버타 헌터
    S011: 'S011', // 미드 럭스 루이스
    S012: 'S012', // 빅 메이시오
    S013: 'S013', // 오티스 스판
    S014: 'S014', // 멤피스 슬림
    S015: 'S015', // 조니 존슨
    S029: 'S029', // 휴이 스미스
    S030: 'S030', // 닥터 존
    S034: 'S034', // 지미 얀시
    S035: 'S035', // 라파예트 리크
    NPC309: 'NPC309', // Chano Pozo
    NPC323: 'NPC323', // 아스트루지 지우베르투
    NPC352: 'NPC352', // Kenny Clarke
    NPC350: 'NPC350', // Bill Evans Trio
    NPC353: 'NPC353', // Mary Lou Williams
    NPC354: 'NPC354', // The Jazz Messengers
    NPC355: 'NPC355', // 로버트 그리니지
    NPC356: 'NPC356', // 리처드 티
    NPC358: 'NPC358', // 마커스 밀러
    NPC359: 'NPC359', // 밥 크랜쇼
    NPC360: 'NPC360', // 벤 라일리
    NPC365: 'NPC365', // 윈턴 켈리
    NPC370: 'NPC370', // 행크 존스
    S003: 'S003', // 바비 티먼스
    S005: 'S005', // 테오 마세로
    S018: 'S018', // 제이 맥샨
    S020: 'S020', // 레드 갈런드
    S022: 'S022', // 에롤 가너
    S027: 'S027', // 조지 듀크
    // 1212_140550 자동 투입 (tools/add_artist_images.py)
    S028: 'S028', // 루이스 봉파
    NPC213: 'NPC213', // Neutral Milk Hotel
    NPC214: 'NPC214', // The Byrds
    NPC215: 'NPC215', // The Carter Family
    NPC216: 'NPC216', // The Eagles
    NPC217: 'NPC217', // The Everly Brothers
    NPC218: 'NPC218', // The Kingston Trio
    NPC219: 'NPC219', // Tori Amos
    NPC222: 'NPC222', // 비올레타 파라
    NPC226: 'NPC226', // 칼리 사이먼
    NPC228: 'NPC228', // 클라우스 포어만
    NPC306: 'NPC306', // Africa 70
    NPC307: 'NPC307', // Augustus Pablo
    NPC308: 'NPC308', // Buena Vista Social Club
    NPC310: 'NPC310', // Jacob Miller
    NPC311: 'NPC311', // Johnny Pacheco
    NPC312: 'NPC312', // Os Mutantes
    NPC314: 'NPC314', // The Wailers
    NPC316: 'NPC316', // 라이 쿠더
    NPC317: 'NPC317', // 마이티 스패로
    NPC321: 'NPC321', // 스카탈라이츠
    NPC324: 'NPC324', // 아유브 오가다
    NPC327: 'NPC327', // 앙젤리크 키조
    NPC329: 'NPC329', // 엘리아데스 오초아
    NPC330: 'NPC330', // 옐로먼
    NPC332: 'NPC332', // 이티 멘사
    NPC340: 'NPC340', // 토토 라 몸포시나
    NPC343: 'NPC343', // 프랑코
    NPC344: 'NPC344', // 허브스
    NPC229: 'NPC229', // CHIC
    NPC230: 'NPC230', // Cybotron
    NPC231: 'NPC231', // Jamie Principle
    NPC233: 'NPC233', // Nine Inch Nails
    NPC234: 'NPC234', // Rhythim Is Rhythim
    NPC235: 'NPC235', // 나일 로저스
    NPC238: 'NPC238', // 딕 밀스
    NPC239: 'NPC239', // 로비 셰익스피어
    NPC240: 'NPC240', // 론 그레이너
    NPC241: 'NPC241', // 루시 마틴
    NPC242: 'NPC242', // 버나드 에드워즈
    NPC244: 'NPC244', // 샤라 넬슨
    NPC245: 'NPC245', // 슬라이 던바
    NPC246: 'NPC246', // 알파 앤더슨
    NPC248: 'NPC248', // 윌 멀론
    NPC251: 'NPC251', // 토니 톰프슨
    NPC253: 'NPC253', // 피트 벨로트
    NPC049: 'NPC049', // 디앤젤로
    NPC100: 'NPC100', // 피노 팔라디노
    NPC286: 'NPC286', // Beck
    NPC289: 'NPC289', // Fugees
    // 1214_104705 자동 투입 (tools/add_artist_images.py)
    NPC290: 'NPC290', // Grandmaster Flash and the Furious Five
    NPC292: 'NPC292', // Red Hot Chili Peppers
    NPC294: 'NPC294', // Snoop Doggy Dogg
    NPC295: 'NPC295', // The Sugarhill Gang
    NPC299: 'NPC299', // 신디 캠벨
    NPC300: 'NPC300', // 실비아 로빈슨
    NPC303: 'NPC303', // 칩 시어린
    S037: 'S037', // 조지 클린턴
    NPC263: 'NPC263', // The Revolution
    NPC264: 'NPC264', // 그레그 필린게인스
    NPC265: 'NPC265', // 네이선 채프먼
    NPC267: 'NPC267', // 데이비드 윌리엄스
    NPC268: 'NPC268', // 루이스 존슨
    NPC269: 'NPC269', // 리언 ‘은두구’ 챈슬러
    NPC272: 'NPC272', // 머라이어 캐리
    NPC274: 'NPC274', // 비욘세
    NPC276: 'NPC276', // 스티브 루카서
    NPC277: 'NPC277', // 에디 밴 헤일런
    NPC278: 'NPC278', // 자넷 잭슨
    NPC279: 'NPC279', // 제프 포카로
    NPC281: 'NPC281', // 퀸시 존스
    NPC282: 'NPC282', // 테일러 스위프트
    NPC283: 'NPC283', // 폴 잭슨 주니어
    NPC012: 'NPC012', // Alabama Shakes
    NPC013: 'NPC013', // Bill Withers
    NPC014: 'NPC014', // Blackstreet
    NPC015: 'NPC015', // Booker T. & the M.G.’s
    NPC016: 'NPC016', // Bootsy’s Rubber Band
    NPC017: 'NPC017', // Boyz II Men
    NPC018: 'NPC018', // Four Tops
    NPC019: 'NPC019', // Funkadelic
    NPC020: 'NPC020', // Ginuwine
    NPC021: 'NPC021', // Justin Timberlake
    NPC022: 'NPC022', // Keith Sweat
    NPC023: 'NPC023', // Parliament
    NPC024: 'NPC024', // Peter Gabriel
    NPC025: 'NPC025', // Queen Pen
    NPC026: 'NPC026', // Rufus
    NPC027: 'NPC027', // Sam & Dave
    NPC028: 'NPC028', // Sly and the Family Stone
    NPC029: 'NPC029', // Smokey Robinson
    NPC030: 'NPC030', // Sonny & Cher
    NPC031: 'NPC031', // Tammi Terrell
    NPC032: 'NPC032', // The Brothers Johnson
    NPC033: 'NPC033', // The Chords
    NPC034: 'NPC034', // The Coasters
    NPC035: 'NPC035', // The Drifters
    NPC036: 'NPC036', // The Impressions
    NPC037: 'NPC037', // The Miracles
    NPC038: 'NPC038', // The Original J.B.'s
    NPC039: 'NPC039', // The Temptations
    NPC040: 'NPC040', // TLC
    NPC041: 'NPC041', // Wilson Pickett
    NPC043: 'NPC043', // 다이애나 로스
    NPC044: 'NPC044', // 더스티 스프링필드
    NPC045: 'NPC045', // 데이비드 샌본
    NPC046: 'NPC046', // 데이비드 프랭크
    NPC047: 'NPC047', // 도널드 ‘덕’ 던
    NPC048: 'NPC048', // 도니 해서웨이
    NPC050: 'NPC050', // 레이 잭슨
    NPC052: 'NPC052', // 레지 그리핀
    NPC053: 'NPC053', // 로버타 플랙
    NPC054: 'NPC054', // 로버트 화이트
    NPC055: 'NPC055', // 로빈 클라크
    NPC056: 'NPC056', // 로저 호킨스
    NPC057: 'NPC057', // 루서 밴드로스
    NPC059: 'NPC059', // 메리 제이 블라이즈
    NPC060: 'NPC060', // 멜리 멜
    NPC061: 'NPC061', // 멜빈 던랩
    NPC062: 'NPC062', // 베이비페이스
    NPC063: 'NPC063', // 보비 로저스
    NPC064: 'NPC064', // 부치 콜린스
    NPC065: 'NPC065', // 비노스 블랙먼
    NPC066: 'NPC066', // 샘 쿡
    NPC067: 'NPC067', // 샤데이
    NPC068: 'NPC068', // 슈프림스
    NPC069: 'NPC069', // 스위트 인스퍼레이션스
    NPC070: 'NPC070', // 스위트하츠 오브 소울
    NPC071: 'NPC071', // 스티브 크로퍼
    NPC073: 'NPC073', // 스푸너 올덤
    NPC074: 'NPC074', // 시저
    NPC076: 'NPC076', // 아이작 헤이스
    NPC077: 'NPC077', // 알 그린
    NPC078: 'NPC078', // 알 잭슨 주니어
    NPC079: 'NPC079', // 알리야
    NPC080: 'NPC080', // 앤디 뉴마크
    NPC081: 'NPC081', // 어마 프랭클린
    NPC082: 'NPC082', // 에이바 체리
    NPC083: 'NPC083', // 오티스 레딩
    NPC084: 'NPC084', // 윌리 윅스
    NPC085: 'NPC085', // 일라이 폰테인
    NPC086: 'NPC086', // 제리 제모트
    NPC087: 'NPC087', // 제임스 개드슨
    NPC089: 'NPC089', // 제임스 제이머슨
    NPC090: 'NPC090', // 차카 칸
    NPC091: 'NPC091', // 카를로스 알로마
    NPC092: 'NPC092', // 캐럴 케이
    NPC093: 'NPC093', // 캐럴린 프랭클린
    NPC094: 'NPC094', // 캣피시 콜린스
    NPC095: 'NPC095', // 커티스 메이필드
    // 12-14 배치4 (87명) 자동 투입 (tools/add_artist_images.py)
    NPC096: 'NPC096', // 코넬 듀프리
    NPC097: 'NPC097', // 클라이드 스터블필드
    NPC098: 'NPC098', // 킹 커티스
    NPC099: 'NPC099', // 토미 코그빌
    S024: 'S024', // 진 해리스
    S025: 'S025', // 모스 앨리슨
    S036: 'S036', // 슬라이 스톤
    NPC101: 'NPC101', // Boston
    NPC102: 'NPC102', // Bruce Springsteen
    NPC103: 'NPC103', // Coldplay
    NPC105: 'NPC105', // Elvis Costello
    NPC106: 'NPC106', // Foo Fighters
    NPC107: 'NPC107', // Foreigner
    NPC108: 'NPC108', // Green Day
    NPC109: 'NPC109', // Jefferson Airplane
    NPC111: 'NPC111', // Les Paul
    NPC112: 'NPC112', // Mary Ford
    NPC113: 'NPC113', // Metallica
    NPC114: 'NPC114', // Minor Threat
    NPC115: 'NPC115', // Mötley Crüe
    NPC116: 'NPC116', // Peter Frampton
    NPC117: 'NPC117', // Phish
    NPC118: 'NPC118', // R.E.M.
    NPC119: 'NPC119', // Roy Orbison
    NPC121: 'NPC121', // Sheryl Crow
    NPC122: 'NPC122', // Simple Minds
    NPC123: 'NPC123', // Steely Dan
    NPC124: 'NPC124', // The Allman Brothers Band
    NPC125: 'NPC125', // The Animals
    NPC126: 'NPC126', // The Attractions
    NPC127: 'NPC127', // The Cars
    NPC128: 'NPC128', // The Crystals
    NPC130: 'NPC130', // The Kingsmen
    NPC131: 'NPC131', // The Kinks
    NPC132: 'NPC132', // The Monkees
    NPC133: 'NPC133', // The Police
    NPC134: 'NPC134', // The Replacements
    NPC136: 'NPC136', // The Ronettes
    NPC137: 'NPC137', // The Sex Pistols
    NPC139: 'NPC139', // U2
    NPC140: 'NPC140', // Wilco
    NPC141: 'NPC141', // Yes
    NPC142: 'NPC142', // 게리 체스터
    NPC143: 'NPC143', // 그레그 맥도널드
    NPC144: 'NPC144', // 글렌 캠벨
    NPC145: 'NPC145', // 너바나
    NPC146: 'NPC146', // 니키 홉킨스
    NPC147: 'NPC147', // 닐 테일러
    NPC148: 'NPC148', // 달린 러브
    NPC149: 'NPC149', // 데이비드 페이치
    NPC150: 'NPC150', // 데이비드 헝게이트
    NPC151: 'NPC151', // 돈 랜디
    NPC152: 'NPC152', // 라디오헤드
    NPC153: 'NPC153', // 라몬스
    NPC154: 'NPC154', // 랠프 맥도널드
    NPC155: 'NPC155', // 러스 새버커스
    NPC156: 'NPC156', // 로이 케이턴
    NPC157: 'NPC157', // 리언 러셀
    NPC158: 'NPC158', // 릭 마로타
    NPC159: 'NPC159', // 마이클 맥도널드
    NPC160: 'NPC160', // 메리 클레이턴
    NPC161: 'NPC161', // 밸러리 심프슨
    NPC162: 'NPC162', // 버나드 퍼디
    NPC163: 'NPC163', // 블랙 사바스
    NPC164: 'NPC164', // 비치 보이스
    NPC166: 'NPC166', // 빌 피트먼
    NPC167: 'NPC167', // 빌리 프레스턴
    NPC168: 'NPC168', // 샘 잉글리스
    NPC169: 'NPC169', // 셸리 패버레이스
    NPC170: 'NPC170', // 스티브 개드
    NPC171: 'NPC171', // 스티브 더글러스
    NPC172: 'NPC172', // 앨 고르고니
    NPC173: 'NPC173', // 앨 케이시
    NPC174: 'NPC174', // 에릭 게일
    NPC176: 'NPC176', // 제이 그레이든
    NPC177: 'NPC177', // 제이 밀리오리
    NPC180: 'NPC180', // 짐 고든
    NPC181: 'NPC181', // 척 레이니
    NPC183: 'NPC183', // 토니 레빈
    NPC184: 'NPC184', // 토미 테데스코
    NPC185: 'NPC185', // 티어스 포 피어스
    NPC186: 'NPC186', // 패티 스미스
    NPC187: 'NPC187', // 패티 오스틴
    NPC189: 'NPC189', // 피비 스노
    NPC191: 'NPC191', // 핼 블레인
    NPC192: 'NPC192', // 휴 매크래컨
    S026: 'S026', // 척 리벨
  },

  npcs: {
    npc_c1_rosetta: { src: 'assets/npcs/gallery/g349.png' }, // 시스터 로제타 사프 (408 갤러리 그림)
    npc_c1_bigmama: { src: 'assets/npcs/gallery/n324.png' }, // 빅 마마 손턴 (12-14)
    npc_c1_stroll: { src: 'assets/npcs/npc_c1_stroll.png?v=2' }, // 교차로 기타리스트 (수채화 스프라이트)
    npc_c2_lil: { src: 'assets/npcs/npc_c2_lil.png?v=3' }, // 릴 하딘 암스트롱 (새 수채화 일러스트)
    npc_c2_ellington: { src: 'assets/npcs/gallery/g480.png' }, // 듀크 엘링턴 (408 갤러리 그림)
    npc_c2_billie: { src: 'assets/npcs/gallery/g484.png' }, // 빌리 홀리데이 (408 갤러리 그림)
    npc_p0_reggie: { src: 'assets/npcs/gallery/S008.png' },   // 레지널드 드와이트 = 젊은 엘튼 존 (12-14)
    npc_sonny_static: { src: 'assets/npcs/gallery/n209.png' }, // 소니 롤린스 (합주실)
    npc_sonny_bridge: { src: 'assets/npcs/gallery/n209.png' }, // 소니 롤린스 (다리)
    npc_jim_hall_static: { src: 'assets/npcs/gallery/n210.png' }, // 짐 홀 (연습방)
    npc_d13_kyuhyun: { src: 'assets/npcs/CAM001.png' }, // 에필로그 이큐현
    // 마을에 서 있는 NPC에 갤러리 그림 쓰기: npc_c6_beatles: { src: 'assets/npcs/gallery/g508.png' },
    // 마을 현장 NPC 93명(npc_g336 등)은 data/town_extras.js 가 여기에 자동으로 넣어요.
    // 특정 NPC만 키나 빠르기를 바꾸고 싶을 때
    // npc_c6_beatles: { height: 175 },
    // npc_c9_herc: { bpm: 104 },
  }
};
