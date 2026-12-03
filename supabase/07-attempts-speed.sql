-- 07 · Tăng tốc đọc bảng lượt luyện (03/12/2026)
-- Vấn đề: học sinh có đủ kết quả trên máy chủ nhưng không tải được tiến độ về máy ("Chưa tải được tiến độ").
-- Quy tắc đọc bảng attempts gọi hàm my_student() / can_manage_class() cho TỪNG DÒNG; bảng lớn dần nên truy vấn chậm.
-- Cách sửa (khuyến nghị của Supabase): bọc hàm trong (select …) để máy chủ chỉ tính MỘT lần cho cả truy vấn,
-- và thêm chỉ mục theo học sinh + thời gian.
-- Chạy một lần trong Supabase → SQL Editor. Không đổi dữ liệu, không đổi quyền: ai đọc được gì vẫn như cũ.

create index if not exists attempts_student_time on public.attempts (student_id, created_at);

drop policy if exists attempts_read on public.attempts;
create policy attempts_read on public.attempts for select to authenticated
  using (student_id = (select public.my_student()) or public.can_manage_class(class_id));

select 'Đã tăng tốc đọc bảng lượt luyện' as ket_qua;
