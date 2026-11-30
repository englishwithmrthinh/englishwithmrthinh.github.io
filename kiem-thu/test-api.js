const { taoMoiTruong } = require('./supa-mock');
const A = '/home/claude/englishwithmrthinh.github.io/apps-script/';
const env = taoMoiTruong();
let ok = 0, fail = 0;
function homNay2() { return env.chay('homNay_()'); }
function kt(ten, dk, chiTiet) { if (dk) { ok++; } else { fail++; console.log('SAI:', ten, chiTiet !== undefined ? JSON.stringify(chiTiet).slice(0, 400) : ''); } }
console.log(env.chay('taoDuLieuMau()'));
env.chay("sua_('CaiDat', doc_('CaiDat').filter(function(x){return x.khoa==='mat_khau_giao_vien'})[0]._dong, {gia_tri:'gv123'})");

// đăng nhập
let r = env.goi('dangNhap', { vai: 'hs', lop: ' MAU-BUILDER', ten: '0101', mat_khau: '0101' });
kt('hs dang nhap', r.ok && r.du_lieu.token, r);
const tAn = r.du_lieu.token;
kt('sai mk', !env.goi('dangNhap', { vai: 'hs', ten: '0101', mat_khau: 'x' }).ok);
const tPh = env.goi('dangNhap', { vai: 'ph', ten: '090 000 0001', mat_khau: '1234' }).du_lieu.token;
kt('ph dang nhap', !!tPh);
const tGv = env.goi('dangNhap', { vai: 'gv', mat_khau: 'gv123' }).du_lieu.token;
kt('gv dang nhap', !!tGv);
kt('token gia', !env.goi('hsTrangChu', { token: tAn.slice(0, -2) + 'xx' }).ok);
kt('sai vai', !env.goi('gvTongQuan', { token: tAn }).ok);

// trang hs
r = env.goi('hsTrangChu', { token: tAn });
kt('hsTrangChu ok', r.ok, r);
const tc = r.du_lieu;
const builder = tc.lop.find(l => l.ma_lop === 'mau-builder');
kt('An co 2 lop', tc.lop.length === 2, tc.lop.map(l => l.ma_lop));
kt('Builder can lam 2', builder.can_lam === 2, builder);
kt('qua han 1', builder.qua_han === 1, builder);
kt('ielts khong co bai', tc.lop.find(l => l.ma_lop === 'mau-ielts').can_lam === 0);
kt('bo tro 1', tc.bo_tro.length === 1 && tc.bo_tro_can_lam === 1, tc.bo_tro);

// nop bai
r = env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 5, diem_toi_da: 6, thoi_gian_giay: 100, cau: [{ ma: 'c1', de: 'x', dang: 'trac_nghiem', dap_an_dung: 'B', em_tra_loi: 'A', dung: false }, { ma: 'c2', de: 'y', dap_an_dung: 'C', em_tra_loi: 'C', dung: true }] } });
kt('nop luot 1', r.ok && r.du_lieu.luot === 1 && r.du_lieu.phan_tram === 83, r);
r = env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 6, diem_toi_da: 6, cau: [] } });
kt('nop luot 2', r.du_lieu.luot === 2, r);
kt('KetQuaCau 2 dong', env.sheets.KetQuaCau._data.length === 3);
kt('nop bai khong phai cua em', !env.goi('nopKetQua', { token: env.goi('dangNhap', { vai: 'hs', ten: '0202', mat_khau: '0202' }).du_lieu.token, ma_giao: 'mau-g3', ket_qua: { diem: 1, diem_toi_da: 2 } }).ok);
kt('ket qua sai', !env.goi('nopKetQua', { token: tAn, ma_giao: 'mau-g1', ket_qua: { diem: 1, diem_toi_da: 0 } }).ok);
r = env.goi('hsBai', { token: tAn, ma_giao: 'mau-g1' });
kt('hsBai 2 luot', r.du_lieu.luot.length === 2, r);
tc2 = env.goi('hsTrangChu', { token: tAn }).du_lieu;
kt('can lam con 1', tc2.lop.find(l => l.ma_lop === 'mau-builder').can_lam === 1);

// ket qua thang (lấy tháng của hôm qua, vì bài mẫu là buổi hôm qua)
const HQ = env.chay("dinhNgay_(new Date(Date.now() - 864e5))"), TH = HQ.slice(0, 7);
r = env.goi('hsKetQua', { token: tAn, thang: TH });
const kqb = r.du_lieu.find(x => x.ma_lop === 'mau-builder');
kt('kq thang', kqb && kqb.da_lam === 1 && kqb.chua_lam === 1 && kqb.tb === 100, r.du_lieu);

// gv
r = env.goi('gvTongQuan', { token: tGv });
kt('gvTongQuan', r.ok && r.du_lieu.lop.length === 2, r);
const gb = r.du_lieu.lop.find(l => l.ma_lop === 'mau-builder');
kt('tong quan builder', gb.si_so === 3 && gb.du === 2 && gb.chua_lam.length === 1 && gb.chua_lam[0].ma_giao.length === 1, gb);
r = env.goi('gvBangLop', { token: tGv, ma_lop: 'mau-builder' });
kt('bang lop', r.ok && r.du_lieu.hang.length === 3, r);
// bo bai
r = env.goi('gvBoBai', { token: tGv, ma_giao: 'mau-g2', ma_hs: 'mau-an' });
kt('bo bai', r.ok);
tc3 = env.goi('hsTrangChu', { token: tAn }).du_lieu;
kt('bo bai -> can lam 0', tc3.lop.find(l => l.ma_lop === 'mau-builder').can_lam === 0, tc3.lop);
kt('bai bo khong mo duoc', !env.goi('hsBai', { token: tAn, ma_giao: 'mau-g2' }).ok);
env.goi('gvHoanBoBai', { token: tGv, ma_giao: 'mau-g2', ma_hs: 'mau-an' });
kt('hoan bo bai', env.goi('hsTrangChu', { token: tAn }).du_lieu.lop.find(l => l.ma_lop === 'mau-builder').can_lam === 1);

// giao bai bang link
r = env.goi('gvGiaoBai', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'Bài link cũ', link: 'https://gb9-x.netlify.app/', ngay_buoi: '2026-11-29' });
kt('giao link', r.ok && r.du_lieu.han_nop === '2026-12-02', r);
r = env.goi('gvKiemTrung', { token: tGv, link: 'https://GB9-x.netlify.app?a=1' });
kt('kiem trung link', r.du_lieu.trung_link.length === 1, r);
// giao bai bang file: chua co token
const html = require('fs').readFileSync('/home/claude/web-start/bai/bai-mau/index.html', 'utf8');
r = env.goi('gvGiaoBai', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'File', file_html: html, ma_bai: 'gs9-test' });
kt('file thieu github -> loi', !r.ok && /GitHub/.test(r.loi), r);
env.props.GITHUB_TOKEN = 'fake';
r = env.goi('gvGiaoBai', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'File', file_html: html, ma_bai: 'GS9 Test!' });
kt('file len github', r.ok && r.du_lieu.link === 'https://englishwithmrthinh.github.io/bai/gs9-test/' && env.github['bai/gs9-test/index.html'] === html, r);
r = env.goi('gvGiaoBai', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'File', file_html: html, ma_bai: 'gs9-test' });
kt('trung ma bai -> loi', !r.ok, r);
r = env.goi('gvGiaoBai', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'File', file_html: '<html>bai cu</html>', ma_bai: 'x' });
kt('file khong chuan -> loi', !r.ok && /Chuẩn bài/.test(r.loi), r);
r = env.goi('gvKho', { token: tGv, ma_lop: 'mau-builder' });
kt('kho', r.ok && r.du_lieu.length >= 4, r);
r = env.goi('gvXoaBai', { token: tGv, ma_giao: r.du_lieu[0].ma_giao });
kt('xoa bai', r.ok);
// ph
r = env.goi('phTrangChu', { token: tPh });
kt('ph trang chu', r.ok && r.du_lieu.con.length === 1 && r.du_lieu.con[0].hoc_phi.length === 1, r);
r = env.goi('gvDuLieu', { token: tGv });
kt('gvDuLieu', r.ok && r.du_lieu.lop.length === 2 && r.du_lieu.co_github, r);

// ---- bài soạn nội dung + đánh dấu đã làm ----
r = env.goi('gvGiaoBai', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'Dặn dò buổi 29/11', cach: 'noi_dung', noi_dung: '<p><b>Nhớ</b> ôn bài</p><p><a href="https://example.com/x">Bài nghe</a></p>', ngay_buoi: HQ });
kt('giao noi dung', r.ok && r.du_lieu.cach_cham === 'danh_dau' && r.du_lieu.co_noi_dung, r);
const gNd = r.du_lieu.ma_giao;
kt('noi dung rong -> loi', !env.goi('gvGiaoBai', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'x', cach: 'noi_dung', noi_dung: '<p> </p>' }).ok);
r = env.goi('hsBai', { token: tAn, ma_giao: gNd });
kt('hsBai co noi dung', r.ok && /Bài nghe/.test(r.du_lieu.bai.noi_dung), r);
r = env.goi('hsDanhDauXong', { token: tAn, ma_giao: gNd });
kt('danh dau xong', r.ok, r);
env.goi('hsDanhDauXong', { token: tAn, ma_giao: gNd });
kt('danh dau 2 lan van 1 dong', env.sheets.KetQua._data.filter(x => x[1] === gNd).length === 1);
kt('bai web khong danh dau duoc', !env.goi('hsDanhDauXong', { token: tAn, ma_giao: 'mau-g1' }).ok);
r = env.goi('hsKetQua', { token: tAn, thang: TH });
const kq2 = r.du_lieu.find(x => x.ma_lop === 'mau-builder');
const bNd = kq2.bai.find(b => b.ma_giao === gNd);
kt('kq thang: bai noi dung da lam, khong diem, TB khong bi keo', bNd && bNd.da_lam && bNd.cao === null && kq2.tb === 100, kq2);
r = env.goi('gvBangLop', { token: tGv, ma_lop: 'mau-builder' });
kt('bang lop co bai noi dung', r.ok, r);
r = env.goi('gvTongQuan', { token: tGv });
kt('tong quan sau bai noi dung', r.ok, r);

// ---- trang buổi học nhiều bài ----
const htmlBai = require('fs').readFileSync('/home/claude/englishwithmrthinh.github.io/bai/bai-mau/index.html', 'utf8');
r = env.goi('gvGiaoTrang', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'Bài tập buổi hôm nay', ngay_buoi: homNay2(),
  noi_dung: '<p>Các em làm 3 bài:</p><span data-bai="t1"></span><p>giữa</p><span data-bai="t2"></span><span data-bai="t3"></span>',
  bai: [{ tam: 't1', ten_bai: 'Bài 1 link', link: 'https://gb9-a.netlify.app/' }, { tam: 't2', ten_bai: 'Bài 2 file', file_html: htmlBai, ma_bai: 'trang-bai-2' }, { tam: 't3', ten_bai: 'Bài 3 link', link: 'https://gb9-c.netlify.app/' }] });
kt('giao trang', r.ok && r.du_lieu.bai.length === 3 && r.du_lieu.la_trang, r);
const maTrang = r.du_lieu.ma_giao, con = r.du_lieu.bai.map(b => b.ma_giao);
const tRow = env.chay("doc_('BaiGiao').filter(function(x){return x.ma_giao==='" + maTrang + "'})[0].noi_dung");
kt('noi dung thay ma tam', con.every(m => tRow.includes('data-bai="' + m + '"')) && !/data-bai="t\d"/.test(tRow), tRow);
kt('trang thieu bai -> loi', !env.goi('gvGiaoTrang', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'x', noi_dung: '<p>a</p>', bai: [] }).ok);
kt('trang file sai chuan -> khong tao gi', (() => { const n = env.sheets.BaiGiao._data.length; const x = env.goi('gvGiaoTrang', { token: tGv, ma_lop: 'mau-builder', ten_bai: 'x', bai: [{ tam: 'a', ten_bai: 'ok', link: 'https://x.y/' }, { tam: 'b', ten_bai: 'sai', file_html: '<html></html>', ma_bai: 'z' }] }); return !x.ok && env.sheets.BaiGiao._data.length === n; })());
r = env.goi('hsTrangChu', { token: tAn });
const lb = r.du_lieu.lop.find(l => l.ma_lop === 'mau-builder');
kt('hs thay trang', lb.trang.length === 1 && lb.trang[0].so_bai === 3 && lb.trang[0].con_lam === 3, lb.trang);
kt('trang khong nam trong bai', !lb.bai.some(b => b.ma_giao === maTrang) && lb.bai.filter(b => con.includes(b.ma_giao)).length === 3);
r = env.goi('hsTrang', { token: tAn, ma_giao: maTrang });
kt('hsTrang', r.ok && r.du_lieu.bai.length === 3 && /data-bai/.test(r.du_lieu.trang.noi_dung), r);
kt('hsBai khong mo trang', !env.goi('hsBai', { token: tAn, ma_giao: maTrang }).ok);
env.goi('nopKetQua', { token: tAn, ma_giao: con[1], ket_qua: { diem: 6, diem_toi_da: 6, cau: [] } });
r = env.goi('hsTrangChu', { token: tAn });
kt('con lam giam', r.du_lieu.lop.find(l => l.ma_lop === 'mau-builder').trang[0].con_lam === 2);
r = env.goi('hsKetQua', { token: tAn });
kt('ket qua thang khong co trang', !r.du_lieu.find(x => x.ma_lop === 'mau-builder').bai.some(b => b.ma_giao === maTrang));
r = env.goi('gvBangLop', { token: tGv, ma_lop: 'mau-builder' });
kt('bang lop khong co cot trang', !r.du_lieu.bai.some(b => b.ma_giao === maTrang), r.du_lieu.bai.map(b => b.ten_bai));
env.goi('gvXoaBai', { token: tGv, ma_giao: maTrang });
r = env.goi('hsTrangChu', { token: tAn });
kt('xoa trang xoa ca bai con', !r.du_lieu.lop.find(l => l.ma_lop === 'mau-builder').bai.some(b => con.includes(b.ma_giao)));
// ---- đăng nhập bằng lớp + ngày sinh ----
kt('lop sai', /Không có lớp/.test(env.goi('dangNhap', { vai: 'hs', lop: 'GB99', ten: '0101', mat_khau: '0101' }).loi));
kt('dung lop sai ngay', /Sai ngày sinh/.test(env.goi('dangNhap', { vai: 'hs', lop: 'mau-builder', ten: '0909', mat_khau: '0909' }).loi));
kt('chau lop ielts', env.goi('dangNhap', { vai: 'hs', lop: 'Mau-Ielts', ten: '0303', mat_khau: '0303' }).ok);
kt('binh khong hoc ielts', !env.goi('dangNhap', { vai: 'hs', lop: 'mau-ielts', ten: '0202', mat_khau: '0202' }).ok);
// ---- kèm dữ liệu khi đăng nhập, đặt mật khẩu ----
r = env.goi('dangNhap', { vai: 'hs', ten: '0101', mat_khau: '0101' });
kt('login kem hsTrangChu', r.du_lieu.kem && r.du_lieu.kem.hsTrangChu && r.du_lieu.kem.hsTrangChu.lop.length > 0 && Array.isArray(r.du_lieu.kem.hsKetQua), Object.keys(r.du_lieu.kem || {}));
r = env.goi('dangNhap', { vai: 'gv', mat_khau: 'gv123' });
kt('login kem gv', r.du_lieu.kem.gvTongQuan && r.du_lieu.kem.gvDuLieu);
kt('login kem ph', env.goi('dangNhap', { vai: 'ph', ten: '0900000001', mat_khau: '1234' }).du_lieu.kem.phTrangChu);
kt('hs khong dat mk', !env.goi('gvDatMatKhau', { token: tAn, ds: [{ ten_dang_nhap: '0101', mat_khau: '0407' }] }).ok);
r = env.goi('gvDatMatKhau', { token: tGv, ds: [{ ten_dang_nhap: '0101', mat_khau: '0407' }] });
kt('dat mk', r.ok && r.du_lieu.da_doi[0] === '0101', r);
kt('mk cu het', !env.goi('dangNhap', { vai: 'hs', ten: '0101', mat_khau: '0101' }).ok);
kt('mk moi 0407', env.goi('dangNhap', { vai: 'hs', ten: '0101', mat_khau: '0407' }).ok);
kt('dat mk sai ten', !env.goi('gvDatMatKhau', { token: tGv, ds: [{ ten_dang_nhap: 'khongco', mat_khau: '1' }] }).ok);
console.log(env.chay('xoaDuLieuMau()'), 'HocSinh con lai:', env.sheets.HocSinh._data.length - 1);
console.log(`\nĐúng ${ok}, sai ${fail}`);
