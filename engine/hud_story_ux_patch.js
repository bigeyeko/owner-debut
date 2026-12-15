// 《우리 주인 데뷔시키기》 프롤로그 홀 루프 수정 · HUD BGM 음량/음소거 · 마을 지도 버튼 · 알기 쉬운 수첩 & 현재 목표
(function attachPrologueFixAndHudUX() {
  function injectUxStyles() {
    if (document.getElementById('hud-ux-styles')) return;
    const st = document.createElement('style');
    st.id = 'hud-ux-styles';
    st.textContent = `
      .rpg-bgm-pill {
        margin-top: 6px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px 4px 7px;
        border-radius: 999px;
        background: rgba(255, 250, 245, 0.92);
        border: 1.5px solid rgba(154, 136, 198, 0.48);
        box-shadow: 0 4px 14px rgba(34, 24, 58, 0.18);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        pointer-events: auto;
      }
      .hud-bgm-mute-btn {
        border: none;
        background: transparent;
        font-size: 15px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 3px;
        border-radius: 999px;
        transition: transform 0.12s ease;
      }
      .hud-bgm-mute-btn:hover { transform: scale(1.12); }
      #hud-bgm-vol {
        width: 72px;
        height: 4px;
        accent-color: #7c67b8;
        cursor: pointer;
      }
      .nb-goal-card {
        padding: 14px 16px;
        margin-bottom: 14px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(124, 103, 184, 0.14), rgba(244, 196, 112, 0.18));
        border: 1.5px solid rgba(124, 103, 184, 0.35);
      }
      .nb-goal-kicker {
        font-size: 11.5px;
        font-weight: 700;
        color: #6b54a8;
        margin-bottom: 4px;
        letter-spacing: 0.02em;
      }
      .nb-goal-text {
        font-size: 15px;
        font-weight: 700;
        color: #2b233d;
        line-height: 1.45;
      }
      .nb-section-ttl {
        font-size: 12.5px;
        font-weight: 700;
        color: #7c718f;
        margin: 12px 2px 8px;
      }
      .nb-clean-item {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        padding: 11px 14px;
        border-radius: 12px;
        background: #ffffff;
        border: 1px solid rgba(154, 136, 198, 0.22);
        margin-bottom: 8px;
        color: #2f2840;
        font-size: 13.5px;
        line-height: 1.55;
      }
      .nb-tag {
        flex-shrink: 0;
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(124, 103, 184, 0.12);
        color: #5d4799;
        margin-top: 1px;
      }
      .nb-tag.bar { background: rgba(240, 178, 72, 0.22); color: #8c5a0a; }
      .nb-tag.diary { background: rgba(232, 136, 152, 0.2); color: #9c384b; }
      .nb-tag.cameo { background: rgba(94, 175, 134, 0.2); color: #246646; }
    `;
    document.head.appendChild(st);
  }

  function patchPrologueHallLoop() {
    const ST = window.STORY;
    const D = window.GAME_DIALOGUES;
    const S = window.GAME_SCENES;
    if (D) {
      D.p6_reggie_street_record = [
        { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '레코드 잘 챙겼어요? 세리가 냄새를 맡아 보고 싶어 하는 것 같아요!' }
      ];
      D.p6_reggie_street_done = [
        { speaker: '레지널드 드와이트 ✎', portrait: 'npc', text: '저기 반짝이는 문이 열렸네요! 오늘 정말 고마웠어요. 잘 가요!' }
      ];
    }
    if (ST && ST.route) {
      ST.route.p4_reggie = (f) => {
        if (f.p_doorOpen) return 'p6_reggie_street_done';
        if (f.p_gotRecord || f.p_jammed) return 'p6_reggie_street_record';
        if (f.p_gotEnvelope && !f.p_toHall) return 'p5_return';
        if (f.p_toHall) return 'p5_return_wait';
        if (f.p_chase) return 'p4_reggie_wait';
        return 'p4_reggie';
      };
    }
    if (S && S.p_london_1967) {
      const lists = [S.p_london_1967.interactables, S.p_london_1967._allInteractables].filter(Boolean);
      lists.forEach((list) => {
        list.forEach((it) => {
          if (it.id === 'p6_hall') it.hideIf = 'p_jammed';
        });
      });
    }
  }

  function getCurrentObjective(sc, f) {
    if (!sc) return '세리와 함께 음악 여행을 시작해 보세요.';
    const id = sc.id;
    if (id === 'studio_d00') {
      if (!f.p_asleep) return '작업실 책상 앞 노트북으로 다가가 [E]를 눌러 보세요.';
      if (!f.p_played) return '세리를 움직여(WASD) 잠든 주인을 깨우고, 책상 위로 올라가 보세요.';
      return '열린 문 너머로 나가 보세요.';
    }
    if (id === 'p_studio_1967') {
      return '오른쪽 열린 현관문으로 나가 비 오는 1967년 런던 거리를 살펴보세요.';
    }
    if (id === 'p_london_1967') {
      if (!f.p_chase) return '비 오는 거리에서 악보 가방을 든 안경 쓴 청년에게 말을 걸어 보세요.';
      if (!f.p_gotEnvelope) return '봉투를 물고 달아난 세리를 따라가 봉투를 되찾아 보세요.';
      if (!f.p_toHall) return '되찾은 봉투를 거리의 청년에게 돌려주세요.';
      if (!f.p_jammed) return '오른쪽 위 불 켜진 작은 홀로 들어가 보세요. (화살표 안내를 따라가면 쉬워요!)';
      if (!f.p_doorOpen) return '작은 홀 앞에서 세리에게 레코드를 보여 주세요.';
      return '작은 홀 앞에 열린 반짝이는 문으로 들어가 1장 「뿌리의 교차로」로 떠나 보세요!';
    }
    if (id === 'p6_london_hall') {
      if (!f.p_jammed) return '안쪽 업라이트 피아노 곁에서 청년과 함께 멜로디를 붙여 보세요.';
      return '아래쪽 출구로 나가 세리에게 레코드를 보여 주세요.';
    }
    if (id === 'roots_d01' || id === 'c1_recording_tent' || id === 'c1_small_church' || id === 'c1_club_backstage') {
      if (!f.c1_bessie1) return '천막 녹음 무대로 들어가 베시 스미스와 이야기를 나눠 보세요.';
      if (!f.bar_c1) return '베시 스미스와 다시 합주해 「산책」 첫 번째 소절을 완성해 보세요.';
      if (!f.c1_doorOpen) return '베시 스미스와의 합주를 마치고 코넷 소리가 들리는 곳을 찾아보세요.';
      return '동쪽 길 끝으로 향해 2장 「푸른 항구」로 떠나거나, 교회·클럽의 이야기도 둘러보세요.';
    }
    if (id === 'harbor_d02' || id === 'c2_pier_club' || id === 'c2_ellington_hall' || id === 'c2_listening_bar') {
      if (!f.c2_memo) return '선착장 재즈 클럽으로 들어가 피아노 앞 릴 하딘에게 말을 걸어 보세요.';
      if (!f.c2_named) return '릴 하딘의 메모를 엘링턴 악단 연습실에 전해 주고 함께 합주해 보세요.';
      return '남쪽 출구로 향해 3장 「즉흥의 정원」으로 떠나 보세요.';
    }
    return `${sc.title}의 건물과 사람들을 둘러보며 새로운 음악 영감을 찾아보세요.`;
  }

  function cleanNoteItem(raw) {
    let text = String(raw || '').trim();
    let tag = '여정';
    let cls = '';
    if (text.includes('「산책」 소절')) { tag = '🎵 소절'; cls = 'bar'; }
    else if (text.startsWith('[세리 일기]')) { tag = '🐾 세리 일기'; cls = 'diary'; text = text.replace(/^\[세리 일기\]\s*/, ''); }
    else if (text.startsWith('[숨은 만남')) { tag = '🚗 숨은 만남'; cls = 'cameo'; text = text.replace(/^\[숨은 만남[^\]]*\]\s*/, ''); }
    else if (text.startsWith('[단서]')) { tag = '🔍 단서'; text = text.replace(/^\[단서\]\s*/, ''); }

    text = text
      .replace(/^D\d+\s*:\s*/i, '')
      .replace(/^P\d+\s+[^:]+:\s*/i, '')
      .replace(/^프롤로그(\s*끝)?\s*:\s*/i, '')
      .replace(/^\d+장\s*[^:]*:\s*/i, '')
      .replace(/\(\s*실제\s*기록[^)]*\)\.?/g, '')
      .replace(/대화\s*장면은\s*✎?\s*창작\.?/g, '')
      .replace(/장면은\s*✎?\s*창작\.?/g, '')
      .replace(/\(\s*✎\s*([^)]+)\)/g, '($1)')
      .replace(/✎/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    return { tag, cls, text };
  }

  function wireHudAndNotebook() {
    const game = window.gameInstance;
    if (!game || game._hudUxInstalled) return;
    game._hudUxInstalled = true;
    injectUxStyles();
    patchPrologueHallLoop();

    // 1. 밖으로 꺼낸 마을 지도 아이콘 + M 단축키
    const hudMapBtn = document.getElementById('btn-hud-worldmap');
    if (hudMapBtn) {
      hudMapBtn.addEventListener('click', () => {
        const d = document.getElementById('rpg-menu-drawer');
        if (d) d.classList.remove('open');
        game.openTownMapModal();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'm' || e.repeat || e.metaKey || e.ctrlKey) return;
      const title = document.getElementById('title-screen');
      if (title && title.style.display !== 'none') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const modal = document.getElementById('worldmap-modal');
      if (modal && modal.classList.contains('open')) { modal.classList.remove('open'); return; }
      if (game.dialogueState || game.synthOpen) return;
      game.openTownMapModal();
    });

    // 2. HUD 배경음악 음소거/음량 슬라이더 연동
    const muteBtn = document.getElementById('hud-bgm-mute');
    const volSlider = document.getElementById('hud-bgm-vol');
    const bgm = window.gameBgm;

    function syncBgmUI() {
      if (!bgm) return;
      const muted = bgm.isMuted || bgm.baseVolume <= 0 || (!bgm.isPlaying && bgm.currentTrack);
      if (muteBtn) {
        if (muted) muteBtn.textContent = '🔇';
        else if (bgm.baseVolume < 0.45) muteBtn.textContent = '🔉';
        else muteBtn.textContent = '🔊';
      }
      if (volSlider) {
        volSlider.value = String(Math.round((bgm.isMuted ? 0 : bgm.baseVolume) * 100));
      }
    }

    if (muteBtn && bgm) {
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        bgm.toggleMute();
        syncBgmUI();
      });
    }
    if (volSlider && bgm) {
      volSlider.addEventListener('input', (e) => {
        e.stopPropagation();
        bgm.setVolume(Number(e.target.value) / 100);
        syncBgmUI();
      });
    }
    if (bgm) {
      const prevOnChange = bgm.onChange;
      bgm.onChange = (track, playing, msg) => {
        if (prevOnChange) prevOnChange(track, playing, msg);
        syncBgmUI();
      };
      syncBgmUI();
    }

    // 3. 알기 쉬운 음악 수첩 + 현재 목표(지금 할 일) + 프롤로그 홀 퇴장 자동 연결
    function syncQuestBar() {
      const qTxt = document.getElementById('hud-quest-text');
      if (qTxt && game.currentScene) {
        qTxt.textContent = getCurrentObjective(game.currentScene, game.flags || {});
      }
    }

    game.openNotebookModal = function () {
      const list = document.getElementById('notebook-list');
      if (!list) return;
      const goal = getCurrentObjective(this.currentScene, this.flags || {});
      const cleaned = (this.notes || []).map(cleanNoteItem).filter((x) => x.text);
      const itemsHtml = cleaned.map((item) => `
        <div class="nb-clean-item">
          <span class="nb-tag ${item.cls}">${item.tag}</span>
          <span>${item.text}</span>
        </div>
      `).join('');
      list.innerHTML = `
        <div class="nb-goal-card">
          <div class="nb-goal-kicker">🎯 지금 할 일</div>
          <div class="nb-goal-text">${goal}</div>
        </div>
        <div class="nb-section-ttl">📖 지금까지의 이야기 기록</div>
        ${itemsHtml || '<div class="nb-clean-item">아직 기록된 이야기가 없어요.</div>'}
      `;
      document.getElementById('notebook-modal').classList.add('open');
    };

    const origAddNote = game.addNote.bind(game);
    game.addNote = function (text) {
      origAddNote(text);
      syncQuestBar();
    };
    const origLoad2 = game.loadScene.bind(game);
    game.loadScene = function (sceneId, customSpawn = null, withFade = true) {
      origLoad2(sceneId, customSpawn, withFade);
      setTimeout(() => {
        syncQuestBar();
        const f = game.flags || {};
        if (sceneId === 'p_london_1967' && (f.p_gotRecord || f.p_jammed) && !f.p_doorOpen && !game.dialogueState) {
          f.p_gotRecord = true;
          game.openDialogue('p7_record');
        }
      }, withFade ? 560 : 120);
    };
    const origAdv = game.advanceDialogue.bind(game);
    game.advanceDialogue = function () {
      origAdv();
      syncQuestBar();
    };
    setTimeout(syncQuestBar, 150);
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(wireHudAndNotebook, 90));
  else setTimeout(wireHudAndNotebook, 90);
})();
