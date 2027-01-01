// Edge Function "api": cổng API của web BTVN Mr Thinh.
// Web gửi POST (text/plain, JSON) như với Apps Script cũ; hàm nạp dữ liệu từ Postgres qua PostgREST bằng khoá service
// (Supabase tự cấp trong biến môi trường), chạy nghiệp vụ trong may.js rồi ghi lại.
import { createHmac, randomUUID } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { taoMay } from './may.js';
import { taoKhoaDay, guiDay, diaChiDung } from './day.js';

const URL_DB = Deno.env.get('SUPABASE_URL') + '/rest/v1/';
const KHO_ANH = Deno.env.get('SUPABASE_URL') + '/storage/v1/';
const KHOA = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const DAU = { apikey: KHOA, Authorization: 'Bearer ' + KHOA, 'Content-Type': 'application/json' };
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey' };

async function hoi(duong: string, tuyChon: RequestInit = {}) {
  const r = await fetch(URL_DB + duong, { ...tuyChon, headers: { ...DAU, ...(tuyChon.headers || {}) } });
  if (!r.ok) throw new Error('CSDL ' + r.status + ': ' + (await r.text()).slice(0, 300));
  return r;
}
async function docBang(ten: string) {
  const ds: Record<string, unknown>[] = [];
  for (let tu = 0; ; tu += 1000) { // PostgREST trả tối đa 1000 dòng mỗi lần
    const r = await hoi(encodeURIComponent(ten) + '?select=*&order=id&limit=1000&offset=' + tu);
    const p = await r.json(); ds.push(...p);
    if (p.length < 1000) return ds;
  }
}

let biMat: Record<string, string> | null = null, biMatLuc = 0;
async function napBiMat() {
  if (biMat && Date.now() - biMatLuc < 60_000) return biMat;
  const r = await hoi('BiMat?select=khoa,gia_tri');
  biMat = Object.fromEntries((await r.json()).map((x: { khoa: string; gia_tri: string }) => [x.khoa, x.gia_tri]));
  biMatLuc = Date.now();
  return biMat!;
}

// Khoá thông báo đẩy: lần đầu dùng thì tự tạo, cất trong bảng BiMat (không lộ ra ngoài máy chủ)
async function khoaDay(bm: Record<string, string>) {
  if (bm.KHOA_DAY) return bm.KHOA_DAY;
  await hoi('BiMat?on_conflict=khoa', { method: 'POST', body: JSON.stringify([{ khoa: 'KHOA_DAY', gia_tri: await taoKhoaDay() }]), headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' } });
  const r = await hoi('BiMat?select=gia_tri&khoa=eq.KHOA_DAY');
  bm.KHOA_DAY = (await r.json())[0].gia_tri;
  return bm.KHOA_DAY;
}

function taoNen(bm: Record<string, string>) {
  return {
    nap: async (ds: string[]) => Object.fromEntries(await Promise.all(ds.map(async (t) => [t, await docBang(t)]))),
    ghi: async (thayDoi: { loai: string; ten: string; hang?: object; id?: number; doi?: object }[]) => {
      // Xoá trước (gom theo bảng), rồi thêm (gom theo bảng), rồi sửa từng dòng
      const xoa: Record<string, number[]> = {}, them: Record<string, object[]> = {};
      thayDoi.filter((g) => g.loai === 'xoa').forEach((g) => (xoa[g.ten] = xoa[g.ten] || []).push(g.id!));
      for (const t of Object.keys(xoa)) for (let i = 0; i < xoa[t].length; i += 200) await hoi(encodeURIComponent(t) + '?id=in.(' + xoa[t].slice(i, i + 200).join(',') + ')', { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      thayDoi.filter((g) => g.loai === 'them').forEach((g) => (them[g.ten] = them[g.ten] || []).push(g.hang!));
      for (const t of Object.keys(them)) await hoi(encodeURIComponent(t), { method: 'POST', body: JSON.stringify(them[t]), headers: { Prefer: 'return=minimal' } });
      for (const g of thayDoi.filter((g) => g.loai === 'sua')) await hoi(encodeURIComponent(g.ten) + '?id=eq.' + g.id, { method: 'PATCH', body: JSON.stringify(g.doi), headers: { Prefer: 'return=minimal' } });
    },
    // Ảnh bài nộp: kho riêng tư "bai-nop", xem bằng link có hạn 1 giờ
    luuAnh: async (duong: string, b64: string, loai: string) => {
      const r = await fetch(KHO_ANH + 'object/bai-nop/' + duong, { method: 'POST', headers: { apikey: KHOA, Authorization: 'Bearer ' + KHOA, 'Content-Type': loai, 'x-upsert': 'true' }, body: Buffer.from(b64, 'base64') });
      if (!r.ok) throw new Error('Chưa lưu được ảnh (' + r.status + ')');
    },
    linkAnh: async (ds: string[]) => {
      if (!ds.length) return [];
      const r = await fetch(KHO_ANH + 'object/sign/bai-nop', { method: 'POST', headers: DAU, body: JSON.stringify({ expiresIn: 3600, paths: ds }) });
      if (!r.ok) return [];
      return (await r.json()).filter((x: { signedURL?: string }) => x.signedURL).map((x: { signedURL: string }) => KHO_ANH.replace(/\/$/, '') + x.signedURL);
    },
    xoaAnh: async (ds: string[]) => { await fetch(KHO_ANH + 'object/bai-nop', { method: 'DELETE', headers: DAU, body: JSON.stringify({ prefixes: ds }) }); },
    bien: (k: string) => Deno.env.get(k) || bm[k] || '',
    hmac: (s: string, k: string) => createHmac('sha256', k).update(s, 'utf8').digest('base64url'),
    b64: (s: string) => Buffer.from(s, 'utf8').toString('base64url'),
    b64giai: (s: string) => Buffer.from(s, 'base64url').toString('utf8'),
    b64utf8: (s: string) => Buffer.from(s, 'utf8').toString('base64'),
    uuid: () => randomUUID(),
    khoaDay: async () => JSON.parse(await khoaDay(bm)).cong,
    diaChiDay: (u: string) => diaChiDung(u),
    day: async (dk: { endpoint: string; p256dh: string; auth: string }, noiDung: object) => guiDay(dk, noiDung, await khoaDay(bm), 'https://englishwithmrthinh.github.io'),
    fetch: (u: string, o?: RequestInit) => fetch(u, o),
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  let kq;
  try {
    const yc = req.method === 'POST' ? JSON.parse((await req.text()) || '{}') : { hanh_dong: 'kiemTra' };
    if (yc.hanh_dong === 'kiemTra') kq = { ok: true, du_lieu: 'API Mr Thinh đang chạy' };
    else kq = await taoMay(taoNen(await napBiMat())).xuLy(yc);
  } catch (e) {
    kq = { ok: false, loi: 'Lỗi máy chủ: ' + (e as Error).message };
  }
  return new Response(JSON.stringify(kq), { headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } });
});
