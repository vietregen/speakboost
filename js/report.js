// Báo cáo theo dõi tiến độ học sinh dạng Excel (.xlsx thật, tạo bằng ExcelJS) cho Dashboard giáo viên.
// Dùng cho một lớp hoặc nhiều lớp cùng lúc (mọi khối). Chỉ dùng dữ liệu có trong hệ thống:
//   - lượt luyện thử (is_simulated) bị loại khỏi mọi con số, chỉ được đếm ở sheet Ghi chú;
//   - kết quả chưa có thì để ô trống, không ghi 0.
// Tiến độ và điểm gợi ý tính bằng grading.js, giống hệt thẻ "Tiến độ & điểm" của Dashboard.
import * as G from './grading.js';

export const EXCELJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';

const GROUP_VI = { thuc_nghiem: 'Thực nghiệm', doi_chung: 'Đối chứng' };
// Kỹ năng ở sheet 3: hoạt động trong bảng attempts → tên tiếng Việt + phần nội dung trong tệp bài.
const SKILLS = [
  { key: 'vocab', name: 'Từ vựng', section: 'vocabulary' },
  { key: 'pattern', name: 'Mẫu câu', section: 'patterns' },
  { key: 'dialogue', name: 'Hội thoại', section: 'dialogues' },
  { key: 'roleplay', name: 'Đóng vai', section: 'roleplays' },
  { key: 'challenge1', name: 'Thử thách Chương 1 · Từ vựng', section: null },
  { key: 'challenge2', name: 'Thử thách Chương 2 · Hội thoại nhanh', section: null },
];
const skillOf = (a) => {
  if (a.activity !== 'challenge') return a.activity;
  return String(a.item_id).startsWith('challenge-dialog') ? 'challenge2' : 'challenge1';
};
const baseItem = (id) => String(id).split('#')[0];

// ---------- Thời gian: giờ Việt Nam (UTC+7, không đổi giờ theo mùa) → số ngày kiểu Excel ----------
const VN_OFFSET_MS = 7 * 3600e3;
const EXCEL_EPOCH = 25569;                       // 01/01/1970 trong hệ ngày của Excel (Windows)
const ms = (iso) => { const t = Date.parse(iso); return Number.isFinite(t) ? t : null; };
export const excelDateTime = (iso) => { const t = ms(iso); return t === null ? null : (t + VN_OFFSET_MS) / 864e5 + EXCEL_EPOCH; };
const excelDay = (ymd) => {                      // "2026-12-10" (ngày lịch, không có giờ)
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 + EXCEL_EPOCH : null;
};
const vnDay = (iso) => new Date(ms(iso) + VN_OFFSET_MS).toISOString().slice(0, 10);   // ngày theo giờ VN

const FMT = { datetime: 'dd/mm/yyyy hh:mm:ss', date: 'dd/mm/yyyy', pct: '0%', int: '0', dec1: '0.0', dec2: '0.00', text: '@' };

// ---------- Thông tin Unit ----------
// Mã nội bộ: lớp 6 dùng số Unit; lớp khác dùng lớp×100 + Unit (804 = Lớp 8 · Unit 4).
export function unitInfo(index, n) {
  const e = (index || []).find((u) => Number(u.unit) === Number(n));
  const grade = e?.grade ?? (n > 100 ? Math.floor(n / 100) : 6);
  const bookUnit = n > 100 ? n % 100 : n;
  const label = e?.label || (grade ? `Lớp ${grade} · Unit ${bookUnit}` : `Unit ${bookUnit}`);
  return { n: Number(n), grade, bookUnit, title: e?.title || '', label: e?.title ? `${label} · ${e.title}` : label, known: Boolean(e) };
}

const approvedIds = (unit, section) => new Set((unit?.[section] || []).filter((x) => x.review === 'approved').map((x) => x.id));
const allIds = (unit) => new Set(['vocabulary', 'patterns', 'dialogues', 'roleplays', 'pictures'].flatMap((s) => (unit?.[s] || []).map((x) => x.id)));
const avg = (list) => (list.length ? list.reduce((t, x) => t + x, 0) / list.length : null);
const round = (x, d) => (x === null ? null : Math.round(x * 10 ** d) / 10 ** d);
const studentCode = (cls, s) => `${cls.name}-${String(s.roster_no).padStart(2, '0')}`;

/**
 * Kiểm tra dữ liệu trước khi xuất.
 * data = { classes, students, attempts, serverCounts: Map(classId → số lượt trên máy chủ), units: Map(n → nội dung bài), index }
 * Trả về { errors: [...], warnings: [...] }. Có lỗi thì KHÔNG xuất tệp.
 */
export function checkData(data) {
  const errors = [];
  const warnings = [];
  const { classes, students, attempts, serverCounts, units, index } = data;
  const classIds = new Set(classes.map((c) => c.id));
  const byClass = new Map(classes.map((c) => [c.id, []]));
  for (const s of students) byClass.get(s.class_id)?.push(s);
  const studentIds = new Set();
  for (const c of classes) {
    const list = byClass.get(c.id);
    const nos = new Set();
    for (const s of list) {
      if (studentIds.has(s.id)) errors.push(`Lớp ${c.name}: học sinh số ${s.roster_no} bị lặp trong dữ liệu tải về.`);
      studentIds.add(s.id);
      if (nos.has(s.roster_no)) errors.push(`Lớp ${c.name}: trùng số thứ tự ${s.roster_no}.`);
      nos.add(s.roster_no);
      if (!String(s.nickname || '').trim()) warnings.push(`Lớp ${c.name}: học sinh số ${s.roster_no} chưa có tên.`);
    }
    const got = attempts.filter((a) => a.class_id === c.id).length;
    const server = serverCounts?.get(c.id);
    if (server !== undefined && got < server) errors.push(`Lớp ${c.name}: máy chủ có ${server} lượt luyện nhưng mới tải được ${got}. Tải lại trang rồi xuất lại.`);
  }
  const ids = new Set();
  let orphan = 0, badTime = 0, badValue = 0, sim = 0, otherClass = 0;
  const unknownUnits = new Set(), missingItems = new Map();
  for (const a of attempts) {
    if (a.id != null) { if (ids.has(a.id)) errors.push(`Lượt luyện số ${a.id} bị lặp trong dữ liệu tải về.`); ids.add(a.id); }
    if (!classIds.has(a.class_id)) { otherClass++; continue; }
    if (a.is_simulated) { sim++; continue; }
    if (!studentIds.has(a.student_id)) orphan++;
    if (ms(a.created_at) === null) badTime++;
    if (!(a.stars >= 0 && a.stars <= 3) || (a.level != null && !(a.level >= 1 && a.level <= 3))) badValue++;
    const u = units.get(Number(a.unit));
    if (!u) { unknownUnits.add(Number(a.unit)); continue; }
    if (a.activity !== 'challenge' && !allIds(u).has(baseItem(a.item_id))) missingItems.set(a.unit, (missingItems.get(a.unit) || 0) + 1);
  }
  if (otherClass) errors.push(`${otherClass} lượt luyện thuộc lớp không nằm trong báo cáo.`);
  if (orphan) errors.push(`${orphan} lượt luyện không khớp với học sinh nào trong danh sách lớp.`);
  if (badTime) errors.push(`${badTime} lượt luyện có thời gian không đọc được.`);
  if (badValue) errors.push(`${badValue} lượt luyện có số sao hoặc mức ngoài khoảng cho phép.`);
  if (sim) warnings.push(`${sim} lượt luyện thử (dữ liệu mô phỏng) đã được loại khỏi báo cáo.`);
  for (const n of unknownUnits) warnings.push(`Có lượt luyện của bài mã ${n} nhưng không đọc được nội dung bài này: chỉ đếm lượt và sao, không tính số bài.`);
  for (const [n, k] of missingItems) warnings.push(`${unitInfo(index, n).label}: ${k} lượt luyện của mục đã bị xóa khỏi bài. Vẫn đếm lượt và sao, không tính vào số bài.`);
  return { errors, warnings };
}

// ---------- Tính số liệu ----------
function compute(data, now, pick = null) {
  const { classes, students, attempts, units, index } = data;
  const real = attempts.filter((a) => !a.is_simulated);
  const simByClass = new Map();
  for (const a of attempts) if (a.is_simulated) simByClass.set(a.class_id, (simByClass.get(a.class_id) || 0) + 1);
  const rowsClass = [], rowsStudent = [], rowsDetail = [];
  const sorted = [...classes].sort((a, b) => String(a.name).localeCompare(String(b.name), 'vi', { numeric: true }));

  for (const cls of sorted) {
    // pick: xuất theo một Unit cố định; bỏ hạn chót vì hạn chót lưu chung cho cả lớp, không theo Unit
    const asg = pick ? { ...G.normAssignment(cls.assignment), unit: pick, due: null } : G.normAssignment(cls.assignment);
    const free = asg.mode === 'free';
    const info = unitInfo(index, asg.unit);
    const unit = units.get(asg.unit) || null;
    const roster = students.filter((s) => s.class_id === cls.id).sort((a, b) => a.roster_no - b.roster_no);
    const mineAll = real.filter((a) => a.class_id === cls.id).sort((a, b) => ms(a.created_at) - ms(b.created_at));
    const by = new Map(roster.map((s) => [s.id, []]));
    for (const a of mineAll) by.get(a.student_id)?.push(a);
    // Unit có trong báo cáo chi tiết: Unit đang giao + mọi Unit lớp đã luyện
    const unitNos = pick ? [pick] : [...new Set([asg.unit, ...mineAll.map((a) => Number(a.unit))])].sort((a, b) => a - b);

    let practised = 0, active7 = 0, finished = 0, pctSum = 0;
    for (const s of roster) {
      const list = by.get(s.id);
      const inUnit = list.filter((a) => Number(a.unit) === asg.unit);
      const last = list.length ? list[list.length - 1].created_at : null;
      if (list.length) practised++;
      if (last && now - ms(last) < 7 * 864e5) active7++;
      let c = null;
      if (!free && unit) {
        c = G.completion(unit, asg, list.map((a) => ({ item: a.item_id, level: a.level, stars: a.stars, t: a.created_at, unit: a.unit })));
        pctSum += c.pct;
        if (c.total && c.done === c.total) finished++;
      }
      const hasResult = inUnit.length > 0;
      const asr = list.filter((a) => a.source === 'asr_match');
      const chBest = (k) => { const x = inUnit.filter((a) => skillOf(a) === k); return x.length ? Math.max(...x.map((a) => a.stars)) : null; };
      const lv = (L) => c?.byLevel.find((b) => b.level === L) || null;
      let status;
      if (!list.length) status = 'Chưa luyện';
      else if (!hasResult) status = pick ? 'Chưa luyện Unit này' : 'Chưa luyện bài được giao';
      else if (c && c.total && c.done === c.total) status = 'Đã hoàn thành';
      else status = free ? 'Đã luyện' : 'Đang luyện';
      rowsStudent.push({
        cls: cls.name, code: studentCode(cls, s), no: s.roster_no, name: s.nickname || '', group: GROUP_VI[cls.study_group] || '',
        unit: info.label, mode: free ? 'Tự luyện' : 'Giao bài', status,
        done: c && hasResult ? c.done : null, total: c ? c.total : null,
        pct: c && hasResult ? c.pct : null, grade: c && hasResult ? c.grade : null, scale: c ? asg.scale : null,
        l1: c && hasResult && lv(1) ? lv(1).done : null, l1t: c && lv(1) ? lv(1).total : null,
        l2: c && hasResult && lv(2) ? lv(2).done : null, l2t: c && lv(2) ? lv(2).total : null,
        l3: c && hasResult && lv(3) ? lv(3).done : null, l3t: c && lv(3) ? lv(3).total : null,
        days: new Set(list.map((a) => vnDay(a.created_at))).size, n: list.length, asr: asr.length,
        asrAvg: round(avg(asr.map((a) => a.stars)), 2), self: list.length - asr.length,
        ch1: chBest('challenge1'), ch2: chBest('challenge2'),
        first: list.length ? list[0].created_at : null, last,
      });

      for (const n of unitNos) {
        const ui = unitInfo(index, n);
        const content = units.get(n) || null;
        const ofUnit = list.filter((a) => Number(a.unit) === n);
        for (const sk of SKILLS) {
          const x = ofUnit.filter((a) => skillOf(a) === sk.key);
          const items = sk.section && content ? approvedIds(content, sk.section) : null;
          const best = new Map();
          for (const a of x) { const id = baseItem(a.item_id); if (!items || items.has(id)) best.set(id, Math.max(best.get(id) ?? 0, a.stars)); }
          const has = x.length > 0;
          const count = (min) => [...best.values()].filter((v) => v >= min).length;
          rowsDetail.push({
            cls: cls.name, code: studentCode(cls, s), no: s.roster_no, name: s.nickname || '', grade: ui.grade, bookUnit: ui.bookUnit,
            unit: ui.label, skill: sk.name, items: items ? items.size : null,
            tried: has && items ? count(1) : null, pass2: has && items ? count(2) : null, pass3: has && items ? count(3) : null,
            rate2: has && items && items.size ? count(2) / items.size : null,
            n: x.length, avg: has ? round(avg(x.map((a) => a.stars)), 2) : null, max: has ? Math.max(...x.map((a) => a.stars)) : null,
            levels: has ? [...new Set(x.map((a) => a.level).filter((l) => l != null))].sort().join(', ') : '',
            first: has ? x[0].created_at : null, last: has ? x[x.length - 1].created_at : null,
          });
        }
      }
    }
    rowsClass.push({
      cls: cls.name, code: cls.code, group: GROUP_VI[cls.study_group] || '', active: cls.active === false ? 'Đã khóa' : 'Đang mở',
      mode: free ? 'Tự luyện (không giao bài)' : 'Giao bài', grade: info.grade, unit: info.label,
      levels: free ? '' : asg.levels.join(', '), pass: free ? null : asg.pass_stars, due: free ? null : asg.due, scale: free ? null : asg.scale,
      students: roster.length, practised, active7,
      finished: !free && unit ? finished : null, avgPct: !free && unit && roster.length ? pctSum / roster.length : null,
      n: mineAll.length, sim: simByClass.get(cls.id) || 0,
      first: mineAll.length ? mineAll[0].created_at : null, last: mineAll.length ? mineAll[mineAll.length - 1].created_at : null,
    });
  }
  const inClasses = real.filter((a) => classes.some((c) => c.id === a.class_id));
  return { rowsClass, rowsStudent, rowsDetail, realCount: inClasses.length, detailCount: pick ? inClasses.filter((a) => Number(a.unit) === pick).length : inClasses.length };
}

// ---------- Ghi sheet ----------
// cols: [{ header, key, type: 'text'|'int'|'dec1'|'dec2'|'pct'|'datetime'|'date', width? }]
function addTable(wb, name, cols, rows) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', xSplit: 0, ySplit: 1, activeCell: 'A2' }] });
  ws.columns = cols.map((c) => ({ header: c.header, key: c.key }));
  for (const r of rows) {
    const values = {};
    for (const c of cols) {
      let v = r[c.key];
      if (v === undefined || v === '' ) v = null;
      if (v !== null && c.type === 'datetime') v = excelDateTime(v);
      else if (v !== null && c.type === 'date') v = excelDay(v);
      else if (v !== null && c.type === 'text') v = String(v);
      else if (v !== null && c.type !== 'text') v = Number(v);
      values[c.key] = v;
    }
    ws.addRow(values);
  }
  cols.forEach((c, i) => {
    const col = ws.getColumn(i + 1);
    if (FMT[c.type] && c.type !== 'int') col.numFmt = FMT[c.type];
    if (c.type === 'text') col.numFmt = '@';      // ô văn bản: gõ "07" không bị đổi thành số 7
    // Độ rộng: theo nội dung dài nhất (tiêu đề chia 2 dòng), giới hạn 8–48 ký tự
    const longest = Math.max(...rows.map((r) => {
      const v = r[c.key];
      if (v === null || v === undefined) return 0;
      if (c.type === 'datetime') return 19;
      if (c.type === 'date') return 10;
      return String(typeof v === 'number' && c.type === 'pct' ? '100%' : v).length;
    }), 0);
    const head = Math.ceil(c.header.length / 2) + 2;
    col.width = c.width || Math.min(48, Math.max(8, longest + 2, head));
  });
  const header = ws.getRow(1);
  header.font = { bold: true };
  header.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  header.height = 36;
  header.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FF8EA9C1' } } };
    cell.numFmt = 'General';
  });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: Math.max(1, rows.length + 1), column: cols.length } };
  return ws;
}

const CLASS_COLS = [
  { header: 'Lớp', key: 'cls', type: 'text' },
  { header: 'Mã lớp', key: 'code', type: 'text' },
  { header: 'Khối', key: 'grade', type: 'int' },
  { header: 'Nhóm thực nghiệm', key: 'group', type: 'text' },
  { header: 'Trạng thái lớp', key: 'active', type: 'text' },
  { header: 'Chế độ', key: 'mode', type: 'text' },
  { header: 'Unit đang giao', key: 'unit', type: 'text' },
  { header: 'Mức được giao', key: 'levels', type: 'text' },
  { header: 'Ngưỡng đạt (số sao)', key: 'pass', type: 'int' },
  { header: 'Hạn chót', key: 'due', type: 'date' },
  { header: 'Thang điểm', key: 'scale', type: 'int' },
  { header: 'Số học sinh', key: 'students', type: 'int' },
  { header: 'Số học sinh đã luyện', key: 'practised', type: 'int' },
  { header: 'Số học sinh luyện trong 7 ngày qua', key: 'active7', type: 'int' },
  { header: 'Số học sinh hoàn thành bài giao', key: 'finished', type: 'int' },
  { header: 'Hoàn thành trung bình cả lớp', key: 'avgPct', type: 'pct' },
  { header: 'Tổng lượt luyện', key: 'n', type: 'int' },
  { header: 'Lượt luyện thử đã loại', key: 'sim', type: 'int' },
  { header: 'Lần luyện đầu tiên', key: 'first', type: 'datetime' },
  { header: 'Lần luyện gần nhất', key: 'last', type: 'datetime' },
];
const STUDENT_COLS = [
  { header: 'Lớp', key: 'cls', type: 'text' },
  { header: 'Mã học sinh', key: 'code', type: 'text' },
  { header: 'Số thứ tự', key: 'no', type: 'int' },
  { header: 'Tên học sinh (theo danh sách lớp)', key: 'name', type: 'text' },
  { header: 'Nhóm thực nghiệm', key: 'group', type: 'text' },
  { header: 'Unit đang giao', key: 'unit', type: 'text' },
  { header: 'Chế độ', key: 'mode', type: 'text' },
  { header: 'Tình trạng', key: 'status', type: 'text' },
  { header: 'Nhiệm vụ đạt', key: 'done', type: 'int' },
  { header: 'Tổng nhiệm vụ', key: 'total', type: 'int' },
  { header: 'Tỉ lệ hoàn thành', key: 'pct', type: 'pct' },
  { header: 'Điểm gợi ý', key: 'grade', type: 'dec1' },
  { header: 'Thang điểm', key: 'scale', type: 'int' },
  { header: 'Mức 1 – nhiệm vụ đạt', key: 'l1', type: 'int' },
  { header: 'Mức 1 – tổng nhiệm vụ', key: 'l1t', type: 'int' },
  { header: 'Mức 2 – nhiệm vụ đạt', key: 'l2', type: 'int' },
  { header: 'Mức 2 – tổng nhiệm vụ', key: 'l2t', type: 'int' },
  { header: 'Mức 3 – nhiệm vụ đạt', key: 'l3', type: 'int' },
  { header: 'Mức 3 – tổng nhiệm vụ', key: 'l3t', type: 'int' },
  { header: 'Số ngày luyện', key: 'days', type: 'int' },
  { header: 'Số lượt luyện (mọi Unit)', key: 'n', type: 'int' },
  { header: 'Lượt máy nhận diện', key: 'asr', type: 'int' },
  { header: 'Sao trung bình (máy nhận diện)', key: 'asrAvg', type: 'dec2' },
  { header: 'Lượt tự đánh giá', key: 'self', type: 'int' },
  { header: 'Sao cao nhất Thử thách Chương 1', key: 'ch1', type: 'int' },
  { header: 'Sao cao nhất Thử thách Chương 2', key: 'ch2', type: 'int' },
  { header: 'Lần luyện đầu tiên', key: 'first', type: 'datetime' },
  { header: 'Lần luyện gần nhất', key: 'last', type: 'datetime' },
];
const DETAIL_COLS = [
  { header: 'Lớp', key: 'cls', type: 'text' },
  { header: 'Mã học sinh', key: 'code', type: 'text' },
  { header: 'Số thứ tự', key: 'no', type: 'int' },
  { header: 'Tên học sinh (theo danh sách lớp)', key: 'name', type: 'text' },
  { header: 'Khối', key: 'grade', type: 'int' },
  { header: 'Unit (theo sách)', key: 'bookUnit', type: 'int' },
  { header: 'Tên bài', key: 'unit', type: 'text' },
  { header: 'Kỹ năng', key: 'skill', type: 'text' },
  { header: 'Số bài đã duyệt', key: 'items', type: 'int' },
  { header: 'Số bài đã luyện', key: 'tried', type: 'int' },
  { header: 'Số bài đạt từ 2 sao', key: 'pass2', type: 'int' },
  { header: 'Số bài đạt 3 sao', key: 'pass3', type: 'int' },
  { header: 'Tỉ lệ bài đạt từ 2 sao', key: 'rate2', type: 'pct' },
  { header: 'Số lượt luyện', key: 'n', type: 'int' },
  { header: 'Sao trung bình', key: 'avg', type: 'dec2' },
  { header: 'Sao cao nhất', key: 'max', type: 'int' },
  { header: 'Các mức đã luyện', key: 'levels', type: 'text' },
  { header: 'Lần luyện đầu tiên', key: 'first', type: 'datetime' },
  { header: 'Lần luyện gần nhất', key: 'last', type: 'datetime' },
];
export const SHEET_NAMES = ['Tổng quan lớp học', 'Tiến độ từng học sinh', 'Chi tiết theo Unit, kỹ năng', 'Ghi chú'];

/**
 * Tạo sổ Excel. Gọi checkData trước; có lỗi thì trả về { checks } mà không tạo tệp.
 * Trả về { checks, buffer (ArrayBuffer .xlsx), counts }.
 */
export async function buildReport(ExcelJS, data, { now = Date.now(), scope = '', unit = null } = {}) {
  const pick = unit ? Number(unit) : null;
  const checks = checkData(data);
  if (checks.errors.length) return { checks };
  const r = compute(data, now, pick);
  // Đối chiếu nội bộ: mỗi học sinh đúng một dòng; tổng lượt ở sheet 3 bằng tổng lượt thật.
  const nStudents = data.students.filter((s) => data.classes.some((c) => c.id === s.class_id)).length;
  if (r.rowsStudent.length !== nStudents) checks.errors.push(`Sheet 2 có ${r.rowsStudent.length} dòng nhưng danh sách có ${nStudents} học sinh.`);
  const sumClass = r.rowsClass.reduce((t, x) => t + x.students, 0);
  if (sumClass !== nStudents) checks.errors.push(`Sheet 1 cộng được ${sumClass} học sinh nhưng danh sách có ${nStudents}.`);
  const sumDetail = r.rowsDetail.reduce((t, x) => t + x.n, 0);
  if (sumDetail !== r.detailCount) checks.errors.push(`Sheet 3 cộng được ${sumDetail} lượt nhưng hệ thống có ${r.detailCount} lượt luyện thật${pick ? ' của Unit này' : ''}.`);
  const sumStudent = r.rowsStudent.reduce((t, x) => t + x.n, 0);
  if (sumStudent !== r.realCount) checks.errors.push(`Sheet 2 cộng được ${sumStudent} lượt nhưng hệ thống có ${r.realCount} lượt luyện thật.`);
  if (checks.errors.length) return { checks };

  const wb = new ExcelJS.Workbook();
  wb.creator = 'SpeakBoost';
  wb.created = new Date(now);
  // Xuất theo một Unit: cột "Unit đang giao" thành "Unit báo cáo" (Unit dùng để tính tiến độ trong tệp này)
  const unitHead = (cols) => (pick ? cols.map((c) => (c.key === 'unit' ? { ...c, header: 'Unit báo cáo' } : c)) : cols);
  addTable(wb, SHEET_NAMES[0], unitHead(CLASS_COLS), r.rowsClass);
  addTable(wb, SHEET_NAMES[1], unitHead(STUDENT_COLS), r.rowsStudent);
  addTable(wb, SHEET_NAMES[2], DETAIL_COLS, r.rowsDetail);

  const notes = wb.addWorksheet(SHEET_NAMES[3]);
  notes.columns = [{ width: 34 }, { width: 100 }];
  const add = (a, b, fmt) => { const row = notes.addRow([a, b]); row.getCell(1).font = { bold: true }; row.alignment = { vertical: 'top', wrapText: true }; if (fmt) row.getCell(2).numFmt = fmt; return row; };
  notes.addRow(['Báo cáo theo dõi tiến độ học sinh · SpeakBoost']).font = { bold: true, size: 14 };
  add('Thời điểm xuất', excelDateTime(new Date(now).toISOString()), FMT.datetime).getCell(2).alignment = { horizontal: 'left' };
  add('Phạm vi', scope || `${data.classes.length} lớp`);
  add('Unit báo cáo', pick
    ? `${unitInfo(data.index, pick).label}. Nhiệm vụ và điểm gợi ý tính theo Unit này cho mọi lớp trong tệp, dùng mức, Thử thách, ngưỡng sao và thang điểm đang cài của lớp. Không áp hạn chót (hạn chót lưu chung cho cả lớp, không theo Unit), nên mọi lượt luyện của Unit này đều được tính. Sheet 3 chỉ gồm Unit này.`
    : 'Unit đang giao của từng lớp.');
  add('Số lớp', data.classes.length);
  add('Số học sinh', nStudents);
  add('Số lượt luyện thật', r.realCount);
  add('Kiểm tra dữ liệu', pick
    ? `Đạt: số học sinh ở sheet 1 và sheet 2 khớp danh sách lớp (${nStudents}); tổng lượt luyện ở sheet 2 khớp hệ thống (${r.realCount}, mọi Unit); sheet 3 khớp số lượt của Unit này (${r.detailCount}).`
    : `Đạt: số học sinh ở sheet 1 và sheet 2 khớp danh sách lớp (${nStudents}); tổng lượt luyện ở sheet 2 và sheet 3 khớp hệ thống (${r.realCount}).`);
  checks.warnings.forEach((w, i) => add(i ? '' : 'Lưu ý', w));
  notes.addRow([]);
  [
    ['Giờ', 'Theo giờ Việt Nam (Asia/Ho_Chi_Minh, UTC+7), dạng ngày/tháng/năm giờ:phút:giây.'],
    ['Ô trống', 'Kết quả chưa có (học sinh chưa luyện phần đó, lớp tự luyện không tính điểm) để trống, không ghi 0. Ô “Số lượt luyện” = 0 nghĩa là chưa có lượt nào.'],
    ['Sao', '“Sao” là mức máy nhận diện được lời nói so với câu mẫu, không phải điểm phát âm chi tiết. Lượt tự đánh giá là học sinh tự chấm khi trình duyệt không nhận diện được lời nói.'],
    ['Nhiệm vụ, điểm gợi ý', 'Tính như thẻ “Tiến độ & điểm” trên Dashboard: một nhiệm vụ là một mục đã duyệt luyện ở một mức, đạt khi có lượt ở đúng mức đó đạt ngưỡng sao của lớp, tính đến hết ngày hạn chót. Điểm gợi ý = tỉ lệ nhiệm vụ đạt × thang điểm, làm tròn 0,5; thầy cô quyết định điểm cuối cùng.'],
    ['Sheet 3', pick ? 'Mỗi học sinh có một dòng cho từng kỹ năng của Unit báo cáo. Số bài tính trên các mục đã duyệt hiện có trong bài, ở bất kỳ mức nào.' : 'Mỗi học sinh có một dòng cho từng kỹ năng của Unit đang giao và của mọi Unit lớp đã luyện. Số bài tính trên các mục đã duyệt hiện có trong bài, ở bất kỳ mức nào.'],
    ['Tên học sinh', 'Lấy đúng tên giáo viên đã nhập trong thẻ “Học sinh & PIN”. Hệ thống không lưu thêm họ tên đầy đủ.'],
    ['Dữ liệu', 'Chỉ gồm dữ liệu thật trên máy chủ, đã loại lượt luyện thử. Tệp có tên học sinh: không gửi ra ngoài nhà trường.'],
  ].forEach(([a, b]) => add(a, b));

  const buffer = await wb.xlsx.writeBuffer();
  return { checks, buffer, counts: { classes: data.classes.length, students: nStudents, attempts: r.realCount, detailRows: r.rowsDetail.length } };
}

// Xuất theo một Unit: chỉ giữ các lớp cùng khối với Unit đó (theo Unit đang giao) hoặc đã có lượt luyện Unit đó.
export function forUnit(data, n, index) {
  const grade = unitInfo(index, n).grade;
  const keep = new Set(data.classes.filter((c) =>
    unitInfo(index, G.normAssignment(c.assignment).unit).grade === grade
    || data.attempts.some((a) => a.class_id === c.id && Number(a.unit) === Number(n))).map((c) => c.id));
  return {
    ...data,
    classes: data.classes.filter((c) => keep.has(c.id)),
    students: data.students.filter((s) => keep.has(s.class_id)),
    attempts: data.attempts.filter((a) => keep.has(a.class_id)),
  };
}
