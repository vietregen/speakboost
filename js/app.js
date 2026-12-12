// Ứng dụng học sinh SpeakBoost – bản mẫu Unit 1.
import * as C from './content.js';
import * as S from './speech.js';
import * as M from './match.js';
import * as P from './progress.js';
import { h, speakPanel, listenButtons, sentenceOutcome, heardLine, starsText, disposeAll } from './ui.js';
import * as Challenge from './challenge.js';
import * as Challenge2 from './challenge2.js';
import * as Cloud from './cloud.js';
import * as G from './grading.js';
import * as Free from './freetalk.js';
import * as Sound from './sound.js';
import * as GR from './grades.js';
import * as Notice from './notice.js';

const root = document.getElementById('app');
let unit = null;
let index = null;
let fromExcel = false;
let needLogin = false;
const preview = C.isPreview();

const ACTIVITIES = [
  { key: 'vocabulary', route: 'vocab', icon: '🔤', name: 'Từ vựng', desc: 'Xem tranh, nghe và nói từ mới' },
  { key: 'patterns', route: 'patterns', icon: '💬', name: 'Mẫu câu', desc: 'Nghe và nói theo mẫu câu' },
  { key: 'dialogues', route: 'dialogues', icon: '👫', name: 'Hội thoại', desc: 'Nhập vai đọc hội thoại' },
  { key: 'roleplays', route: 'roleplays', icon: '🎭', name: 'Đóng vai', desc: 'Trả lời bạn trò chuyện' },
];

const level = () => P.getLevel();
const U = () => unit.meta.unit;
// Sao của mục khi luyện ở mức đang học (đúng như bài giao và mở khóa tính), không lấy sao của mức khác.
const lvStars = (id) => P.levelStars(U(), id, level());
const meta = (activity, item) => ({ unit: U(), activity, item, level: level() });
const items = (section) => C.visibleItems(unit, section, { preview });
const byLevel = (list) => list.filter((x) => (x.level || 1) <= level());

function shell(title, ...content) {
  return h('div', { class: 'screen' },
    preview ? h('div', { class: 'preview-banner' }, 'CHẾ ĐỘ XEM TRƯỚC CỦA GIÁO VIÊN · có cả nội dung chưa duyệt',
      fromExcel ? ' · nội dung nhập từ Excel trên máy này, chưa đưa lên web' : '') : null,
    h('header', { class: 'topbar' },
      title ? h('a', { class: 'back', href: '#/hub', 'aria-label': 'Về trang bài học' }, '‹') : null,
      h('div', { class: 'topbar-title' }, title || 'SpeakBoost'),
      h('div', { class: 'level-pill', title: 'Cấp độ đang luyện' }, GR.levelName(level())),
    ),
    h('main', {}, ...content),
  );
}

function draftBadge(item) {
  if (!preview || item.review === 'approved') return null;
  return h('span', { class: 'badge-draft' }, item.review === 'needs_fix' ? 'Cần sửa' : 'Chưa duyệt');
}

function emptyState(msg) { return h('div', { class: 'card center' }, h('p', { class: 'big-emoji' }, '⏳'), h('p', {}, msg)); }

// ---------------- Điều hướng theo tầng (28/11/2026) ----------------
// Trang chủ (chọn khối) → Bản đồ Unit của khối → Trang 3 cấp độ (SpeakUp – SpeakBoost – SpeakSmart)
// → Trang bài học của cấp độ (Từ vựng, Mẫu câu, Hội thoại, Đóng vai, Thử thách) → các hoạt động.
// Chỉ thay lớp giao diện; chấm điểm, mở khóa, tiến độ, đăng nhập lớp giữ nguyên.
// Câu bùa trên bìa: tiếng Việt và tiếng Anh đan xen, đổi mỗi 15 giây. Câu tiếng Anh bấm 🔊 để nghe.
// Câu tiếng Anh là câu thần chú có thật (ảo thuật, truyện cổ) hoặc tên bùa phép trong Harry Potter.
// Câu tiếng Việt do thầy soạn (28/11/2026). Câu nhiều dòng: dòng đầu nằm trên dải ruy băng, các dòng sau hiện bên dưới.
const SPELLS_VI = [
  { lines: ['Úm ba la cà na xí muội!'] },
  { lines: ['Úm ba la, ba đồng thành bảy!'] },
  { lines: ['Úm ba la,', 'Gió gần gió xa,', 'Mây về tụ lại,', 'Mưa xuống đồng ta.'] },
  { lines: ['Úm ba la,', 'Đất mở đường ra,', 'Núi cao cúi xuống,', 'Sông rộng tách làm ba.'] },
  { lines: ['Úm ba la,', 'Tre già thức giấc,', 'Rễ bám lòng đất,', 'Ngọn chạm trời xanh.'] },
  { lines: ['Úm ba la,', 'Một hóa thành ba,', 'Ba hóa thành chín,', 'Chín hóa muôn vàn.'] },
  { lines: ['Úm ba la,', 'Cây khô nảy lộc,', 'Đất cằn nở hoa,', 'Suối nguồn lại chảy,', 'Sự sống chan hòa.'] },
].map((s) => ({ text: s.lines[0], verse: s.lines.slice(1), note: '' }));
const SPELLS_EN = [
  { text: 'Abracadabra!', note: 'Câu thần chú cổ xưa nhất của ảo thuật gia' },
  { text: 'Wingardium Leviosa!', note: 'Bùa bay lên · Harry Potter' },
  { text: 'Hocus Pocus!', note: '“Biến!” của các nhà ảo thuật' },
  { text: 'Lumos!', note: 'Bùa thắp sáng đầu đũa phép · Harry Potter' },
  { text: 'Open Sesame!', note: '“Vừng ơi, mở ra!” · Ali Baba và bốn mươi tên cướp' },
  { text: 'Alohomora!', note: 'Bùa mở khóa · Harry Potter' },
  { text: 'Alakazam!', note: 'Câu thần chú của nhà ảo thuật' },
  { text: 'Expecto Patronum!', note: 'Bùa gọi Thần Hộ Mệnh · Harry Potter' },
  { text: 'Accio!', note: 'Bùa triệu hồi đồ vật · Harry Potter' },
];
// Thứ tự đan xen: Việt, Anh, Việt, Anh… (dài hơn danh sách nào thì quay vòng danh sách đó).
const SPELLS = Array.from({ length: Math.max(SPELLS_VI.length, SPELLS_EN.length) * 2 }, (_, i) =>
  (i % 2 === 0 ? { ...SPELLS_VI[(i / 2) % SPELLS_VI.length], en: false } : { ...SPELLS_EN[((i - 1) / 2) % SPELLS_EN.length], en: true }));
const SPELL_MS = 15000;
let spellIdx = 0;

function spellBox() {
  const ribbon = h('span', { class: 'mh-ribbon mh-spell' });
  const note = h('span', { class: 'mh-spell-note' });
  const say = h('button', { class: 'mh-spell-say', 'aria-label': 'Nghe câu bùa', title: 'Nghe câu bùa' }, '🔊');
  say.addEventListener('click', () => { const sp = SPELLS[spellIdx]; if (sp.en) S.playModel(sp.text); });
  const verse = h('p', { class: 'mh-verse' });
  const box = h('div', { class: 'mh-spellbox', 'aria-live': 'off' }, ribbon, verse, h('p', { class: 'mh-tagline' }, note, ' ', say));
  const show = () => {
    const sp = SPELLS[spellIdx];
    ribbon.textContent = sp.text;
    ribbon.lang = sp.en ? 'en' : 'vi';
    // Mỗi câu thơ là một khối riêng, xuống dòng giữa các câu chứ không cắt ngang câu.
    verse.replaceChildren(...(sp.verse || []).map((l) => h('span', {}, l)));
    verse.hidden = !(sp.verse && sp.verse.length);
    note.textContent = sp.note || '';
    say.hidden = !sp.en;
  };
  show();
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = setInterval(() => {
    if (!box.isConnected) { clearInterval(timer); return; }   // đã rời trang chính
    const next = () => { spellIdx = (spellIdx + 1) % SPELLS.length; show(); box.classList.remove('out'); };
    if (reduce) return next();
    box.classList.add('out');
    setTimeout(next, 450);
  }, SPELL_MS);
  return box;
}
const ACT_ART = { vocabulary: 'assets/theme/icon-vocab.png', patterns: 'assets/theme/icon-patterns.png', dialogues: 'assets/theme/icon-dialogues.png', roleplays: 'assets/theme/icon-roleplays.png' };

// ---- Mở khóa theo thứ tự: phần sau mở khi phần trước xong, mức sau mở khi mức trước xong ----
// Ngưỡng "xong": mỗi bài đạt từ 2 sao (hoặc ngưỡng thầy cô đặt cho lớp) khi luyện ở đúng mức đó.
// Chế độ xem trước của giáo viên không khóa gì.
const PASS = () => { const st = Cloud.student(); return st && st.assignment ? G.normAssignment(st.assignment).pass_stars : 2; };
const gating = () => (preview ? null : G.gate(unit, P.attempts(), PASS()));
const isLocked = (part, L = level()) => { const g = gating(); return g ? !g.partUnlocked(L, part) : false; };
function lockReason(part, L = level()) {
  const g = gating();
  const b = g && g.blocker(L, part);
  if (!b) return '';
  const stars = '⭐'.repeat(g.pass);
  if (!b.part) return `Hoàn thành hết ${GR.levelName(b.level)} để mở ${GR.levelName(L)}.${missingText(g, b.level)}`;
  const s = g.status(L, b.part);
  return `Hoàn thành phần ${G.PART_VI[b.part]}: cần ${s.need}/${s.total} bài đạt ${stars} (bạn đang có ${s.done}) để mở.`;
}
// Mức L còn thiếu phần nào (để học sinh biết vì sao mức sau còn khóa, VD 40/41 bài nhưng chưa làm Thử thách).
function missingText(g, L) {
  const parts = G.PARTS.filter((p) => !g.status(L, p).complete);
  if (!parts.length) return '';
  return ' Còn thiếu: ' + parts.map((p) => { const s = g.status(L, p); return `${G.PART_VI[p]} (${s.done}/${s.total}, cần ${s.need})`; }).join(', ') + '.';
}
// Nếu mức đang chọn còn khóa (VD vừa đổi máy), đưa về mức cao nhất đã mở.
function ensureLevelUnlocked() {
  const g = gating();
  if (!g || g.levelUnlocked(level())) return;
  // Tiến độ chưa tải xong / tải lỗi: không hạ mức (sẽ đúng lại khi tải xong).
  if (Cloud.student() && Cloud.syncStatus().state !== 'ok') return;
  const open = g.levels.filter((L) => g.levelUnlocked(L));
  P.setLevel(open.length ? open[open.length - 1] : 1);
}

// Xem trước của giáo viên: tính cả bản nháp để thấy đủ số bài.
const gateUnit = () => (preview ? { ...unit, ...Object.fromEntries(C.SECTIONS.map((s) => [s, (unit[s] || []).map((x) => ({ ...x, review: 'approved' }))])) } : unit);

function levelProgress(lv) {
  const g = G.gate(gateUnit(), P.attempts(), PASS());
  let done = 0, total = 0;
  for (const p of G.PARTS) { const s = g.status(lv, p); done += s.done; total += s.total; }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0, trophy: g.levelDone(lv) };
}

function logo() {
  return h('a', { class: 'mh-logo', href: '#/', 'aria-label': 'SpeakBoost – trang chính' },
    h('span', { class: 'mh-logo-icon', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('i')),
    h('span', { class: 'mh-logo-text' }, 'Speak', h('b', {}, 'Boost')));
}

// Học thử (không đăng nhập) chỉ dùng được Unit 1 lớp 6. Các Unit khác cần đăng nhập lớp.
const isGuestUser = () => !preview && !Cloud.student();
// Nút bật / tắt toàn bộ âm thanh (nhạc nền + tiếng hiệu ứng).
function soundToggle() {
  if (!Sound.supported) return null;
  const btn = h('button', { class: 'mh-sound', type: 'button' });
  const draw = () => {
    const on = Sound.isEnabled();
    btn.textContent = on ? '🔊' : '🔇';
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Đang bật âm thanh. Bấm để tắt' : 'Đang tắt âm thanh. Bấm để bật');
    btn.title = on ? 'Tắt nhạc và âm thanh' : 'Bật nhạc và âm thanh';
  };
  btn.addEventListener('click', () => { Sound.setEnabled(!Sound.isEnabled()); draw(); });
  draw();
  return btn;
}

function avatar() {
  const st = Cloud.student();
  const menu = h('div', { class: 'mh-menu', hidden: true },
    st ? h('p', {}, h('b', {}, st.nickname), h('br'), `Số ${st.roster_no} · Lớp ${st.class_name}`) : h('p', {}, 'Bạn đang học thử Unit 1 (không lưu kết quả).'),
    st ? h('p', { class: 'mh-sync' }, syncLine(), ' ', h('button', { class: 'link-btn', type: 'button', onclick: () => Cloud.pull() }, 'Tải lại')) : null,
    st ? h('button', { class: 'btn btn-soft', onclick: switchStudent }, '🔄 Đổi bạn')
      : (Cloud.configured() && !preview ? h('button', { class: 'btn btn-main', onclick: () => { Cloud.setGuest(false); needLogin = true; render(); } }, '🏫 Đăng nhập lớp') : null));
  const btn = h('button', { class: 'mh-avatar', 'aria-label': 'Tài khoản', 'aria-expanded': 'false', onclick: () => {
    menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden));
  } }, st ? st.nickname.trim().charAt(0).toUpperCase() : h('span', { class: 'mh-user', 'aria-hidden': 'true' }));
  return h('div', { class: 'mh-acc' }, btn, menu);
}

async function switchStudent() { await Cloud.signOut(); needLogin = true; location.hash = '#/'; render(); }

// ---------------- Khung chung của các trang điều hướng ----------------
// Mỗi trang có ẢNH NỀN vẽ nguyên cảnh (khổ dọc cho điện thoại, khổ ngang cho máy tính nếu có),
// khung và biểu tượng là ảnh nền trong suốt thật; chữ, số, tiến độ là HTML để luôn đúng dữ liệu.
// Đường dẫn đầy đủ cho ảnh truyền qua biến CSS (nếu để tương đối, trình duyệt tính theo thư mục css/ nên sai).
const abs = (p) => new URL(p, document.baseURI).href;
const gradeCfg = (gr) => (GR.GRADES[gr] && !GR.GRADES[gr].soon ? GR.GRADES[gr] : GR.GRADES[6]);
// Tình trạng tải tiến độ từ máy chủ: chỉ hiện khi đang tải hoặc tải lỗi (tải xong thì không hiện gì).
function syncBar() {
  if (preview || !Cloud.student()) return null;
  const s = Cloud.syncStatus();
  if (s.state === 'loading') return h('div', { class: 'sync-bar' }, '⏳ Đang tải tiến độ của bạn từ máy chủ…');
  if (s.state !== 'error') return null;
  const btn = h('button', { class: 'sync-retry', type: 'button', onclick: () => { btn.disabled = true; btn.textContent = 'Đang tải…'; Cloud.pull(); } }, '🔄 Thử lại');
  return h('div', { class: 'sync-bar err', role: 'alert' },
    h('span', {}, '⚠️ Chưa tải được tiến độ từ máy chủ, nên trang có thể hiện thiếu bài đã làm. Kết quả của bạn vẫn còn trên máy chủ, đừng làm lại từ đầu.'), btn,
    s.error ? h('small', { class: 'sync-err' }, `Mã lỗi: ${s.error}`) : null);
}
function syncLine() {
  const s = Cloud.syncStatus();
  if (s.state === 'ok') return `Tiến độ: đã tải ${s.n} lượt từ máy chủ lúc ${s.at.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}.`;
  if (s.state === 'loading') return 'Tiến độ: đang tải từ máy chủ…';
  if (s.state === 'error') return `Tiến độ: chưa tải được từ máy chủ (${s.error || 'lỗi mạng'}).`;
  return '';
}
function previewBanner() {
  return preview ? h('div', { class: 'preview-banner' }, 'CHẾ ĐỘ XEM TRƯỚC CỦA GIÁO VIÊN · có cả nội dung chưa duyệt · không khóa phần nào',
    fromExcel ? ' · nội dung nhập từ Excel trên máy này, chưa đưa lên web' : '') : null;
}
function backdrop(bg) {
  const [p, l] = bg || [];
  if (!p) return null;
  // Ảnh dọc trên màn hình ngang (khi khối chưa có ảnh ngang): ảnh nét ở giữa, hai bên là chính ảnh đó làm mờ.
  return h('div', { class: `nv-bg ${l ? 'has-l' : 'only-p'}`, 'aria-hidden': 'true', style: `--bg-p:url("${abs(p)}");--bg-l:url("${abs(l || p)}")` },
    h('i', { class: 'nv-bg-blur' }), h('i', { class: 'nv-bg-img' }));
}
function ambient() {
  const dots = Array.from({ length: 12 }, (_, i) => h('i', { style: `--x:${(i * 37) % 100}%;--y:${(i * 53) % 100}%;--d:${(i % 7) * 0.9}s;--s:${0.6 + (i % 4) * 0.25}` }));
  return h('div', { class: 'nv-ambient', 'aria-hidden': 'true' }, ...dots);
}
function navTop(backHref, backLabel) {
  return h('header', { class: 'nv-top' },
    backHref ? h('a', { class: 'nv-back', href: backHref, 'aria-label': backLabel, title: backLabel }, h('span', { 'aria-hidden': 'true' }, '←'))
      : h('span', { class: 'nv-back nv-back-space', 'aria-hidden': 'true' }),
    logo(),
    h('div', { class: 'nv-right' }, soundToggle(), avatar()));
}
// Dải tiêu đề: ảnh khung trống + chữ HTML đặt lên trên.
function titleBanner(cfg, text, cls = '') {
  return h('div', { class: `nv-banner ${cls}`, style: `--img:url("${abs(cfg.banner)}")` }, h('h1', { class: 'nv-banner-text' }, text));
}
function page(theme, bg, ...content) {
  document.body.dataset.theme = theme || 'g6';
  return h('div', { class: `nv nv-enter theme-${theme || 'g6'}` }, backdrop(bg), ambient(), ...content);
}
function footLinks() {
  const st = Cloud.student();
  return h('footer', { class: 'mh-foot nv-foot' },
    st ? h('span', { class: 'mh-foot-item' }, '👥 ', `${st.nickname} · Lớp ${st.class_name}`)
      : (preview || !Cloud.configured() ? null : h('button', { class: 'mh-foot-item link', onclick: () => { Cloud.setGuest(false); needLogin = true; render(); } }, '🏫 Đăng nhập lớp')),
    st ? h('button', { class: 'mh-foot-item link', onclick: switchStudent }, '🔄 Đổi bạn') : null,
    h('span', { class: 'mh-foot-item' }, '🎙️ Không lưu giọng nói'),
    h('a', { class: 'mh-foot-item link', href: 'dashboard.html' }, '🎓 Giáo viên'));
}
const indexEntry = (code) => (index?.units || []).find((u) => Number(u.unit) === code && u.file);
const unitLabel = (code) => indexEntry(code)?.label || `Lớp ${GR.gradeOf(code)} · Unit ${GR.unitNo(code)}`;

// Mở một Unit. Unit đang mở thì chỉ đổi trang; Unit khác thì tải lại trang với ?unit=… (giữ cách nạp bài hiện có).
function goUnit(code, target = 'levels') {
  if (code === U()) { location.hash = `#/${target}`; return; }
  try { localStorage.setItem('sb.unit', String(code)); } catch (_) { /* bỏ qua */ }
  const q = new URLSearchParams(location.search); q.set('unit', String(code));
  location.href = `${location.pathname}?${q}#/${target}`;
}

// ---------------- Tầng 1: Trang chủ — chọn khối ----------------
function assignedShortcut() {
  const st = Cloud.student();
  if (!st || preview || G.isFree(st.assignment)) return null;
  const code = G.normAssignment(st.assignment).unit;
  if (!indexEntry(code)) return null;
  return h('button', { class: 'nv-assigned', type: 'button', onclick: () => goUnit(code, 'hub') }, '📋 Bài thầy cô giao: ', h('b', {}, unitLabel(code)), ' ›');
}
function renderHomeGrades() {
  const books = [6, 7, 8, 9].map((gr) => {
    const cfg = GR.GRADES[gr];
    // Mỗi khối một vùng đất: biểu tượng tròn (SVG) + tên khối và tên vùng đất bằng chữ HTML.
    const img = h('img', { src: cfg.book, alt: '', width: 320, height: 320, decoding: 'async' });
    const name = h('span', { class: 'nv-land-name' }, h('b', {}, `Grade ${gr}`), h('span', {}, cfg.world));
    if (cfg.soon) return h('div', { class: 'nv-book soon', 'aria-label': `Grade ${gr}: ${cfg.world} · sắp có` }, img, h('span', { class: 'nv-soon' }, 'Sắp có'), name);
    return h('a', { class: `nv-book g${gr}`, href: `#/grade/${gr}`, 'aria-label': `Grade ${gr}: ${cfg.world}` }, img, name);
  });
  root.replaceChildren(page('g6', GR.GRADES[6].bg.home,
    previewBanner(), syncBar(),
    navTop(null),
    h('section', { class: 'nv-hero' }, spellBox()),
    // Ô ngày/sao và tiêu đề "Alohomora!" nằm trên các khối: cuối ảnh nền có quyển sách mở, chữ đặt ở đó sẽ bị đè.
    h('div', { class: 'mh-pills nv-pills' },
      h('span', { class: 'mh-pill' }, '🔥 ', h('b', {}, P.daysPractised()), ' ngày'),
      h('span', { class: 'mh-pill' }, '⭐ ', h('b', {}, P.totalStars()))),
    h('h2', { class: 'nv-script nv-peek' }, 'Alohomora!'),
    h('nav', { class: 'nv-books', 'aria-label': 'Chọn khối lớp' }, ...books),
    assignedShortcut(),
    isGuestUser() ? h('p', { class: 'nv-note' }, 'Bạn đang học thử: chỉ mở được Lớp 6 · Unit 1 và không lưu kết quả. Đăng nhập lớp để học các Unit khác.') : null,
    footLinks()));
}

// ---------------- Tầng 2: Bản đồ Unit của một khối ----------------
// Unit có học liệu: tiến độ thật (3 chấm = 3 cấp độ đã hoàn thành). Unit chưa có: biểu tượng "Coming Soon" của khối.
const asGateUnit = (u) => (preview ? { ...u, ...Object.fromEntries(C.SECTIONS.map((s) => [s, (u[s] || []).map((x) => ({ ...x, review: 'approved' }))])) } : u);
async function gateFor(code, entry) {
  const u = code === U() ? unit : C.applyOverlay(await C.loadUnit(entry.file));
  return G.gate(asGateUnit(u), P.attempts(), PASS());
}
function renderMap(gr) {
  const cfg = GR.GRADES[gr];
  if (!cfg || cfg.soon) { location.hash = '#/'; return; }
  const guest = isGuestUser();
  const say = h('p', { class: 'nv-msg', 'aria-live': 'polite', hidden: true });
  const cards = cfg.units.map(({ n, topic }) => {
    const code = GR.unitCode(gr, n);
    const entry = indexEntry(code);
    const text = [h('span', { class: 'nv-unit-no' }, `Unit ${n}`), h('span', { class: 'nv-unit-topic' }, topic)];
    const frame = { style: `--card:url("${abs(cfg.card)}")` };
    if (!entry) {
      return h('div', { class: 'nv-unit soon', 'aria-label': `Unit ${n}: ${topic} · sắp có`, ...frame },
        h('img', { class: 'nv-unit-icon', src: cfg.comingSoon, alt: '', loading: 'lazy', decoding: 'async' }),
        h('span', { class: 'nv-unit-card' }, ...text, h('span', { class: 'nv-unit-state' }, 'Sắp có')));
    }
    const locked = guest && code !== 1;
    const dots = h('span', { class: 'nv-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
    const state = h('span', { class: 'nv-unit-state' }, locked ? '🔒 Đăng nhập lớp' : '…');
    const card = h('button', { class: `nv-unit ${code === U() ? 'cur' : ''} ${locked ? 'locked' : ''}`, type: 'button', ...frame,
      'aria-label': `Unit ${n}: ${topic}${locked ? ' · cần đăng nhập lớp' : ''}`,
      onclick: () => {
        if (locked) { say.textContent = '🔒 Bạn đang học thử, chỉ mở được Lớp 6 · Unit 1. Đăng nhập lớp để học Unit này nhé!'; say.hidden = false; return; }
        card.classList.add('picked');
        setTimeout(() => goUnit(code), 180);
      } },
      h('img', { class: 'nv-unit-icon', src: cfg.unitIcon(n), alt: '', loading: 'lazy', decoding: 'async' }),
      h('span', { class: 'nv-unit-card' }, ...text, dots, state));
    if (!locked) {
      gateFor(code, entry).then((g) => {
        const done = [1, 2, 3].map((L) => g.levelDone(L));
        [...dots.children].forEach((d, i) => d.classList.toggle('on', done[i]));
        const started = P.attempts().some((a) => Number(a.unit) === code);
        state.textContent = done.every(Boolean) ? '✓ Hoàn thành' : started ? 'Đang học' : 'Chưa học';
        card.setAttribute('aria-label', `Unit ${n}: ${topic} · ${state.textContent}`);
      }).catch(() => { state.textContent = ''; });
    }
    return card;
  });
  root.replaceChildren(page(cfg.theme, cfg.bg.map,
    previewBanner(), syncBar(),
    navTop('#/', 'Về trang chủ'),
    titleBanner(cfg, `Grade ${gr}`),
    h('nav', { class: 'nv-map', 'aria-label': `Bản đồ Unit · Grade ${gr}` }, ...cards),
    say,
    footLinks()));
}

// ---------------- Tầng 3: Trang 3 cấp độ của Unit ----------------
function renderLevels() {
  const gr = GR.gradeOf(U());
  const cfg = gradeCfg(gr);
  ensureLevelUnlocked();
  const g = gating();
  const say = h('p', { class: 'nv-msg', 'aria-live': 'polite', hidden: true });
  const cards = unit.levels.map((l) => l.id).filter((L) => GR.LEVELS[L]).map((L) => {
    const pg = levelProgress(L);
    const locked = g ? !g.levelUnlocked(L) : false;
    const info = GR.LEVELS[L];
    const btn = h('button', { class: `nv-level l${L} ${locked ? 'locked' : ''} ${pg.trophy ? 'done' : ''} ${L === level() ? 'cur' : ''}`, type: 'button',
      style: `--card:url("${abs(cfg.card2)}")`,
      'aria-label': `${info.name}: ${info.desc}. ${locked ? 'Đang khóa.' : `Đã đạt ${pg.done}/${pg.total} bài.`}`,
      onclick: () => {
        if (locked) { say.textContent = `🔒 ${info.name} đang khóa. Hoàn thành hết ${GR.levelName(L - 1)} để mở nhé!${g ? missingText(g, L - 1) : ''}`; say.hidden = false; return; }
        btn.classList.add('picked');
        P.setLevel(L);
        setTimeout(() => { location.hash = '#/hub'; }, 180);
      } },
      h('img', { class: 'nv-level-icon', src: cfg.levelIcon(L), alt: '', decoding: 'async' }),
      h('span', { class: 'nv-level-text' },
        h('b', { class: 'nv-level-name' }, info.name),
        h('span', { class: 'nv-level-desc' }, info.desc),
        h('span', { class: 'nv-level-prog' },
          ...(locked ? [`🔒 Hoàn thành hết ${GR.levelName(L - 1)} để mở`]
            : [h('span', { class: 'mh-bar' }, h('span', { style: `width:${pg.pct}%` })), ` ${pg.done}/${pg.total} bài đạt ${'⭐'.repeat(PASS())}${pg.trophy ? ' · ✓ Hoàn thành' : ''}`]))),
      h('span', { class: 'nv-level-go', 'aria-hidden': 'true' }, locked ? '🔒' : '›'));
    return btn;
  });
  const unitStars = P.summary(U(), ACTIVITIES.flatMap((a) => items(a.key).map((x) => x.id))).stars;
  root.replaceChildren(page(cfg.theme, cfg.bg.levels,
    previewBanner(), syncBar(),
    navTop(`#/grade/${gr}`, 'Về bản đồ Unit'),
    h('span', { class: 'nv-grade-pill' }, `Grade ${gr} · Unit ${GR.unitNo(U())}`),
    titleBanner(cfg, unit.meta.title, 'nv-banner-topic'),
    h('div', { class: 'mh-pills nv-pills' },
      h('span', { class: 'mh-pill' }, '🔥 ', h('b', {}, P.daysPractised()), ' ngày'),
      h('span', { class: 'mh-pill' }, '⭐ ', h('b', {}, unitStars), ' sao')),
    h('nav', { class: 'nv-levels', 'aria-label': 'Ba cấp độ' }, ...cards),
    say,
    footLinks()));
}

// ---------------- Trang bài học của một cấp độ (các hoạt động + thử thách) ----------------
function renderHub() {
  ensureLevelUnlocked();
  const gr = GR.gradeOf(U());
  const cfg = gradeCfg(gr);
  const g = G.gate(gateUnit(), P.attempts(), PASS());
  const L = level();
  const cards = ACTIVITIES.map((a) => {
    const list = a.key === 'vocabulary' || a.key === 'patterns' ? byLevel(items(a.key)) : items(a.key);
    const s = g.status(L, a.key);
    const empty = list.length === 0;
    const locked = !empty && isLocked(a.key);
    const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
    return h(empty || locked ? 'div' : 'a', { class: `nv-act ${empty ? 'off' : ''} ${locked ? 'locked' : ''} ${s.total && s.complete ? 'done' : ''}`,
      href: empty || locked ? null : `#/${a.route}`, style: `--card:url("${abs(cfg.card)}")`,
      title: locked ? lockReason(a.key) : null, tabindex: locked ? 0 : null, 'aria-label': `${a.name}${locked ? ' · đang khóa' : empty ? ' · chưa có bài' : ` · ${s.done}/${s.total}`}` },
      h('img', { class: 'nv-act-icon', src: cfg.actIcon(a.key), alt: '', decoding: 'async' }),
      locked ? h('span', { class: 'nv-act-lock', 'aria-hidden': 'true' }, '🔒') : null,
      s.total && s.complete ? h('span', { class: 'nv-act-check', 'aria-hidden': 'true' }, '✓') : null,
      h('span', { class: 'nv-act-name' }, a.name),
      h('span', { class: 'mh-bar' }, h('span', { style: `width:${pct}%` })),
      h('span', { class: 'nv-act-count' }, empty ? '—' : locked ? 'Chưa mở' : `${s.done} / ${s.total}`));
  });

  // Thử thách: Chương 1 Từ vựng → Chương 2 Hội thoại nhanh.
  const chapter = (part, route, label) => {
    const s = g.status(L, part);
    if (!s.total) return null;
    const locked = isLocked(part);
    const best = P.bestStars(U(), part === 'challenge' ? Challenge.challengeId(L) : Challenge2.challengeId(L));
    const style = `--btn:url("${abs(cfg.button)}")`;
    return locked
      ? h('span', { class: 'nv-chapter locked', title: lockReason(part), style }, '🔒 ', label)
      : h('a', { class: `nv-chapter ${s.complete ? 'cleared' : ''}`, href: route, style }, s.complete ? '✓ ' : '', label, best ? h('small', {}, ` ${starsText(best)}`) : ' ›');
  };
  const ch1 = chapter('challenge', '#/challenge', 'Chương 1');
  const ch2 = chapter('challenge2', '#/challenge2', 'Chương 2');
  const questLocked = isLocked('challenge');
  const quest = ch1 || ch2 ? h('section', { class: `nv-quest ${questLocked ? 'locked' : ''}` },
    h('div', { class: 'nv-quest-scroll', style: `--scroll:url("${abs(cfg.scroll)}")` },
      h('img', { class: 'nv-quest-chest', src: cfg.chest, alt: '' }),
      h('div', { class: 'nv-quest-text' },
        h('h2', {}, 'Thử thách hôm nay'),
        h('p', {}, questLocked ? lockReason('challenge')
          : 'Chương 1: nhìn hình nói từ · Chương 2: nghe câu hỏi, trả lời thật nhanh. Vượt cả hai để mở cấp độ tiếp theo!'))),
    h('div', { class: 'nv-chapters' }, ch1, ch2)) : null;

  const anyVisible = ACTIVITIES.some((a) => items(a.key).length);
  root.replaceChildren(page(cfg.theme, cfg.bg.hub,
    previewBanner(), syncBar(),
    navTop('#/levels', 'Về trang 3 cấp độ'),
    h('span', { class: 'nv-grade-pill' }, `Grade ${gr} · Unit ${GR.unitNo(U())}`),
    titleBanner(cfg, unit.meta.title, 'nv-banner-topic'),
    h('span', { class: `nv-level-badge l${L}` }, GR.levelName(L), ' · ', GR.LEVELS[L] ? GR.LEVELS[L].desc : ''),
    supportNotice(),
    anyVisible ? null : emptyState('Thầy cô chưa duyệt nội dung bài này. Bạn chờ thầy cô nhé!'),
    anyVisible ? hubNext() : null,
    anyVisible ? taskCard() : null,
    h('div', { class: 'nv-acts-wrap' },
      h('img', { class: 'nv-lantern', src: cfg.lantern, alt: '' }),
      h('nav', { class: 'nv-acts', 'aria-label': 'Hoạt động' }, ...cards)),
    quest,
    footLinks(),
  ));
}

// Trang báo phần đang khóa (khi học sinh mở thẳng đường link).
function renderLocked(part) {
  root.replaceChildren(shell(G.PART_VI[part],
    h('div', { class: 'card center' },
      h('p', { class: 'big-emoji' }, '🔒'),
      h('h2', {}, `${G.PART_VI[part]} · ${GR.levelName(level())} đang khóa`),
      h('p', {}, lockReason(part))),
    nextCard()));
}

const SECTION_ROUTE = { vocabulary: '#/vocab', patterns: '#/patterns', dialogues: '#/dialogues', roleplays: '#/roleplays', challenge: '#/challenge', challenge2: '#/challenge2' };
// Đường dẫn mở thẳng một bài (mục `id` của phần `section`, luyện ở mức L).
function taskHref(section, id, L) {
  let href = SECTION_ROUTE[section];
  if (section === 'vocabulary' || section === 'patterns') {
    const i = items(section).filter((x) => (x.level || 1) <= L).findIndex((x) => x.id === id);
    if (i > 0) href += `/${i}`;
  } else if ((section === 'dialogues' || section === 'roleplays') && id) href += `/${encodeURIComponent(id)}`;
  return href;
}
// Các bài thầy cô giao (Unit đang mở) còn chưa đạt. Lớp tự luyện, xem trước hoặc Unit khác: không có.
function assignmentMissing() {
  const st = Cloud.student();
  if (!st || preview || G.isFree(st.assignment)) return [];
  const a = G.normAssignment(st.assignment);
  if (a.unit !== U()) return [];
  if (a.due && new Date() > new Date(`${a.due}T23:59:59.999+07:00`)) return [];   // quá hạn: luyện thêm không tính nữa
  return G.completion(unit, st.assignment, P.attempts()).missing;
}
const taskName = (m) => (m.section.startsWith('challenge') ? m.label
  : `${G.PART_VI[m.section]}: ${m.label.length > 36 ? `${m.label.slice(0, 34)}…` : m.label}`);

// ---- Bước tiếp theo ----
// Phụ huynh phản ánh học sinh không biết làm gì tiếp (nhất là xong Chương 2 của SpeakUp không biết sang SpeakBoost).
// Tính lại mỗi lần cần: phần đầu tiên của mức đang học còn chưa xong → mở đúng bài còn thiếu;
// xong cả mức → sang mức sau; xong cả 3 mức → về trang 3 cấp độ.
function nextStep(L = level()) {
  const g = G.gate(gateUnit(), P.attempts(), PASS());
  const stars = '⭐'.repeat(g.pass);
  for (const p of G.PARTS) {
    const s = g.status(L, p);
    if (!s.total || s.complete) continue;
    const name = G.PART_VI[p];
    return { level: L, href: taskHref(p, g.firstUndone(L, p), L), label: `${name} ›`,
      note: s.done ? `Phần ${name} còn ${s.need - s.done} bài cần đạt ${stars}.` : `Tiếp theo là phần ${name}.` };
  }
  // 06/12/2026: mở mức sau chỉ cần 90% mỗi phần, còn bài thầy cô giao cần ĐỦ mọi bài. Trước đây app báo
  // "Bạn đã hoàn thành SpeakBoost!" trong khi bài giao còn 124/125 → học sinh không biết còn thiếu bài nào.
  // Nay: mức này thuộc bài giao mà còn bài chưa đạt → nút dẫn thẳng tới bài đó.
  const miss = assignmentMissing().filter((m) => m.level === L);
  if (miss.length) {
    const m = miss[0];
    return { level: L, href: taskHref(m.section, m.item, L), label: `${taskName(m)} ›`,
      note: `Bài thầy cô giao ở ${GR.levelName(L)} còn ${miss.length} bài chưa đạt ${stars}.` };
  }
  const L2 = g.levels[g.levels.indexOf(L) + 1];
  if (L2 && GR.LEVELS[L2]) return { level: L2, href: '#/hub', label: `Sang ${GR.levelName(L2)} ›`, note: `🎉 Bạn đã hoàn thành ${GR.levelName(L)}!` };
  return { level: L, href: '#/levels', label: 'Về trang 3 cấp độ ›', note: '🏆 Bạn đã hoàn thành cả 3 cấp độ của Unit này!' };
}
// Trên trang bài học: một dải nút gọn ngay dưới tên cấp độ.
function hubNext() {
  const n = nextStep();
  return h('div', { class: 'nv-next' }, h('span', {}, n.note),
    h('a', { class: 'nv-next-btn', href: n.href, onclick: (e) => { e.preventDefault(); goNext(n); } }, '👉 ', n.label));
}
function goNext(n = nextStep()) {
  if (n.level !== level()) P.setLevel(n.level);
  if (location.hash === n.href) render(); else location.hash = n.href;
}
// Khung "Bước tiếp theo" với một nút lớn. Đặt cuối mỗi bài, cuối Thử thách và trên trang bài học.
function nextCard(n = nextStep()) {
  return h('div', { class: 'card center next-step' },
    h('p', { class: 'next-note' }, n.note),
    h('a', { class: 'btn btn-main btn-next', href: n.href, onclick: (e) => { e.preventDefault(); goNext(n); } }, '👉 ', n.label));
}
function taskCard() {
  const st = Cloud.student();
  if (!st || preview || G.isFree(st.assignment)) return null;   // lớp tự luyện: không hiện nhiệm vụ
  if (G.normAssignment(st.assignment).unit !== U()) return null;  // bài giao thuộc Unit khác
  const c = G.completion(unit, st.assignment, P.attempts());
  if (!c.total) return null;
  const a = c.assignment;
  const stars = '⭐'.repeat(a.pass_stars);
  const list = h('div', { hidden: true },
    h('p', { class: 'muted' }, `Mỗi bài cần đạt từ ${stars} khi luyện ở đúng mức. Bạn chọn cấp độ ở trang Unit (nút ‹ trên cùng).`),
    ...a.levels.map((L) => {
      // 06/12/2026: liệt kê TỪNG bài còn thiếu (kể cả Hội thoại, Đóng vai) kèm số sao đang có ở mức này,
      // bấm là mở đúng bài đó ở đúng mức. Trước đây chỉ ghi "1 bài Hội thoại" nên học sinh không biết bài nào.
      const miss = c.missing.filter((m) => m.level === L);
      const go = (m) => (e) => { e.preventDefault(); goNext({ level: L, href: taskHref(m.section, m.item, L) }); };
      return h('div', {}, h('b', {}, `${GR.levelName(L)}: `), miss.length ? `còn ${miss.length} bài` : h('span', { class: 'task-done' }, 'xong rồi ✓'),
        miss.length ? h('ul', { class: 'task-list' }, ...miss.slice(0, 12).map((m) =>
          h('li', {}, h('a', { href: taskHref(m.section, m.item, L), onclick: go(m) }, taskName(m)),
            h('span', { class: 'muted' }, m.best ? ` · đang có ${starsText(m.best)} ở ${GR.levelName(L)}` : ` · chưa luyện ở ${GR.levelName(L)}`))),
          miss.length > 12 ? h('li', { class: 'muted' }, `… và ${miss.length - 12} bài nữa`) : null) : null);
    }));
  const toggle = h('button', { class: 'link-btn', onclick: () => { list.hidden = !list.hidden; toggle.textContent = list.hidden ? 'Xem bài còn thiếu' : 'Ẩn'; if (!list.hidden) list.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }, 'Xem bài còn thiếu');
  const done = c.done === c.total;
  return h('section', { class: 'card task-card' },
    h('div', { class: 'task-head' },
      h('b', {}, done ? '🎉 Bạn đã hoàn thành bài được giao!' : '📋 Bài thầy cô giao'),
      h('span', { class: 'muted' }, a.levels.map((l) => GR.levelName(l)).join(' + '), a.due ? ` · hạn ${new Date(`${a.due}T00:00:00`).toLocaleDateString('vi-VN')}` : '')),
    h('div', { class: 'task-bar', role: 'progressbar', 'aria-valuenow': c.done, 'aria-valuemax': c.total, 'aria-label': 'Tiến độ bài được giao' },
      h('span', { style: `width:${Math.round(c.pct * 100)}%` })),
    h('div', { class: 'task-head' }, h('span', {}, `${c.done}/${c.total} bài đạt ${stars}`), done ? null : toggle),
    list);
}

// ---------------- Đăng nhập lớp (mã lớp → chọn tên → PIN) ----------------
function renderLogin(state = {}) {
  const msg = h('p', { class: 'warn', 'aria-live': 'polite', hidden: !state.error }, state.error || '');
  const fail = (e) => { msg.textContent = e.message || String(e); msg.hidden = false; };
  const guest = h('button', { class: 'link-btn', onclick: () => { Cloud.setGuest(true); needLogin = false; render(); } },
    'Học thử (không lưu kết quả, không được tính điểm)');
  const box = (title, ...content) => root.replaceChildren(h('div', { class: 'screen' },
    h('header', { class: 'topbar' }, state.step ? h('button', { class: 'back', 'aria-label': 'Quay lại', onclick: () => renderLogin(state.step === 'pin' ? { ...state, step: 'roster', error: '' } : { code: state.code, auto: false }) }, '‹') : null,
      h('div', { class: 'topbar-title' }, 'SpeakBoost')),
    h('main', {}, h('div', { class: 'card login' }, h('p', { class: 'big-emoji' }, '🎤'), h('h1', {}, title), ...content, msg),
      h('p', { class: 'center' }, guest))));

  if (!state.step) {
    const input = h('input', { class: 'code-input', value: state.code || new URLSearchParams(location.search).get('lop') || '', placeholder: 'VD: 6A-K7Q', autocomplete: 'off', autocapitalize: 'characters', 'aria-label': 'Mã lớp', maxlength: 12 });
    const go = h('button', { class: 'btn btn-main', type: 'submit' }, 'Tiếp ›');
    const form = h('form', { class: 'login-form', onsubmit: async (e) => {
      e.preventDefault();
      const code = input.value.trim().toUpperCase();
      if (!code) return fail(new Error('Bạn nhập mã lớp thầy cô cho nhé.'));
      go.disabled = true; go.textContent = 'Đang tìm lớp…';
      try {
        const list = await Cloud.roster(code);
        if (!list.length) throw new Error('Không tìm thấy lớp có mã này. Bạn kiểm tra lại mã lớp nhé.');
        renderLogin({ step: 'roster', code, list });
      } catch (err) { go.disabled = false; go.textContent = 'Tiếp ›'; fail(err.message === 'offline' ? new Error('Chưa kết nối được Internet.') : err); }
    } }, input, go);
    box('Vào lớp của bạn', h('p', { class: 'muted' }, 'Nhập mã lớp thầy cô cho, hoặc quét mã QR.'), form);
    if (input.value && state.auto !== false && !state.error) setTimeout(() => form.requestSubmit(), 0);
    else setTimeout(() => input.focus(), 0);
    return;
  }

  if (state.step === 'roster') {
    box(`Lớp ${state.list[0].class_name}`, h('p', { class: 'muted' }, 'Bạn là ai?'),
      h('div', { class: 'roster' }, ...state.list.map((s) =>
        h('button', { class: 'roster-btn', onclick: () => renderLogin({ ...state, step: 'pin', pick: s }) },
          h('span', { class: 'roster-no' }, s.roster_no), h('span', {}, s.nickname)))));
    return;
  }

  // Bước nhập PIN
  const pin = h('input', { class: 'code-input pin-input', type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: 6, autocomplete: 'off', 'aria-label': 'Mã PIN' });
  const go = h('button', { class: 'btn btn-main', type: 'submit' }, 'Vào học');
  box(`Chào ${state.pick.nickname}!`, h('p', { class: 'muted' }, `Số ${state.pick.roster_no} · nhập mã PIN của bạn`),
    h('form', { class: 'login-form', onsubmit: async (e) => {
      e.preventDefault();
      if (!/^\d{4,6}$/.test(pin.value)) return fail(new Error('PIN gồm 4 đến 6 chữ số.'));
      go.disabled = true; go.textContent = 'Đang vào…';
      try { await Cloud.join(state.code, state.pick.roster_no, pin.value); needLogin = false; await Cloud.synced(12000); location.hash = '#/'; render(); }
      catch (err) { go.disabled = false; go.textContent = 'Vào học'; pin.value = ''; fail(err); }
    } }, pin, go));
  setTimeout(() => pin.focus(), 0);
}

function supportNotice() {
  const env = S.environment();
  if (env === 'in-app' || env === 'embedded') return h('div', { class: 'notice' }, h('b', {}, 'Micro chưa dùng được ở đây. '), S.micHelp());
  if (S.support.recognition) return null;
  return h('div', { class: 'notice' },
    h('b', {}, 'Trình duyệt này chưa nhận diện được lời nói. '),
    'Bạn vẫn nghe mẫu, ghi âm và tự đánh giá được. Để máy nghe bạn nói, hãy mở bằng Chrome hoặc Edge.');
}

// ---------------- Từ vựng ----------------
// Các từ khác trong bài: nói nhầm sang từ khác thì không tính "nghe gần đúng".
const otherWords = (v) => (unit.vocabulary || []).filter((x) => x.id !== v.id).map((x) => x.word);
function renderVocab(i) {
  const list = byLevel(items('vocabulary'));
  if (!list.length) return root.replaceChildren(shell('Từ vựng', emptyState('Chưa có từ vựng đã duyệt.')));
  const k = Math.min(Math.max(0, i), list.length - 1);
  const v = list[k];
  const lv = level();
  const wordBox = h('div', { class: 'word-box' });

  let target = v.word;
  let misses = 0;
  let evaluate = (alts) => {
    const r = M.matchWord(v.word, v.accepted_variants, alts, otherWords(v));
    // Chưa khớp từ, nhưng máy nghe gần đúng, hoặc nghe được gần hết câu ví dụ (từ 4 chữ, khớp 75%): 2 sao, đủ để đi tiếp.
    if (!r.ok) {
      const s = v.example ? M.bestSentenceMatch(v.example, alts) : null;
      if (r.near || (s && s.words.length >= 4 && s.ratio >= 0.75)) {
        misses = 0;
        return { stars: 2, title: r.near ? 'Máy nghe gần đúng từ này. Đạt rồi! Nghe mẫu và nói lại nếu muốn đủ 3 sao.' : 'Máy nghe được gần hết câu ví dụ. Đạt rồi!',
          body: [heardLine(r.near ? r.heard : s.heard)], detail: r.near ? 'gan_dung_tu' : 'khop_cau_vi_du' };
      }
    }
    misses = r.ok ? 0 : misses + 1;
    // Từ ngắn đứng một mình dễ bị máy nghe nhầm: sau 2 lần, mời nói cả câu ví dụ (câu có từ đó là được tính).
    const help = misses >= 2 && v.example ? h('p', { class: 'free-tip' }, '💡 Máy hay nghe nhầm từ đứng một mình. Bạn thử nói cả câu: ', h('b', {}, v.example)) : null;
    return r.ok
      ? { stars: 3, title: `Máy nghe rõ từ “${v.word}”. Giỏi lắm!`, body: [heardLine(r.heard)], detail: 'khop_tu' }
      : { stars: alts.length ? 1 : 0, title: `Máy chưa nghe ra từ “${lv === 2 ? '…' : v.word}”. Bạn nghe mẫu rồi thử lại nhé.`, body: [heardLine(r.heard), help].filter(Boolean), detail: 'chua_khop_tu' };
  };

  if (lv === 1) {
    wordBox.append(h('p', { class: 'word', 'data-vanish': true }, v.word), h('p', { class: 'ipa' }, v.ipa), h('p', { class: 'meaning' }, v.meaning_vi));
  } else if (lv === 2) {
    const hidden = h('p', { class: 'word hidden-word', 'data-vanish': true }, '? ? ?');
    wordBox.append(h('p', { class: 'meaning' }, v.meaning_vi), hidden,
      h('button', { class: 'link-btn', onclick: (e) => { hidden.textContent = v.word; hidden.classList.remove('hidden-word'); e.target.remove(); wordBox.append(h('p', { class: 'ipa' }, v.ipa)); } }, 'Xem từ'));
  } else {
    target = v.example;
    wordBox.append(h('p', { class: 'word' }, v.word), h('p', { class: 'ipa' }, v.ipa),
      h('p', { class: 'task' }, 'Nói cả câu ví dụ:'), h('p', { class: 'example', 'data-vanish': true }, v.example));
    evaluate = (alts) => sentenceOutcome(M.bestSentenceMatch(v.example, alts));
  }

  root.replaceChildren(shell('Từ vựng',
    h('div', { class: 'card vocab-card' },
      draftBadge(v),
      v.image ? h('img', { class: 'pic', src: v.image, alt: v.word })
        : v.emoji ? h('div', { class: 'pic-emoji', role: 'img', 'aria-label': lv === 2 ? 'tranh minh họa' : v.word }, v.emoji) : null,
      wordBox,
      lv < 3 ? h('p', { class: 'example muted' }, '📖 ', v.example) : null,
      h('p', { class: 'item-stars' }, starsText(lvStars(v.id))),
      speakPanel({ text: target, audio: lv === 3 ? null : v.audio, evaluate, meta: meta('vocabulary', v.id) }),
    ),
    pager(k, list.length, (n) => `#/vocab/${n}`),
  ));
}

function renderChallenge() {
  Challenge.render({ root, shell, unitNo: U(), level: level(), preview, unit, words: byLevel(items('vocabulary')), next: () => nextCard() });
}

// Bài cuối của phần: nút "Bước tiếp theo" tính lúc bấm (lúc đó đã có kết quả bài vừa nói).
function pager(k, n, href) {
  return h('nav', { class: 'pager' },
    k > 0 ? h('a', { class: 'btn btn-soft', href: href(k - 1) }, '‹ Trước') : h('span'),
    h('span', { class: 'muted' }, `${k + 1} / ${n}`),
    k < n - 1 ? h('a', { class: 'btn btn-soft', href: href(k + 1) }, 'Tiếp ›')
      : h('button', { class: 'btn btn-main', type: 'button', onclick: () => goNext() }, '👉 Bước tiếp theo'));
}

// ---------------- Mẫu câu ----------------
function renderPatterns(i) {
  const list = byLevel(items('patterns'));
  if (!list.length) return root.replaceChildren(shell('Mẫu câu', emptyState('Chưa có mẫu câu đã duyệt.')));
  const k = Math.min(Math.max(0, i), list.length - 1);
  const p = list[k];
  const lv = level();
  let body, text, evaluate;

  if (lv === 1) {
    text = p.text;
    body = [h('p', { class: 'task' }, 'Nghe rồi nói lại cả câu:'), h('p', { class: 'sentence', 'data-vanish': true }, p.text), h('p', { class: 'meaning' }, p.meaning_vi)];
    evaluate = (alts) => sentenceOutcome(M.bestSentenceMatch(p.text, alts));
  } else if (lv === 2) {
    text = p.text;
    const candidates = p.slot_options.map((o) => p.frame.replace('___', o));
    body = [h('p', { class: 'task' }, 'Nói cả câu, điền vào chỗ trống một từ bạn chọn:'), h('p', { class: 'sentence', 'data-vanish': true }, p.frame),
      h('div', { class: 'chips' }, ...p.slot_options.map((o) => h('span', { class: 'chip' }, o))), h('p', { class: 'meaning' }, p.meaning_vi)];
    evaluate = (alts) => sentenceOutcome(M.bestSentenceMatch(candidates, alts));
  } else {
    text = null;
    const ex = h('p', { class: 'example', hidden: true }, p.free_example, ' ', h('button', { class: 'link-btn', onclick: () => S.playModel(p.free_example) }, '🔊'));
    body = [h('p', { class: 'task' }, p.free_prompt_vi), h('p', { class: 'sentence muted' }, 'Khung câu: ', p.frame),
      h('button', { class: 'link-btn', onclick: (e) => { ex.hidden = false; e.target.remove(); } }, '💡 Xem câu gợi ý'), ex];
    evaluate = (alts) => {
      const r = M.checkRequired(p.free_required, alts);
      const n = p.free_required.length;
      const stars = r.score === n ? 3 : r.score >= n / 2 ? 2 : alts.length ? 1 : 0;
      const title = stars === 3 ? 'Câu của bạn có đủ các phần của khung câu. Rất tốt!'
        : 'Máy chưa nghe đủ các phần của khung câu. Xem câu gợi ý rồi thử lại nhé.';
      return { stars, title, body: [heardLine(r.heard)], detail: `du_y=${r.score}/${n}` };
    };
  }

  root.replaceChildren(shell('Mẫu câu',
    h('div', { class: 'card' }, draftBadge(p), ...body,
      h('p', { class: 'item-stars' }, starsText(lvStars(p.id))),
      speakPanel({ text, audio: p.audio, evaluate, meta: meta('patterns', p.id) })),
    pager(k, list.length, (n) => `#/patterns/${n}`),
  ));
}

// ---------------- Danh sách chung ----------------
function renderList(section, title, route, describe) {
  const list = items(section);
  root.replaceChildren(shell(title,
    list.length ? h('div', { class: 'list' }, ...list.map((x) =>
      h('a', { class: 'card list-item', href: `#/${route}/${x.id}` },
        h('div', {}, h('b', {}, x.title), draftBadge(x), h('p', { class: 'muted' }, describe(x))),
        h('span', { class: 'item-stars' }, starsText(lvStars(x.id))))))
      : emptyState('Chưa có nội dung đã duyệt.')));
}

// ---------------- Hội thoại ----------------
function hideWords(text) {
  return text.split(' ').map((w, i) => (i % 2 === 1 ? '＿'.repeat(Math.min(4, w.length)) : w)).join(' ');
}

function renderDialogue(id) {
  const d = items('dialogues').find((x) => x.id === id);
  if (!d) return renderList('dialogues', 'Hội thoại', 'dialogues', (x) => x.title_vi);
  const pick = h('div', { class: 'card center' },
    draftBadge(d), h('h2', {}, d.title), h('p', { class: 'muted' }, d.title_vi), h('p', {}, 'Bạn muốn đóng vai ai?'),
    h('div', { class: 'row center' }, ...d.roles.map((r) => h('button', { class: 'btn btn-main', onclick: () => play(r) }, r))),
    h('button', { class: 'btn btn-soft', onclick: () => S.playSequence(d.turns.map((t) => t.text)) }, '🔊 Nghe cả bài'));
  root.replaceChildren(shell('Hội thoại', pick));

  function play(role) {
    const log = h('div', { class: 'chat' });
    const stage = h('div', { class: 'stage' });
    const turnStars = [];
    let sources = new Set();
    root.replaceChildren(shell('Hội thoại', h('p', { class: 'muted' }, `${d.title} · Bạn là ${role}`), log, stage));

    const step = (k) => {
      disposeAll();
      if (k >= d.turns.length) {
        const avg = turnStars.length ? Math.max(1, Math.round(turnStars.reduce((a, b) => a + b, 0) / turnStars.length)) : 1;
        P.record({ ...meta('dialogues', d.id), source: sources.has('asr_match') ? 'asr_match' : 'self_check', stars: avg, detail: `vai=${role}` });
        stage.replaceChildren(h('div', { class: 'card center' }, h('p', { class: 'big-emoji' }, '🎉'), h('p', {}, 'Bạn đã hoàn thành hội thoại!'),
          h('p', { class: 'item-stars' }, starsText(avg)),
          h('div', { class: 'row center' }, h('button', { class: 'btn btn-soft', onclick: () => play(role) }, 'Làm lại'),
            h('button', { class: 'btn btn-soft', onclick: () => renderDialogue(d.id) }, 'Đổi vai'),
            h('a', { class: 'btn btn-soft', href: '#/dialogues' }, 'Bài khác'))), nextCard());
        return;
      }
      const t = d.turns[k];
      const mine = t.speaker === role;
      const shown = mine ? (level() === 1 ? t.text : level() === 2 ? hideWords(t.text) : '') : (level() === 3 ? '' : t.text);
      const bubble = h('div', { class: `bubble ${mine ? 'me' : 'them'}` }, h('b', {}, t.speaker), h('p', {}, shown || '🔊 …'), h('p', { class: 'hint' }, t.hint_vi));
      log.append(bubble);
      const next = h('button', { class: 'btn btn-main', onclick: () => { bubble.querySelector('p').textContent = t.text; step(k + 1); } }, 'Tiếp ›');
      if (mine) {
        stage.replaceChildren(h('div', { class: 'card' }, h('p', { class: 'task' }, 'Đến lượt bạn nói:'),
          speakPanel({
            text: t.text, audio: t.audio, meta: meta('dialogues', `${d.id}#${k}`), vanish: () => bubble,
            evaluate: (alts) => sentenceOutcome(M.bestSentenceMatch(t.text, alts)),
            onResult: (o, src) => { turnStars.push(o.stars); sources.add(src); },
          }), h('div', { class: 'row end' }, next)));
      } else {
        stage.replaceChildren(h('div', { class: 'card' }, listenButtons(t.text, t.audio), h('div', { class: 'row end' }, next)));
        S.playModel(t.text, { audio: t.audio });
      }
      bubble.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    step(0);
  }
}

// ---------------- Đóng vai: học sinh trả lời TỰ DO, máy nhận xét theo từng câu ----------------
// Câu gợi ý chỉ là một cách trả lời. Mỗi lượt lấy kết quả tốt nhất của bạn (được nói lại nhiều lần);
// sao tổng kết tính từ tổng sao các lượt (lượt bỏ qua tính 0), nên luôn khớp với sao từng lượt.
function freeOutcome(t, alts) {
  const f = Free.evaluate(t, alts, level());
  return { stars: f.stars, title: f.title, heard: f.heard, detail: f.detail,
    body: [heardLine(f.heard),
      f.notes.length ? h('ul', { class: 'free-notes' }, ...f.notes.map((x) => h('li', {}, '✓ ', x))) : null,
      f.tip ? h('p', { class: 'free-tip' }, '💡 ', f.tip) : null].filter(Boolean) };
}

function renderRoleplay(id) {
  const r = items('roleplays').find((x) => x.id === id);
  if (!r) return renderList('roleplays', 'Đóng vai', 'roleplays', (x) => x.situation_vi);
  const log = h('div', { class: 'chat' });
  const stage = h('div', { class: 'stage' });
  const best = r.turns.map(() => ({ stars: 0, heard: '' }));
  let selfUsed = false;
  root.replaceChildren(shell('Đóng vai',
    h('div', { class: 'card' }, draftBadge(r), h('h2', {}, r.title), h('p', {}, r.situation_vi),
      h('p', { class: 'note' }, 'Bạn trả lời theo ý của mình, không cần giống câu gợi ý. Máy nhận xét câu bạn nói · không phải điểm phát âm.')),
    log, stage));

  const botSay = (text) => {
    log.append(h('div', { class: 'bubble them' }, h('b', {}, r.bot_name || 'Bạn trò chuyện'), h('p', {}, level() === 3 ? '🔊 …' : text)));
    S.playModel(text);
    return log.lastChild;
  };

  const step = (k) => {
    disposeAll();
    if (k >= r.turns.length) {
      botSay(r.closing);
      const n = r.turns.length;
      const answered = best.filter((b) => b.stars > 0).length;
      const sum = best.reduce((s, b) => s + b.stars, 0);
      // ⭐⭐⭐ khi đạt từ 90% tổng số sao; ⭐⭐ khi trung bình mỗi câu từ 2 sao; còn lại ⭐.
      const stars = !answered ? 0 : sum >= Math.ceil(0.9 * n * 3) ? 3 : sum >= 2 * n ? 2 : 1;
      if (answered) P.record({ ...meta('roleplays', r.id), source: selfUsed ? 'self_check' : 'asr_match', stars, detail: `tu_do;da_tra_loi=${answered}/${n};tong_sao=${sum}/${n * 3}` });
      stage.replaceChildren(h('div', { class: 'card center' }, h('p', { class: 'big-emoji' }, answered ? '🎉' : '🙂'),
        h('p', {}, answered ? `Bạn đã trả lời ${answered}/${n} câu · tổng ${sum}/${n * 3} sao.` : 'Bạn chưa trả lời câu nào. Thử lại nhé!'),
        h('p', { class: 'item-stars', 'aria-label': `${stars} trên 3 sao` }, starsText(stars)),
        h('ul', { class: 'free-summary' }, ...r.turns.map((t, i) => h('li', {},
          h('span', { class: 'muted' }, t.bot), h('br'),
          best[i].stars ? h('span', {}, `${starsText(best[i].stars)} `, h('q', {}, best[i].heard || '(bạn tự đánh giá)')) : h('span', { class: 'muted' }, '— bỏ qua')))),
        h('p', { class: 'note' }, `Sao chung: ⭐⭐⭐ khi có từ ${Math.ceil(0.9 * n * 3)}/${n * 3} sao, ⭐⭐ khi có từ ${2 * n}/${n * 3} sao (câu bỏ qua tính 0).` + ' Sao cho biết máy nghe được câu trả lời đầy đủ đến đâu, không phải điểm phát âm.'),
        h('div', { class: 'row center' }, h('button', { class: 'btn btn-soft', onclick: () => renderRoleplay(r.id) }, 'Chơi lại'),
          h('a', { class: 'btn btn-soft', href: '#/roleplays' }, 'Tình huống khác'))), nextCard());
      return;
    }
    const t = r.turns[k];
    const botBubble = botSay(t.bot);
    const hint = h('p', { class: 'example', hidden: level() > 1 }, '💡 Một cách trả lời: ', t.hint, ' ', h('button', { class: 'link-btn', onclick: () => S.playModel(t.hint) }, '🔊'));
    let mineBubble = null;
    const next = h('button', { class: 'btn btn-soft', onclick: () => step(k + 1) }, 'Bỏ qua ›');
    stage.replaceChildren(h('div', { class: 'card' },
      h('p', { class: 'task' }, 'Trả lời theo ý của bạn:'),
      h('div', { class: 'row' }, h('button', { class: 'btn btn-soft', onclick: () => S.playModel(t.bot) }, '🔊 Nghe lại câu hỏi'),
        level() === 3 ? h('button', { class: 'btn btn-soft', onclick: () => { botBubble.querySelector('p').textContent = t.bot; } }, '👀 Xem chữ') : null,
        level() > 1 && t.hint ? h('button', { class: 'btn btn-soft', onclick: (e) => { hint.hidden = false; e.target.remove(); } }, '💡 Gợi ý') : null),
      t.hint ? hint : null,
      speakPanel({
        text: null, meta: meta('roleplays', `${r.id}#${k}`), vanish: () => botBubble,
        evaluate: (alts) => freeOutcome(t, alts),
        onResult: (o, src) => {
          if (src === 'self_check') selfUsed = true;
          if (o.stars > best[k].stars) best[k] = { stars: o.stars, heard: src === 'self_check' ? '' : o.heard || '' };
          if (o.stars >= 1) {
            const said = src === 'self_check' ? '(bạn đã trả lời)' : o.heard;
            if (mineBubble) mineBubble.querySelector('p').textContent = said;
            else { mineBubble = h('div', { class: 'bubble me' }, h('b', {}, 'Bạn'), h('p', {}, said)); log.append(mineBubble); }
            next.textContent = 'Tiếp ›';
            next.className = 'btn btn-main';
          }
        },
      }),
      h('div', { class: 'row end' }, next)));
  };
  step(0);
}

// ---------------- Thông báo bảo trì (Super Admin bật trên Dashboard) ----------------
// Dải thông báo trên cùng (khi bật mà không khóa, hoặc thầy cô đang xem trước lúc học sinh bị khóa).
function noticeBar() {
  let bar = document.getElementById('sb-notice');
  const n = Notice.get();
  const show = n && (!n.block || preview);
  if (!show) { if (bar) bar.remove(); return; }
  if (!bar) { bar = h('div', { id: 'sb-notice', class: 'sb-notice', role: 'status' }); document.body.prepend(bar); }
  bar.textContent = (preview && n.block ? '🔧 Học sinh đang bị TẠM KHÓA làm bài · ' : '🔧 ') + n.message;
}
function renderPaused() {
  Sound.music(true);
  document.body.dataset.theme = 'g6';
  const btn = h('button', { class: 'btn btn-main', onclick: async () => {
    btn.disabled = true; btn.textContent = 'Đang kiểm tra…';
    await Notice.check();
    btn.disabled = false; btn.textContent = '🔄 Kiểm tra lại';
    if (!(Notice.get() && Notice.get().block)) render();
  } }, '🔄 Kiểm tra lại');
  root.replaceChildren(page('g6', GR.GRADES[6].bg.home,
    navTop(null),
    h('section', { class: 'card center sb-paused', role: 'alert' },
      h('p', { class: 'big-emoji' }, '🔧'),
      h('h1', {}, 'Tạm dừng một chút nhé!'),
      h('p', { class: 'sb-paused-msg' }, Notice.get() ? Notice.get().message : ''),
      h('p', { class: 'muted' }, 'Kết quả bạn đã làm vẫn được giữ nguyên. Khi thầy cô sửa xong, trang sẽ tự mở lại trong khoảng 1 phút.'),
      btn)));
}
let wasBlocked = false;
const isBlocked = () => Boolean(!preview && Notice.get() && Notice.get().block);
function onNotice() {
  noticeBar();
  // Chỉ khi bật / tắt KHÓA mới vẽ lại (học sinh đang làm bài chuyển sang màn hình Tạm dừng, và ngược lại).
  // Sửa chữ thông báo thì chỉ đổi dải trên cùng, không làm gián đoạn bài đang làm.
  if (isBlocked() !== wasBlocked) { wasBlocked = isBlocked(); render(); }
}

// ---------------- Điều hướng ----------------
const PLAY_ROUTES = new Set(['vocab', 'patterns', 'dialogues', 'roleplays', 'challenge', 'challenge2']);
function render() {
  disposeAll();
  const [, route = '', arg] = location.hash.split('/');
  window.scrollTo(0, 0);
  // Nhạc nền chỉ ở trang chính và màn đăng nhập; vào bài học / thử thách thì tắt để không lẫn vào micro.
  Sound.music(needLogin || !PLAY_ROUTES.has(route));
  // Thầy cô đang bật "tạm khóa làm bài" (Dashboard → Quản trị): học sinh chỉ thấy màn hình Tạm dừng. Xem trước thì không khóa.
  if (!preview && Notice.get() && Notice.get().block) return renderPaused();
  document.body.dataset.theme = 'g6';   // trang học dùng giao diện tím chung; trang bản đồ / cấp độ tự đổi màu theo khối
  if (needLogin) return renderLogin();
  const PART_OF = { vocab: 'vocabulary', patterns: 'patterns', dialogues: 'dialogues', roleplays: 'roleplays', challenge: 'challenge', challenge2: 'challenge2' };
  if (PART_OF[route]) { ensureLevelUnlocked(); if (isLocked(PART_OF[route])) return renderLocked(PART_OF[route]); }
  switch (route) {
    case 'vocab': return renderVocab(Number(arg) || 0);
    case 'patterns': return renderPatterns(Number(arg) || 0);
    case 'challenge': return renderChallenge();
    case 'challenge2': return Challenge2.render({ root, shell, unitNo: U(), level: level(), roleplays: items('roleplays'), next: () => nextCard() });
    case 'dialogues': return arg ? renderDialogue(decodeURIComponent(arg)) : renderList('dialogues', 'Hội thoại', 'dialogues', (x) => x.title_vi);
    case 'roleplays': return arg ? renderRoleplay(decodeURIComponent(arg)) : renderList('roleplays', 'Đóng vai', 'roleplays', (x) => x.situation_vi);
    case 'grade': return renderMap(Number(arg));
    case 'levels': return renderLevels();
    case 'hub': return renderHub();
    default: return renderHomeGrades();
  }
}

async function start() {
  try {
    const noticeReady = Notice.check();   // đọc thông báo bảo trì song song với việc nạp bài
    index = await C.loadIndex();
    if (!preview && Cloud.configured() && !Cloud.isGuest()) {
      root.replaceChildren(h('p', { class: 'loading' }, 'Đang vào lớp…'));
      try { needLogin = !(await Promise.race([Cloud.restore(), new Promise((r) => setTimeout(() => r(null), 12000))])); }
      catch (_) { needLogin = true; }
      // Chờ tải xong tiến độ từ máy chủ rồi mới vẽ trang (trước đây trang hiện 0 bài rồi đẩy học sinh về SpeakUp).
      if (!needLogin) { root.replaceChildren(h('p', { class: 'loading' }, 'Đang tải tiến độ của bạn…')); await Cloud.synced(12000); }
    }
    // Chọn Unit: ?unit=4 trên địa chỉ, hoặc Unit học lần trước. Học thử (chưa đăng nhập lớp) chỉ có Unit 1.
    const avail = index.units.filter((u) => u.file);
    let want = Number(new URLSearchParams(location.search).get('unit'));
    if (!want) { try { want = Number(localStorage.getItem('sb.unit')); } catch (_) { want = 0; } }
    if (!preview && !Cloud.student()) want = 1;
    const entry = avail.find((u) => u.unit === want) || avail.find((u) => u.unit === 1) || avail[0];
    const imported = preview ? C.getImported() : null;
    unit = C.applyOverlay(imported && imported.meta && imported.meta.unit === entry.unit ? imported : await C.loadUnit(entry.file));
    fromExcel = Boolean(imported && imported.meta && imported.meta.unit === entry.unit);
    S.loadAudioManifest(unit.meta.unit);   // tệp âm thanh mẫu; thiếu thì dùng giọng máy
    // Từ vựng của Unit giúp bộ chấm câu trả lời tự do nhận ra câu trả lời có liên quan chủ đề.
    Free.setTopicWords([...(unit.vocabulary || []).map((v) => v.word), ...(unit.patterns || []).flatMap((p) => p.slot_options || []),
      ...(unit.roleplays || []).flatMap((r) => (r.turns || []).flatMap((t) => [...(t.expect_any || []), t.hint || '']))]);
    const errors = C.validate(unit);
    if (errors.length) {
      root.replaceChildren(h('div', { class: 'card warn' }, h('h2', {}, 'Dữ liệu bài học có lỗi'), h('p', {}, 'Báo thầy cô kiểm tra trang giáo viên.'),
        h('ul', {}, ...errors.slice(0, 10).map((e) => h('li', {}, e)))));
      return;
    }
    await Promise.race([noticeReady, new Promise((r) => setTimeout(r, 4000))]);
    noticeBar();
    wasBlocked = isBlocked();
    Notice.watch(onNotice);
    window.addEventListener('hashchange', render);
    // Tiến độ vừa đồng bộ từ máy chủ: vẽ lại nếu đang ở trang điều hướng (không làm gián đoạn bài đang luyện).
    window.addEventListener('sb-progress', () => { if (!needLogin && ['', 'grade', 'levels', 'hub'].includes(location.hash.split('/')[1] || '')) render(); });
    // Đổi tình trạng tải (đang tải → lỗi): vẽ lại trang điều hướng để hiện / ẩn dòng báo.
    window.addEventListener('sb-sync', () => { if (!needLogin && Cloud.syncStatus().state !== 'ok' && ['', 'grade', 'levels', 'hub'].includes(location.hash.split('/')[1] || '')) render(); });
    render();
  } catch (err) {
    root.replaceChildren(h('div', { class: 'card warn' }, h('h2', {}, 'Chưa mở được bài học'), h('p', {}, err.message),
      h('p', { class: 'muted' }, 'Nếu thầy cô mở tệp trực tiếp, hãy chạy start.bat để mở qua máy chủ nhỏ.')));
  }
}

start();
