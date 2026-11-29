// Thông báo bảo trì do Super Admin bật trên Dashboard (bảng public.site_notice, xem supabase/06-site-notice.sql).
// Đọc thẳng qua REST bằng khóa công khai, không cần đăng nhập (học thử cũng thấy). Kiểm tra khi mở trang và mỗi phút.
// Lỗi mạng hoặc chưa tạo bảng: coi như không có thông báo (không bao giờ chặn học sinh vì lỗi đọc).
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const POLL_MS = 60000;
let current = null;   // { message, block } khi đang bật; null khi tắt
let timer = null;
const listeners = new Set();
const same = (a, b) => (a && b ? a.message === b.message && a.block === b.block : a === b);

export const get = () => current;

export async function check() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return current;
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(`${SUPABASE_URL}/rest/v1/site_notice?id=eq.1&select=active,block,message`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }, cache: 'no-store', signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return current;
    const row = (await r.json())[0];
    const next = row && row.active ? { message: row.message || '', block: Boolean(row.block) } : null;
    if (!same(next, current)) { current = next; for (const fn of listeners) { try { fn(current); } catch (_) { /* bỏ qua */ } } }
  } catch (_) { /* mất mạng: giữ trạng thái cũ */ }
  return current;
}

/** Theo dõi thay đổi: gọi fn(notice) mỗi khi thầy cô bật / tắt / sửa thông báo. */
export function watch(fn) {
  listeners.add(fn);
  if (!timer) {
    timer = setInterval(check, POLL_MS);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  }
}
