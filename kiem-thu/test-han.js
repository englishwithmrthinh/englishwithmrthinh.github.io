// Bảng lớp: nộp đúng hạn / muộn
const { taoMoiTruong } = require('./supa-mock');
const env = taoMoiTruong({ props: {} }); let ok = 0, fail = 0;
const kt = (t, d, x) => { if (d) ok++; else { fail++; console.log('SAI', t, JSON.stringify(x).slice(0, 400)); } };
env.chay('taoDuLieuMau()');
env.chay("sua_('CaiDat', doc_('CaiDat').filter(function(x){return x.khoa==='mat_khau_giao_vien'})[0]._dong, {gia_tri:'gv'})");
const t = env.goi('dangNhap', { vai: 'gv', mat_khau: 'gv' }).du_lieu.token;
kt('gio 18:00', env.chay("gioBatDau_('18:00')") === '18:00');
kt('gio 18h30', env.chay("gioBatDau_('18h30 - 20h')") === '18:30');
kt('gio 7h', env.chay("gioBatDau_('7h')") === '07:00');
kt('gio rong', env.chay("gioBatDau_('')") === '');
// mau-g2 hạn đã qua, mau-g1 hạn còn. Đặt hạn cố định để thử.
env.chay("var g=doc_('BaiGiao').filter(function(x){return x.ma_giao==='mau-g2'})[0]; sua_('BaiGiao', g._dong, {han_nop:'2026-12-10'})");
env.chay("doc_('KetQua').filter(function(x){return x.ma_giao==='mau-g2'}).forEach(function(r){ sua_('KetQua', r._dong, {thoi_diem:'2026-12-10T17:59:00'}) })");
let bl = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu;
let i = bl.bai.findIndex(b => b.ma_giao === 'mau-g2');
kt('han luc', bl.bai[i].han_luc === '2026-12-10T18:00:00', bl.bai[i]);
let o = bl.hang.find(h => h.ma_hs === 'mau-binh').o[i];
kt('dung han', o.dung_han === true && o.nop_luc === '2026-12-10T17:59:00', o);
env.chay("doc_('KetQua').filter(function(x){return x.ma_giao==='mau-g2'}).forEach(function(r){ sua_('KetQua', r._dong, {thoi_diem:'2026-12-10T20:00:00'}) })");
o = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu.hang.find(h => h.ma_hs === 'mau-binh').o[i];
kt('muon sau gio hoc', o.dung_han === false && o.muon_ngay === 0, o);
env.chay("doc_('KetQua').filter(function(x){return x.ma_giao==='mau-g2'}).forEach(function(r){ sua_('KetQua', r._dong, {thoi_diem:'2026-12-12T08:00:00'}) })");
o = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu.hang.find(h => h.ma_hs === 'mau-binh').o[i];
kt('muon 2 ngay', o.dung_han === false && o.muon_ngay === 2, o);
env.chay("sua_('BaiGiao', doc_('BaiGiao').filter(function(x){return x.ma_giao==='mau-g2'})[0]._dong, {han_nop:'2026-12-01'})");
let chua = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu.hang.map(h => h.o[i]).filter(x => x.trang_thai === 'qua_han');
kt('co em qua han', chua.length > 0, chua);
console.log('test-han:', ok, 'đúng,', fail, 'sai'); if (fail) process.exit(1);
