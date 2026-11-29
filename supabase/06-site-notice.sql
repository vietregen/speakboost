-- SpeakBoost · Thông báo bảo trì cho trang học sinh. Chạy MỘT lần trong SQL Editor (sau 01, 02).
-- Super Admin bật / tắt trên Dashboard → Quản trị → "Thông báo bảo trì".
-- Trang học sinh đọc bảng này khi mở trang và mỗi phút một lần:
--   active = true  → hiện dòng thông báo (message)
--   block  = true  → (khi active) tạm khóa làm bài: học sinh chỉ thấy màn hình "Tạm dừng"
-- Chế độ xem trước của giáo viên (?preview=1) không bị khóa, để thầy cô thử bản sửa.

create table if not exists public.site_notice (
  id int primary key default 1 check (id = 1),          -- chỉ có một dòng
  active boolean not null default false,
  block boolean not null default true,
  message text not null default 'SpeakBoost đang được sửa lỗi. Các bạn tạm dừng làm bài, thầy cô sẽ báo khi xong nhé.',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
insert into public.site_notice (id) values (1) on conflict (id) do nothing;

alter table public.site_notice enable row level security;

-- Ai cũng đọc được (kể cả học sinh chưa đăng nhập / học thử): chỉ là một dòng thông báo công khai.
drop policy if exists site_notice_read on public.site_notice;
create policy site_notice_read on public.site_notice for select to anon, authenticated using (true);

-- Chỉ Super Admin được sửa.
drop policy if exists site_notice_write on public.site_notice;
create policy site_notice_write on public.site_notice for update to authenticated
  using (public.my_role() = 'super_admin') with check (public.my_role() = 'super_admin');

grant select on public.site_notice to anon, authenticated;
grant update (active, block, message, updated_at, updated_by) on public.site_notice to authenticated;

select * from public.site_notice;
