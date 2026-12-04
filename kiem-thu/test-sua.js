// Sửa bài đã giao, thầy nhập điểm, tải tệp đi kèm bài
const { taoMoiTruong } = require('./supa-mock');
const env = taoMoiTruong({ props: { GITHUB_TOKEN: 'x', GITHUB_KHO: 'a/b', WEB_GOC: 'https://web.test' } }); let ok = 0, fail = 0;
const kt = (t, d, x) => { if (d) ok++; else { fail++; console.log('SAI', t, JSON.stringify(x).slice(0, 400)); } };
env.chay('taoDuLieuMau()');
env.chay("sua_('CaiDat', doc_('CaiDat').filter(function(x){return x.khoa==='mat_khau_giao_vien'})[0]._dong, {gia_tri:'gv'})");
env.chay("prop_ = function (k) { return ({GITHUB_TOKEN:'x',GITHUB_KHO:'a/b',WEB_GOC:'https://web.test'})[k] || nen.bien(k) || MAC_DINH[k] || ''; }");
const t = env.goi('dangNhap', { vai: 'gv', mat_khau: 'gv' }).du_lieu.token;
const tAn = env.goi('dangNhap', { vai: 'hs', lop: 'mau-builder', ten: '0101', mat_khau: '0101' }).du_lieu.token;
const hom = env.chay('homNay_()');
const CHUAN = '<!-- CHUẨN BÀI MR THINH v1 --><script>window.guiKetQua=function(){};guiKetQua({});parent.postMessage({loai:"mrthinh-ket-qua"},"*")</script>';
// --- sửa bài thường ---
let r = env.goi('gvSuaBai', { token: t, ma_giao: 'mau-g2', ten_bai: 'Tên mới', han_nop: hom, nhan: 'Đề kiểm tra', loi_dan: 'Dặn mới' }); kt('sua bai', r.ok, r);
r = env.goi('gvChiTietBai', { token: t, ma_giao: 'mau-g2' }).du_lieu; kt('chi tiet', r.ten_bai === 'Tên mới' && r.han_nop === hom && r.nhan === 'Đề kiểm tra' && r.loi_dan === 'Dặn mới' && r.bai_web, r);
kt('sua ten rong', !env.goi('gvSuaBai', { token: t, ma_giao: 'mau-g2', ten_bai: ' ' }).ok);
// đổi link sang link ngoài -> danh_dau
r = env.goi('gvGiaoBai', { token: t, ma_lop: 'mau-builder', ten_bai: 'Link ngoài', link: 'https://docs.google.com/x', ngay_buoi: hom }).du_lieu;
env.goi('gvSuaBai', { token: t, ma_giao: r.ma_giao, link: 'https://web.test/bai/abc/' });
kt('doi link web', env.goi('gvChiTietBai', { token: t, ma_giao: r.ma_giao }).du_lieu.cach_cham === 'web');
// thay file
r = env.goi('gvSuaBai', { token: t, ma_giao: 'mau-g2', file_html: CHUAN + 'moi' }); kt('thay file', r.ok && env.github['bai/bai-mau/index.html'].endsWith('moi'), r);
// --- trang: thêm, bỏ bài con ---
const tr = env.goi('gvGiaoTrang', { token: t, ma_lop: 'mau-builder', ten_bai: 'Trang 1', ngay_buoi: hom, noi_dung: '<p>A</p><span data-bai="tam1"></span><span data-bai="tam2"></span>', bai: [{ tam: 'tam1', ten_bai: 'B1', link: 'https://x.test/1' }, { tam: 'tam2', ten_bai: 'B2', link: 'https://x.test/2' }] }).du_lieu;
const [c1, c2] = tr.bai.map(b => b.ma_giao);
r = env.goi('gvChiTietBai', { token: t, ma_giao: tr.ma_giao }).du_lieu; kt('chi tiet trang', r.la_trang && r.bai.length === 2 && r.noi_dung.includes(c1), r);
r = env.goi('gvSuaBai', { token: t, ma_giao: tr.ma_giao, ten_bai: 'Trang 1 sửa', ngay_buoi: hom, han_nop: hom, noi_dung: '<p>B</p><span data-bai="' + c1 + '"></span><span data-bai="tamX"></span>', bai: [{ tam: 'tamX', ten_bai: 'B3', link: 'https://x.test/3' }] });
kt('sua trang', r.ok && r.du_lieu.them === 1 && r.du_lieu.bo === 1, r);
r = env.goi('gvChiTietBai', { token: t, ma_giao: tr.ma_giao }).du_lieu;
kt('trang sau sua', r.ten_bai === 'Trang 1 sửa' && r.bai.length === 2 && r.bai.every(b => b.han_nop === hom) && !r.bai.some(b => b.ma_giao === c2) && r.bai.some(b => b.ten_bai === 'B3' && r.noi_dung.includes(b.ma_giao)), r);
// --- thầy nhập điểm ---
env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 9, diem_toi_da: 10 } });
r = env.goi('gvNhapDiem', { token: t, ma_giao: 'mau-g1', ma_hs: 'mau-an', diem: 6, diem_toi_da: 10, phan_tram: 60, ghi_chu: 'làm trên giấy' }); kt('nhap diem', r.ok && r.du_lieu.phan_tram === 60, r);
let bl = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu;
let i1 = bl.bai.findIndex(b => b.ma_giao === 'mau-g1'), oAn = bl.hang.find(h => h.ma_hs === 'mau-an').o[i1];
kt('bang lop thay diem', oAn.phan_tram_cao === 60 && oAn.thay_nhap && oAn.luot === 1 && oAn.ghi_chu_thay === 'làm trên giấy', oAn);
let hs = env.goi('hsTrangChu', { token: tAn }).du_lieu; let bg1 = hs.lop.find(l => l.ma_lop === 'mau-builder').bai.find(b => b.ma_giao === 'mau-g1');
kt('hs thay diem thay', bg1.diem_cao === 60, bg1);
kt('nop tiep luot 2', env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 10, diem_toi_da: 10 } }).du_lieu.luot === 2);
r = env.goi('gvNhapDiem', { token: t, ma_giao: 'mau-g1', ma_hs: 'mau-an', phan_tram: 70 }); // thay điểm thầy cũ
kt('chi 1 dong thay', env.db.KetQua.filter(x => x.nguon === 'gv').length === 1);
env.goi('gvNhapDiem', { token: t, ma_giao: 'mau-g1', ma_hs: 'mau-an', xoa: true });
bl = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu; oAn = bl.hang.find(h => h.ma_hs === 'mau-an').o[i1];
kt('xoa diem thay', !oAn.thay_nhap && oAn.phan_tram_cao === 100, oAn);
// em chưa làm, thầy đánh dấu đã làm không điểm
env.goi('gvNhapDiem', { token: t, ma_giao: 'mau-g1', ma_hs: 'mau-binh', phan_tram: '' });
bl = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu; let oB = bl.hang.find(h => h.ma_hs === 'mau-binh').o[i1];
kt('danh dau da lam', oB.trang_thai === 'da_lam' && oB.thay_nhap && oB.phan_tram_cao == null, oB);
kt('diem sai', !env.goi('gvNhapDiem', { token: t, ma_giao: 'mau-g1', ma_hs: 'mau-binh', diem: 12, diem_toi_da: 10, phan_tram: 120 }).ok);
// hsBai không hiện dòng thầy
env.goi('gvNhapDiem', { token: t, ma_giao: 'mau-g1', ma_hs: 'mau-an', phan_tram: 50 });
r = env.goi('hsBai', { token: tAn, ma_giao: 'mau-g1' }).du_lieu; kt('hsBai', r.luot.length === 2 && r.diem_thay.phan_tram === 50, r);
// --- tải tệp ---
r = env.goi('gvTaiTep', { token: t, ma_bai: 'Bai Moi', ten: '1-abc.mp4', b64: Buffer.from('video').toString('base64'), dau: true }); kt('tai tep', r.ok && env.github['bai/bai-moi/tep/1-abc.mp4'] === 'video', r);
kt('tep ten sai', !env.goi('gvTaiTep', { token: t, ma_bai: 'x', ten: '../a.mp4', b64: 'AAAA' }).ok);
kt('tep trung bai', !env.goi('gvTaiTep', { token: t, ma_bai: 'bai-mau', ten: '1-a.mp4', b64: 'AAAA', dau: true }).ok);
kt('tep ghi de', env.goi('gvTaiTep', { token: t, ma_bai: 'bai-mau', ten: '1-a.mp4', b64: 'AAAA', dau: true, ghi_de: true }).ok);
// --- tiến độ làm dở (Chuẩn bài v2) ---
r = env.goi('hsLuuTienDo', { token: tAn, ma_giao: 'mau-g1', du_lieu: '{"dap_an":{"c1":"A"}}', bat_dau: 123, da_lam_giay: 40, roi_tab: 0 }); kt('luu tien do', r.ok, r);
env.goi('hsLuuTienDo', { token: tAn, ma_giao: 'mau-g1', du_lieu: '{"dap_an":{"c1":"B"}}', da_lam_giay: 50 });
kt('1 dong tien do', env.db.TienDo.filter(x => x.ma_hs === 'mau-an').length === 1);
r = env.goi('hsBai', { token: tAn, ma_giao: 'mau-g1' }).du_lieu; kt('hsBai co tien do', r.tien_do && r.tien_do.du_lieu.includes('"B"') && r.tien_do.da_lam_giay === 50, r.tien_do);
kt('tien do qua lon', !env.goi('hsLuuTienDo', { token: tAn, ma_giao: 'mau-g1', du_lieu: 'x'.repeat(150001) }).ok);
kt('tien do bai la', !env.goi('hsLuuTienDo', { token: tAn, ma_giao: 'khong-co', du_lieu: '{}' }).ok);
env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 5, diem_toi_da: 10, kieu: 'kiem_tra', roi_tab: 3 } });
kt('nop xoa tien do', !env.db.TienDo.some(x => x.ma_hs === 'mau-an' && x.ma_giao === 'mau-g1'));
bl = env.goi('gvBangLop', { token: t, ma_lop: 'mau-builder' }).du_lieu; oAn = bl.hang.find(h => h.ma_hs === 'mau-an').o[bl.bai.findIndex(b => b.ma_giao === 'mau-g1')];
kt('roi tab', oAn.roi_tab === 3, oAn);
env.goi('hsLuuTienDo', { token: tAn, ma_giao: 'mau-g1', du_lieu: '{}' });
env.goi('hsXoaTienDo', { token: tAn, ma_giao: 'mau-g1' }); kt('xoa tien do', !env.db.TienDo.some(x => x.ma_hs === 'mau-an'));
// --- cờ gửi ảnh ---
r = env.goi('gvGiaoBai', { token: t, ma_lop: 'mau-builder', ten_bai: 'Không cần ảnh', link: 'https://x.test/k', nop_anh: 'khong' }).du_lieu;
kt('nop_anh khong', r.nop_anh === 'khong', r);
env.goi('gvSuaBai', { token: t, ma_giao: r.ma_giao, nop_anh: '' });
kt('sua nop_anh', env.goi('gvChiTietBai', { token: t, ma_giao: r.ma_giao }).du_lieu.nop_anh === '');
kt('chuan v2 qua kiem', env.goi('gvGiaoBai', { token: t, ma_lop: 'mau-builder', ten_bai: 'v2', file_html: require('fs').readFileSync(__dirname + '/../bai/bai-mau/index.html', 'utf8'), ma_bai: 'bai-v2' }).ok);
console.log('Đúng ' + ok + ', sai ' + fail);
