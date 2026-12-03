// Cấu hình giao diện theo KHỐI LỚP (chỉ là lớp giao diện: ảnh nền, khung, biểu tượng, tên chủ đề).
// Mọi khối dùng chung hệ thống luyện nói, chấm điểm, tiến độ và 3 cấp độ.
// Thêm khối mới (VD Lớp 7, 9): đặt ảnh vào assets/grades/g7/ cùng tên tệp như g6, rồi khai báo ở đây.
//
// Quy ước tên ảnh trong assets/grades/gN/ (WebP, nền trong suốt thật, tách từ tấm ảnh ChatGPT vẽ trên nền trong suốt):
//   unit-01 … unit-12, coming-soon, level-1 … level-3, act-vocabulary/patterns/dialogues/roleplays, chest, lantern,
//   card (khung thẻ vuông), card-2, banner (dải tiêu đề), scroll (dải giấy "Thử thách"), button (nút Chương),
//   bg-<trang>-p (ảnh nền khổ dọc, điện thoại) và bg-<trang>-l (khổ ngang, máy tính; nếu không có thì dùng khổ dọc).
//
// Mã nội bộ của Unit (dùng để lưu tiến độ, tên tệp): Lớp 6 = số Unit; lớp khác = lớp × 100 + Unit (VD Lớp 8 Unit 4 = 804).
// Unit "có học liệu" khi data/units/index.json có dòng cùng mã và có tệp (file) — không đoán trước.

export const unitCode = (grade, n) => (grade === 6 ? n : grade * 100 + n);
export const gradeOf = (code) => (code < 100 ? 6 : Math.floor(code / 100));
export const unitNo = (code) => (code < 100 ? code : code % 100);

// 3 cấp độ học tập (trước đây gọi là Mức 1 – 2 – 3). Nội dung từng cấp giữ nguyên.
export const LEVELS = {
  1: { name: 'SpeakUp', desc: 'Nghe và nhắc lại' },
  2: { name: 'SpeakBoost', desc: 'Nói theo gợi ý' },
  3: { name: 'SpeakSmart', desc: 'Tự nói, máy nhận xét' },
};
export const levelName = (L) => (LEVELS[L] ? LEVELS[L].name : `Mức ${L}`);

const topics = (list) => list.map((topic, i) => ({ n: i + 1, topic }));

function kit(dir, { acts = ['vocabulary', 'patterns', 'dialogues', 'roleplays'], fallbackAct = null, bg }) {
  const a = (k) => (acts.includes(k) ? `${dir}/act-${k}.webp` : fallbackAct(k));
  return {
    dir,
    unitIcon: (n) => `${dir}/unit-${String(n).padStart(2, '0')}.webp`,
    comingSoon: `${dir}/coming-soon.webp`,
    levelIcon: (L) => `${dir}/level-${L}.webp`,
    actIcon: a,
    chest: `${dir}/chest.webp`, lantern: `${dir}/lantern.webp`,
    card: `${dir}/card.webp`, card2: `${dir}/card-2.webp`, banner: `${dir}/banner.webp`, scroll: `${dir}/scroll.webp`, button: `${dir}/button.webp`,
    bg,
  };
}

export const GRADES = {
  6: {
    grade: 6, theme: 'g6', world: 'Xứ sở phù thủy', book: 'assets/grades/home/land-6.svg',
    units: topics(['My New School', 'My House', 'My Friends', 'My Neighbourhood', 'Natural Wonders of Viet Nam', 'Our Tet Holiday',
      'Television', 'Sports and Games', 'Cities of the World', 'Our Houses in the Future', 'Our Greener World', 'Robots']),
    ...kit('assets/grades/g6', {
      bg: {
        home: ['assets/grades/g6/bg-home-p.webp', 'assets/grades/g6/bg-home-l.webp'],
        map: ['assets/grades/g6/bg-map-p.webp', 'assets/grades/g6/bg-map-l.webp'],
        levels: ['assets/grades/g6/bg-home-p.webp', 'assets/grades/g6/bg-levels-l.webp'],
        hub: ['assets/grades/g6/bg-home-p.webp', 'assets/grades/g6/bg-levels-l.webp'],
      },
    }),
  },
  7: { grade: 7, theme: 'g6', world: 'LalaLand', book: 'assets/grades/home/land-lala.svg', soon: true },
  8: {
    grade: 8, theme: 'g8', world: 'Thung lũng Ánh sáng', book: 'assets/grades/home/land-8.svg',
    units: topics(['Leisure Time', 'Life in the Countryside', 'Teenagers', 'Ethnic Groups of Viet Nam', 'Our Customs and Traditions', 'Lifestyles',
      'Environmental Protection', 'Shopping', 'Natural Disasters', 'Communication in the Future', 'Science and Technology', 'Life on Other Planets']),
    // Bộ Lớp 8 chưa có biểu tượng "Đóng vai": tạm dùng mặt nạ của Lớp 6.
    ...kit('assets/grades/g8', {
      acts: ['vocabulary', 'patterns', 'dialogues'], fallbackAct: (k) => `assets/grades/g6/act-${k}.webp`,
      bg: {
        map: ['assets/grades/g8/bg-map-p.webp', 'assets/grades/g8/bg-map-l.webp'],
        levels: ['assets/grades/g8/bg-levels-p.webp', 'assets/grades/g8/bg-levels-l.webp'],
        hub: ['assets/grades/g8/bg-hub-p.webp', 'assets/grades/g8/bg-hub-l.webp'],
      },
    }),
  },
  9: { grade: 9, theme: 'g6', world: 'LalaLand', book: 'assets/grades/home/land-lala.svg', soon: true },
};
