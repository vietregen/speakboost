-- 08 · Tăng tốc trang giáo viên (15/12/2026)
-- Vấn đề: bấm vào một lớp trên trang giáo viên phải chờ rất lâu (không phải do mạng).
-- Quy tắc đọc bảng lượt luyện (attempts) và bảng học sinh (students) gọi can_manage_class(class_id) cho TỪNG DÒNG;
-- mỗi lần gọi lại tra bảng lớp và hồ sơ giáo viên. Lớp có hàng chục nghìn lượt luyện → hàng chục nghìn lần tra.
-- Cách sửa: tính MỘT lần danh sách các lớp người đang đăng nhập được xem (my_class_ids), rồi so class_id với danh sách đó.
-- Chạy một lần trong Supabase → SQL Editor. Không đổi dữ liệu, không đổi quyền: ai xem được lớp nào vẫn y như cũ
-- (giáo viên: lớp mình dạy; quản trị trường: mọi lớp của trường; Super Admin: mọi lớp; học sinh: chỉ dòng của mình).

create or replace function public.my_class_ids() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select c.id
  from public.classes c
  left join public.profiles p on p.user_id = auth.uid()
  where c.teacher_id = auth.uid()
     or p.role = 'super_admin'
     or (p.role = 'school_admin' and c.school_id = p.school_id)
$$;
revoke execute on function public.my_class_ids() from public, anon;
grant execute on function public.my_class_ids() to authenticated;

drop policy if exists attempts_read on public.attempts;
create policy attempts_read on public.attempts for select to authenticated
  using (student_id = (select public.my_student()) or class_id in (select public.my_class_ids()));

drop policy if exists students_read on public.students;
create policy students_read on public.students for select to authenticated
  using (id = (select public.my_student()) or class_id in (select public.my_class_ids()));

-- Đọc lượt luyện của một lớp theo thứ tự mã dòng (trang giáo viên tải theo cách này).
create index if not exists attempts_class_id on public.attempts (class_id, id);

select 'Đã tăng tốc trang giáo viên' as ket_qua;
