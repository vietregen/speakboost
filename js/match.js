// So khớp kết quả NHẬN DIỆN LỜI NÓI với câu mục tiêu.
// Lưu ý: đây không phải chấm điểm phát âm. Hàm chỉ cho biết máy nghe ra những chữ nào.

const CONTRACTIONS = [
  [/\bi'm\b/g, 'i am'], [/\bim\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'],
  [/\bwhat's\b/g, 'what is'], [/\blet's\b/g, 'let us'], [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'], [/\bcan't\b/g, 'cannot'], [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'], [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'],
];

// Cách viết Anh – Mỹ mà bộ nhận diện có thể trả về.
const SPELLING = [
  [/\bmath\b/g, 'maths'], [/\bfavorite\b/g, 'favourite'], [/\bcolor\b/g, 'colour'],
  [/\bschoolbag\b/g, 'school bag'], [/\bbreaktime\b/g, 'break time'], [/\bok\b/g, 'okay'],
  [/\bcenter(s?)\b/g, 'centre$1'], [/\btheater(s?)\b/g, 'theatre$1'], [/\bneighbor/g, 'neighbour'], [/\bcolored\b/g, 'coloured'],
  [/\bcolorful\b/g, 'colourful'], [/\bpractice(s|d)\b/g, 'practise$1'], [/\bpracticing\b/g, 'practising'], [/\bvietnam\b/g, 'viet nam'],
  [/\bgray\b/g, 'grey'], [/\blamppost/g, 'lamp post'], [/\bgreen grocer/g, 'greengrocer'],
  // "Tết": máy hay viết thành Ted / Tat / Tets (không có trong bài nào với nghĩa khác).
  [/\b(ted|tat|tets|teth|tett)\b/g, 'tet'],
  // Địa danh máy hay viết liền: Halong → ha long (để khớp với câu mẫu viết rời).
  [/\bhalong\b/g, 'ha long'], [/\bphuquoc\b/g, 'phu quoc'], [/\bsapa\b/g, 'sa pa'], [/\bnhatrang\b/g, 'nha trang'], [/\bhanoi\b/g, 'ha noi'],
  [/\bdanang\b/g, 'da nang'], [/\bhoian\b/g, 'hoi an'], [/\bdalat\b/g, 'da lat'], [/\bcatba\b/g, 'cat ba'], [/\bphongnha\b/g, 'phong nha'],
];

// Máy nhận diện hay viết số bằng chữ số ("7:00", "2", "7 a.m.") trong khi câu mẫu viết bằng chữ ("seven").
// Đổi chữ số thành chữ để so khớp đúng.
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ORDINALS = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth',
  'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
function numberWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${numberWords(n % 100)}` : ''}`;
  return String(n);
}
function spellNumbers(s) {
  return s
    .replace(/\b(\d{1,2})[:.](\d{2})\b/g, (_, h, m) => `${numberWords(+h)}${+m ? ` ${+m < 10 ? `oh ${numberWords(+m)}` : numberWords(+m)}` : ''}`) // 7:00 → seven, 7:30 → seven thirty
    .replace(/\b(\d{1,2})(st|nd|rd|th)\b/g, (_, d) => ORDINALS[+d] || `${numberWords(+d)}th`)   // 1st → first
    .replace(/\b(\d{1,3})\b/g, (_, d) => numberWords(+d));
}

export function normalize(text) {
  // Bỏ dấu tiếng Việt trước khi lọc ký tự: máy có thể viết "Tết", "bánh chưng"; trước đây "Tết" bị cắt thành "t t".
  let s = String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[’`]/g, "'");
  s = s.replace(/\b([ap])\.\s?m\.?/g, '$1m');   // 7 a.m. → 7 am
  s = spellNumbers(s);
  s = s.replace(/[^a-z0-9'\s-]/g, ' ').replace(/-/g, ' ');
  for (const [re, rep] of CONTRACTIONS) s = s.replace(re, rep);
  for (const [re, rep] of SPELLING) s = s.replace(re, rep);
  return s.replace(/'/g, '').replace(/\s+/g, ' ').trim();
}

export const tokens = (text) => (normalize(text) ? normalize(text).split(' ') : []);

const hasPhrase = (hay, phrase) => {
  const p = normalize(phrase);
  return p.length > 0 && (' ' + hay + ' ').includes(' ' + p + ' ');
};

// ĐỊA DANH VIỆT NAM (04/12/2026, Lớp 6 Unit 5): máy nhận diện tiếng Anh gần như không ghi đúng các tên này
// ("Ganh Da Dia is in Phu Yen" có 5/6 chữ là tên riêng), học sinh đọc đúng vẫn bị chấm thấp và kẹt.
// Quy tắc: chữ thuộc địa danh trong câu mẫu KHÔNG bị tính là thiếu; chỉ chấm các chữ tiếng Anh còn lại.
// Chữ tiếng Anh đi kèm (Bay, Island, Mount) vẫn được chấm. Viết dạng không dấu, thường, cách chữ như normalize().
export const VN_NAMES = ['ha long', 'ganh da dia', 'phu yen', 'fansipan', 'lao cai', 'ban gioc', 'cao bang', 'phong nha', 'tuan chau',
  'mui ne', 'phu quoc', 'ly son', 'trang an', 'sa pa', 'nha trang', 'da nang', 'hoi an', 'ha noi', 'ha giang', 'ninh binh', 'quang ninh',
  'quang binh', 'con dao', 'cat ba', 'bai tu long', 'tam coc', 'ba be', 'cuc phuong', 'phu tho', 'da lat', 'vu quang', 'ha tinh'];
const NAME_TOKENS = VN_NAMES.map((n) => n.split(' '));
// Vị trí các chữ thuộc địa danh trong một dãy chữ.
function nameMask(t) {
  const mask = new Array(t.length).fill(false);
  for (const n of NAME_TOKENS) {
    for (let i = 0; i + n.length <= t.length; i++) {
      if (n.every((w, k) => t[i + k] === w)) for (let k = 0; k < n.length; k++) mask[i + k] = true;
    }
  }
  return mask;
}
const isNamePhrase = (phrase) => { const p = tokens(phrase); return p.length > 0 && nameMask(p).some(Boolean); };

// Dóng hàng LCS giữa từ mục tiêu và từ nghe được. Chữ thuộc địa danh Việt Nam được bỏ qua khi chấm (xem VN_NAMES).
export function compareSentence(target, heard) {
  const all = tokens(target);
  const mask = nameMask(all);
  const scored = all.filter((_, k) => !mask[k]);
  const r = compareTokens(scored.length ? scored : all, tokens(heard));
  if (!scored.length || scored.length === all.length) return r;
  let j = 0;
  const words = all.map((w, k) => (mask[k] ? { word: w, heard: true, name: true } : r.words[j++]));
  return { words, missing: r.missing, ratio: r.ratio };
}

function compareTokens(t, h) {
  const dp = Array.from({ length: t.length + 1 }, () => new Array(h.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--) {
    for (let j = h.length - 1; j >= 0; j--) {
      dp[i][j] = t[i] === h[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const matched = new Array(t.length).fill(false);
  let i = 0, j = 0;
  while (i < t.length && j < h.length) {
    if (t[i] === h[j]) { matched[i] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const hits = matched.filter(Boolean).length;
  return {
    words: t.map((w, k) => ({ word: w, heard: matched[k] })),
    missing: t.filter((_, k) => !matched[k]),
    ratio: t.length ? hits / t.length : 0,
  };
}

// Chọn phương án nhận diện khớp nhất trong các phương án máy trả về.
export function bestSentenceMatch(targets, alternatives) {
  const list = Array.isArray(targets) ? targets : [targets];
  let best = null;
  for (const alt of alternatives) {
    for (const target of list) {
      const r = compareSentence(target, alt);
      if (!best || r.ratio > best.ratio) best = { ...r, target, heard: alt };
    }
  }
  return best || { ...compareSentence(list[0], ''), target: list[0], heard: '' };
}

// Từ ĐỒNG ÂM (đọc giống nhau): máy nghe một từ lẻ không có ngữ cảnh nên hay viết thành từ kia.
// Chỉ ghi từ đồng âm thật; không ghi từ đọc gần giống (Ben, bean, pin, police…).
const HOMOPHONES = { bin: ['been'], palace: ['pallas'], weave: ["we've"], cheap: ['cheep'], raise: ['rays', 'raze'],
  wrap: ['rap'], pray: ['prey'], 'bamboo pole': ['bamboo poll'], 'martial arts': ['marshal arts'], 'chung cake': ['trung cake', 'chun cake'] };

// Cụm từ hiếm mà máy nhận diện hầu như luôn viết thành cụm quen hơn (âm /t/ bị nuốt trước house). Được tính 2 sao "gần đúng".
// Chỉ dùng khi cụm nghe nhầm không phải là một từ khác trong bài.
const NEAR = {
  'stilt house': ['still', 'stills', 'stilts', 'stilted', 'steel', 'steal', 'silt', 'tilt', 'till', 'style', 'styled', 'stealth', 'skilled', 'stilt', 'stil']
    .flatMap((x) => [`${x} house`, `${x} houses`]),
  // Lớp 8 Unit 5: giáo viên đọc nhiều lần vẫn không được 2 sao (03/12/2026). Các cách máy hay nghe nhầm.
  carp: ['carb', 'carbs', 'cart', 'carts', 'card', 'cards', 'cop', 'cops', 'corp', 'cap', 'caps', 'cab', 'cup', 'harp', 'karp', 'car', 'cars', 'kaap', 'calp'],
  gong: ['gang', 'gangs', 'going', 'gone', 'gun', 'guns', 'kong', 'cong', 'dong', 'gung', 'gon', 'gown', 'gum', 'bong', 'gonk'],
  kumquat: ['come quat', 'come what', 'come quad', 'come squat', 'come quart', 'come cot', 'come watt', 'come wat', 'comquat', 'kamquat', 'kumkwat',
    'come quiet', 'come quote', 'come kwat', 'cum what', 'come quats'],
  'chung cake': ['chunk', 'chunky', 'junk', 'jung', 'june', 'chong', 'trunk', 'chum', 'young', 'john', 'chun', 'choong', 'jun', 'cheung']
    .flatMap((x) => [`${x} cake`, `${x} cakes`]),
  pagoda: ['pergola', 'pergolas', 'bogota', 'pakora', 'pakoda', 'pagota', 'bagoda', 'pagoder', 'pagado', 'the goda', 'a goda', 'pagodah', 'paguda'],
  'bamboo pole': ['pool', 'pools', 'pull', 'pulls', 'paul', 'polls', 'ball', 'balls', 'bowl', 'bowls', 'pol', 'polo', 'pal', 'pals', 'pour', 'port', 'pore',
    'pearl', 'bole', 'bull', 'poe', 'pope', 'post'].flatMap((x) => [`bamboo ${x}`]),
  // 08/12/2026: các từ đứng đầu bảng "Từ máy hay chưa nghe rõ" của trang giáo viên. Chỉ ghi cách nghe nhầm
  // KHÔNG trùng một từ khác trong cùng bài (VD Unit 4 Lớp 6 có "grocery" nên không nhận "grocery" cho greengrocer's).
  soil: ['soy', 'soya', 'soul', 'souls', 'sole', 'soles', 'sol', 'saul', 'soi', 'soyl', 'spoil', 'toil', 'foil', 'oil', 'soiled', 'sail', 'sale'],
  weave: ['wave', 'waves', 'weaves', 'weaving', 'wove', 'woven', 'weaver', 'weed', 'weeds', 'wheel', 'wheels', 'weep', 'leave', 'weev', 'wiv', 'wheeve'],
  bin: ['ben', 'bean', 'beans', 'bing', 'binh', 'bim', 'vin', 'bins'],
  "greengrocer's": ['greengrocery', 'greengroceries', 'green grosser', 'green grossers', 'green grower', 'green growers', 'green closer', 'green closers',
    'green crosser', 'green crossers', 'green procer', 'green rosa', 'greengrocer shop'],
  'coloured pencils': ['colour pencil', 'colour pencils', 'colouring pencil', 'colouring pencils', 'coloring pencil', 'coloring pencils',
    'colourful pencil', 'colourful pencils', 'collared pencil', 'collared pencils', 'colour pens', 'coloured pens'],
};

// Các cách viết khác của CÙNG một từ: số nhiều, tên cửa hàng có / không có 's, từ đồng âm.
function wordForms(word, variants) {
  const forms = [word, ...(variants || [])];
  const w = String(word).toLowerCase().replace(/[’`]/g, "'");
  if (/'s$/.test(w)) forms.push(w.slice(0, -2));                        // greengrocer's → greengrocer
  else if (/[^aeiou]y$/.test(w)) forms.push(`${w.slice(0, -1)}ies`);
  else forms.push(/(s|x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`);       // palace → palaces (Unit 1 vốn đã nhận số nhiều)
  return [...forms, ...(HOMOPHONES[w] || [])];
}

// Có từ / cụm từ này không, KHÔNG phân biệt viết liền hay viết rời: lamp post = lamppost, notebook = note book.
// So trọn từ: "pen" không khớp "pencil".
function hasForm(hay, form) {
  const f = normalize(form).replace(/ /g, '');
  if (!f) return false;
  const w = hay.split(' ');
  for (let i = 0; i < w.length; i++) {
    let s = '';
    for (let j = i; j < w.length && s.length < f.length; j++) { s += w[j]; if (s === f) return true; }
  }
  return false;
}

// ---- Nghe GẦN ĐÚNG theo âm (12/12/2026) ----
// CHỈ dùng cho các từ trong SOUND_NEAR: từ mà máy gần như KHÔNG BAO GIỜ nghe đúng (bảng "Từ máy hay chưa nghe rõ":
// 0% lượt đạt 3 sao, VD terraced field 923 lượt, 97% dưới 2 sao). Giáo viên quyết định không nới cho mọi từ, vì học sinh
// đọc sai cũng có thể qua. Thêm từ mới vào SOUND_NEAR chỉ khi bảng cho thấy 3★ = 0% với nhiều lượt.
// Cách so: "khung phụ âm" của từ cần nói với chữ máy nghe được. Các phụ âm dễ lẫn được coi là một (b/p, d/t, g/k/c, v/f, s/z),
// bỏ nguyên âm, bỏ s cuối (số nhiều). Từ dài lệch tối đa 1–2 phụ âm, từ ngắn phải trùng hẳn → 2 sao "gần đúng".
// VD terraced field ≈ "terrace field", "the race field", "terrorist field".
// Không bao giờ cho 3 sao. Chữ nghe được là MỘT TỪ KHÁC trong cùng bài thì không tính.
const SOUND_NEAR = new Set(['terraced field']);
export function soundKey(text) {
  return normalize(text).split(' ').filter(Boolean).map((w) => {
    let x = w.replace(/s$/, '').replace(/^x/, 'z').replace(/sch/g, 'sk').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/qu/g, 'kw')
      .replace(/x/g, 'ks').replace(/(tch|dg|sh|ch|j)/g, 'j').replace(/th/g, 't').replace(/wh/g, 'w').replace(/gh/g, '')
      .replace(/c(?=[eiy])/g, 's').replace(/ng$/, 'n');
    x = x.replace(/[bp]/g, 'p').replace(/[dt]/g, 't').replace(/[gkcq]/g, 'k').replace(/[vf]/g, 'f').replace(/[zs]/g, 's');
    const head = /^[aeiouy]/.test(x) ? 'a' : '';
    return head + x.replace(/[aeiouyhw]/g, '');
  }).join('').replace(/(.)\1+/g, '$1');
}
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}
// Có đoạn nào trong câu máy nghe được "nghe gần giống" từ cần nói không. Trả về đoạn đó hoặc null.
function soundsNear(word, hay, exclude) {
  const key = soundKey(word);
  if (key.length < 2) return null;
  const allow = key.length >= 7 ? 2 : key.length >= 4 ? 1 : 0;
  const n = normalize(word).split(' ').length;
  const toks = hay.split(' ').filter(Boolean);
  for (let len = Math.max(1, n - 1); len <= n + 1; len++) {
    for (let i = 0; i + len <= toks.length; i++) {
      const seg = toks.slice(i, i + len).join(' ');
      if (exclude.some((e) => hasForm(seg, e))) continue;
      const k = soundKey(seg);
      if (k && Math.abs(k.length - key.length) <= allow && editDistance(k, key) <= allow) return seg;
    }
  }
  return null;
}

// Một từ / cụm từ: đúng nếu bất kỳ phương án nào chứa từ đó (hoặc cách viết khác của nó).
// others: các từ KHÁC trong cùng bài (để không tính "gần đúng" khi học sinh nói nhầm sang từ khác).
export function matchWord(word, variants, alternatives, others = []) {
  const forms = wordForms(word, variants);
  for (const alt of alternatives) {
    const hay = normalize(alt);
    if (forms.some((f) => hasForm(hay, f))) return { ok: true, heard: alt };
  }
  const near = NEAR[String(word).toLowerCase()] || [];
  for (const alt of alternatives) {
    const hay = normalize(alt);
    if (near.some((f) => hasForm(hay, f))) return { ok: false, near: true, heard: alt };
  }
  if (!SOUND_NEAR.has(String(word).toLowerCase())) return { ok: false, heard: alternatives[0] || '' };
  // Từ khác trong bài, trừ những từ nằm trong chính từ cần nói (VD "terraced" trong "terraced field").
  const self = normalize(word).replace(/ /g, '');
  const exclude = (others || []).map((o) => normalize(o)).filter((o) => o && !self.includes(o.replace(/ /g, '')) && !o.replace(/ /g, '').includes(self));
  for (const alt of alternatives) {
    if (soundsNear(word, normalize(alt), exclude)) return { ok: false, near: true, heard: alt };
  }
  return { ok: false, heard: alternatives[0] || '' };
}

// Mỗi nhóm cần ít nhất một từ. "*ing" nghĩa là có một từ kết thúc bằng -ing.
export function checkRequired(groups, alternatives) {
  let best = null;
  for (const alt of alternatives) {
    const hay = normalize(alt);
    const words = hay.split(' ');
    const result = groups.map((group) =>
      group.some((term) => isNamePhrase(term)) ||   // nhóm là địa danh Việt Nam: không bắt buộc (xem VN_NAMES)
      group.some((term) =>
        term.startsWith('*')
          ? words.some((w) => w.length > term.length + 1 && w.endsWith(term.slice(1)))
          : hasPhrase(hay, term)));
    const score = result.filter(Boolean).length;
    if (!best || score > best.score) best = { score, groups: result, heard: alt };
  }
  return best || { score: 0, groups: groups.map(() => false), heard: '' };
}

export function findKeywords(keywords, alternatives) {
  let best = null;
  for (const alt of alternatives) {
    const hay = normalize(alt);
    const found = keywords.filter((k) => hasPhrase(hay, k));
    const wordCount = hay ? hay.split(' ').length : 0;
    if (!best || found.length > best.found.length) best = { found, wordCount, heard: alt };
  }
  return best || { found: [], wordCount: 0, heard: '' };
}

export function anyTerm(terms, alternatives) {
  for (const alt of alternatives) {
    const hay = normalize(alt);
    if (terms.some((t) => hasPhrase(hay, t))) return { ok: true, heard: alt };
  }
  return { ok: false, heard: alternatives[0] || '' };
}
