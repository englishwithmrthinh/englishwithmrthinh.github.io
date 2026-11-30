const { taoMoiTruong } = require('./supa-mock');
const env = taoMoiTruong(); let ok = 0, fail = 0;
const kt = (t, d, x) => { if (d) ok++; else { fail++; console.log('SAI', t, JSON.stringify(x).slice(0, 400)); } };
env.chay('taoDuLieuMau()');
env.chay("sua_('CaiDat', doc_('CaiDat').filter(function(x){return x.khoa==='mat_khau_giao_vien'})[0]._dong, {gia_tri:'gv'})");
const t = env.goi('dangNhap', { vai: 'gv', mat_khau: 'gv' }).du_lieu.token;
const hom = env.chay('homNay_()'), TH = hom.slice(0, 7);
// soDiem_
kt('soDiem', env.chay("[soDiem_('8,5'), soDiem_('10/12 = 8,3đ'), soDiem_('10/12'), soDiem_('7', 10), soDiem_('15', 20), soDiem_('')].join('|')") === '8.5|8.3|8.3|7|7.5|', env.chay("[soDiem_('8,5'), soDiem_('10/12 = 8,3đ'), soDiem_('10/12'), soDiem_('7', 10), soDiem_('15', 20), soDiem_('')].join('|')"));
// kiểm tra
let r = env.goi('gvLuuKiemTra', { token: t, ma_lop: 'mau-builder', ten: 'Test Unit 3', ngay: hom, diem_toi_da: 20 }); kt('tao kt', r.ok, r);
const mk = r.du_lieu.ma_kt;
kt('kt sai ngay', !env.goi('gvLuuKiemTra', { token: t, ma_lop: 'mau-builder', ten: 'x', ngay: '' }).ok);
kt('diem qua max', !env.goi('gvLuuDiem', { token: t, ma_kt: mk, hang: [{ ma_hs: 'mau-an', diem: '25' }] }).ok);
r = env.goi('gvLuuDiem', { token: t, ma_kt: mk, hang: [{ ma_hs: 'mau-an', diem: '18', nhan_xet: 'Tốt' }, { ma_hs: 'mau-binh', diem: '12,5' }] }); kt('luu diem', r.ok, r);
r = env.goi('gvBangDiem', { token: t, ma_kt: mk }).du_lieu; kt('bang diem', r.hang.find(h => h.ma_hs === 'mau-an').diem10 === 9 && r.hang.find(h => h.ma_hs === 'mau-binh').diem10 === 6.3 && r.hang.length === 3, r);
r = env.goi('gvKiemTra', { token: t, ma_lop: 'mau-builder' }).du_lieu; kt('ds kt', r[0].so_diem === 2 && r[0].tb10 === 7.7, r);
// KT đầu giờ trong nhật ký
const mb = env.goi('gvLuuBuoi', { token: t, ma_lop: 'mau-builder', ngay: hom, noi_dung: 'BTVN 1: a\nBTVN 2: b' }).du_lieu.ma_buoi;
env.goi('gvLuuNhatKy', { token: t, ma_buoi: mb, hang: [{ ma_hs: 'mau-an', diem_danh: 'Có mặt', btvn1: '✓ Đủ', btvn2: '◐ Thiếu', kt_dau_gio: '10/12 = 8,3đ', nhan_xet: 'Hăng hái' }, { ma_hs: 'mau-binh', diem_danh: 'Nghỉ có phép' }] });
const tAn = env.goi('dangNhap', { vai: 'hs', lop: 'mau-builder', ten: '0101', mat_khau: '0101' }).du_lieu.token;
let kq = env.goi('hsKetQua', { token: tAn, thang: TH }).du_lieu.find(x => x.ma_lop === 'mau-builder');
kt('kt trong ket qua', kq.kt.ds.length === 2 && kq.kt.tb === 8.7 && kq.kt.tb_lop != null && kq.chuyen_can.co_mat === 1, kq.kt);
// phụ huynh
const tPh = env.goi('dangNhap', { vai: 'ph', ten: '0900000001', mat_khau: '1234' }).du_lieu.token;
let lh = env.goi('phLichHoc', { token: tPh }).du_lieu; const an = lh.con.find(c => c.ma_hs === 'mau-an');
const b0 = an.lop.find(l => l.ma_lop === 'mau-builder').buoi[0]; kt('ph lich hoc', b0 && b0.diem_danh === 'Có mặt' && b0.pt_btvn === 75 && b0.btvn.length === 2 && b0.nhan_xet === 'Hăng hái', b0);
kt('ph chua co bao cao', env.goi('phBaoCao', { token: tPh }).du_lieu.con.every(c => !c.bao_cao.length));
// báo cáo
r = env.goi('gvBaoCao', { token: t, ma_lop: 'mau-builder', thang: TH }).du_lieu; kt('gv bao cao', r.hang.length === 3 && r.hang.find(h => h.ma_hs === 'mau-an').nhan_xet_buoi.length === 1, r.hang[0]);
kt('luu nhap', env.goi('gvLuuBaoCao', { token: t, ma_lop: 'mau-builder', thang: TH, hang: [{ ma_hs: 'mau-an', diem_sang: 'Làm bài đầy đủ', can_co: 'Nghe', loi_nhan: 'Cố lên' }] }).ok);
kt('nhap chua hien ph', env.goi('phBaoCao', { token: tPh }).du_lieu.con.find(c => c.ma_hs === 'mau-an').bao_cao.length === 0);
env.goi('gvLuuBaoCao', { token: t, ma_lop: 'mau-builder', thang: TH, hang: [{ ma_hs: 'mau-an', gui: true }] });
kt('ph trang chu co bao cao', env.goi('phTrangChu', { token: tPh }).du_lieu.con.find(c => c.ma_hs === 'mau-an').bao_cao.length === 1);
let pb = env.goi('phBaoCao', { token: tPh }).du_lieu.con.find(c => c.ma_hs === 'mau-an').bao_cao; kt('ph thay bao cao', pb.length === 1 && pb[0].diem_sang === 'Làm bài đầy đủ' && pb[0].ket_qua.kt.tb === 8.7, pb[0]);
// câu sai
const tCh = env.goi('dangNhap', { vai: 'hs', lop: 'mau-builder', ten: '0303', mat_khau: '0303' }).du_lieu.token;
const cauMau = (dungC1) => [{ ma: 'c1', de: 'She ___ to school.', dang: 'trac_nghiem', lua_chon: ['A. go', 'B. goes'], dap_an_dung: 'B', em_tra_loi: dungC1 ? 'B' : 'A', dung: dungC1, kien_thuc: 'Present simple' }, { ma: 'c2', de: 'They ___ happy.', dang: 'trac_nghiem', lua_chon: ['A. is', 'B. are'], dap_an_dung: 'B', em_tra_loi: 'B', dung: true }];
env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 1, diem_toi_da: 2, cau: cauMau(false) } });
env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 2, diem_toi_da: 2, cau: cauMau(true) } });
env.goi('nopKetQua', { token: tCh, ma_giao: 'mau-g1', ket_qua: { diem: 1, diem_toi_da: 2, cau: cauMau(false) } });
r = env.goi('gvCauSai', { token: t, ma_lop: 'mau-builder', ma_giao: ['mau-g1'] }); kt('cau sai ok', r.ok, r);
const c1 = r.du_lieu.cau.find(c => c.ma_cau === 'c1'); kt('c1 0% luot dau', c1 && c1.pt_dung < 50 && c1.hay_nham[0].tra_loi === 'A' && c1.lua_chon.length === 2 && c1.em_sai.length >= 2, c1);
kt('ds bai co pt', r.du_lieu.bai.find(b => b.ma_giao === 'mau-g1').pt_dung != null, r.du_lieu.bai);
kt('xoa kt', env.goi('gvXoaKiemTra', { token: t, ma_kt: mk }).ok && !env.db.DiemKT.length);
kt('hs khong goi gv', !env.goi('gvKiemTra', { token: tAn, ma_lop: 'mau-builder' }).ok);
// tài liệu ôn tập (trang không có bài): không tính vào kết quả tháng
const soBaiTruoc = env.goi('hsKetQua', { token: tAn, thang: TH }).du_lieu.find(x => x.ma_lop === 'mau-builder').so_bai;
kt('trang thuong van can bai', !env.goi('gvGiaoTrang', { token: t, ma_lop: 'mau-builder', ten_bai: 'x', noi_dung: '<p>a</p>', bai: [] }).ok);
kt('tai lieu rong bi chan', !env.goi('gvGiaoTrang', { token: t, ma_lop: 'mau-builder', ten_bai: 'x', noi_dung: '', bai: [], tai_lieu: true }).ok);
r = env.goi('gvGiaoTrang', { token: t, ma_lop: 'mau-builder', ten_bai: 'Review Unit 2', noi_dung: '<p><a href="https://vd.com">Ôn tập</a></p>', bai: [{ ten_bai: 'lén', link: 'https://x.com' }], tai_lieu: true }); kt('giao tai lieu', r.ok && r.du_lieu.bai.length === 0, r);
const mtl = r.du_lieu.ma_giao;
kt('tai lieu khong tinh', env.goi('hsKetQua', { token: tAn, thang: TH }).du_lieu.find(x => x.ma_lop === 'mau-builder').so_bai === soBaiTruoc);
const tc = env.goi('hsTrangChu', { token: tAn }).du_lieu.lop.find(l => l.ma_lop === 'mau-builder').trang.find(x => x.ma_giao === mtl);
kt('hs thay tai lieu', tc && tc.tai_lieu === true && tc.so_bai === 0, tc);
kt('mo trang tai lieu', env.goi('hsTrang', { token: tAn, ma_giao: mtl }).du_lieu.bai.length === 0);
console.log(`Đúng ${ok}, sai ${fail}`);
