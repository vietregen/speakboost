# Sổ tay dự án SpeakBoost

Ứng dụng luyện nói tiếng Anh THCS (Global Success) cho sáng kiến kinh nghiệm của thầy Hồ Quỳnh Đức.
Tệp này giúp bắt đầu một phiên làm việc mới mà không cần đọc lại lịch sử. **Khi mở phiên mới, hãy yêu cầu Claude đọc tệp này trước.**

Cập nhật lần cuối: 02/01/2027 (Lớp 8 · Unit 7 đổi về câu gốc; thêm Lớp 6 · Unit 7 Television; 9 bài đã duyệt, 1332 mục, 2377 câu âm thanh đang dùng).

---

## 1. Địa chỉ

| Thứ | Địa chỉ |
|---|---|
| Trang học sinh | https://vietregen.github.io/speakboost/ |
| Dashboard giáo viên | https://vietregen.github.io/speakboost/dashboard.html |
| Duyệt nội dung | https://vietregen.github.io/speakboost/teacher.html (thêm `?unit=4` để chọn bài) |
| Xem trước (không khóa, có bản nháp) | `…/speakboost/?preview=1&unit=804` |
| Chẩn đoán nhận diện giọng nói | `…/speakboost/?debug=1` |
| Mã nguồn | GitHub `vietregen/speakboost`, nhánh `main` (GitHub Pages, thư mục gốc) |
| Bảng kê tính năng (cho báo cáo SKKN) | https://claude.ai/artifact/CeQ69Q28pQ8u2JyqZ2ekUv (Claude Docs, riêng tư) |
| Máy chủ dữ liệu | Supabase, dự án `ypubympnwddmlrulylto` (Singapore, gói Free) |

---

## 2. Nguyên tắc đã chốt (không tự ý đổi)

- **Không tạo số liệu giả.** Dữ liệu thử phải ghi rõ là mô phỏng và xóa sau khi thử. Cột `is_simulated` trong bảng `attempts`.
- **Ưu tiên đúng câu gốc của nguồn** (thầy chốt 02/01/2027: "ưu tiên lấy đúng câu gốc từ nguồn … học từ sách nhưng là phiên bản nói"). SpeakUp lấy câu trong SGK, SpeakBoost trong SBT, SpeakSmart trong file -HS; câu bài tập đã điền đáp án cũng là câu gốc. Chỉ viết lại khi câu gốc không dùng để nói được (quá dài, khung trống, trả lời rút gọn, chỉ có từ rời, tên riêng máy không nghe ra) và giữ sát nhất có thể. Bảng đối chiếu ghi từng câu là gốc, chỉnh nhỏ hay viết lại, kèm trang và lý do. Không chép nguyên bài đọc hay nguyên đoạn hội thoại lên web vì web công khai.
- **Mọi nội dung dạy phải được giáo viên duyệt** (`review: "approved"`) thì học sinh mới thấy.
- **"Sao" là mức máy nhận diện được lời nói, không phải điểm phát âm.** Luôn ghi rõ điều này khi hiển thị.
- **Xưng "bạn"** với học sinh trên mọi trang, không dùng "em".
- Học sinh **không cần email hay tài khoản Claude**: đăng nhập bằng mã lớp + chọn tên + PIN.
- **Không lưu giọng nói** lên máy chủ. Bản ghi âm chỉ nằm trong bộ nhớ trang.
- Không gửi thông tin định danh cho dịch vụ AI. Xuất dữ liệu mặc định dùng mã ẩn danh (VD `6A-07`).
- Trang giáo viên giữ **giao diện tối giản**; chỉ trang học sinh dùng giao diện "phép thuật".
- Tính năng là **mã dùng chung cho mọi Unit**. Không viết riêng theo Unit trừ khi thật cần.
- **Sau mỗi lần đưa tính năng, bài học hoặc bản sửa lỗi lên web, tự cập nhật bảng kê tính năng** (link ở mục 1) mà không cần thầy nhắc: thêm một dòng vào mục 2 của bảng kê (ngày giờ, nội dung, trạng thái), sửa mục 1, 3, 4, 5 nếu liên quan (kể cả trạng thái của dòng cũ bị thay thế). Chỉ ghi phần đã lên web. Đọc bản hiện tại trước khi sửa, giữ nguyên chữ thầy đã sửa; không ghi tên học sinh, PIN, email. Nếu không mở được bảng kê thì báo thầy.

---

## 3. Cấu trúc thư mục

```
index.html            Trang học sinh (nạp css/app.css + css/magic.css, body.magic)
dashboard.html        Dashboard giáo viên (đăng nhập email)
teacher.html          Duyệt nội dung, nhập Excel (chưa có đăng nhập; trạng thái duyệt lưu trên máy)
js/
  app.js              Trang học sinh: điều hướng theo tầng (trang chủ chọn khối → bản đồ Unit → 3 cấp độ → trang bài học), các hoạt động, khóa/mở, đăng nhập lớp
  grades.js           Cấu hình giao diện từng khối (ảnh, màu, 12 chủ đề Unit, tên 3 cấp độ SpeakUp/SpeakBoost/SpeakSmart)
  ui.js               Thành phần dùng chung, speakPanel (nghe mẫu / nói / ghi âm) + gọi hiệu ứng biến mất
  speech.js           Nghe mẫu (ưu tiên tệp âm thanh), nhận diện lời nói (Web Speech API), ghi âm
  match.js            So khớp lời nói với từ/câu mẫu
  freetalk.js         Chấm câu trả lời TỰ DO (Đóng vai + Thử thách Chương 2): nhận xét theo từng câu, chạy trên máy
  progress.js         Tiến độ trên máy (localStorage), tách theo học sinh; giữ đủ 1000 lượt gần nhất, lượt cũ hơn gọn lại (mỗi mục/mức/số sao giữ lượt sớm nhất) để không mất bài đã đạt
  notice.js           Đọc thông báo bảo trì (bảng site_notice) khi mở trang và mỗi phút; khóa làm bài khi Super Admin bật
  cloud.js            Học sinh ↔ Supabase: đăng nhập ẩn danh + student_join, gửi lượt luyện (có hàng chờ); tải tiến độ từ máy chủ theo trang 1000 dòng, thử lại 3 lần, trang chờ tải xong mới hiện, tình trạng tải hiện ở đầu trang (khi đang tải / lỗi) và trong menu tài khoản ("đã tải N lượt"); chưa tải xong thì không hạ mức (03/12/2026); lọc thẳng theo lớp + mã học sinh (trước đây không lọc, máy chủ xét quyền trên cả bảng nên quá thời gian); lỗi hiện kèm mã lỗi. supabase/07-attempts-speed.sql tăng tốc quy tắc đọc (thầy đã chạy trên Supabase ngày 03/12/2026)
  grading.js          Nhiệm vụ, hoàn thành, điểm gợi ý, luật khóa/mở (dùng chung học sinh + Dashboard)
  challenge.js        Thử thách Chương 1 · Từ vựng (nhìn hình nói từ)
  challenge2.js       Thử thách Chương 2 · Hội thoại nhanh (nghe câu hỏi, trả lời)
  vanish.js           Hiệu ứng phép thuật khi đọc đúng (6 kiểu), mỗi kiểu có tiếng riêng
  sound.js            Âm thanh tạo bằng Web Audio (không có tệp nhạc): nhạc nền + tiếng hiệu ứng, nút 🔊/🔇
  content.js          Nạp/kiểm tra dữ liệu bài, lọc nội dung đã duyệt
  excel.js            Excel ↔ JSON (SheetJS từ CDN). `readWorkbook` (31/12/2026) sửa lỗi SheetJS cắt mã emoji (🐬 thành ô trống)
  teacher.js          Trang duyệt nội dung
  dashboard.js        Dashboard giáo viên. Mở lớp nhanh (15/12/2026): tải lượt luyện theo mã dòng (id), chia 6 khoảng tải song song, nhớ lượt đã tải trong lúc trang mở nên chuyển thẻ / mở lại lớp chỉ tải lượt mới; thông tin lớp + học sinh vẫn tải lại mỗi lần. supabase/08-teacher-speed.sql: quy tắc đọc attempts / students tính danh sách lớp được xem MỘT lần (my_class_ids) thay vì gọi can_manage_class từng dòng; quyền xem không đổi. CẦN chạy trong Supabase → SQL Editor
  report.js           Báo cáo Excel (.xlsx, ExcelJS 4.4.0 từ cdnjs): kiểm tra dữ liệu rồi tạo 4 sheet; dùng grading.js nên số khớp Dashboard
  config.js           Địa chỉ + khóa CÔNG KHAI Supabase (không bao giờ đặt khóa secret ở đây)
css/  app.css (nền), magic.css (giao diện học sinh + hiệu ứng), worlds.css (trang chủ / bản đồ / cấp độ, màu theo khối), dashboard.css, teacher.css
data/units/index.json        Danh sách bài
data/units/unit-NN.json      Nội dung từng bài
data/audio/unit-NN.json      Bảng tra câu → tệp âm thanh
assets/                      Ảnh từ vựng (*.webp)
assets/theme/                Hình giao diện phép thuật (PNG nền trong suốt + castle.jpg)
assets/grades/home/          Biểu tượng vùng đất cho trang chủ (land-6.svg Xứ sở phù thủy, land-8.svg Thung lũng Ánh sáng, land-lala.svg LalaLand cho khối chưa có); grade-N.png cũ không còn dùng
assets/grades/g6, g8/        Hình theo khối (WebP, nền trong suốt thật): unit-01…12, coming-soon, level-1…3, act-*, chest, lantern, card, card-2, banner, scroll, button, bg-*-p/l (ảnh nền dọc/ngang)
assets/audio/uNN/            Tệp âm thanh mẫu (.wav)
supabase/01…05-*.sql         Cấu trúc cơ sở dữ liệu (đã chạy hết trên Supabase)
supabase/06-site-notice.sql  Bảng thông báo bảo trì (CẦN CHẠY một lần trong SQL Editor)
tools/make-audio.ps1         Tạo âm thanh mẫu bằng giọng Windows
serve.ps1, start.bat         Máy chủ nhỏ chạy trên máy (không cần Node/Python)
```

Không có bước build. Từ 16/12/2026 máy của thầy **đã có Node và Git** (Git đã đăng nhập GitHub `vietregen`): Claude tự `git clone` → chép tệp → commit → push, không cần kéo thả trên trang GitHub. Đọc Excel bằng Node: tải `xlsx@0.18.5` (cùng bản trang dùng), đặt `globalThis.window = { XLSX }` rồi gọi `readWorkbook` và `workbookToUnit` của `js/excel.js` (KHÔNG gọi thẳng `XLSX.read`: emoji sẽ hỏng). Tải kho nhanh, không kéo âm thanh: `git clone --depth 1 --filter=blob:none --sparse` rồi `git sparse-checkout set js data tools`; thêm tệp âm thanh bằng `git add --sparse`.

---

## 4. Các bài đang có

| Mã nội bộ | Tên hiển thị | Tệp | Nội dung | Âm thanh |
|---|---|---|---|---|
| 1 | Lớp 6 · Unit 1 · My New School | unit-01.json | 60 mục (38 từ, 14 mẫu câu, 4 hội thoại, 4 đóng vai), 5 ảnh | 148 câu |
| 3 | Lớp 6 · Unit 3 · My Friends | unit-03.json | 131 mục (45/78/4/4), 45 ảnh; đã duyệt cả bài (16/12/2026) | 198 câu |
| 4 | Lớp 6 · Unit 4 · My Neighbourhood | unit-04.json | 95 mục (57/30/4/4), 13 ảnh | 223 câu |
| 5 | Lớp 6 · Unit 5 · Natural Wonders of Viet Nam | unit-05.json | 86 mục (18/60/4/4), 10 ảnh; đã duyệt cả bài (05/12/2026) | 150 câu |
| 7 | Lớp 6 · Unit 7 · Television | unit-07.json | 328 mục (155/165/4/4), 23 từ có emoji, chưa có ảnh; duyệt gộp cả bài theo yêu cầu của thầy (02/01/2027), trước khi thầy đọc; đã đổi về câu gốc (bản 1.1.0), chỉnh 15 mục (bản 1.1.1) | 492/492 câu (02/01/2027) |
| 803 | Lớp 8 · Unit 3 · Teenagers | unit-803.json | 125 mục (45/72/4/4), 45 ảnh; đã duyệt cả bài (16/12/2026) | 217 câu (16/12/2026) |
| 804 | Lớp 8 · Unit 4 · Ethnic Groups of Viet Nam | unit-804.json | 93 mục (43/42/4/4), 14 ảnh (13 hình SVG) | 223 câu |
| 805 | Lớp 8 · Unit 5 · Our Customs and Traditions | unit-805.json | 98 mục (42/48/4/4), 21 ảnh | 220 câu |
| 807 | Lớp 8 · Unit 7 · Environmental Protection | unit-807.json | 316 mục (153/155/4/4), 13 từ có emoji, chưa có ảnh; duyệt gộp cả bài theo yêu cầu của thầy (31/12/2026), trước khi thầy đọc; đã đổi về câu gốc (bản 1.1.0, 02/01/2027) | 506/506 câu (02/01/2027) |

- **Mã nội bộ** dùng để lưu tiến độ, thư mục âm thanh (`assets/audio/u804`), tên tệp. Lớp khác lớp 6 dùng mã `lớp×100 + unit` (VD lớp 8 Unit 4 = 804) để không trùng.
- `index.json` có thêm `grade` và `label`; tệp bài có `meta.display_label` để hiện "Lớp 8 · Unit 4".
- Mã mục (id) có tiền tố riêng: `u1-…`, `u4-…`, `g8-…`.
- Mục "Nói qua tranh" **đã bỏ hẳn** khỏi ứng dụng.

---

## 5. Luật học tập (trang học sinh)

**3 cấp độ** (từ 28/11/2026, thay cho 3 vùng đất cũ): ① **SpeakUp** – nghe và nhắc lại, ② **SpeakBoost** – nói theo gợi ý, ③ **SpeakSmart** – tự nói, máy nhận xét. Trong mã vẫn là mức 1–2–3 (`level`); Dashboard giáo viên vẫn ghi "Mức".

**Điều hướng** (giao diện mới theo thiết kế ChatGPT, 28/11/2026): Trang chủ (câu bùa, 4 sách Grade 6–9, Peekaboo!, Alohomora!) → `#/grade/6` bản đồ 12 Unit của khối → `#/levels` 3 cấp độ của Unit → `#/hub` trang bài học (4 hoạt động + thử thách + bài thầy cô giao) → các hoạt động. Mỗi khối một "thế giới": Lớp 6 phù thủy tím–vàng, Lớp 8 Thung lũng ánh sáng xanh ngọc (màu trong `worlds.css`, ảnh trong `grades.js`). Lớp 7, 9 hiện "Sắp có" cho tới khi có ảnh và học liệu. Unit có học liệu khi `index.json` có dòng cùng mã và có tệp; chấm tròn trên bản đồ = cấp độ đã hoàn thành thật. Học thử: chỉ Lớp 6 · Unit 1.
Ở mức L học sinh làm Từ vựng và Mẫu câu có `level ≤ L`, cùng mọi Hội thoại và Đóng vai (đề tự khó dần theo mức).

**Mở khóa** (`grading.js` → `REQUIRES`, `UNLOCK_RATIO = 0.9`):
- Từ vựng → mở Mẫu câu **và** Thử thách Chương 1.
- Mẫu câu → Hội thoại → Đóng vai.
- Chương 2 cần xong Đóng vai **và** Chương 1.
- Mức sau mở khi xong hết các phần của mức trước.
- Một phần "xong" khi **≥ 90% số bài đạt ⭐⭐** (làm tròn xuống, tối thiểu 1), luyện **ở đúng mức đó**. Nếu lớp đặt ngưỡng sao khác thì dùng ngưỡng của lớp.
- Chế độ xem trước của giáo viên không khóa gì.

**Bước tiếp theo** (03/12/2026, `nextStep` / `nextCard` / `hubNext` trong app.js; `firstUndone` trong grading.js): phụ huynh phản ánh học sinh không biết làm gì tiếp, nhất là xong Chương 2 của SpeakUp không biết sang SpeakBoost. Nút "👉 Bước tiếp theo" tính lại lúc hiện / lúc bấm: phần đầu tiên (theo thứ tự `PARTS`) của mức đang học chưa xong → mở thẳng bài đầu tiên còn chưa đạt; xong cả mức → "Sang SpeakBoost / SpeakSmart" (đổi mức rồi về trang bài học); xong cả 3 mức → về trang 3 cấp độ. Có ở: trang bài học (dải dưới tên cấp độ), bài cuối của Từ vựng / Mẫu câu (thay nút "Xong ✓"), cuối mỗi Hội thoại / Đóng vai, cuối Thử thách Chương 1 và Chương 2, trang báo phần đang khóa.

**Sao theo mức và bài còn thiếu** (06/12/2026, `levelStars` trong progress.js; `lvStars`, `taskHref`, `assignmentMissing`, `taskCard` trong app.js): học sinh thấy toàn 3 sao mà thẻ "Bài thầy cô giao" vẫn báo 124/125. Hai nguyên nhân: (1) sao trên trang Từ vựng / Mẫu câu / danh sách Hội thoại / Đóng vai lấy kết quả tốt nhất ở MỌI mức, còn bài giao và mở khóa chỉ tính lượt ở ĐÚNG mức → nay hiện sao của mức đang học; (2) mở mức sau chỉ cần 90% mỗi phần nên app báo "Bạn đã hoàn thành SpeakBoost!" dù bài giao (cần đủ 100%) còn thiếu → nay nếu mức đó thuộc bài giao và còn bài chưa đạt (chưa quá hạn), "Bước tiếp theo" dẫn thẳng tới bài đó. "Xem bài còn thiếu" liệt kê từng bài (kể cả Hội thoại, Đóng vai), số sao đang có ở mức đó, bấm là mở đúng bài ở đúng mức.

**Thử thách** (một lượt chơi = một ván):
- Chương 1: 10 từ (nhìn hình/emoji, nói từ). Hai từ cùng hình **và** cùng nghĩa trong một Unit (VD chemist's / pharmacy) thì nói từ nào cũng được tính đúng (01/12/2026, `synonymsOf` trong challenge.js); phần luyện Từ vựng vẫn cần đúng từ đang học. Chương 2: 8 câu hỏi lấy từ phần Đóng vai đã duyệt, học sinh trả lời tự do (xem dưới). Câu được tính khi đạt từ 2 sao **và đúng ý** câu hỏi; lạc đề thì nói lại.
- Mỗi từ/câu 2 lần nói; đúng lần 1 = 3 điểm, lần 2 = 2 điểm, dùng gợi ý = 1 điểm.
- Vượt chương khi **≥ 90% số từ/câu trong ván đạt ⭐⭐** (đúng ở lần 1 hoặc 2, không gợi ý): 9/10 và 7/8.
- Mã ghi kết quả: `challenge-vocab-L{mức}` và `challenge-dialog-L{mức}`, tính riêng theo Unit.

**Hiệu ứng:** đọc đúng (3 sao, máy nhận diện) thì từ/câu biến mất ngẫu nhiên 1 trong 6 kiểu (vò giấy + khói, lửa, hóa con vật chạy, mọc cánh bay, bụi sao, bong bóng), rồi hiện lại. Phần tử nào biến mất được đánh dấu `data-vanish`.

**Học thử** (không đăng nhập) chỉ có **Lớp 6 · Unit 1**, không lưu kết quả.

**Đóng vai: trả lời tự do** (`freetalk.js`, từ 28/11/2026):
- Học sinh trả lời theo ý mình, **không cần giống câu gợi ý**. Cột "Từ chấp nhận" giờ chỉ giúp nhận ra từ đúng chủ đề, không còn là điều kiện bắt buộc.
- **Máy nhận ra loại câu hỏi** (không dùng AI): tên, Where (nơi chốn), When/What time (thời gian), How often, How many/much/old (số), hỏi đường, Who (người), What do you do (hoạt động), What is … like (miêu tả), sở thích (favourite/like best/prefer), Yes/No, câu hỏi lựa chọn (… or …). Câu trả lời phải **đúng loại**; với câu hỏi Yes/No, lựa chọn và What/How chung thì phải có Yes/No hoặc **từ liên quan** (từ trong câu hỏi, câu gợi ý, cột Từ chấp nhận, từ vựng của Unit; động từ chung như like/go không tính).
- Sao mỗi lượt: 3 = câu đầy đủ (có động từ) **và đúng ý**; 2 = câu đầy đủ nhưng lạc đề, hoặc câu ngắn đúng ý; 1 = câu ngắn lạc đề, hoặc chỉ nhắc lại câu hỏi; 0 = máy không nghe được. Đã thử: 48/48 câu gợi ý của 3 Unit đạt 3 sao; câu lạc đề (VD "I like pizza") chỉ còn 2 sao.
- Nhận xét theo chính câu nói: có từ nối (because, and, but…), từ đúng chủ đề, trả lời Yes/No kèm câu, lịch sự, dùng nguyên câu gợi ý; kèm một lời khuyên (nói thành câu, thêm lý do…).
- Mỗi lượt lấy kết quả tốt nhất (được nói lại). Sao cả bài: ⭐⭐⭐ khi tổng sao ≥ 90% tối đa, ⭐⭐ khi trung bình ≥ 2 sao/câu, lượt bỏ qua tính 0. Màn tổng kết liệt kê từng câu và sao của câu đó.
- Gợi ý: Mức 1 hiện sẵn ("Một cách trả lời"), Mức 2–3 bấm 💡 mới hiện.
- Giới hạn còn lại: máy chỉ xét loại câu hỏi và từ khóa, không hiểu nghĩa sâu (VD hỏi "How often…" mà trả lời "I play games every day" vẫn được 3 sao vì đúng loại). Muốn hiểu nghĩa thật cần AI (VD Claude qua Supabase Edge Function, cần khóa API và có chi phí).

**Trang chủ** là **bìa chung**: logo SpeakBoost trên cùng + dải ruy băng **câu bùa đổi mỗi 15 giây**, tiếng Việt và tiếng Anh đan xen (danh sách `SPELLS_VI`, `SPELLS_EN` trong app.js; 7 câu bùa tiếng Việt do thầy soạn, câu nhiều dòng thì dòng đầu nằm trên ruy băng, các dòng sau hiện bên dưới; câu tiếng Anh là thần chú có thật như Abracadabra, Open Sesame hoặc bùa Harry Potter như Lumos, Alohomora, bấm 🔊 để nghe), không còn tên Unit to; bài đang học hiện ở dòng nhỏ "📖 Đang học: …".

**Âm thanh** (`sound.js`, 28/11/2026):
- **Nhạc nền** nhẹ, du dương (hộp nhạc rải hợp âm + nền êm, tạo bằng máy, không bản quyền) chỉ phát ở **trang chính và màn đăng nhập**. Vào bài học hoặc thử thách thì tắt hẳn để không lẫn vào micro.
- Trình duyệt chỉ cho phát âm thanh sau lần chạm/bấm đầu tiên, nên nhạc bắt đầu từ lúc đó.
- **Tiếng hiệu ứng** khi đọc đúng, khớp với kiểu biến mất: vò giấy + "phụt" khói, lửa bùng lách tách, chạy lạch bạch + "vèo", đập cánh + vút lên, chuông leng keng (bụi sao), bong bóng "bloop" rồi "bốp".
- Nút 🔊/🔇 ở góc trên trang chính tắt/bật **toàn bộ** âm thanh; lựa chọn lưu trên máy (`sb.sound`).
- Bìa: đã bỏ chữ SpeakBoost lớn, chỉ giữ logo trên cùng (to hơn); dải ruy băng câu bùa là tâm điểm.

**Nghe lời nói** (`speech.js`, bản `speech-2026-12-08a`):
- iPhone/iPad (08/12/2026, video học sinh): bấm 🎤 thì nút vừa sang "Máy đang nghe…" đã tắt, báo "Trình duyệt chưa cho phép nhận diện lời nói" (Safari trả lỗi `service-not-allowed` / `audio-capture`). Máy tự thử lại MỘT lần sau 0,45 giây, trả chế độ âm thanh về `auto`; vẫn lỗi thì hướng dẫn riêng cho iPhone (tắt quay màn hình / cuộc gọi đang dùng micro, bật Đọc chính tả, tải lại trang) thay cho "thử Chrome hoặc Edge" vốn vô ích trên iPhone.
- Máy nghe liên tục và **chỉ dừng khi học sinh im lặng khoảng 2 giây** (iPhone 1,8 giây), tối đa 15 giây một lượt (iPhone 8 giây).
- Chrome Android hay tự ngắt phiên nghe ở lần ngắt hơi đầu tiên: máy tự nghe tiếp (tối đa 6 lần) và ghép các đoạn lại; đoạn bị gửi lặp được gộp. Đây là lỗi "đọc câu dài bị cắt ngang rồi báo sai" học sinh báo ngày 28/11/2026.
- Chữ số máy nghe được được đổi thành chữ trước khi so khớp: "7:00" → seven, "6:45 a.m." → six forty five am, "2" → two, "1st" → first (`match.js`).
- **Chấm từ vựng** (`match.js`, 30/11/2026): không phân biệt viết liền / rời (lamp post = lamppost), chính tả Anh / Mỹ (centre = center), số nhiều, tên cửa hàng có / không 's, và từ đồng âm thật (bin = been). Không nhận từ chỉ đọc gần giống (Ben, bean, pin, police). Sai 2 lần thì gợi ý nói cả câu ví dụ. Từ 01/12/2026: ở Từ vựng mức 1–2, nói cả câu ví dụ (từ 4 chữ trở lên) mà máy nghe được từ 75% thì được 2 sao dù từ đó bị nghe nhầm; riêng "stilt house" nhận still / steel / stilts house… là gần đúng, 2 sao (bảng `NEAR` trong match.js; ở Thử thách Chương 1 tính như đúng lần 2). Từ 03/12/2026: thêm cách nghe gần đúng cho carp, gong, kumquat, Chung cake, pagoda, bamboo pole (Lớp 8 Unit 5); nhận cumquat và "bánh chưng" là đúng; bỏ dấu tiếng Việt trước khi so (trước đây "Tết" bị cắt thành "t t") và coi Ted / Tat là Tet. Từ 04/12/2026: chữ thuộc địa danh Việt Nam (danh sách `VN_NAMES` trong match.js: Ha Long, Ganh Da Dia, Phu Yen, Fansipan, Lao Cai, Ban Gioc, Cao Bang, Mui Ne, Trang An…) không bị tính là thiếu khi chấm câu, chỉ chấm các chữ tiếng Anh còn lại (hiện khung gạch đứt "không chấm"); nhóm từ bắt buộc là địa danh thì không bắt buộc; Halong / Sapa / Hanoi viết liền được tách ra. Thêm địa danh mới: thêm vào `VN_NAMES`. Từ 08/12/2026: thêm cách nghe gần đúng (2 sao) cho soil (soy, soul…), weave (wave, weaving…), bin (Ben, bean; KHÔNG nhận pin vì gần pen), greengrocer's (green grocery…; KHÔNG nhận grocery vì là từ khác trong Unit 4), coloured pencils (colour pencils, colouring pencils…). Bảng "Từ máy hay chưa nghe rõ" ở trang giáo viên tách 3★ / 2★ gần đúng / chưa đạt, xếp theo tỉ lệ chưa đạt, hiện tên từ của mọi Unit (trước đây carp, gong, stilt house luôn đứng đầu với "100% chưa được 3 sao" dù 2★ là đã đạt). Từ 12/12/2026 (`SOUND_NEAR`, `soundKey`, `soundsNear` trong match.js): chấm **gần đúng theo âm** CHỈ cho từ trong danh sách `SOUND_NEAR`, hiện chỉ có terraced field (bảng trang giáo viên: 923 lượt, 3★ = 0%). So khung phụ âm của từ cần nói với chữ máy nghe được (b/p, d/t, g/k/c, v/f, s/z coi là một; bỏ nguyên âm, bỏ s cuối), lệch tối đa 1–2 phụ âm → 2 sao, không bao giờ 3 sao; chữ nghe được là một từ KHÁC trong cùng bài thì không tính. VD terrace field, the race field, terrorist field → 2 sao. **Giáo viên quyết định (12/12/2026): không nới cho mọi từ vì học sinh đọc sai cũng qua; chỉ thêm vào `SOUND_NEAR` từ có 3★ = 0% sau nhiều lượt.**
- Khi ghép nhiều đoạn nghe, giữ các phương án nhận diện phụ của từng đoạn (trước 30/11 bị mất, nên đọc đúng mà có tiếng ồn theo sau vẫn bị chấm sai).

---

## 6. Giáo viên

**Dashboard** (đăng nhập email, link gửi qua email):
- Lớp học: tạo lớp, mã lớp tự sinh, QR, khóa/xóa lớp.
- Học sinh & PIN: dán danh sách hoặc Excel (cột A số, cột B tên gọi), PIN 4 số tự sinh, phiếu in, PIN mới.
- Giao bài & cài đặt (lưu trong `classes.assignment`): **Unit lớp đang học**, giao theo mức hoặc **tự luyện**, có tính thử thách, ngưỡng sao, hạn chót, thang 10/100.
- Tiến độ & điểm: % hoàn thành, **điểm gợi ý = tỉ lệ nhiệm vụ đạt × thang, làm tròn 0,5**, bài còn thiếu, từ máy hay chưa nghe rõ.
- Xuất dữ liệu: bảng điểm CSV, tổng hợp theo học sinh, toàn bộ lượt luyện, lọc ngày, mã ẩn danh.
- **Báo cáo Excel** (02/12/2026): nút ở thẻ Xuất dữ liệu (một lớp) và ở trang Lớp học (mọi lớp mình được xem, mọi khối). Sheet: Tổng quan lớp học · Tiến độ từng học sinh · Chi tiết theo Unit, kỹ năng (mỗi học sinh × Unit × 6 kỹ năng) · Ghi chú. Giờ theo UTC+7 dạng dd/mm/yyyy hh:mm:ss, số là kiểu Number, mã học sinh là văn bản, ô chưa có kết quả để trống, loại lượt luyện thử. Trước khi tạo tệp: đếm lượt trên máy chủ so với số đã tải, trùng số thứ tự, lượt không khớp học sinh, sao/mức sai khoảng, tổng học sinh và tổng lượt giữa các sheet; sai thì không xuất. "Tên học sinh" là tên gọi thầy cô nhập, hệ thống không lưu họ tên đầy đủ. Ô "Xuất theo Unit" cạnh nút: mặc định Unit đang giao của từng lớp; chọn một Unit thì nhiệm vụ và điểm gợi ý tính theo Unit đó (mức, Thử thách, ngưỡng sao, thang điểm của lớp; không áp hạn chót vì hạn chót lưu chung cho lớp), chỉ gồm lớp cùng khối hoặc đã luyện Unit đó, sheet 3 chỉ có Unit đó, cột "Unit đang giao" thành "Unit báo cáo". Bài giao của lớp không đổi.
- Quản trị (Super Admin / Quản trị trường): mời giáo viên theo email, thêm trường.
- **Đang học** (đầu trang Quản trị, Super Admin và Quản trị trường): số học sinh có lượt luyện trong 5 / 15 / 60 phút qua, theo lớp và bài; tự làm mới mỗi 30 giây. Chỉ đếm học sinh đã đăng nhập lớp và đang luyện (học thử, mở trang chưa luyện thì không tính). Không cần thêm bảng.
- **Thông báo bảo trì** (chỉ Super Admin, đầu trang Quản trị): bật dòng thông báo cho học sinh và phụ huynh; tùy chọn "Tạm khóa làm bài" (học sinh chỉ thấy màn hình Tạm dừng, kết quả cũ giữ nguyên). Máy học sinh cập nhật trong khoảng 1 phút. Chế độ xem trước (?preview=1) không bị khóa để thầy thử bản sửa.

**Duyệt nội dung** (`teacher.html`): chọn bài, nhập Excel, duyệt từng mục hoặc cả phần, tải JSON đã duyệt, xem số câu có âm thanh.
Trạng thái duyệt hiện **chỉ lưu trên máy** đang mở; muốn học sinh thấy phải đưa tệp JSON lên GitHub.

---

## 7. Supabase

- Đăng nhập: học sinh = **ẩn danh** + RPC `student_join(mã lớp, số, PIN)`; giáo viên = email (magic link).
- Bảng: `schools, profiles, invites, classes (assignment jsonb), students (pin_hash bcrypt), student_links, attempts, site_notice` (một dòng; ai cũng đọc, chỉ Super Admin sửa).
- RPC: `class_roster, student_join, student_me, student_leave, record_attempt, upsert_students, reset_pin, create_school`.
- Quyền kiểm tra bằng **RLS**. Super Admin là email trong `supabase/02-super-admin.sql`; trường "THCS Nguyễn Văn Cừ".
- Cài đặt đã bật: Anonymous sign-ins; Site URL = dashboard.html; Redirect URLs `https://vietregen.github.io/speakboost/**` và `http://localhost:8080/**`.
- **Authentication → Rate Limits → anonymous users** đã nâng lên **300** (29/11/2026), để cả phòng máy dùng chung một địa chỉ mạng vẫn đăng nhập được.
- Tệp SQL tăng tốc: `07-attempts-speed.sql` (tải tiến độ học sinh) thầy đã chạy ngày 03/12/2026; `08-teacher-speed.sql` (trang giáo viên mở lớp nhanh, 15/12/2026) **còn chờ thầy chạy** trong SQL Editor.
- Khóa **secret / service_role** và mật khẩu cơ sở dữ liệu: chỉ thầy giữ, không đưa cho ai.

---

## 8. Quy trình thường gặp

**Thêm một Unit mới từ Excel**
1. Excel đúng mẫu (trang tính: ThongTin, MucDo, TuVung, MauCau, HoiThoai, DongVai). Ảnh đặt tên `assets/<tên>.webp`, ghi vào cột "Ảnh".
2. Chạy máy chủ có quyền lưu: `powershell -ExecutionPolicy Bypass -File serve.ps1 -AllowSave`.
3. Trong trình duyệt ở `http://localhost:8080`: đọc Excel bằng `excel.js` (`workbookToUnit`), kiểm tra `content.validate`, đặt mã nội bộ (lớp khác lớp 6 → `lớp×100+unit`, thêm `meta.display_label`), lưu bằng `PUT /__save/data/units/unit-NN.json`.
4. Thêm dòng vào `data/units/index.json` (có `grade`, `label`).
5. Giáo viên duyệt (hoặc đổi `"review": "draft"` → `"approved"` khi thầy đồng ý duyệt cả bài).
6. Tạo âm thanh: `powershell -ExecutionPolicy Bypass -File tools\make-audio.ps1 -Unit NN`.
7. Đưa lên GitHub theo đợt (xem dưới), âm thanh trước, bảng tra âm thanh sau cùng.

Lưu ý: cột "Từ bắt buộc" của MauCau không cần ghi dấu câu; từ 01/12/2026 bộ đọc Excel tự bỏ nhóm chỉ có dấu câu (trước đó nhóm "." làm câu không bao giờ đạt ở Mức 3).

**Sửa chữ một câu** → chạy lại `make-audio.ps1` cho Unit đó (tệp cũ tự xóa, tệp mới tự tạo), rồi đưa lên.

**Đưa lên web**: từ 16/12/2026 Claude trên claude.ai đẩy thẳng lên nhánh `main` qua Claude GitHub App (thầy đã cài app và kết nối lại GitHub). Cách tải tay dưới đây chỉ dùng khi Claude không đẩy được.

**Đưa lên web bằng tay (chưa có Git)**
- Dùng **Chrome** (khung trình duyệt trong app Claude không mở được hộp chọn tệp): `https://github.com/vietregen/speakboost/upload/main` hoặc thêm đường dẫn thư mục, VD `/upload/main/js`.
- GitHub nhận **tối đa 100 tệp mỗi lần**; chia đợt. Kéo **nội dung bên trong** thư mục chuẩn bị sẵn, không kéo cả thư mục bọc ngoài.
- Bấm Commit changes, chờ 1–2 phút. GitHub Pages giữ bộ nhớ đệm ~10 phút: nhấn **Ctrl+F5**.
- Kiểm tra bằng cách tải tệp trên `vietregen.github.io` (thêm `?t=` để tránh bộ nhớ đệm).
- Máy thầy đã có Git từ 16/12/2026 (xem mục 3), nên không cần cách này khi Claude đẩy được.

**Chạy trên máy**: bấm đúp `start.bat`, mở http://localhost:8080.

---

## 9. Việc còn dang dở

- **iPhone**: Safari nhận diện từ đơn kém, chưa tự dừng nghe ổn định. Có sẵn `?debug=1` để chụp nhật ký và sửa tiếp. Âm thanh mẫu đã ổn nhờ tệp .wav. Từ 08/12/2026 máy tự mở lại micro một lần khi Safari từ chối rồi hiện hướng dẫn riêng cho iPhone; mới thử bằng iPhone giả lập trên máy tính, chưa thử trên iPhone thật.
- Lớp 8 · Unit 4: 14 từ trừu tượng chưa có hình (ethnic, minority, culture…); Thử thách Chương 1 hiện nghĩa tiếng Việt thay hình.
- Khi thêm từ vựng: tránh emoji quá mới (Unicode 13 trở lên, VD 🪴 🪈 🫂 🛝), vì thành ô vuông trên Windows 10 và máy cũ. Đã thay hết bằng hình (01/12/2026).
- Lớp 6 Unit 2, 6 chưa có nội dung.
- Lớp 6 Unit 3 (16/12/2026): Excel ghi mã 603, đã đổi thành mã 3 theo quy ước lớp 6. Đã duyệt cả bài theo yêu cầu của thầy (16/12/2026). Nói "curly hair" / "blonde hair" cũng được tính là từ "hair" (chấp nhận được).
- Lớp 8 · Unit 3 (16/12/2026): câu `g8-u3-p-56` đã sửa thành "Teens can get advice from peers on forums; however, the advice is not always good." (từ bắt buộc peers | forums | however | advice), nhưng **Excel gốc của thầy vẫn là câu cũ** (tính đến 16/12/2026): sửa Excel trước khi nhập lại, kẻo ghi đè câu mới. Đóng vai có nghĩa tiếng Việt trong dữ liệu (`bot_vi`, `hint_vi` cho 16 lượt, `closing_vi` cho 4 câu kết) nhưng app.js, excel.js, teacher.js chưa đọc các trường này; thầy chưa đồng ý sửa mã để hiện nghĩa. 217 câu âm thanh mẫu đã lên web (16/12/2026 18:19), thầy chưa nghe thử.
- Lớp 8 · Unit 5 (30/12/2026): `monk`, `custom`, `blossom branch` đổi từ emoji sang hình vẽ `assets/g8-u5-monk.webp` (nhà sư), `g8-u5-custom.webp` (ông đồ cho chữ đầu năm), `g8-u5-blossom-branch.webp` (cành hoa đào); `contestant`, `table manners`, `ancestor` cũng vậy: `g8-u5-contestant.webp` (thí sinh đứng bục thi), `g8-u5-table-manners.webp` (cháu mời ông ăn cơm), `g8-u5-ancestor.webp` (ảnh thờ hai cụ). **Excel gốc của thầy vẫn ghi emoji** ở 6 từ này; nếu nạp lại từ Excel thì sửa cột "Ảnh" trước.
- Lớp 8 · Unit 7 (31/12/2026): SpeakUp = SGK tr. 72–79 (71 từ, 59 mẫu câu), SpeakBoost thêm từ SBT (40/43), SpeakSmart thêm từ file -HS (42/53). Bài dài gấp đôi các bài khác (SpeakSmart 318 nhiệm vụ). **Đã duyệt gộp theo yêu cầu của thầy khi thầy chưa đọc nội dung**; muốn bỏ bớt thì đổi `review` của mục đó thành `needs_fix`. 140 từ chưa có hình (hiện nghĩa tiếng Việt). 521 câu âm thanh mẫu đã tạo (31/12/2026), thầy chưa nghe thử. **02/01/2027, theo yêu cầu của thầy: đổi câu về đúng câu gốc (bản 1.1.0)**: 118 câu ví dụ, 126 mẫu câu, 4 hội thoại, 2 đóng vai và 1 câu kết; trong 308 câu từ vựng + mẫu câu có 189 nguyên văn, 56 rút từ câu gốc, 63 viết lại (lý do từng câu ở Bang_doi_chieu_807.xlsx, trang NguonTungDong). Mã mục giữ nguyên nên số sao của học sinh không đổi; câu đổi chữ không còn trong bảng tra âm thanh nên không phát nhầm tệp cũ. Nghĩa đã sửa ngày 31/12 (resident, inhabitant, sewage, wastewater, bush fire, eclipse…) nay có cả trong Excel: Excel và JSON khớp nhau. SGK còn thiếu Looking Back, Project. Đã thêm `vu quang`, `ha tinh` vào `VN_NAMES`. **Kiểm tra tối 02/01/2027:** tệp Excel thầy gửi trùng nội dung bản 1.1.0 đang chạy; đối chiếu với SGK tr. 72–79, SBT tr. 55–61 và file -HS/-GV, 256 câu ghi “nguyên văn” hoặc “rút từ câu gốc” đều có trong nguồn. Đã tạo đủ 506 câu âm thanh mẫu, thầy chưa nghe thử. Giọng Windows đọc sai tên riêng và từ viết tắt (Cuc Phuong, Con Dao, Vu Quang, saola, three R's): cách đọc thay thế nằm ở bảng `$Say` trong `tools/make-audio.ps1`, gặp từ mới thì thêm vào đó.
- Lớp 6 · Unit 7 (02/01/2027): SpeakUp = SGK tr. 6–15 (58 từ, 66 mẫu câu), SpeakBoost thêm từ SBT tr. 3–8 (32/48), SpeakSmart thêm từ file -HS (65/51); số nhiệm vụ 134 / 214 / 330, dài hơn hẳn các bài lớp 6 khác. **Đã duyệt gộp theo yêu cầu của thầy khi thầy chưa đọc nội dung**; muốn bỏ bớt thì đổi `review` của mục đó thành `needs_fix`. 531 câu âm thanh mẫu đã tạo (02/01/2027) sau khi thầy báo không nghe được: bài đưa lên mà chưa chạy `make-audio.ps1`, giọng máy dự phòng không phát trên máy thầy. **Phải tạo âm thanh trước khi báo đã đưa bài lên.** 131 từ chưa có hình (hiện nghĩa tiếng Việt). Không có lời bài nghe của SGK và file -HS nên chưa phủ phần nghe. Excel, bảng đối chiếu và mã dựng ở thư mục dự án `speakboost/goi-lop6-unit7/`. **Bản 1.1.0 (02/01/2027):** 124 câu ví dụ, 94 mẫu câu, 4 hội thoại, 4 đóng vai đổi về câu gốc của nguồn; mã mục và thứ tự giữ nguyên nên kết quả học sinh đã luyện không mất. 381 câu: 245 câu gốc, 74 chỉnh nhỏ, 62 viết lại. **Đã kiểm tra bản 1.1.0 (02/01/2027):** nội dung Excel thầy gửi trùng bản trên web; đã khớp tự động các câu gốc và câu chỉnh nhỏ với chữ quét từ SGK, SBT, file -HS/-GV, các câu lệch phần lớn là câu bài tập đã điền đáp án; đủ 492/492 câu âm thanh mẫu. Từ "live" (trực tiếp) và "content" (đứng riêng) máy đọc sai đã sửa bằng bảng `$Say` trong `make-audio.ps1`. Chưa nghe thử bằng tai. **Bản 1.1.1 (02/01/2027), theo yêu cầu của thầy:** viết lại 10 câu ví dụ gượng (TuVung dòng 93, 96, 97, 101, 104, 106, 108, 109, 111, 119); bỏ vế đáp của người thứ hai ở MauCau dòng 144, 145, 147; "second floor" dịch là "tầng ba" (MauCau dòng 83); bỏ emoji của "eyesight". Mã mục giữ nguyên. **Tệp Excel của thầy vẫn là bản 1.1.0**, nhập lại sẽ ghi đè các chỗ này.
- `supabase/08-teacher-speed.sql` (15/12/2026) còn chờ thầy chạy trên Supabase (xem mục 7).
- Trang duyệt nội dung chưa có đăng nhập và chưa lưu trạng thái duyệt lên máy chủ.
- 4 hình giao diện chưa dùng: `flag.png`, `ribbon-blue.png`, `ribbon-purple.png`, `frame.png`.
- Giao diện 3 tầng làm lại (29/11/2026) bằng ảnh nền vẽ nguyên cảnh + biểu tượng/khung nền trong suốt thật (tách từ các tấm ảnh ChatGPT bằng trình duyệt, xuất WebP). Bộ Lớp 8 chưa có biểu tượng "Đóng vai" (tạm dùng mặt nạ Lớp 6). Lớp 7, 9 chưa có ảnh.
- Lưu ý khi nhận ảnh từ ChatGPT: kiểm tra tệp có kênh alpha thật; nền ca-rô thường là hình vẽ sẵn. Ảnh dán vào khung chat bị đổi tên thành số, nên gửi thư mục hoặc zip có tên tệp.
- Hình giao diện cũ không còn dùng ở trang chủ: castle.jpg, island1–3.png, cat.png, shield.png (vẫn để trong assets/theme).
- Lớp thử "THU" trên Dashboard: xóa trước khi dùng dữ liệu thật cho thực nghiệm.
- Giới hạn học sinh chỉ vào được Unit đã giao cho lớp: thầy đã yêu cầu nhưng **tạm hoãn** (28/11/2026), hiện ai có mã lớp + PIN vẫn chọn được mọi Unit.

---

## 10. Lưu ý kỹ thuật

- PowerShell 5.1: tệp `.ps1` có tiếng Việt phải lưu **UTF-8 có BOM**; không dùng chuỗi `"…"` chứa `` `${…}` `` của JavaScript (dùng `'…'`).
- `serve.ps1 -AllowSave` chỉ cho lưu `data/units/unit-NN.json` từ chính máy đó.
- Giọng mẫu: Microsoft Zira (Anh–Mỹ), đã cắt khoảng lặng và chuẩn hóa âm lượng. Muốn giọng Anh–Anh cần cài thêm giọng UK cho Windows.
- Biểu tượng 🪽 không hiện trên Windows; đôi cánh trong hiệu ứng vẽ bằng CSS.
- Tài liệu thiết kế đầy đủ (kiến trúc, đa trường, bảo mật): https://claude.ai/artifact/EjL4ZGF2yQBxZxZ8mohofa
