// 플레이어에게 보이는 408 아티스트 문장에서 제작 메모를 걷어 내는 필터
// - 원본 data/artists_408.js(엑셀에서 자동 생성)는 그대로 두고, 화면에 띄울 때만 거릅니다.
// - S0~S10(소절 코드) → '첫 마디'·'2장 마디' …, C1~C10·X1·X2 → 도시 이름, R### 음반 번호 삭제,
//   '(게임 방문 제안…)'·'(C5 전에는 …)' 같은 제작 괄호 삭제. 곡 제목 괄호는 남깁니다.
(function () {
  const CITY = {
    C1: '뿌리의 교차로', C2: '푸른 항구', C3: '즉흥의 정원', C4: '레코드 시장', C5: '바람언덕',
    C6: '전깃불거리', C7: '리듬 교역항', C8: '빛의 공방', C9: '비트 야드', C10: '별빛 방송도시',
    X1: '메아리역', X2: '동아시아 레코드 거리', P0: '프롤로그'
  };
  const barName = (n) => (Number(n) === 0 ? '첫 마디' : `${Number(n)}장 마디`);

  // 받침 유무에 맞춰 조사 고치기 (을/를, 이/가, 은/는, 과/와, 으로/로)
  function hasBatchim(word) {
    const ch = word.charCodeAt(word.length - 1);
    if (ch < 0xac00 || ch > 0xd7a3) return false;
    return (ch - 0xac00) % 28 !== 0;
  }
  function josa(word, rest) {
    const b = hasBatchim(word);
    const m = /^(을|를|이|가|은|는|과|와|으로|로)(?![가-힣])/.exec(rest);
    if (!m) return word + rest;
    const pairs = { 을: '을/를', 를: '을/를', 이: '이/가', 가: '이/가', 은: '은/는', 는: '은/는', 과: '과/와', 와: '과/와', 으로: '으로/로', 로: '으로/로' };
    const [withB, noB] = pairs[m[1]].split('/');
    return word + (b ? withB : noB) + rest.slice(m[1].length);
  }

  // 괄호 안이 제작 메모인지
  const MEMO = /게임|제안|재현|별도|시행|전에는|이후|확정|후보|맥락|순서|[SCRX]\d|P0|NPC\d/;

  function clean(text) {
    if (text == null) return '';
    let s = String(text);
    s = s.replace(/\s*[(（]([^()（）]*)[)）]/g, (all, inner) => (MEMO.test(inner) ? '' : all));
    s = s.replace(/\s*\/\s*본편 만남은.*$/, '');
    s = s.replace(/(^|[\s·,;])(?:첨부\s*)?R\d{2,3}(?:\s*[·:])?\s*/g, '$1');
    s = s.replace(/별도 시대문/g, '다른 시대의 문');
    s = s.replace(/(^|[^A-Za-z0-9])S0\s*~\s*S10(?![0-9])([가-힣]*)/g, (a, pre, rest) => pre + josa('모든 마디', rest));
    s = s.replace(/(^|[^A-Za-z0-9])S(\d{1,2})(?![0-9A-Za-z])([가-힣]*)/g, (a, pre, n, rest) => pre + josa(barName(n), rest));
    s = s.replace(/(^|[^A-Za-z0-9])(C10|C[1-9]|X[12]|P0)(?![0-9A-Za-z])([가-힣]*)/g, (a, pre, code, rest) => pre + josa(CITY[code], rest));
    return s.replace(/\s{2,}/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
  }

  // 시대 칸: ';' 뒤 설명과 앞머리 코드 제거 → '1967 런던'
  function era(text) {
    if (!text) return '';
    let s = String(text).replace(/\s*[(（][^()（）]*[)）]/g, '');
    s = s.split(/[;；]/)[0].split(/\s*·\s*/)[0];
    s = s.replace(/^\s*(?:C10|C[1-9]|X[12]|P0)\s+/, '');
    return clean(s);
  }

  // 장 이름: C4 → '4장', P0 → '프롤로그', X1 → '번외'
  function chapter(code) {
    if (!code) return '';
    const m = /^C(\d{1,2})$/.exec(code);
    if (m) return `${m[1]}장`;
    if (code === 'P0') return '프롤로그';
    if (/^X\d$/.test(code)) return '번외';
    return code;
  }

  const TEXT_FIELDS = ['work', 'trait', 'need', 'firstMeet', 'action', 'seriAction', 'choiceA', 'resultA', 'choiceB', 'resultB', 'line', 'revisit', 'memory', 'visitCity', 'city'];
  // 화면용 사본: chapter 코드는 그대로(분류용), 글만 정리
  function view(a) {
    const v = Object.assign({}, a);
    TEXT_FIELDS.forEach((f) => { if (typeof v[f] === 'string') v[f] = clean(v[f]); });
    v.era = era(a.era);
    return v;
  }
  const chapterCity = (c) => (CITY[c] && c !== 'P0' ? `${chapter(c)} · ${CITY[c]}` : chapter(c));

  window.PlayerText = { clean, era, chapter, chapterCity, view, city: (c) => CITY[c] || c };
})();
