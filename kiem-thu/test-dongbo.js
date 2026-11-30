const { taoMoiTruong } = require('./supa-mock');
const env = taoMoiTruong(); let ok = 0, fail = 0;
const kt = (t, d, x) => { if (d) ok++; else { fail++; console.log('SAI', t, JSON.stringify(x).slice(0, 300)); } };
env.chay('taoDuLieuMau()');
env.chay("sua_('CaiDat', doc_('CaiDat').filter(function(x){return x.khoa==='mat_khau_giao_vien'})[0]._dong, {gia_tri:'gv'})");
const t = env.goi('dangNhap', { vai: 'gv', mat_khau: 'gv' }).du_lieu.token;
const K = 'k'.repeat(64);
kt('chua bat thi khong dang ky', !env.goi('dangKyDongBo', { khoa: K }).ok);
env.chay("luuCaiDat_('cho_dang_ky_dong_bo', '1')");
kt('dang ky', env.goi('dangKyDongBo', { khoa: K }).ok);
kt('khoa khac bi chan', !env.goi('dangKyDongBo', { khoa: 'x'.repeat(64) }).ok);
kt('ds khong co lop', env.goi('dsDongBo', { khoa: K }).du_lieu.length === 0);
kt('link sai', !env.goi('gvLuuLop', { token: t, ma_lop: 'mau-builder', ten_lop: 'Builder (mẫu)', sheet_nhat_ky: 'abc' }).ok);
kt('gan link', env.goi('gvLuuLop', { token: t, ma_lop: 'mau-builder', ten_lop: 'Builder (mẫu)', thu: '4,CN', sheet_nhat_ky: 'https://docs.google.com/spreadsheets/d/1PgHZ5QY2OWqUTPnFw-qicScfzj5thf7yLuNcU_q0anQ/edit#gid=0' }).ok);
let ds = env.goi('dsDongBo', { khoa: K }).du_lieu; kt('ds co lop', ds.length === 1 && ds[0].sheet_id === '1PgHZ5QY2OWqUTPnFw-qicScfzj5thf7yLuNcU_q0anQ', ds);
kt('sai khoa ds', !env.goi('dsDongBo', { khoa: 'sai' }).ok);
const buoi = [
  { so_buoi: 'Buổi 1', ngay: '11/11', noi_dung: 'Bài học: X\nBTVN 1: a\nBTVN 2: b', hang: [{ ten: 'An', diem_danh: 'Có mặt', btvn1: '✓ Đủ', btvn2: '◐ Thiếu', kt_dau_gio: '7,7', nhan_xet: 'Tốt' }, { ten: 'Bình', diem_danh: 'Đi muộn', muon_phut: '5' }, { ten: 'Người lạ', diem_danh: 'Có mặt' }] },
  { so_buoi: 'Buổi 2', ngay: '02/01', noi_dung: 'Bài học: Y', hang: [{ ten: 'an', diem_danh: 'Nghỉ có phép' }] }
];
let r = env.goi('dongBoNhatKy', { khoa: K, ma_lop: 'mau-builder', buoi }); kt('dong bo', r.ok && r.du_lieu.buoi === 2 && r.du_lieu.dong === 4, r);
let nk = env.goi('gvNhatKy', { token: t, ma_lop: 'mau-builder' }).du_lieu;
kt('2 buoi + sheet', nk.buoi.length === 2 && nk.sheet.includes('1PgHZ') && nk.lan_dong_bo, nk);
const b1 = nk.buoi.find(b => b.so_buoi === '1'); kt('ngay nam', b1.ngay.slice(5) === '11-11' && nk.buoi.find(b => b.so_buoi === '2').ngay > b1.ngay, nk.buoi);
let bb = env.goi('gvBuoi', { token: t, ma_buoi: b1.ma_buoi }).du_lieu;
const an = bb.hang.find(h => h.ma_hs === 'mau-an'); kt('khop ten An', an && an.btvn2 === '◐ Thiếu' && an.kt_dau_gio === '7,7', bb.hang);
kt('nguoi la van hien', bb.hang.some(h => h.ten === 'Người lạ'), bb.hang.map(h => h.ten));
kt('tu_sheet', bb.buoi.tu_sheet === true);
kt('khong sua tay', !env.goi('gvLuuNhatKy', { token: t, ma_buoi: b1.ma_buoi, hang: [{ ma_hs: 'mau-an', diem_danh: 'x' }] }).ok);
kt('khong them buoi', !env.goi('gvLuuBuoi', { token: t, ma_lop: 'mau-builder', ngay: '2026-12-20' }).ok);
r = env.goi('dongBoNhatKy', { khoa: K, ma_lop: 'mau-builder', buoi: buoi.slice(0, 1) }); kt('dong bo lai thay het', env.db.Buoi.filter(b => b.ma_lop === 'mau-builder').length === 1 && env.db.NhatKy.length === 3, env.db.NhatKy.length);
kt('lop khac sua tay duoc', env.goi('gvLuuBuoi', { token: t, ma_lop: 'mau-ielts', ngay: '2026-12-20' }).ok);
console.log(`Đúng ${ok}, sai ${fail}`);
const env2 = require('./supa-mock').taoMoiTruong(); env2.chay('taoDuLieuMau()'); env2.chay("luuCaiDat_('cho_dang_ky_dong_bo','1')"); env2.goi('dangKyDongBo', { khoa: K });
let ld = env2.goi('lopDongBo', { khoa: K, ma_lop: 'mau-builder' }); console.log('lopDongBo', ld.ok, ld.du_lieu && ld.du_lieu.hoc_sinh.length, ld.du_lieu && ld.du_lieu.hoc_sinh[0]);
console.log('gan', env2.goi('ganSheetDongBo', { khoa: K, ma_lop: 'mau-builder', sheet_id: '1PgHZ5QY2OWqUTPnFw-qicScfzj5thf7yLuNcU_q0anQ' }).ok, env2.goi('dsDongBo', { khoa: K }).du_lieu.length, 'sai khoa:', env2.goi('lopDongBo', { khoa: 'x', ma_lop: 'mau-builder' }).ok);
