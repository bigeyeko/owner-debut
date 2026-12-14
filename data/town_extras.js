// 마을 현장 NPC — (g433 질베르투 질은 12-11 지우베르투 지우 NPC335 대표 그림으로 옮겨서 뺐어요) 다현님 Gemini 그림 중 artists_408 명단에 없는 91명 + 키스 리처즈(g510, 전깃불거리 펍)
// 12-11 2차: 새 그림 n206~n486 중 408 명단 밖 35명 추가 (npc_nXXX).
// 12-11 Claude 작성. 대사는 모두 ✎ 게임 창작 문장(실제 발언 아님). 세리는 말하지 않고 행동만.
// 빼고 싶은 사람은 아래 EXTRAS 에서 그 줄만 지우면 돼요. 자리(x, y)도 숫자만 바꾸면 옮겨져요.
// 이 파일은 motion_sprites.js 다음, motion_patch.js 앞에 읽혀야 해요(index.html).
(function () {
  const EXTRAS = {
    "afterhours_c5": [
      {
        "id": "npc_g336",
        "name": "조니 캐시",
        "role": "컨트리 · 검은 옷의 가수 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g336"
      },
      {
        "id": "npc_g337",
        "name": "돌리 파튼",
        "role": "컨트리 · 싱어송라이터 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 840,
        "y": 650,
        "speed": 0,
        "waypoints": [
          {
            "x": 840,
            "y": 650
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g337"
      },
      {
        "id": "npc_n291",
        "name": "레너드 코언",
        "role": "싱어송라이터 · 시인 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 540,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 540,
            "y": 470
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_n291"
      },
      {
        "id": "npc_n299",
        "name": "엘리엇 스미스",
        "role": "인디 포크 · 속삭이는 노래 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 870,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 870,
            "y": 470
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n299"
      }
    ],
    "wind_c5": [
      {
        "id": "npc_g339",
        "name": "윌리 넬슨",
        "role": "컨트리 · 기타 · 마을 ✎",
        "color": "#a0584e",
        "x": 3456,
        "y": 1536,
        "speed": 0,
        "waypoints": [
          {
            "x": 3456,
            "y": 1536
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g339"
      },
      {
        "id": "npc_g340",
        "name": "에밀루 해리스",
        "role": "컨트리 · 하모니 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 552,
        "y": 1512,
        "speed": 0,
        "waypoints": [
          {
            "x": 552,
            "y": 1512
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g340"
      },
      {
        "id": "npc_g341",
        "name": "닐 영",
        "role": "포크 록 · 기타 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 720,
        "y": 1872,
        "speed": 0,
        "waypoints": [
          {
            "x": 720,
            "y": 1872
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g341"
      },
      {
        "id": "npc_g343",
        "name": "본 이베어",
        "role": "인디 포크 · 마을 ✎",
        "color": "#c98a3c",
        "x": 1344,
        "y": 792,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 792
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g343"
      },
      {
        "id": "npc_g344",
        "name": "크로스비, 스틸스 & 내시",
        "role": "포크 · 3성 하모니 · 마을 ✎",
        "color": "#4f7f86",
        "x": 1344,
        "y": 1776,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 1776
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g344"
      },
      {
        "id": "npc_g345",
        "name": "짐 크로체",
        "role": "포크 · 이야기 노래 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 1824,
        "y": 552,
        "speed": 0,
        "waypoints": [
          {
            "x": 1824,
            "y": 552
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g345"
      },
      {
        "id": "npc_n236",
        "name": "닉 드레이크",
        "role": "포크 · 기타 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2400,
        "y": 1152,
        "speed": 0,
        "waypoints": [
          {
            "x": 2400,
            "y": 1152
          }
        ],
        "bubble": "...",
        "dialogueId": "town_n236"
      },
      {
        "id": "npc_n289",
        "name": "조안 바에즈",
        "role": "포크 · 노래 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 3456,
        "y": 792,
        "speed": 0,
        "waypoints": [
          {
            "x": 3456,
            "y": 792
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n289"
      },
      {
        "id": "npc_n290",
        "name": "사이먼 앤 가펑클",
        "role": "포크 · 2인 하모니 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 3120,
        "y": 1296,
        "speed": 0,
        "waypoints": [
          {
            "x": 3120,
            "y": 1296
          }
        ],
        "bubble": "...",
        "dialogueId": "town_n290"
      },
      {
        "id": "npc_n293",
        "name": "피트 시거",
        "role": "포크 · 밴조 · 마을 ✎",
        "color": "#a0584e",
        "x": 2520,
        "y": 2160,
        "speed": 0,
        "waypoints": [
          {
            "x": 2520,
            "y": 2160
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n293"
      },
      {
        "id": "npc_n295",
        "name": "잭슨 브라운",
        "role": "싱어송라이터 · 피아노 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2040,
        "y": 1008,
        "speed": 0,
        "waypoints": [
          {
            "x": 2040,
            "y": 1008
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_n295"
      },
      {
        "id": "npc_n296",
        "name": "캣 스티븐스",
        "role": "포크 · 싱어송라이터 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 3240,
        "y": 1992,
        "speed": 0,
        "waypoints": [
          {
            "x": 3240,
            "y": 1992
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n296"
      },
      {
        "id": "npc_n297",
        "name": "밴 모리슨",
        "role": "포크 소울 · 보컬 · 마을 ✎",
        "color": "#c98a3c",
        "x": 2160,
        "y": 1488,
        "speed": 0,
        "waypoints": [
          {
            "x": 2160,
            "y": 1488
          }
        ],
        "bubble": "...",
        "dialogueId": "town_n297"
      },
      {
        "id": "npc_n298",
        "name": "트레이시 채프먼",
        "role": "포크 · 기타 · 마을 ✎",
        "color": "#4f7f86",
        "x": 2880,
        "y": 1680,
        "speed": 0,
        "waypoints": [
          {
            "x": 2880,
            "y": 1680
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_n298"
      },
      {
        "id": "npc_n300",
        "name": "제프 버클리",
        "role": "록 · 보컬과 기타 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 528,
        "y": 792,
        "speed": 0,
        "waypoints": [
          {
            "x": 528,
            "y": 792
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_n300"
      },
      {
        "id": "npc_n301",
        "name": "수프얀 스티븐스",
        "role": "인디 포크 · 여러 악기 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 2472,
        "y": 1824,
        "speed": 0,
        "waypoints": [
          {
            "x": 2472,
            "y": 1824
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n301"
      }
    ],
    "afterhours_c9": [
      {
        "id": "npc_g376",
        "name": "나스",
        "role": "힙합 · 래퍼 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g376"
      },
      {
        "id": "npc_n341",
        "name": "노토리어스 B.I.G.",
        "role": "힙합 · 래퍼 · 마을 ✎",
        "color": "#4f7f86",
        "x": 840,
        "y": 650,
        "speed": 0,
        "waypoints": [
          {
            "x": 840,
            "y": 650
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n341"
      }
    ],
    "hiphop_c9": [
      {
        "id": "npc_g379",
        "name": "우탱 클랜",
        "role": "힙합 · 크루 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 1344,
        "y": 1680,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 1680
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g379"
      },
      {
        "id": "npc_n340",
        "name": "투팍",
        "role": "힙합 · 래퍼 · 마을 ✎",
        "color": "#c98a3c",
        "x": 630,
        "y": 490,
        "speed": 0,
        "waypoints": [
          {
            "x": 630,
            "y": 490
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_n340"
      }
    ],
    "afterhours_c10": [
      {
        "id": "npc_g385",
        "name": "두아 리파",
        "role": "팝 · 댄스 · 마을 ✎",
        "color": "#a0584e",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g385"
      },
      {
        "id": "npc_g388",
        "name": "셀린 디온",
        "role": "팝 · 발라드 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 840,
        "y": 650,
        "speed": 0,
        "waypoints": [
          {
            "x": 840,
            "y": 650
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g388"
      }
    ],
    "pop_c10": [
      {
        "id": "npc_g389",
        "name": "바브라 스트라이샌드",
        "role": "팝 · 뮤지컬 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 790,
        "y": 890,
        "speed": 0,
        "waypoints": [
          {
            "x": 790,
            "y": 890
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g389"
      },
      {
        "id": "npc_g390",
        "name": "카펜터스",
        "role": "팝 · 남매 듀오 · 마을 ✎",
        "color": "#c98a3c",
        "x": 1390,
        "y": 1570,
        "speed": 0,
        "waypoints": [
          {
            "x": 1390,
            "y": 1570
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g390"
      },
      {
        "id": "npc_g391",
        "name": "필 콜린스",
        "role": "팝 · 드럼과 노래 · 마을 ✎",
        "color": "#4f7f86",
        "x": 1670,
        "y": 690,
        "speed": 0,
        "waypoints": [
          {
            "x": 1670,
            "y": 690
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g391"
      },
      {
        "id": "npc_g392",
        "name": "버트 바카라",
        "role": "작곡 · 편곡 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 2110,
        "y": 2130,
        "speed": 0,
        "waypoints": [
          {
            "x": 2110,
            "y": 2130
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g392"
      },
      {
        "id": "npc_g393",
        "name": "맥스 마틴",
        "role": "팝 프로듀서 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 2550,
        "y": 890,
        "speed": 0,
        "waypoints": [
          {
            "x": 2550,
            "y": 890
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g393"
      }
    ],
    "afterhours_c8": [
      {
        "id": "npc_g394",
        "name": "장 미셸 자르",
        "role": "전자음악 · 신시사이저 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g394"
      },
      {
        "id": "npc_g395",
        "name": "반젤리스",
        "role": "전자음악 · 영화음악 · 마을 ✎",
        "color": "#a0584e",
        "x": 840,
        "y": 650,
        "speed": 0,
        "waypoints": [
          {
            "x": 840,
            "y": 650
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g395"
      }
    ],
    "light_c8": [
      {
        "id": "npc_g396",
        "name": "에이펙스 트윈",
        "role": "전자음악 · 실험 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 792,
        "y": 648,
        "speed": 0,
        "waypoints": [
          {
            "x": 792,
            "y": 648
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g396"
      },
      {
        "id": "npc_g398",
        "name": "포티스헤드",
        "role": "트립합 · 보컬 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 1344,
        "y": 1104,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 1104
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g398"
      },
      {
        "id": "npc_g399",
        "name": "케미컬 브라더스",
        "role": "빅 비트 · 듀오 · 마을 ✎",
        "color": "#c98a3c",
        "x": 1296,
        "y": 840,
        "speed": 0,
        "waypoints": [
          {
            "x": 1296,
            "y": 840
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g399"
      },
      {
        "id": "npc_g400",
        "name": "프로디지",
        "role": "브레이크비트 · 레이브 · 마을 ✎",
        "color": "#4f7f86",
        "x": 1440,
        "y": 2112,
        "speed": 0,
        "waypoints": [
          {
            "x": 1440,
            "y": 2112
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g400"
      },
      {
        "id": "npc_g401",
        "name": "언더월드",
        "role": "테크노 · 듀오 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 2160,
        "y": 1440,
        "speed": 0,
        "waypoints": [
          {
            "x": 2160,
            "y": 1440
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g401"
      },
      {
        "id": "npc_g402",
        "name": "오비탈",
        "role": "테크노 · 형제 듀오 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 2400,
        "y": 672,
        "speed": 0,
        "waypoints": [
          {
            "x": 2400,
            "y": 672
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g402"
      },
      {
        "id": "npc_g403",
        "name": "래리 레반",
        "role": "디제이 · 클럽 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 2520,
        "y": 1344,
        "speed": 0,
        "waypoints": [
          {
            "x": 2520,
            "y": 1344
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g403"
      },
      {
        "id": "npc_g406",
        "name": "데릭 메이",
        "role": "디트로이트 테크노 · 마을 ✎",
        "color": "#a0584e",
        "x": 3120,
        "y": 600,
        "speed": 0,
        "waypoints": [
          {
            "x": 3120,
            "y": 600
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g406"
      },
      {
        "id": "npc_g407",
        "name": "제프 밀스",
        "role": "테크노 · 디제이 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2040,
        "y": 2064,
        "speed": 0,
        "waypoints": [
          {
            "x": 2040,
            "y": 2064
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g407"
      },
      {
        "id": "npc_g408",
        "name": "칼 크레이그",
        "role": "디트로이트 테크노 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 1392,
        "y": 1344,
        "speed": 0,
        "waypoints": [
          {
            "x": 1392,
            "y": 1344
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g408"
      },
      {
        "id": "npc_g409",
        "name": "리치 호틴",
        "role": "미니멀 테크노 · 마을 ✎",
        "color": "#c98a3c",
        "x": 2352,
        "y": 1080,
        "speed": 0,
        "waypoints": [
          {
            "x": 2352,
            "y": 1080
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g409"
      },
      {
        "id": "npc_g412",
        "name": "수잔 치아니",
        "role": "신시사이저 · 작곡 · 마을 ✎",
        "color": "#4f7f86",
        "x": 3312,
        "y": 1056,
        "speed": 0,
        "waypoints": [
          {
            "x": 3312,
            "y": 1056
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g412"
      },
      {
        "id": "npc_g413",
        "name": "클라우스 슐체",
        "role": "전자음악 · 독일 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 3000,
        "y": 2268,
        "speed": 0,
        "waypoints": [
          {
            "x": 3000,
            "y": 2268
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g413"
      },
      {
        "id": "npc_g414",
        "name": "탠저린 드림",
        "role": "전자음악 · 시퀀서 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 720,
        "y": 2160,
        "speed": 0,
        "waypoints": [
          {
            "x": 720,
            "y": 2160
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g414"
      },
      {
        "id": "npc_g415",
        "name": "보즈 오브 캐나다",
        "role": "전자음악 · 듀오 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 1080,
        "y": 1296,
        "speed": 0,
        "waypoints": [
          {
            "x": 1080,
            "y": 1296
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g415"
      },
      {
        "id": "npc_g416",
        "name": "베리얼",
        "role": "전자음악 · 런던 · 마을 ✎",
        "color": "#a0584e",
        "x": 1728,
        "y": 2064,
        "speed": 0,
        "waypoints": [
          {
            "x": 1728,
            "y": 2064
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g416"
      },
      {
        "id": "npc_g417",
        "name": "포 텟",
        "role": "전자음악 · 프로듀서 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2688,
        "y": 1848,
        "speed": 0,
        "waypoints": [
          {
            "x": 2688,
            "y": 1848
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g417"
      },
      {
        "id": "npc_g418",
        "name": "플라잉 로터스",
        "role": "비트 · 프로듀서 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 2040,
        "y": 912,
        "speed": 0,
        "waypoints": [
          {
            "x": 2040,
            "y": 912
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g418"
      },
      {
        "id": "npc_g419",
        "name": "디페쉬 모드",
        "role": "신스팝 · 밴드 · 마을 ✎",
        "color": "#c98a3c",
        "x": 1152,
        "y": 672,
        "speed": 0,
        "waypoints": [
          {
            "x": 1152,
            "y": 672
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g419"
      },
      {
        "id": "npc_g420",
        "name": "뉴 오더",
        "role": "신스팝 · 밴드 · 마을 ✎",
        "color": "#4f7f86",
        "x": 2064,
        "y": 1200,
        "speed": 0,
        "waypoints": [
          {
            "x": 2064,
            "y": 1200
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g420"
      },
      {
        "id": "npc_g421",
        "name": "펫 샵 보이즈",
        "role": "신스팝 · 듀오 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 2880,
        "y": 2112,
        "speed": 0,
        "waypoints": [
          {
            "x": 2880,
            "y": 2112
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g421"
      },
      {
        "id": "npc_g422",
        "name": "게리 뉴먼",
        "role": "신스팝 · 신시사이저 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 1104,
        "y": 2160,
        "speed": 0,
        "waypoints": [
          {
            "x": 1104,
            "y": 2160
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g422"
      },
      {
        "id": "npc_g423",
        "name": "아비치",
        "role": "EDM · 프로듀서 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 408,
        "y": 1680,
        "speed": 0,
        "waypoints": [
          {
            "x": 408,
            "y": 1680
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g423"
      },
      {
        "id": "npc_g424",
        "name": "소피",
        "role": "전자음악 · 프로듀서 · 마을 ✎",
        "color": "#a0584e",
        "x": 2760,
        "y": 840,
        "speed": 0,
        "waypoints": [
          {
            "x": 2760,
            "y": 840
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g424"
      },
      {
        "id": "npc_n249",
        "name": "다프트 펑크",
        "role": "프렌치 하우스 · 듀오 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 1632,
        "y": 1464,
        "speed": 0,
        "waypoints": [
          {
            "x": 1632,
            "y": 1464
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_n249"
      }
    ],
    "afterhours_c7": [
      {
        "id": "npc_g427",
        "name": "지미 클리프",
        "role": "레게 · 보컬 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g427"
      },
      {
        "id": "npc_g428",
        "name": "투츠 히버트",
        "role": "레게 · 스카 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 840,
        "y": 650,
        "speed": 0,
        "waypoints": [
          {
            "x": 840,
            "y": 650
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g428"
      }
    ],
    "global_c7": [
      {
        "id": "npc_g436",
        "name": "엘리스 헤지나",
        "role": "브라질 · 보컬 · 마을 ✎",
        "color": "#4f7f86",
        "x": 312,
        "y": 1728,
        "speed": 0,
        "waypoints": [
          {
            "x": 312,
            "y": 1728
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g436"
      },
      {
        "id": "npc_g441",
        "name": "휴 마세켈라",
        "role": "남아공 · 트럼펫 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 1128,
        "y": 912,
        "speed": 0,
        "waypoints": [
          {
            "x": 1128,
            "y": 912
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g441"
      },
      {
        "id": "npc_g442",
        "name": "티나리웬",
        "role": "사하라 블루스 · 밴드 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 1344,
        "y": 1656,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 1656
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g442"
      },
      {
        "id": "npc_g443",
        "name": "세자리아 에보라",
        "role": "카보베르데 · 모르나 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 2112,
        "y": 864,
        "speed": 0,
        "waypoints": [
          {
            "x": 2112,
            "y": 864
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g443"
      },
      {
        "id": "npc_g444",
        "name": "아말리아 호드리게스",
        "role": "포르투갈 · 파두 · 마을 ✎",
        "color": "#a0584e",
        "x": 2640,
        "y": 1536,
        "speed": 0,
        "waypoints": [
          {
            "x": 2640,
            "y": 1536
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g444"
      },
      {
        "id": "npc_g445",
        "name": "파코 데 루시아",
        "role": "플라멩코 · 기타 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2832,
        "y": 768,
        "speed": 0,
        "waypoints": [
          {
            "x": 2832,
            "y": 768
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g445"
      },
      {
        "id": "npc_g446",
        "name": "구스타보 세라티",
        "role": "아르헨티나 · 록 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 3456,
        "y": 1752,
        "speed": 0,
        "waypoints": [
          {
            "x": 3456,
            "y": 1752
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g446"
      },
      {
        "id": "npc_g447",
        "name": "샤키라",
        "role": "라틴 팝 · 댄스 · 마을 ✎",
        "color": "#c98a3c",
        "x": 1008,
        "y": 2136,
        "speed": 0,
        "waypoints": [
          {
            "x": 1008,
            "y": 2136
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g447"
      },
      {
        "id": "npc_g448",
        "name": "배드 버니",
        "role": "레게톤 · 래퍼 · 마을 ✎",
        "color": "#4f7f86",
        "x": 2040,
        "y": 1392,
        "speed": 0,
        "waypoints": [
          {
            "x": 2040,
            "y": 1392
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g448"
      },
      {
        "id": "npc_g449",
        "name": "로살리아",
        "role": "플라멩코 팝 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 2640,
        "y": 1200,
        "speed": 0,
        "waypoints": [
          {
            "x": 2640,
            "y": 1200
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g449"
      },
      {
        "id": "npc_g451",
        "name": "윌리 콜론",
        "role": "살사 · 트롬본 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 2928,
        "y": 1680,
        "speed": 0,
        "waypoints": [
          {
            "x": 2928,
            "y": 1680
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g451"
      },
      {
        "id": "npc_g452",
        "name": "루벤 블라데스",
        "role": "살사 · 싱어송라이터 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 528,
        "y": 1992,
        "speed": 0,
        "waypoints": [
          {
            "x": 528,
            "y": 1992
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g452"
      },
      {
        "id": "npc_g453",
        "name": "이브라힘 페레르",
        "role": "쿠바 · 보컬 · 마을 ✎",
        "color": "#a0584e",
        "x": 2400,
        "y": 1104,
        "speed": 0,
        "waypoints": [
          {
            "x": 2400,
            "y": 1104
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g453"
      },
      {
        "id": "npc_g454",
        "name": "셀레나",
        "role": "테하노 · 팝 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 528,
        "y": 1152,
        "speed": 0,
        "waypoints": [
          {
            "x": 528,
            "y": 1152
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g454"
      },
      {
        "id": "npc_g455",
        "name": "후안 가브리엘",
        "role": "멕시코 · 싱어송라이터 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 1440,
        "y": 816,
        "speed": 0,
        "waypoints": [
          {
            "x": 1440,
            "y": 816
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g455"
      },
      {
        "id": "npc_g456",
        "name": "비센테 페르난데스",
        "role": "멕시코 · 란체라 · 마을 ✎",
        "color": "#c98a3c",
        "x": 720,
        "y": 1872,
        "speed": 0,
        "waypoints": [
          {
            "x": 720,
            "y": 1872
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g456"
      },
      {
        "id": "npc_g458",
        "name": "페레스 프라도",
        "role": "맘보 · 악단 · 마을 ✎",
        "color": "#4f7f86",
        "x": 1824,
        "y": 1512,
        "speed": 0,
        "waypoints": [
          {
            "x": 1824,
            "y": 1512
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g458"
      },
      {
        "id": "npc_g459",
        "name": "버나 보이",
        "role": "아프로비츠 · 보컬 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 1728,
        "y": 864,
        "speed": 0,
        "waypoints": [
          {
            "x": 1728,
            "y": 864
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g459"
      }
    ],
    "ny_street_1959": [
      {
        "id": "npc_g461",
        "name": "칙 코리아",
        "role": "재즈 · 피아노 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 960,
        "y": 516,
        "speed": 0,
        "waypoints": [
          {
            "x": 960,
            "y": 516
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g461"
      },
      {
        "id": "npc_g465",
        "name": "선 라",
        "role": "재즈 · 아방가르드 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 792,
        "y": 1740,
        "speed": 0,
        "waypoints": [
          {
            "x": 792,
            "y": 1740
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g465"
      },
      {
        "id": "npc_g466",
        "name": "앨리스 콜트레인",
        "role": "재즈 · 하프와 오르간 · 마을 ✎",
        "color": "#a0584e",
        "x": 1344,
        "y": 840,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 840
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g466"
      },
      {
        "id": "npc_g467",
        "name": "파로아 샌더스",
        "role": "재즈 · 색소폰 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2232,
        "y": 1440,
        "speed": 0,
        "waypoints": [
          {
            "x": 2232,
            "y": 1440
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g467"
      },
      {
        "id": "npc_g468",
        "name": "키스 자렛",
        "role": "재즈 · 피아노 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 1440,
        "y": 576,
        "speed": 0,
        "waypoints": [
          {
            "x": 1440,
            "y": 576
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g468"
      },
      {
        "id": "npc_g472",
        "name": "맥스 로치",
        "role": "재즈 · 드럼 · 마을 ✎",
        "color": "#c98a3c",
        "x": 2400,
        "y": 1416,
        "speed": 0,
        "waypoints": [
          {
            "x": 2400,
            "y": 1416
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g472"
      },
      {
        "id": "npc_g473",
        "name": "엘빈 존스",
        "role": "재즈 · 드럼 · 마을 ✎",
        "color": "#4f7f86",
        "x": 3000,
        "y": 600,
        "speed": 0,
        "waypoints": [
          {
            "x": 3000,
            "y": 600
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g473"
      },
      {
        "id": "npc_g474",
        "name": "토니 윌리엄스",
        "role": "재즈 · 드럼 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 3480,
        "y": 1776,
        "speed": 0,
        "waypoints": [
          {
            "x": 3480,
            "y": 1776
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g474"
      },
      {
        "id": "npc_g475",
        "name": "재코 패스토리우스",
        "role": "재즈 · 베이스 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 2880,
        "y": 936,
        "speed": 0,
        "waypoints": [
          {
            "x": 2880,
            "y": 936
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g475"
      },
      {
        "id": "npc_g476",
        "name": "론 카터",
        "role": "재즈 · 베이스 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 1872,
        "y": 960,
        "speed": 0,
        "waypoints": [
          {
            "x": 1872,
            "y": 960
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g476"
      },
      {
        "id": "npc_g477",
        "name": "레이 브라운",
        "role": "재즈 · 베이스 · 마을 ✎",
        "color": "#a0584e",
        "x": 792,
        "y": 1560,
        "speed": 0,
        "waypoints": [
          {
            "x": 792,
            "y": 1560
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g477"
      },
      {
        "id": "npc_g478",
        "name": "웨스 몽고메리",
        "role": "재즈 · 기타 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2520,
        "y": 1128,
        "speed": 0,
        "waypoints": [
          {
            "x": 2520,
            "y": 1128
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g478"
      },
      {
        "id": "npc_g479",
        "name": "팻 메스니",
        "role": "재즈 · 기타 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 2040,
        "y": 1872,
        "speed": 0,
        "waypoints": [
          {
            "x": 2040,
            "y": 1872
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g479"
      },
      {
        "id": "npc_g492",
        "name": "덱스터 고든",
        "role": "재즈 · 테너 색소폰 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 1680,
        "y": 792,
        "speed": 0,
        "waypoints": [
          {
            "x": 1680,
            "y": 792
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g492"
      },
      {
        "id": "npc_g494",
        "name": "리 모건",
        "role": "재즈 · 트럼펫 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 1152,
        "y": 1728,
        "speed": 0,
        "waypoints": [
          {
            "x": 1152,
            "y": 1728
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g494"
      },
      {
        "id": "npc_g499",
        "name": "맥코이 타이너",
        "role": "재즈 · 피아노 · 마을 ✎",
        "color": "#c98a3c",
        "x": 672,
        "y": 600,
        "speed": 0,
        "waypoints": [
          {
            "x": 672,
            "y": 600
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g499"
      },
      {
        "id": "npc_g500",
        "name": "에릭 돌피",
        "role": "재즈 · 색소폰과 플루트 · 마을 ✎",
        "color": "#4f7f86",
        "x": 2664,
        "y": 624,
        "speed": 0,
        "waypoints": [
          {
            "x": 2664,
            "y": 624
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g500"
      },
      {
        "id": "npc_g501",
        "name": "프레디 허바드",
        "role": "재즈 · 트럼펫 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 1992,
        "y": 1152,
        "speed": 0,
        "waypoints": [
          {
            "x": 1992,
            "y": 1152
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g501"
      },
      {
        "id": "npc_g502",
        "name": "아마드 자말",
        "role": "재즈 · 피아노 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 2304,
        "y": 1680,
        "speed": 0,
        "waypoints": [
          {
            "x": 2304,
            "y": 1680
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g502"
      },
      {
        "id": "npc_g503",
        "name": "에스페란자 스팔딩",
        "role": "재즈 · 베이스와 노래 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 3408,
        "y": 696,
        "speed": 0,
        "waypoints": [
          {
            "x": 3408,
            "y": 696
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g503"
      },
      {
        "id": "npc_g504",
        "name": "카마시 워싱턴",
        "role": "재즈 · 색소폰 · 마을 ✎",
        "color": "#a0584e",
        "x": 1080,
        "y": 648,
        "speed": 0,
        "waypoints": [
          {
            "x": 1080,
            "y": 648
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g504"
      },
      {
        "id": "npc_g505",
        "name": "로버트 글래스퍼",
        "role": "재즈 · 피아노 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 384,
        "y": 564,
        "speed": 0,
        "waypoints": [
          {
            "x": 384,
            "y": 564
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_g505"
      },
      {
        "id": "npc_n213",
        "name": "쳇 베이커",
        "role": "재즈 · 트럼펫과 노래 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 3240,
        "y": 912,
        "speed": 0,
        "waypoints": [
          {
            "x": 3240,
            "y": 912
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n213"
      }
    ],
    "afterhours_c6": [
      {
        "id": "npc_g510",
        "name": "키스 리처즈",
        "role": "록 · 기타 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 870,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 870,
            "y": 470
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g510"
      },
      {
        "id": "npc_n479",
        "name": "로버트 플랜트",
        "role": "록 · 보컬 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_n479"
      },
      {
        "id": "npc_n480",
        "name": "존 본햄",
        "role": "록 · 드럼 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 840,
        "y": 650,
        "speed": 0,
        "waypoints": [
          {
            "x": 840,
            "y": 650
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n480"
      }
    ],
    "roots_d01": [
      {
        "id": "npc_n214",
        "name": "비비 킹",
        "role": "블루스 · 기타 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 720,
        "y": 576,
        "speed": 0,
        "waypoints": [
          {
            "x": 720,
            "y": 576
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_n214"
      },
      {
        "id": "npc_n320",
        "name": "하울링 울프",
        "role": "블루스 · 보컬 · 마을 ✎",
        "color": "#a0584e",
        "x": 768,
        "y": 1104,
        "speed": 0,
        "waypoints": [
          {
            "x": 768,
            "y": 1104
          }
        ],
        "bubble": "...",
        "dialogueId": "town_n320"
      },
      {
        "id": "npc_n321",
        "name": "존 리 후커",
        "role": "블루스 · 기타 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 1344,
        "y": 1344,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 1344
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_n321"
      },
      {
        "id": "npc_n322",
        "name": "리드 벨리",
        "role": "포크 블루스 · 12줄 기타 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 1728,
        "y": 2112,
        "speed": 0,
        "waypoints": [
          {
            "x": 1728,
            "y": 2112
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n322"
      },
      {
        "id": "npc_n323",
        "name": "보 디들리",
        "role": "로큰롤 · 기타 · 마을 ✎",
        "color": "#c98a3c",
        "x": 1872,
        "y": 552,
        "speed": 0,
        "waypoints": [
          {
            "x": 1872,
            "y": 552
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_n323"
      },
      {
        "id": "npc_n326",
        "name": "손 하우스",
        "role": "델타 블루스 · 기타 · 마을 ✎",
        "color": "#4f7f86",
        "x": 1680,
        "y": 1680,
        "speed": 0,
        "waypoints": [
          {
            "x": 1680,
            "y": 1680
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n326"
      },
      {
        "id": "npc_n327",
        "name": "T-본 워커",
        "role": "블루스 · 전기 기타 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 2760,
        "y": 1488,
        "speed": 0,
        "waypoints": [
          {
            "x": 2760,
            "y": 1488
          }
        ],
        "bubble": "...",
        "dialogueId": "town_n327"
      },
      {
        "id": "npc_n328",
        "name": "엘모어 제임스",
        "role": "블루스 · 슬라이드 기타 · 마을 ✎",
        "color": "#8a6a4f",
        "x": 2160,
        "y": 2064,
        "speed": 0,
        "waypoints": [
          {
            "x": 2160,
            "y": 2064
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_n328"
      },
      {
        "id": "npc_n329",
        "name": "로니 존슨",
        "role": "블루스 · 기타 솔로 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 3120,
        "y": 1008,
        "speed": 0,
        "waypoints": [
          {
            "x": 3120,
            "y": 1008
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n329"
      },
      {
        "id": "npc_n338",
        "name": "블라인드 레몬 제퍼슨",
        "role": "블루스 · 거리의 기타 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 2400,
        "y": 936,
        "speed": 0,
        "waypoints": [
          {
            "x": 2400,
            "y": 936
          }
        ],
        "bubble": "...",
        "dialogueId": "town_n338"
      }
    ],
    "afterhours_c4": [
      {
        "id": "npc_n218",
        "name": "에타 제임스",
        "role": "R&B · 보컬 · 마을 ✎",
        "color": "#a0584e",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n218"
      }
    ],
    "harbor_d02": [
      {
        "id": "npc_n276",
        "name": "킹 올리버",
        "role": "재즈 · 코넷 · 마을 ✎",
        "color": "#c98a3c",
        "x": 1344,
        "y": 2016,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 2016
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n276"
      },
      {
        "id": "npc_g487",
        "name": "냇 킹 콜",
        "role": "재즈 · 피아노와 노래 · 마을 ✎",
        "color": "#c98a3c",
        "x": 3120,
        "y": 1104,
        "speed": 0,
        "waypoints": [
          {
            "x": 3120,
            "y": 1104
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g487"
      },
      {
        "id": "npc_g488",
        "name": "콜먼 호킨스",
        "role": "재즈 · 테너 색소폰 · 마을 ✎",
        "color": "#4f7f86",
        "x": 600,
        "y": 960,
        "speed": 0,
        "waypoints": [
          {
            "x": 600,
            "y": 960
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g488"
      },
      {
        "id": "npc_g489",
        "name": "레스터 영",
        "role": "재즈 · 테너 색소폰 · 마을 ✎",
        "color": "#9a6b8f",
        "x": 2592,
        "y": 2112,
        "speed": 0,
        "waypoints": [
          {
            "x": 2592,
            "y": 2112
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g489"
      },
      {
        "id": "npc_g495",
        "name": "베니 굿맨",
        "role": "스윙 · 클라리넷 · 마을 ✎",
        "color": "#a0584e",
        "x": 1248,
        "y": 1512,
        "speed": 0,
        "waypoints": [
          {
            "x": 1248,
            "y": 1512
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_g495"
      },
      {
        "id": "npc_g496",
        "name": "장고 라인하르트",
        "role": "집시 재즈 · 기타 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 2976,
        "y": 1488,
        "speed": 0,
        "waypoints": [
          {
            "x": 2976,
            "y": 1488
          }
        ],
        "bubble": "...",
        "dialogueId": "town_g496"
      },
      {
        "id": "npc_g497",
        "name": "아트 테이텀",
        "role": "재즈 · 피아노 · 마을 ✎",
        "color": "#7b6fd6",
        "x": 1344,
        "y": 600,
        "speed": 0,
        "waypoints": [
          {
            "x": 1344,
            "y": 600
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_g497"
      }
    ],
    "afterhours_c2": [
      {
        "id": "npc_n286",
        "name": "시드니 베셰",
        "role": "재즈 · 소프라노 색소폰 · 마을 ✎",
        "color": "#4f7f86",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_n286"
      }
    ],
    "afterhours_c1": [
      {
        "id": "npc_n330",
        "name": "마 레이니",
        "role": "클래식 블루스 · 보컬 · 마을 ✎",
        "color": "#a0584e",
        "x": 290,
        "y": 470,
        "speed": 0,
        "waypoints": [
          {
            "x": 290,
            "y": 470
          }
        ],
        "bubble": "♫",
        "dialogueId": "town_n330"
      },
      {
        "id": "npc_n337",
        "name": "리틀 월터",
        "role": "블루스 · 하모니카 · 마을 ✎",
        "color": "#6f8f5a",
        "x": 840,
        "y": 650,
        "speed": 0,
        "waypoints": [
          {
            "x": 840,
            "y": 650
          }
        ],
        "bubble": "♪",
        "dialogueId": "town_n337"
      }
    ],
    "electric_c6": [
      {
        "id": "npc_n483",
        "name": "링고 스타",
        "role": "록 · 드럼 · 마을 ✎",
        "color": "#5b7fa6",
        "x": 1560,
        "y": 1104,
        "speed": 0,
        "waypoints": [
          {
            "x": 1560,
            "y": 1104
          }
        ],
        "bubble": "...",
        "dialogueId": "town_n483"
      },
      {
        "id": "npc_n485",
        "name": "로저 워터스",
        "role": "록 · 베이스와 콘셉트 · 마을 ✎",
        "color": "#a0584e",
        "x": 2640,
        "y": 2160,
        "speed": 0,
        "waypoints": [
          {
            "x": 2640,
            "y": 2160
          }
        ],
        "bubble": "♬",
        "dialogueId": "town_n485"
      }
    ]
  };
  const LINES = {
    "town_g336": [
      {
        "speaker": "조니 캐시 ✎",
        "portrait": "npc",
        "text": "검은 옷을 입으면 노래가 조금 더 정직해지는 기분이 들어. 오늘은 어떤 이야기를 부를래?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g337": [
      {
        "speaker": "돌리 파튼 ✎",
        "portrait": "npc",
        "text": "반짝이는 옷도 좋지만, 노래는 결국 고향 집 부엌 이야기에서 시작돼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g339": [
      {
        "speaker": "윌리 넬슨 ✎",
        "portrait": "npc",
        "text": "이 낡은 기타 구멍 보여? 노래를 오래 부르면 악기도 같이 나이를 먹더라."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g340": [
      {
        "speaker": "에밀루 해리스 ✎",
        "portrait": "npc",
        "text": "남의 노래에 화음을 얹을 때, 나는 그 사람 목소리를 제일 오래 듣게 돼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g341": [
      {
        "speaker": "닐 영 ✎",
        "portrait": "npc",
        "text": "조금 거칠어도 괜찮아. 떨리는 목소리가 오히려 진짜처럼 들릴 때가 있거든."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g343": [
      {
        "speaker": "본 이베어 ✎",
        "portrait": "npc",
        "text": "겨울 오두막에 혼자 있으면, 내 목소리가 여러 겹으로 들려. 그걸 그대로 녹음했지."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g344": [
      {
        "speaker": "크로스비, 스틸스 & 내시 ✎",
        "portrait": "npc",
        "text": "셋이 숨을 같이 쉬면 한 사람 목소리처럼 들려. 너도 세리랑 같이 숨 쉬어 봐."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g345": [
      {
        "speaker": "짐 크로체 ✎",
        "portrait": "npc",
        "text": "노래 한 곡에 사람 하나씩 넣어 두는 게 내 버릇이야. 오늘은 누구를 넣을까?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g376": [
      {
        "speaker": "나스 ✎",
        "portrait": "npc",
        "text": "창밖 풍경을 한 줄씩 받아 적다 보면, 그게 그대로 가사가 돼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g379": [
      {
        "speaker": "우탱 클랜 ✎",
        "portrait": "npc",
        "text": "우리는 아홉 명이 마이크 하나를 돌려 써. 차례를 기다리는 것도 실력이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g385": [
      {
        "speaker": "두아 리파 ✎",
        "portrait": "npc",
        "text": "춤추고 싶은 노래인데 가사는 조금 쓸쓸해도 돼. 그 사이가 제일 재밌어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g388": [
      {
        "speaker": "셀린 디온 ✎",
        "portrait": "npc",
        "text": "큰 소리를 내기 전에, 아주 작은 소리부터 아껴 두는 거야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g389": [
      {
        "speaker": "바브라 스트라이샌드 ✎",
        "portrait": "npc",
        "text": "노래도 대사처럼 한 단어씩 의미를 담아 불러 봐. 무대가 달라질 거야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g390": [
      {
        "speaker": "카펜터스 ✎",
        "portrait": "npc",
        "text": "오빠는 화음을 쌓고, 나는 드럼 앞에서 노래했어. 가족끼리 하는 음악은 따뜻해."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g391": [
      {
        "speaker": "필 콜린스 ✎",
        "portrait": "npc",
        "text": "드럼 소리 하나로도 방 크기가 달라져. 한번 크게 울려 볼까?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g392": [
      {
        "speaker": "버트 바카라 ✎",
        "portrait": "npc",
        "text": "박자를 살짝 비틀면 멜로디가 고개를 갸웃해. 그게 매력이지."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g393": [
      {
        "speaker": "맥스 마틴 ✎",
        "portrait": "npc",
        "text": "후렴은 처음 듣는 사람도 따라 부를 수 있어야 해. 단어 수를 세어 봐."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g394": [
      {
        "speaker": "장 미셸 자르 ✎",
        "portrait": "npc",
        "text": "신시사이저 소리를 하늘에 쏘아 올리면, 도시 전체가 무대가 돼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g395": [
      {
        "speaker": "반젤리스 ✎",
        "portrait": "npc",
        "text": "건반 하나를 길게 누르고 있으면, 그 안에서 바람이 불어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g396": [
      {
        "speaker": "에이펙스 트윈 ✎",
        "portrait": "npc",
        "text": "리듬을 잘게 쪼개 봐. 아주 작은 조각에도 표정이 있어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g398": [
      {
        "speaker": "포티스헤드 ✎",
        "portrait": "npc",
        "text": "목소리는 속삭이듯, 비트는 느리게. 비 오는 밤 같은 소리를 만들어 보자."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g399": [
      {
        "speaker": "케미컬 브라더스 ✎",
        "portrait": "npc",
        "text": "큰 북소리랑 이상한 소음을 섞으면 사람들이 자꾸 뛰더라."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g400": [
      {
        "speaker": "프로디지 ✎",
        "portrait": "npc",
        "text": "빠른 비트 위에서는 가만히 서 있기가 더 어려워!"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g401": [
      {
        "speaker": "언더월드 ✎",
        "portrait": "npc",
        "text": "같은 문장을 계속 되풀이하면, 언젠가 주문처럼 들리기 시작해."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g402": [
      {
        "speaker": "오비탈 ✎",
        "portrait": "npc",
        "text": "우리는 무대에서 기계를 직접 만지면서 곡을 그날그날 다시 만들어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g403": [
      {
        "speaker": "래리 레반 ✎",
        "portrait": "npc",
        "text": "디제이는 노래를 트는 사람이 아니라, 밤의 흐름을 지키는 사람이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g406": [
      {
        "speaker": "데릭 메이 ✎",
        "portrait": "npc",
        "text": "기계 소리에도 마음이 들어갈 수 있다는 걸, 우린 디트로이트에서 알았어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g407": [
      {
        "speaker": "제프 밀스 ✎",
        "portrait": "npc",
        "text": "턴테이블 세 개를 동시에 돌려 볼래? 손이 박자를 기억하게 돼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g408": [
      {
        "speaker": "칼 크레이그 ✎",
        "portrait": "npc",
        "text": "재즈를 좋아하는 테크노도 있어. 화음 하나만 살짝 바꿔 볼까?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g409": [
      {
        "speaker": "리치 호틴 ✎",
        "portrait": "npc",
        "text": "소리를 덜어 낼수록 남은 소리가 또렷해져."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g412": [
      {
        "speaker": "수잔 치아니 ✎",
        "portrait": "npc",
        "text": "케이블을 하나 옮길 때마다 소리가 다른 동물처럼 울어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g413": [
      {
        "speaker": "클라우스 슐체 ✎",
        "portrait": "npc",
        "text": "한 곡이 한 시간이어도 괜찮아. 천천히 변하는 걸 들어 봐."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g414": [
      {
        "speaker": "탠저린 드림 ✎",
        "portrait": "npc",
        "text": "같은 패턴이 돌고 도는 사이에, 아주 조금씩 색이 바뀌는 거야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g415": [
      {
        "speaker": "보즈 오브 캐나다 ✎",
        "portrait": "npc",
        "text": "오래된 테이프처럼 살짝 늘어진 소리가 어릴 적 기억을 불러와."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g416": [
      {
        "speaker": "베리얼 ✎",
        "portrait": "npc",
        "text": "비 오는 거리의 소리를 모아서 비트 밑에 깔아 둬."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g417": [
      {
        "speaker": "포 텟 ✎",
        "portrait": "npc",
        "text": "작은 종소리 하나만 있어도 곡을 시작할 수 있어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g418": [
      {
        "speaker": "플라잉 로터스 ✎",
        "portrait": "npc",
        "text": "재즈랑 비트 사이에 문을 하나 열어 두는 게 내 일이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g419": [
      {
        "speaker": "디페쉬 모드 ✎",
        "portrait": "npc",
        "text": "차가운 신시사이저에 아주 뜨거운 가사를 얹어 보자."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g420": [
      {
        "speaker": "뉴 오더 ✎",
        "portrait": "npc",
        "text": "기타 밴드였던 우리가 드럼 머신을 만나서 춤을 배웠어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g421": [
      {
        "speaker": "펫 샵 보이즈 ✎",
        "portrait": "npc",
        "text": "한 명은 노래하고 한 명은 건반을 지켜. 둘이면 충분해."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g422": [
      {
        "speaker": "게리 뉴먼 ✎",
        "portrait": "npc",
        "text": "로봇처럼 무표정하게 불러도, 듣는 사람 마음은 움직일 수 있어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g423": [
      {
        "speaker": "아비치 ✎",
        "portrait": "npc",
        "text": "기타 한 줄 멜로디에 큰 비트를 붙이면 광장이 들썩여."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g424": [
      {
        "speaker": "소피 ✎",
        "portrait": "npc",
        "text": "소리를 고무처럼 늘렸다 튕겨 봐. 처음 듣는 질감이 나올 거야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g427": [
      {
        "speaker": "지미 클리프 ✎",
        "portrait": "npc",
        "text": "노래가 길을 잃을 때는 처음 부르던 이유를 다시 떠올려."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g428": [
      {
        "speaker": "투츠 히버트 ✎",
        "portrait": "npc",
        "text": "교회에서 배운 목소리로 레게를 불렀지. 손뼉부터 같이 칠래?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g436": [
      {
        "speaker": "엘리스 헤지나 ✎",
        "portrait": "npc",
        "text": "노래 한 곡 안에서 웃다가 울 수도 있어. 그게 노래의 힘이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g441": [
      {
        "speaker": "휴 마세켈라 ✎",
        "portrait": "npc",
        "text": "트럼펫 소리로 고향 기차 소리를 흉내 내 볼까?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g442": [
      {
        "speaker": "티나리웬 ✎",
        "portrait": "npc",
        "text": "사막에서는 기타 소리가 아주 멀리까지 걸어가."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g443": [
      {
        "speaker": "세자리아 에보라 ✎",
        "portrait": "npc",
        "text": "맨발로 노래하면 땅의 온도가 목소리로 올라와."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g444": [
      {
        "speaker": "아말리아 호드리게스 ✎",
        "portrait": "npc",
        "text": "파두는 그리움을 아주 천천히 부르는 노래야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g445": [
      {
        "speaker": "파코 데 루시아 ✎",
        "portrait": "npc",
        "text": "손가락이 빠른 것보다, 쉬는 순간이 더 중요해."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g446": [
      {
        "speaker": "구스타보 세라티 ✎",
        "portrait": "npc",
        "text": "스페인어로 부르는 록도 충분히 크게 울려."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g447": [
      {
        "speaker": "샤키라 ✎",
        "portrait": "npc",
        "text": "엉덩이로 박자를 세 봐! 몸이 먼저 알아들어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g448": [
      {
        "speaker": "배드 버니 ✎",
        "portrait": "npc",
        "text": "고향 말투 그대로 부르는 게 제일 멋있는 거야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g449": [
      {
        "speaker": "로살리아 ✎",
        "portrait": "npc",
        "text": "옛 노래에 새 비트를 입히는 건, 할머니 옷을 고쳐 입는 거랑 비슷해."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g451": [
      {
        "speaker": "윌리 콜론 ✎",
        "portrait": "npc",
        "text": "트롬본이 울면 골목 전체가 대답해."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g452": [
      {
        "speaker": "루벤 블라데스 ✎",
        "portrait": "npc",
        "text": "춤추는 노래에도 이야기를 담을 수 있어. 동네 사람들 이야기 말이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g453": [
      {
        "speaker": "이브라힘 페레르 ✎",
        "portrait": "npc",
        "text": "오래 쉬었다가 다시 노래해도 괜찮아. 목소리는 기다려 줘."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g454": [
      {
        "speaker": "셀레나 ✎",
        "portrait": "npc",
        "text": "두 나라 말을 섞어 부르면 두 동네가 같이 춤춰."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g455": [
      {
        "speaker": "후안 가브리엘 ✎",
        "portrait": "npc",
        "text": "무대에서는 마음을 아끼지 마. 다 쏟아도 또 차올라."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g456": [
      {
        "speaker": "비센테 페르난데스 ✎",
        "portrait": "npc",
        "text": "큰 모자는 그늘을 만들고, 큰 목소리는 사람들을 모아."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g458": [
      {
        "speaker": "페레스 프라도 ✎",
        "portrait": "npc",
        "text": "\"우!\" 하고 한 번 외치면 악단 전체가 깨어나."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g459": [
      {
        "speaker": "버나 보이 ✎",
        "portrait": "npc",
        "text": "리듬은 할아버지 때부터 이어져 왔고, 나는 거기에 지금을 얹을 뿐이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g461": [
      {
        "speaker": "칙 코리아 ✎",
        "portrait": "npc",
        "text": "건반 위에서 스페인 춤을 춰 보자. 왼손이 먼저 출발해."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g465": [
      {
        "speaker": "선 라 ✎",
        "portrait": "npc",
        "text": "우리 악단은 별에서 왔다고 말하곤 하지. 상상하는 것도 연습이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g466": [
      {
        "speaker": "앨리스 콜트레인 ✎",
        "portrait": "npc",
        "text": "하프 줄을 쓸어내리면 기도 같은 소리가 나."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g467": [
      {
        "speaker": "파로아 샌더스 ✎",
        "portrait": "npc",
        "text": "색소폰으로 소리를 지르는 것도, 노래하는 것도 다 마음에서 나와."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g468": [
      {
        "speaker": "키스 자렛 ✎",
        "portrait": "npc",
        "text": "악보 없이 앉아도 괜찮아. 첫 음이 다음 음을 데려와."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g472": [
      {
        "speaker": "맥스 로치 ✎",
        "portrait": "npc",
        "text": "드럼으로도 멜로디를 만들 수 있어. 북마다 음이 다르거든."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g473": [
      {
        "speaker": "엘빈 존스 ✎",
        "portrait": "npc",
        "text": "심벌을 파도처럼 굴려 봐. 박자가 출렁이며 앞으로 가."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g474": [
      {
        "speaker": "토니 윌리엄스 ✎",
        "portrait": "npc",
        "text": "어리다고 작게 칠 필요는 없어. 들려주고 싶은 만큼 쳐."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g475": [
      {
        "speaker": "재코 패스토리우스 ✎",
        "portrait": "npc",
        "text": "프렛 없는 베이스는 노래하듯 미끄러져. 들어 볼래?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g476": [
      {
        "speaker": "론 카터 ✎",
        "portrait": "npc",
        "text": "베이스는 밴드의 바닥이야. 바닥이 단단해야 모두 뛸 수 있어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g477": [
      {
        "speaker": "레이 브라운 ✎",
        "portrait": "npc",
        "text": "한 마디에 네 번, 걷듯이 짚어 봐. 그게 워킹 베이스야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g478": [
      {
        "speaker": "웨스 몽고메리 ✎",
        "portrait": "npc",
        "text": "피크 대신 엄지로 치면 소리가 둥글어져."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g479": [
      {
        "speaker": "팻 메스니 ✎",
        "portrait": "npc",
        "text": "넓은 들판 같은 소리를 기타로 그려 보고 싶었어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g487": [
      {
        "speaker": "냇 킹 콜 ✎",
        "portrait": "npc",
        "text": "노래할 때도 피아노 칠 때처럼 부드럽게 숨을 이어 가."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g488": [
      {
        "speaker": "콜먼 호킨스 ✎",
        "portrait": "npc",
        "text": "화음 하나하나를 다 밟으며 올라가 봐. 계단처럼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g489": [
      {
        "speaker": "레스터 영 ✎",
        "portrait": "npc",
        "text": "살짝 비스듬히 부는 게 내 방식이야. 가볍게, 여유 있게."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g492": [
      {
        "speaker": "덱스터 고든 ✎",
        "portrait": "npc",
        "text": "솔로를 하기 전에 그 곡의 가사를 먼저 떠올려 봐."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g494": [
      {
        "speaker": "리 모건 ✎",
        "portrait": "npc",
        "text": "트럼펫은 웃음소리처럼 튀어 올라도 돼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g495": [
      {
        "speaker": "베니 굿맨 ✎",
        "portrait": "npc",
        "text": "클라리넷 한 줄에 무도회장이 통째로 움직였지."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g496": [
      {
        "speaker": "장고 라인하르트 ✎",
        "portrait": "npc",
        "text": "손가락 두 개로도 충분히 빠르게 칠 수 있어. 방법을 찾으면 돼."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g497": [
      {
        "speaker": "아트 테이텀 ✎",
        "portrait": "npc",
        "text": "한 곡을 들으면 그 안의 숨은 화음이 다 보여. 너도 찾아볼래?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g499": [
      {
        "speaker": "맥코이 타이너 ✎",
        "portrait": "npc",
        "text": "왼손을 크게 펼쳐서 4도로 쌓아 봐. 소리가 넓어져."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g500": [
      {
        "speaker": "에릭 돌피 ✎",
        "portrait": "npc",
        "text": "새소리를 흉내 내다가 곡이 된 적도 있어."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_g501": [
      {
        "speaker": "프레디 허바드 ✎",
        "portrait": "npc",
        "text": "빠른 곡에서도 노래하듯 불어야 해. 손가락보다 숨이 먼저야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_g502": [
      {
        "speaker": "아마드 자말 ✎",
        "portrait": "npc",
        "text": "쉬는 자리를 넓게 남겨 둬. 듣는 사람이 그 안에 들어와."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_g503": [
      {
        "speaker": "에스페란자 스팔딩 ✎",
        "portrait": "npc",
        "text": "베이스를 치면서 노래하면 두 사람이 대화하는 것 같아."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_g504": [
      {
        "speaker": "카마시 워싱턴 ✎",
        "portrait": "npc",
        "text": "큰 합창이랑 색소폰을 같이 쌓으면 하늘이 열리는 소리가 나."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_g505": [
      {
        "speaker": "로버트 글래스퍼 ✎",
        "portrait": "npc",
        "text": "재즈랑 힙합은 사촌이야. 화음은 그대로, 비트만 바꿔 볼까?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_g510": [
      {
        "speaker": "키스 리처즈 ✎",
        "portrait": "npc",
        "text": "리프 하나만 제대로 있으면 밤새 연주할 수 있지."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_n213": [
      {
        "speaker": "쳇 베이커 ✎",
        "portrait": "npc",
        "text": "작게 불어도 돼. 조용한 소리가 더 멀리 가는 밤도 있거든."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_n214": [
      {
        "speaker": "비비 킹 ✎",
        "portrait": "npc",
        "text": "한 음만 쳐도 괜찮아. 대신 그 음을 끝까지 노래하게 해 줘."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_n218": [
      {
        "speaker": "에타 제임스 ✎",
        "portrait": "npc",
        "text": "기다리는 마음도 노래가 돼. 오늘은 그 마음부터 꺼내 볼래?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_n236": [
      {
        "speaker": "닉 드레이크 ✎",
        "portrait": "npc",
        "text": "창밖 나무가 흔들리는 속도로 기타를 쳐 보면, 말이 천천히 따라와."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_n249": [
      {
        "speaker": "다프트 펑크 ✎",
        "portrait": "npc",
        "text": "헬멧 안에서도 박자는 다 들려. 너도 한 소절만 반복해 볼래?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_n276": [
      {
        "speaker": "킹 올리버 ✎",
        "portrait": "npc",
        "text": "강가에선 먼저 부른 사람이 길을 열어. 다음 사람이 걸어올 자리도 남겨 두고."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_n286": [
      {
        "speaker": "시드니 베셰 ✎",
        "portrait": "npc",
        "text": "이 악기는 목소리처럼 떨려. 떨리는 게 흠이 아니라 숨이라는 뜻이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_n289": [
      {
        "speaker": "조안 바에즈 ✎",
        "portrait": "npc",
        "text": "광장에서 부르는 노래는 혼자 부르는 게 아니야. 같이 부를 사람을 떠올려 봐."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_n290": [
      {
        "speaker": "사이먼 앤 가펑클 ✎",
        "portrait": "npc",
        "text": "한 사람은 낮게, 한 사람은 높게. 사이에 생기는 소리가 우리 둘의 이름이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_n291": [
      {
        "speaker": "레너드 코언 ✎",
        "portrait": "npc",
        "text": "천천히 말하듯 불러도 돼. 단어 하나가 오래 머물 수 있게."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_n293": [
      {
        "speaker": "피트 시거 ✎",
        "portrait": "npc",
        "text": "밴조 줄 다섯 개면 충분해. 나머지는 듣는 사람들이 채워 줄 거야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_n295": [
      {
        "speaker": "잭슨 브라운 ✎",
        "portrait": "npc",
        "text": "길 위에서 쓴 노래는 조금 덜컹거려. 그 덜컹거림까지 노래야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_n296": [
      {
        "speaker": "캣 스티븐스 ✎",
        "portrait": "npc",
        "text": "아침 햇살 같은 코드 하나로 시작해 보자. 거기서부터 이야기가 자라."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_n297": [
      {
        "speaker": "밴 모리슨 ✎",
        "portrait": "npc",
        "text": "가사가 끝나도 목소리는 계속 가도 돼. 마음이 아직 덜 끝났다면."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_n298": [
      {
        "speaker": "트레이시 채프먼 ✎",
        "portrait": "npc",
        "text": "기타 한 대랑 정직한 문장 하나. 그거면 사람들이 귀를 기울여."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_n299": [
      {
        "speaker": "엘리엇 스미스 ✎",
        "portrait": "npc",
        "text": "작게 겹쳐 부른 목소리 두 겹이면, 혼자인 노래도 덜 외로워."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_n300": [
      {
        "speaker": "제프 버클리 ✎",
        "portrait": "npc",
        "text": "높은 음은 소리 지르는 게 아니라 조심히 꺼내는 거야. 유리잔 다루듯이."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_n301": [
      {
        "speaker": "수프얀 스티븐스 ✎",
        "portrait": "npc",
        "text": "밴조, 플루트, 종소리… 작은 악기들을 하나씩 초대하면 마을이 생겨."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_n320": [
      {
        "speaker": "하울링 울프 ✎",
        "portrait": "npc",
        "text": "목소리가 거칠어도 괜찮아. 진짜 하고 싶은 말이면 다 들려."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_n321": [
      {
        "speaker": "존 리 후커 ✎",
        "portrait": "npc",
        "text": "발로 박자를 굴러 봐. 쿵, 쿵. 그 위에서 기타가 저절로 걸어가."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_n322": [
      {
        "speaker": "리드 벨리 ✎",
        "portrait": "npc",
        "text": "열두 줄짜리 기타는 혼자서도 합창처럼 울려. 들어 볼래?"
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_n323": [
      {
        "speaker": "보 디들리 ✎",
        "portrait": "npc",
        "text": "이 박자 알아? 짠- 짠- 짠, 짠짠! 따라 하면 발이 먼저 움직여."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_n326": [
      {
        "speaker": "손 하우스 ✎",
        "portrait": "npc",
        "text": "유리 슬라이드를 줄 위에 미끄러뜨리면, 노래가 울음처럼 휘어져."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_n327": [
      {
        "speaker": "T-본 워커 ✎",
        "portrait": "npc",
        "text": "기타에 전기를 꽂으면 무대 맨 뒤까지 한 줄이 닿아."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_n328": [
      {
        "speaker": "엘모어 제임스 ✎",
        "portrait": "npc",
        "text": "첫 소절부터 크게 시작해. 사람들이 고개를 들게."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_n329": [
      {
        "speaker": "로니 존슨 ✎",
        "portrait": "npc",
        "text": "한 줄씩 또박또박 쳐 봐. 멜로디가 말하듯 걸어 나와."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_n330": [
      {
        "speaker": "마 레이니 ✎",
        "portrait": "npc",
        "text": "천막 무대에선 목소리가 등불이야. 맨 뒷줄까지 비춰 줘야지."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_n337": [
      {
        "speaker": "리틀 월터 ✎",
        "portrait": "npc",
        "text": "손바닥 안에서 하모니카가 숨을 쉬어. 마이크에 대면 폭풍이 되고."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_n338": [
      {
        "speaker": "블라인드 레몬 제퍼슨 ✎",
        "portrait": "npc",
        "text": "길모퉁이가 내 무대였어. 지나가던 사람이 멈추면 그게 박수야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ],
    "town_n340": [
      {
        "speaker": "투팍 ✎",
        "portrait": "npc",
        "text": "하고 싶은 말을 숨기지 마. 비트 위에 올리면 그 말에 무게가 생겨."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 발치에 털썩 앉아 고개를 갸웃한다.)"
      }
    ],
    "town_n341": [
      {
        "speaker": "노토리어스 B.I.G. ✎",
        "portrait": "npc",
        "text": "천천히 뱉어도 리듬은 안 놓쳐. 여유가 곧 흐름이야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 앞발로 바닥을 톡톡 두드린다.)"
      }
    ],
    "town_n479": [
      {
        "speaker": "로버트 플랜트 ✎",
        "portrait": "npc",
        "text": "목소리를 한 번 높이 띄워 봐. 밴드가 뒤에서 받쳐 줄 거야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 꼬리를 살랑이며 한 바퀴 빙글 돈다.)"
      }
    ],
    "town_n480": [
      {
        "speaker": "존 본햄 ✎",
        "portrait": "npc",
        "text": "킥 드럼 한 방이면 방 전체가 깨어나. 세게 말고, 무겁게."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 코끝을 들고 음표 쪽을 따라 본다.)"
      }
    ],
    "town_n483": [
      {
        "speaker": "링고 스타 ✎",
        "portrait": "npc",
        "text": "노래 사이사이 작은 필인 하나. 그게 밴드의 웃음소리야."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 신발 냄새를 킁킁 맡더니 꼬리를 두 번 흔든다.)"
      }
    ],
    "town_n485": [
      {
        "speaker": "로저 워터스 ✎",
        "portrait": "npc",
        "text": "한 곡이 아니라 한 편의 이야기를 생각해 봐. 처음과 끝이 이어지게."
      },
      {
        "speaker": "세리",
        "portrait": "seri",
        "text": "(세리가 박자에 맞춰 귀를 쫑긋쫑긋 세운다.)"
      }
    ]
  };
  const SCENES = window.GAME_SCENES || {};
  const DLG = window.GAME_DIALOGUES = window.GAME_DIALOGUES || {};
  const CFG = window.MOTION_SPRITES = window.MOTION_SPRITES || {};
  CFG.npcs = CFG.npcs || {};
  Object.keys(EXTRAS).forEach(function (sid) {
    const sc = SCENES[sid]; if (!sc) return;
    sc.npcs = sc.npcs || [];
    EXTRAS[sid].forEach(function (n) {
      if (sc.npcs.some(function (o) { return o.id === n.id; })) return;
      sc.npcs.push(n);
      if (!CFG.npcs[n.id]) CFG.npcs[n.id] = { src: 'assets/npcs/gallery/' + n.id.slice(4) + '.png' };
    });
  });
  Object.keys(LINES).forEach(function (k) { if (!DLG[k]) DLG[k] = LINES[k]; });
})();
