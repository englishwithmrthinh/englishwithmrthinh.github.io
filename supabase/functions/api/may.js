// TỆP TỰ SINH từ logic.js bằng xay-api.js, đừng sửa tay.
/* eslint-disable */
export function taoMay(nen) {
/**
 * Web BTVN Mr Thinh: nghiệp vụ API (bản chạy trên Supabase Edge Function).
 * Viết kiểu script thường (không import/export) để vừa chạy trong Edge Function (đóng gói bằng xay-api.js),
 * vừa chạy thử bằng Node. Mọi việc với bên ngoài đi qua biến `nen`:
 *   nen.nap(dsBang) -> Promise<{Bang: [hàng có id]}>   nen.ghi(dsThayDoi) -> Promise
 *   nen.bien(ten) -> chuỗi cấu hình (KHOA_BI_MAT, GITHUB_TOKEN, GITHUB_KHO, WEB_GOC)
 *   nen.hmac(chuoi, khoa) -> base64url   nen.b64(chuoi) / nen.b64giai(chuoi): base64url UTF-8
 *   nen.b64utf8(chuoi): base64 thường   nen.uuid()   nen.fetch(url, tuyChon)
 */
// ======================= CẤU TRÚC CÁC TAB =======================
var BANG = {
  CaiDat: ['khoa', 'gia_tri', 'ghi_chu'],
  Lop: ['ma_lop', 'ten_lop', 'lich', 'thu', 'gio', 'ngay_bat_dau', 'mau', 'ghi_chu', 'dang_hoc', 'sheet_nhat_ky', 'lan_dong_bo'],
  HocSinh: ['ma_hs', 'ho_ten', 'ten_goi', 'ten_dang_nhap', 'mat_khau', 'lop', 'ma_ph', 'lan_vao_cuoi', 'ghi_chu', 'nam_sinh'],
  PhuHuynh: ['ma_ph', 'ho_ten', 'sdt', 'mat_khau', 'lan_vao_cuoi', 'ghi_chu'],
  BaiGiao: ['ma_giao', 'ma_bai', 'ten_bai', 'link', 'nhan', 'ma_lop', 'hoc_sinh', 'ngay_buoi', 'han_nop', 'cach_cham', 'loi_dan', 'ngay_tao', 'trang_thai', 'noi_dung', 'thuoc_trang', 'nop_anh'],
  BoBai: ['ma_giao', 'ma_hs', 'ngay'],
  KetQua: ['thoi_diem', 'ma_giao', 'ma_hs', 'luot', 'diem', 'diem_toi_da', 'phan_tram', 'thoi_gian_giay', 'so_cau', 'ghi_chu', 'anh', 'nguon', 'roi_tab'],
  KetQuaCau: ['thoi_diem', 'ma_giao', 'ma_hs', 'luot', 'ma_cau', 'de', 'dang', 'dap_an_dung', 'em_tra_loi', 'dung', 'kien_thuc', 'lua_chon'],
  HocPhi: ['ma_hs', 'thang', 'so_tien', 'so_buoi', 'han', 'trang_thai', 'noi_dung_ck'],
  Buoi: ['ma_buoi', 'ma_lop', 'so_buoi', 'ngay', 'noi_dung', 'ghi_chu'],
  KiemTra: ['ma_kt', 'ma_lop', 'ten', 'ngay', 'diem_toi_da', 'ghi_chu'],
  DiemKT: ['ma_kt', 'ma_hs', 'diem', 'nhan_xet'],
  BaoCao: ['ma_hs', 'ma_lop', 'thang', 'diem_sang', 'can_co', 'loi_nhan', 'trang_thai', 'ngay_gui'],
  TienDo: ['ma_giao', 'ma_hs', 'du_lieu', 'bat_dau', 'da_lam_giay', 'roi_tab', 'luc'],
  DangKyBao: ['ma_ph', 'endpoint', 'p256dh', 'auth', 'may', 'luc'], // máy của phụ huynh đã bật thông báo
  NhacBai: ['ma_giao', 'luc'], // bài đã báo phụ huynh trước giờ học
  LamLai: ['ma_giao', 'ma_hs', 'han_nop', 'luc'], // thầy cho em làm lại: hạn mới riêng của em
  NhatKy: ['ma_buoi', 'ma_hs', 'ten', 'diem_danh', 'muon_phut', 'btvn1', 'btvn2', 'btvn3', 'btvn4', 'ngay_nop_bu', 'kt_dau_gio', 'y_thuc', 'nhan_xet', 'da_bao_ph']
};
var TZ = 'Asia/Ho_Chi_Minh';
var HAN_TOKEN_NGAY = 60;


// ======================= LỚP DỮ LIỆU (Supabase) =======================
// Mỗi lần gọi: nạp các bảng vào bộ nhớ, chạy nghiệp vụ như với Sheet, rồi ghi các thay đổi một lượt.
// Mọi giá trị lưu dạng chữ (như Sheet để dạng chữ), giữ được số 0 ở đầu.
var _bang = {}, _ghi = [], _soTam = 0;
function chu_(v) { return v === undefined || v === null ? '' : (typeof v === 'object' ? JSON.stringify(v) : String(v)); }
function napBang_(dl) {
  _bang = {}; _ghi = [];
  Object.keys(dl).forEach(function (ten) {
    _bang[ten] = dl[ten].map(function (r) { var o = { _dong: r.id }; BANG[ten].forEach(function (c) { o[c] = chu_(r[c]); }); return o; });
  });
}
function doc_(ten) {
  if (!_bang[ten]) loi_('Máy chủ chưa nạp bảng ' + ten);
  return _bang[ten];
}
function hang_(ten, o) { var h = {}; BANG[ten].forEach(function (c) { h[c] = chu_(o[c]); }); return h; }
function them_(ten, o) {
  var h = hang_(ten, o); h._dong = 'tam' + (++_soTam);
  if (_bang[ten]) _bang[ten].push(h);
  _ghi.push({ loai: 'them', ten: ten, hang: h });
}
function themNhieu_(ten, ds) { ds.forEach(function (o) { them_(ten, o); }); }
function sua_(ten, dong, o) {
  var h = (_bang[ten] || []).filter(function (x) { return x._dong === dong; })[0];
  var doi = {};
  Object.keys(o).forEach(function (k) { if (BANG[ten].indexOf(k) >= 0) { doi[k] = chu_(o[k]); if (h) h[k] = doi[k]; } });
  if (String(dong).indexOf('tam') === 0) return; // dòng mới thêm trong lần gọi này: ghi luôn khi thêm
  _ghi.push({ loai: 'sua', ten: ten, id: dong, doi: doi });
}
function xoa_(ten, dong) {
  if (_bang[ten]) _bang[ten] = _bang[ten].filter(function (x) { return x._dong !== dong; });
  if (String(dong).indexOf('tam') === 0) { _ghi = _ghi.filter(function (g) { return !(g.loai === 'them' && g.hang._dong === dong); }); return; }
  _ghi.push({ loai: 'xoa', ten: ten, id: dong });
}
function caiDat_(khoa) {
  var r = doc_('CaiDat').filter(function (x) { return x.khoa === khoa; })[0];
  return r ? String(r.gia_tri) : '';
}
var KHOA_CAI_DAT = ['ten_giao_vien', 'mat_khau_giao_vien', 'nhan', 'bo_tro_tinh_vao_thang', 'ngan_hang', 'so_tai_khoan', 'chu_tai_khoan'];
var MAC_DINH = { GITHUB_KHO: 'englishwithmrthinh/englishwithmrthinh.github.io', WEB_GOC: 'https://englishwithmrthinh.github.io' };
function prop_(k) { return nen.bien(k) || MAC_DINH[k] || ''; }
function luuCaiDat_(k, v) { var r = doc_('CaiDat').filter(function (x) { return x.khoa === k; })[0]; if (r) sua_('CaiDat', r._dong, { gia_tri: v }); else them_('CaiDat', { khoa: k, gia_tri: v }); }
function kiemKhoaDongBo_(k) { var co = caiDat_('khoa_dong_bo'); if (!co || String(k || '') !== co) loi_('Khoá đồng bộ không đúng'); }
// Cài đặt mặc định (chỉ thêm khoá còn thiếu). Dữ liệu mẫu và lúc tạo CSDL mới dùng.
function caiDatLanDau() {
  var co = doc_('CaiDat').map(function (x) { return x.khoa; });
  [['mat_khau_giao_vien', 'doi-mat-khau-nay', 'Mật khẩu vào trang giáo viên'],
   ['ten_giao_vien', 'Thầy Thịnh', ''],
   ['nhan', 'Bài trên web,Phiếu kèm clip,Clip chữa bài,Đề kiểm tra', 'Các nhãn, cách nhau dấu phẩy'],
   ['bo_tro_tinh_vao_thang', 'khong', 'co / khong: bài giao riêng có tính vào kết quả tháng không'],
   ['ngan_hang', '', 'Cho trang Học phí'], ['so_tai_khoan', '', ''], ['chu_tai_khoan', '', '']]
    .forEach(function (r) { if (co.indexOf(r[0]) < 0) them_('CaiDat', { khoa: r[0], gia_tri: r[1], ghi_chu: r[2] }); });
  return 'Xong.';
}

// ======================= TIỆN ÍCH =======================
function ngay_(d) { // 'yyyy-MM-dd'
  if (!d) return '';
  if (Object.prototype.toString.call(d) === '[object Date]') return dinhNgay_(d);
  return String(d).slice(0, 10);
}
// Giờ Việt Nam = UTC+7, không đổi giờ theo mùa
function dinhNgay_(d) { return new Date(d.getTime() + 7 * 36e5).toISOString().slice(0, 10); }
function homNay_() { return dinhNgay_(new Date()); }
function bayGio_() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 19); }
function ds_(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(String); }
function maMoi_(tienTo) { return tienTo + nen.uuid().replace(/-/g, '').slice(0, 10); }
function loi_(m) { var e = new Error(m); e.nguoiDung = true; throw e; }
function chuan_(s) { return String(s || '').trim().toLowerCase(); }
function khopMa_(luu, nhap) { luu = String(luu == null ? '' : luu).trim(); nhap = String(nhap || '').trim(); return !!luu && (luu === nhap || (/^\d+$/.test(luu) && /^0+\d+$/.test(nhap) && Number(nhap) === Number(luu))); }
function pt_(r) { return (r.phan_tram === '' || r.phan_tram == null) ? null : Number(r.phan_tram); }
function laThay_(r) { return r.nguon === 'gv'; } // dòng điểm thầy nhập tay
function maxPt_(ds) { // điểm thầy nhập (dòng cuối) được ưu tiên hơn điểm em tự làm
  var gv = ds.filter(laThay_); if (gv.length) return pt_(gv[gv.length - 1]);
  var v = ds.map(pt_).filter(function (x) { return x !== null; }); return v.length ? Math.max.apply(null, v) : null; }

// ======================= TOKEN =======================
function ky_(s) {
  var k = prop_('KHOA_BI_MAT'); if (!k) loi_('Máy chủ chưa có KHOA_BI_MAT');
  return nen.hmac(s, k);
}
function taoToken_(vai, id) {
  var het = Date.now() + HAN_TOKEN_NGAY * 864e5;
  var s = vai + '|' + id + '|' + het;
  return nen.b64(s) + '.' + ky_(s);
}
function docToken_(t, canVai) {
  if (!t || String(t).indexOf('.') < 0) loi_('Phiên đăng nhập đã hết, em đăng nhập lại nhé');
  var p = String(t).split('.'), s;
  try { s = nen.b64giai(p[0]); } catch (e) { loi_('Phiên đăng nhập không hợp lệ'); }
  if (ky_(s) !== p[1]) loi_('Phiên đăng nhập không hợp lệ');
  var a = s.split('|');
  if (Number(a[2]) < Date.now()) loi_('Phiên đăng nhập đã hết, đăng nhập lại nhé');
  if (canVai && a[0] !== canVai) loi_('Không có quyền');
  return { vai: a[0], id: a[1] };
}



// ======================= CỔNG API =======================
// Bảng nào chỉ thêm, không đọc (KetQuaCau) thì không nạp, cho nhanh.
// TienDo (bài làm dở, có thể nặng) chỉ nạp cho các việc cần đến.
var BANG_NAP = Object.keys(BANG).filter(function (t) { return t !== 'KetQuaCau' && t !== 'TienDo'; });
var CAN_TIEN_DO = { hsBai: 1, hsLuuTienDo: 1, hsXoaTienDo: 1, nopKetQua: 1, gvSuaBai: 1, gvChoLamLai: 1 };
async function xuLy(yc) {
  try {
    var ham = API[yc && yc.hanh_dong];
    if (!ham) loi_('Không có hành động ' + (yc && yc.hanh_dong));
    napBang_(await nen.nap(yc.hanh_dong === 'gvCauSai' ? BANG_NAP.concat(['KetQuaCau']) : yc.hanh_dong === 'gvChoLamLai' ? BANG_NAP.concat(['KetQuaCau', 'TienDo']) : CAN_TIEN_DO[yc.hanh_dong] ? BANG_NAP.concat(['TienDo']) : BANG_NAP));
    var kq = await ham(yc);
    if (_ghi.length) await nen.ghi(_ghi.map(function (g) {
      if (g.loai !== 'them') return g;
      var h = Object.assign({}, g.hang); delete h._dong; return { loai: 'them', ten: g.ten, hang: h };
    }));
    return { ok: true, du_lieu: kq };
  } catch (err) {
    return { ok: false, loi: err.nguoiDung ? err.message : ('Lỗi máy chủ: ' + err.message) };
  } finally { _ghi = []; }
}

// Dữ liệu trang đầu gửi kèm lúc đăng nhập, để web khỏi phải gọi thêm lần nữa
function kem_(token, ds) {
  var o = {};
  ds.forEach(function (h) { try { o[h] = API[h]({ token: token }); } catch (e) {} });
  return o;
}

var GHI = { // (giữ để tham khảo) các hành động có ghi dữ liệu
  gvLuuKiemTra: 1, gvXoaKiemTra: 1, gvLuuDiem: 1, gvLuuBaoCao: 1, gvLuuBuoi: 1, gvXoaBuoi: 1, gvLuuNhatKy: 1, gvLuuCaiDat: 1, gvLuuLop: 1, gvXoaLop: 1, gvLuuHs: 1, gvXoaHs: 1, gvDatMatKhau: 1, gvGiaoTrang: 1, hsDanhDauXong: 1, nopKetQua: 1, gvGiaoBai: 1, gvBoBai: 1, gvHoanBoBai: 1, gvXoaBai: 1 };

var API = {
  // ---------- chung ----------
  dangNhap: function (yc) {
    var vai = yc.vai, ten = chuan_(yc.ten), mk = String(yc.mat_khau || '').trim();
    if (vai === 'gv') {
      if (!mk || mk !== caiDat_('mat_khau_giao_vien')) loi_('Sai mật khẩu giáo viên');
      var tkGv = taoToken_('gv', 'gv');
      return { token: tkGv, ten: caiDat_('ten_giao_vien') || 'Thầy Thịnh', kem: kem_(tkGv, ['gvTongQuan', 'gvDuLieu']) };
    }
    if (vai === 'hs') {
      // Cách đăng nhập chính: mã lớp (ví dụ GB9) + ngày sinh 4 số (ngày tháng). Tên đăng nhập chỉ cần khác nhau trong một lớp.
      var maLop = chuan_(yc.lop).replace(/\s+/g, '');
      var hop = doc_('HocSinh').filter(function (x) {
        return khopMa_(x.ten_dang_nhap, ten) && (!maLop || ds_(x.lop).map(chuan_).indexOf(maLop) >= 0);
      });
      if (maLop && !doc_('Lop').some(function (l) { return chuan_(l.ma_lop) === maLop; })) loi_('Không có lớp ' + String(yc.lop).trim() + '. Em xem lại tên lớp nhé (ví dụ GB9).');
      if (hop.length > 1) loi_('Lớp có hai bạn cùng ngày sinh, em nhắn thầy Thịnh nhé');
      var hs = hop[0];
      if (!hs || !khopMa_(hs.mat_khau, mk)) loi_(maLop ? 'Sai ngày sinh. Em gõ 4 số ngày và tháng sinh, ví dụ 24/02 thì gõ 2402.' : 'Sai tên đăng nhập hoặc mật khẩu');
      sua_('HocSinh', hs._dong, { lan_vao_cuoi: bayGio_() });
      var tkHs = taoToken_('hs', hs.ma_hs);
      return { token: tkHs, ten: hs.ten_goi || hs.ho_ten, kem: kem_(tkHs, ['hsTrangChu', 'hsKetQua']) };
    }
    if (vai === 'ph') {
      var sdt = String(yc.ten || '').replace(/\D/g, ''), ph;
      if (/[a-zà-ỹđ]/i.test(String(yc.ten || ''))) ph = phTheoTenCon_(yc.ten, mk);
      else {
        ph = sdt.length < 9 ? null : doc_('PhuHuynh').filter(function (x) { var s2 = String(x.sdt).replace(/\D/g, ''); return s2 === sdt || '0' + s2 === sdt; })[0];
        if (!ph || !khopMa_(ph.mat_khau, mk)) loi_('Sai số điện thoại hoặc mật khẩu');
      }
      sua_('PhuHuynh', ph._dong, { lan_vao_cuoi: bayGio_() });
      var tkPh = taoToken_('ph', ph.ma_ph);
      return { token: tkPh, ten: ph.ho_ten, kem: kem_(tkPh, ['phBuoi']) };
    }
    loi_('Chọn Học sinh hoặc Phụ huynh');
  },

  // Thầy đặt lại mật khẩu: ds = [{ ma_hs | ten_dang_nhap | sdt, mat_khau }]
  gvDatMatKhau: function (yc) {
    docToken_(yc.token, 'gv');
    var laPh = yc.vai === 'ph', bang = laPh ? 'PhuHuynh' : 'HocSinh', ds = doc_(bang), xong = [];
    (yc.ds || []).forEach(function (m) {
      var mk = String(m.mat_khau || '').trim();
      if (!mk) loi_('Thiếu mật khẩu mới');
      var x = ds.filter(function (r) {
        if (laPh) { var a = String(r.sdt).replace(/\D/g, ''), b = String(m.sdt || '').replace(/\D/g, ''); return a === b || '0' + a === b || a === '0' + b; }
        return (m.ma_hs && r.ma_hs === m.ma_hs) || (m.ten_dang_nhap && chuan_(r.ten_dang_nhap) === chuan_(m.ten_dang_nhap));
      })[0];
      if (!x) loi_('Không tìm thấy ' + (m.ma_hs || m.ten_dang_nhap || m.sdt));
      sua_(bang, x._dong, { mat_khau: mk });
      xong.push(laPh ? x.sdt : x.ten_dang_nhap);
    });
    return { da_doi: xong };
  },

  // ---------- điểm kiểm tra trên lớp ----------
  gvKiemTra: function (yc) {
    docToken_(yc.token, 'gv');
    var hs = hocSinhLop_(yc.ma_lop);
    return doc_('KiemTra').filter(function (k) { return k.ma_lop === yc.ma_lop; }).sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; }).map(function (k) {
      var d = doc_('DiemKT').filter(function (x) { return x.ma_kt === k.ma_kt && String(x.diem).trim() !== ''; });
      var d10 = d.map(function (x) { return { diem10: soDiem_(x.diem, k.diem_toi_da) }; });
      return { ma_kt: k.ma_kt, ten: k.ten, ngay: k.ngay, diem_toi_da: Number(k.diem_toi_da) || 10, so_diem: d.length, si_so: hs.length, tb10: tb10_(d10) };
    });
  },
  gvBangDiem: function (yc) {
    docToken_(yc.token, 'gv');
    var k = doc_('KiemTra').filter(function (x) { return x.ma_kt === yc.ma_kt; })[0];
    if (!k) loi_('Không thấy bài kiểm tra');
    var hs = hocSinhLop_(k.ma_lop), d = doc_('DiemKT').filter(function (x) { return x.ma_kt === k.ma_kt; });
    d.forEach(function (x) { if (!hs.some(function (h) { return h.ma_hs === x.ma_hs; })) { var h2 = doc_('HocSinh').filter(function (y) { return y.ma_hs === x.ma_hs; })[0]; if (h2) hs.push(h2); } });
    return { kiem_tra: { ma_kt: k.ma_kt, ma_lop: k.ma_lop, ten: k.ten, ngay: k.ngay, diem_toi_da: Number(k.diem_toi_da) || 10, ghi_chu: k.ghi_chu },
      hang: hs.map(function (h) { var x = d.filter(function (y) { return y.ma_hs === h.ma_hs; })[0] || {}; return { ma_hs: h.ma_hs, ten: h.ten_goi || h.ho_ten, diem: x.diem || '', nhan_xet: x.nhan_xet || '', diem10: soDiem_(x.diem, k.diem_toi_da) }; }) };
  },
  gvLuuKiemTra: function (yc) {
    docToken_(yc.token, 'gv');
    var ten = String(yc.ten || '').trim(), ngay = String(yc.ngay || '').slice(0, 10), max = Number(String(yc.diem_toi_da || 10).replace(',', '.'));
    if (!ten) loi_('Chưa có tên bài kiểm tra');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay)) loi_('Chưa chọn ngày kiểm tra');
    if (!(max > 0 && max <= 1000)) loi_('Thang điểm không đúng');
    var o = { ten: ten.slice(0, 200), ngay: ngay, diem_toi_da: max, ghi_chu: String(yc.ghi_chu || '').slice(0, 500) };
    if (yc.ma_kt) {
      var k = doc_('KiemTra').filter(function (x) { return x.ma_kt === yc.ma_kt; })[0]; if (!k) loi_('Không thấy bài kiểm tra');
      sua_('KiemTra', k._dong, o); return { ma_kt: k.ma_kt };
    }
    if (!lopTheoMa_(yc.ma_lop)) loi_('Chưa chọn lớp');
    o.ma_kt = maMoi_('kt'); o.ma_lop = yc.ma_lop; them_('KiemTra', o);
    return { ma_kt: o.ma_kt };
  },
  gvXoaKiemTra: function (yc) {
    docToken_(yc.token, 'gv');
    var k = doc_('KiemTra').filter(function (x) { return x.ma_kt === yc.ma_kt; })[0]; if (!k) loi_('Không thấy bài kiểm tra');
    doc_('DiemKT').filter(function (x) { return x.ma_kt === k.ma_kt; }).forEach(function (x) { xoa_('DiemKT', x._dong); });
    xoa_('KiemTra', k._dong); return { ok: true };
  },
  gvLuuDiem: function (yc) {
    docToken_(yc.token, 'gv');
    var k = doc_('KiemTra').filter(function (x) { return x.ma_kt === yc.ma_kt; })[0]; if (!k) loi_('Không thấy bài kiểm tra');
    var max = Number(k.diem_toi_da) || 10;
    (yc.hang || []).forEach(function (h) {
      var diem = String(h.diem == null ? '' : h.diem).trim().replace(',', '.');
      if (diem !== '' && !(Number(diem) >= 0 && Number(diem) <= max)) loi_('Điểm ' + h.diem + ' không hợp lệ (0 đến ' + max + ')');
      var o = { diem: diem, nhan_xet: String(h.nhan_xet || '').slice(0, 500) };
      var x = doc_('DiemKT').filter(function (y) { return y.ma_kt === k.ma_kt && y.ma_hs === h.ma_hs; })[0];
      if (x) sua_('DiemKT', x._dong, o); else { o.ma_kt = k.ma_kt; o.ma_hs = h.ma_hs; them_('DiemKT', o); }
    });
    return { ok: true };
  },

  // ---------- báo cáo tháng ----------
  gvBaoCao: function (yc) {
    docToken_(yc.token, 'gv');
    var thang = String(yc.thang || homNay_().slice(0, 7)).slice(0, 7);
    return { thang: thang, hang: hocSinhLop_(yc.ma_lop).map(function (h) {
      var kq = ketQuaThang_(h.ma_hs, thang).filter(function (k) { return k.ma_lop === yc.ma_lop; })[0];
      var bc = doc_('BaoCao').filter(function (b) { return b.ma_hs === h.ma_hs && b.ma_lop === yc.ma_lop && b.thang === thang; })[0] || {};
      var nk = lichHocEm_(h.ma_hs, yc.ma_lop, thang);
      return { ma_hs: h.ma_hs, ten: h.ten_goi || h.ho_ten, ho_ten: h.ho_ten, ket_qua: kq, btvn_nk: tbPt_(nk.map(function (x) { return x.pt_btvn; })),
        nhan_xet_buoi: nk.filter(function (x) { return x.nhan_xet; }).map(function (x) { return { ngay: x.ngay, nhan_xet: x.nhan_xet }; }),
        diem_sang: bc.diem_sang || '', can_co: bc.can_co || '', loi_nhan: bc.loi_nhan || '', trang_thai: bc.trang_thai || '', ngay_gui: bc.ngay_gui || '' };
    }) };
  },
  gvLuuBaoCao: function (yc) {
    docToken_(yc.token, 'gv');
    var thang = String(yc.thang || '').slice(0, 7); if (!/^\d{4}-\d{2}$/.test(thang)) loi_('Chưa chọn tháng');
    (yc.hang || []).forEach(function (h) {
      var o = {}; ['diem_sang', 'can_co', 'loi_nhan'].forEach(function (c) { if (h[c] !== undefined) o[c] = String(h[c]).slice(0, 2000); });
      if (h.gui === true) { o.trang_thai = 'da_gui'; o.ngay_gui = bayGio_(); }
      if (h.gui === false) { o.trang_thai = ''; }
      var b = doc_('BaoCao').filter(function (x) { return x.ma_hs === h.ma_hs && x.ma_lop === yc.ma_lop && x.thang === thang; })[0];
      if (b) sua_('BaoCao', b._dong, o); else { o.ma_hs = h.ma_hs; o.ma_lop = yc.ma_lop; o.thang = thang; them_('BaoCao', o); }
    });
    return { ok: true };
  },

  // ---------- câu hay sai ----------
  gvCauSai: function (yc) {
    docToken_(yc.token, 'gv');
    var ma = (yc.ma_giao || []).map(String), hsLop = hocSinhLop_(yc.ma_lop).map(function (h) { return h.ma_hs; });
    var bai = doc_('BaiGiao').filter(function (g) { return g.ma_lop === yc.ma_lop && g.trang_thai !== 'xoa' && !laTrang_(g) && g.cach_cham === 'web'; })
      .sort(function (a, b) { return ngay_(a.ngay_buoi) < ngay_(b.ngay_buoi) ? 1 : -1; });
    var dsBai = bai.map(function (g) {
      var d = doc_('KetQuaCau').filter(function (c) { return c.ma_giao === g.ma_giao && String(c.luot) === '1'; });
      var dung = d.filter(function (c) { return String(c.dung) === 'true'; }).length;
      return { ma_giao: g.ma_giao, ten_bai: g.ten_bai, ngay_buoi: ngay_(g.ngay_buoi), so_em: Object.keys(d.reduce(function (o, c) { o[c.ma_hs] = 1; return o; }, {})).length, pt_dung: d.length ? Math.round(dung / d.length * 100) : null };
    });
    var cau = {};
    doc_('KetQuaCau').forEach(function (c) {
      if (ma.indexOf(c.ma_giao) < 0 || String(c.luot) !== '1' || hsLop.indexOf(c.ma_hs) < 0) return;
      var k = c.ma_giao + '|' + c.ma_cau, x = cau[k];
      if (!x) x = cau[k] = { ma_giao: c.ma_giao, ma_cau: c.ma_cau, de: c.de, dang: c.dang, dap_an_dung: c.dap_an_dung, kien_thuc: c.kien_thuc, lua_chon: [], tong: 0, dung: 0, sai: {}, em_sai: [] };
      if (c.lua_chon && !x.lua_chon.length) { try { x.lua_chon = JSON.parse(c.lua_chon); } catch (e) {} }
      x.tong++;
      if (String(c.dung) === 'true') x.dung++;
      else { var t = String(c.em_tra_loi || '(bỏ trống)').trim() || '(bỏ trống)'; x.sai[t] = (x.sai[t] || 0) + 1; var h = doc_('HocSinh').filter(function (y) { return y.ma_hs === c.ma_hs; })[0]; x.em_sai.push(h ? (h.ten_goi || h.ho_ten) : c.ma_hs); }
    });
    var tenBai = {}; bai.forEach(function (g) { tenBai[g.ma_giao] = g.ten_bai; });
    var ds = Object.keys(cau).map(function (k) {
      var x = cau[k]; x.pt_dung = Math.round(x.dung / x.tong * 100); x.ten_bai = tenBai[x.ma_giao] || '';
      x.hay_nham = Object.keys(x.sai).map(function (t) { return { tra_loi: t, so: x.sai[t], pt: Math.round(x.sai[t] / x.tong * 100) }; }).sort(function (a, b) { return b.so - a.so; });
      delete x.sai; return x;
    }).sort(function (a, b) { return a.pt_dung - b.pt_dung; });
    return { bai: dsBai, cau: ds };
  },

  // ---------- đồng bộ nhật ký từ Google Sheet (Apps Script gọi, xác thực bằng khoá đồng bộ) ----------
  // Lần đầu: chỉ nhận khoá khi thầy vừa bật cho phép (CaiDat cho_dang_ky_dong_bo = 1); nhận xong tắt ngay.
  dangKyDongBo: function (yc) {
    var k = String(yc.khoa || '');
    if (k.length < 40) loi_('Khoá đồng bộ quá ngắn');
    var co = caiDat_('khoa_dong_bo');
    if (co && co === k) return { ok: true };
    if (caiDat_('cho_dang_ky_dong_bo') !== '1') loi_('Chưa bật cho phép đăng ký đồng bộ');
    luuCaiDat_('khoa_dong_bo', k); luuCaiDat_('cho_dang_ky_dong_bo', '');
    return { ok: true };
  },
  dsDongBo: function (yc) {
    kiemKhoaDongBo_(yc.khoa);
    return doc_('Lop').filter(function (l) { return l.sheet_nhat_ky && dangHoc_(l); }).map(function (l) { return { ma_lop: l.ma_lop, sheet_id: l.sheet_nhat_ky }; });
  },
  lopDongBo: function (yc) {
    kiemKhoaDongBo_(yc.khoa);
    var l = lopTheoMa_(yc.ma_lop); if (!l) loi_('Không có lớp ' + yc.ma_lop);
    return { ten_lop: l.ten_lop, sheet_id: l.sheet_nhat_ky, hoc_sinh: hocSinhLop_(l.ma_lop).map(function (h) { return { ten_goi: h.ten_goi || h.ho_ten, ho_ten: h.ho_ten, ngay_sinh: h.ten_dang_nhap }; }) };
  },
  ganSheetDongBo: function (yc) {
    kiemKhoaDongBo_(yc.khoa);
    var l = lopTheoMa_(yc.ma_lop); if (!l) loi_('Không có lớp ' + yc.ma_lop);
    var id = maSheet_(yc.sheet_id); if (!/^[a-zA-Z0-9_-]{20,}$/.test(id)) loi_('Mã Sheet không đúng');
    sua_('Lop', l._dong, { sheet_nhat_ky: id });
    return { ok: true };
  },
  dongBoNhatKy: function (yc) {
    kiemKhoaDongBo_(yc.khoa);
    var lop = lopTheoMa_(yc.ma_lop);
    if (!lop || !lop.sheet_nhat_ky) loi_('Lớp không đồng bộ từ Sheet');
    var namDau = Number(ngay_(lop.ngay_bat_dau).slice(0, 4)) || Number(homNay_().slice(0, 4)), thangDau = Number(ngay_(lop.ngay_bat_dau).slice(5, 7)) || 1;
    function ngayIso(s) {
      var m = String(s || '').match(/(\d{1,2})\s*[\/.-]\s*(\d{1,2})(?:\s*[\/.-]\s*(\d{2,4}))?/); if (!m) return '';
      var d = Number(m[1]), mo = Number(m[2]), y = m[3] ? Number(m[3].length === 2 ? '20' + m[3] : m[3]) : (mo >= thangDau ? namDau : namDau + 1);
      return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
    }
    var hsLop = hocSinhLop_(lop.ma_lop);
    function timHs(ten) { var t = boDau_(ten); var h = hsLop.filter(function (x) { return boDau_(x.ten_goi) === t || boDau_(x.ho_ten) === t; })[0]; return h ? h.ma_hs : ''; }
    // Thay toàn bộ nhật ký của lớp bằng bản trong Sheet
    var cu = doc_('Buoi').filter(function (b) { return b.ma_lop === lop.ma_lop; }), maCu = cu.map(function (b) { return b.ma_buoi; });
    doc_('NhatKy').filter(function (n) { return maCu.indexOf(n.ma_buoi) >= 0; }).forEach(function (n) { xoa_('NhatKy', n._dong); });
    cu.forEach(function (b) { xoa_('Buoi', b._dong); });
    var soBuoi = 0, soDong = 0, daCo = {};
    (yc.buoi || []).forEach(function (b, i) {
      var ngay = ngayIso(b.ngay); if (!ngay) return;
      var so = String(b.so_buoi || '').match(/\d+/); so = so ? so[0] : String(i + 1);
      var ma = 'b-' + lop.ma_lop + '-' + ('0' + so).slice(-2) + (daCo[so] ? '-' + i : ''); daCo[so] = 1;
      them_('Buoi', { ma_buoi: ma, ma_lop: lop.ma_lop, so_buoi: so, ngay: ngay, noi_dung: String(b.noi_dung || '').slice(0, 8000) }); soBuoi++;
      (b.hang || []).forEach(function (h) {
        if (!String(h.ten || '').trim()) return;
        var o = { ma_buoi: ma, ma_hs: timHs(h.ten), ten: String(h.ten).trim() };
        BANG.NhatKy.slice(3).forEach(function (c) { if (h[c] !== undefined) o[c] = String(h[c]).slice(0, 2000); });
        them_('NhatKy', o); soDong++;
      });
    });
    sua_('Lop', lop._dong, { lan_dong_bo: bayGio_() });
    return { buoi: soBuoi, dong: soDong };
  },

  // ---------- nhật ký buổi học ----------
  gvNhatKy: function (yc) {
    docToken_(yc.token, 'gv');
    var buoi = doc_('Buoi').filter(function (b) { return b.ma_lop === yc.ma_lop; }).sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; });
    var hs = hocSinhLop_(yc.ma_lop);
    var lop = lopTheoMa_(yc.ma_lop) || {};
    return { sheet: lop.sheet_nhat_ky ? 'https://docs.google.com/spreadsheets/d/' + maSheet_(lop.sheet_nhat_ky) + '/edit' : '', lan_dong_bo: lop.lan_dong_bo || '', buoi: buoi.map(function (b) {
      var dong = doc_('NhatKy').filter(function (n) { return n.ma_buoi === b.ma_buoi; });
      return { ma_buoi: b.ma_buoi, so_buoi: b.so_buoi, ngay: b.ngay, tom_tat: String(b.noi_dung).split('\n')[0].slice(0, 80),
        co_mat: dong.filter(function (n) { return /Có mặt|Đi muộn/.test(n.diem_danh); }).length, da_ghi: dong.filter(function (n) { return n.diem_danh; }).length, si_so: hs.length };
    }) };
  },
  gvBuoi: function (yc) {
    docToken_(yc.token, 'gv');
    var b = doc_('Buoi').filter(function (x) { return x.ma_buoi === yc.ma_buoi; })[0];
    if (!b) loi_('Không thấy buổi học');
    var giao = doc_('BaiGiao').filter(function (g) { return !laTrang_(g) && g.ma_lop === b.ma_lop && g.trang_thai !== 'xoa' && ngay_(g.ngay_buoi) === b.ngay; });
    var dong = doc_('NhatKy').filter(function (n) { return n.ma_buoi === b.ma_buoi; });
    var hs = hocSinhLop_(b.ma_lop);
    // Em đã nghỉ/chuyển lớp nhưng đã có dòng trong buổi này vẫn hiện
    dong.forEach(function (n) { if (!hs.some(function (h) { return h.ma_hs === n.ma_hs; })) { var h = n.ma_hs && doc_('HocSinh').filter(function (x) { return x.ma_hs === n.ma_hs; })[0]; hs.push(h || { ma_hs: n.ma_hs, ho_ten: n.ten || '(đã xoá)', ten_goi: n.ten || '(đã xoá)' }); } });
    return {
      buoi: { ma_buoi: b.ma_buoi, ma_lop: b.ma_lop, so_buoi: b.so_buoi, ngay: b.ngay, noi_dung: b.noi_dung, tu_sheet: laLopSheet_(b.ma_lop) },
      bai_web: giao.map(moTaBai_),
      hang: hs.map(function (h) {
        var n = dong.filter(function (x) { return x.ma_hs === h.ma_hs && (h.ma_hs || x.ten === h.ten_goi); })[0] || {};
        var o = { ma_hs: h.ma_hs, ten: h.ten_goi || h.ho_ten, ho_ten: h.ho_ten };
        BANG.NhatKy.slice(3).forEach(function (c) { o[c] = n[c] || ''; });
        var can = giao.filter(function (g) { return apDung_(g, h.ma_hs) && !daBo_(g.ma_giao, h.ma_hs); });
        o.web_lam = can.filter(function (g) { return daLam_(g.ma_giao, h.ma_hs); }).length; o.web_tong = can.length;
        return o;
      })
    };
  },
  gvLuuBuoi: function (yc) {
    docToken_(yc.token, 'gv');
    var bc = yc.ma_buoi && doc_('Buoi').filter(function (x) { return x.ma_buoi === yc.ma_buoi; })[0];
    if (laLopSheet_(bc ? bc.ma_lop : yc.ma_lop)) loi_('Lớp này lấy nhật ký từ Google Sheet. Thầy sửa trong Sheet nhé.');
    var ngay = String(yc.ngay || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay)) loi_('Chưa chọn ngày học');
    if (yc.ma_buoi) {
      var b = doc_('Buoi').filter(function (x) { return x.ma_buoi === yc.ma_buoi; })[0];
      if (!b) loi_('Không thấy buổi học');
      sua_('Buoi', b._dong, { ngay: ngay, noi_dung: String(yc.noi_dung == null ? b.noi_dung : yc.noi_dung).slice(0, 8000) });
      return { ma_buoi: b.ma_buoi };
    }
    if (!doc_('Lop').some(function (l) { return l.ma_lop === yc.ma_lop; })) loi_('Chưa chọn lớp');
    var cu = doc_('Buoi').filter(function (x) { return x.ma_lop === yc.ma_lop; });
    if (cu.some(function (x) { return x.ngay === ngay; })) loi_('Lớp đã có buổi ngày ' + ngay.slice(8) + '/' + ngay.slice(5, 7));
    var so = cu.reduce(function (m, x) { return Math.max(m, Number(x.so_buoi) || 0); }, 0) + 1;
    var ma = maMoi_('b');
    them_('Buoi', { ma_buoi: ma, ma_lop: yc.ma_lop, so_buoi: so, ngay: ngay, noi_dung: String(yc.noi_dung || '').slice(0, 8000) });
    return { ma_buoi: ma };
  },
  gvXoaBuoi: function (yc) {
    docToken_(yc.token, 'gv');
    var b = doc_('Buoi').filter(function (x) { return x.ma_buoi === yc.ma_buoi; })[0];
    if (!b) loi_('Không thấy buổi học');
    if (laLopSheet_(b.ma_lop)) loi_('Lớp này lấy nhật ký từ Google Sheet. Thầy xoá trong Sheet nhé.');
    doc_('NhatKy').filter(function (n) { return n.ma_buoi === b.ma_buoi; }).forEach(function (n) { xoa_('NhatKy', n._dong); });
    xoa_('Buoi', b._dong);
    return { ok: true };
  },
  gvLuuNhatKy: function (yc) {
    docToken_(yc.token, 'gv');
    var bn = doc_('Buoi').filter(function (x) { return x.ma_buoi === yc.ma_buoi; })[0];
    if (bn && laLopSheet_(bn.ma_lop)) loi_('Lớp này lấy nhật ký từ Google Sheet. Thầy sửa trong Sheet nhé.');
    if (!doc_('Buoi').some(function (x) { return x.ma_buoi === yc.ma_buoi; })) loi_('Không thấy buổi học');
    var cot = BANG.NhatKy.slice(3);
    (yc.hang || []).forEach(function (h) {
      var o = {};
      cot.forEach(function (c) { if (h[c] !== undefined) o[c] = String(h[c]).slice(0, 2000); });
      var n = doc_('NhatKy').filter(function (x) { return x.ma_buoi === yc.ma_buoi && x.ma_hs === h.ma_hs; })[0];
      if (n) sua_('NhatKy', n._dong, o);
      else { o.ma_buoi = yc.ma_buoi; o.ma_hs = h.ma_hs; them_('NhatKy', o); }
    });
    return { ok: true };
  },

  // ---------- cài đặt ----------
  gvCaiDat: function (yc) {
    docToken_(yc.token, 'gv');
    var o = {}; KHOA_CAI_DAT.forEach(function (k) { o[k] = caiDat_(k); });
    o.co_github = !!prop_('GITHUB_TOKEN');
    return o;
  },
  gvLuuCaiDat: function (yc) {
    docToken_(yc.token, 'gv');
    var moi = yc.cai_dat || {};
    if (moi.mat_khau_giao_vien !== undefined && String(moi.mat_khau_giao_vien).trim() !== caiDat_('mat_khau_giao_vien') && String(moi.mat_khau_giao_vien).trim().length < 6) loi_('Mật khẩu giáo viên cần ít nhất 6 ký tự');
    KHOA_CAI_DAT.forEach(function (k) {
      if (moi[k] === undefined) return;
      var v = String(moi[k]).trim(), r = doc_('CaiDat').filter(function (x) { return x.khoa === k; })[0];
      if (r) sua_('CaiDat', r._dong, { gia_tri: v }); else them_('CaiDat', { khoa: k, gia_tri: v });
    });
    return { ok: true };
  },

  // ---------- lớp, học sinh, phụ huynh ----------
  gvLopHs: function (yc) {
    docToken_(yc.token, 'gv');
    return {
      lop: doc_('Lop').map(function (l) { var o = lopRa_(l); o.dang_hoc = dangHoc_(l); o.ngay_bat_dau = ngay_(l.ngay_bat_dau); o.ghi_chu = l.ghi_chu; o.sheet_nhat_ky = l.sheet_nhat_ky ? 'https://docs.google.com/spreadsheets/d/' + l.sheet_nhat_ky + '/edit' : ''; return o; }),
      hoc_sinh: doc_('HocSinh').map(function (h) { return { ma_hs: h.ma_hs, ho_ten: h.ho_ten, ten_goi: h.ten_goi, ngay_sinh: h.ten_dang_nhap, nam_sinh: h.nam_sinh || '', ph_ten_con: moTenCon_(h) ? vietLien_(h.ten_goi || h.ho_ten) : '', mat_khau: h.mat_khau, lop: ds_(h.lop), ma_ph: h.ma_ph, lan_vao_cuoi: h.lan_vao_cuoi, ghi_chu: h.ghi_chu }; }),
      phu_huynh: doc_('PhuHuynh').map(function (p) { return { ma_ph: p.ma_ph, ho_ten: p.ho_ten, sdt: p.sdt, mat_khau: p.mat_khau, lan_vao_cuoi: p.lan_vao_cuoi }; })
    };
  },
  gvLuuLop: function (yc) {
    docToken_(yc.token, 'gv');
    var ten = String(yc.ten_lop || '').trim();
    if (!ten) loi_('Chưa có tên lớp');
    var thu = ds_(String(yc.thu || '').toUpperCase()).filter(function (t) { return /^(CN|[2-7])$/.test(t); }).join(',');
    var o = { ten_lop: ten, lich: String(yc.lich || '').trim(), thu: thu, gio: String(yc.gio || '').trim(), mau: yc.mau || '' };
    if (yc.sheet_nhat_ky !== undefined) { o.sheet_nhat_ky = maSheet_(yc.sheet_nhat_ky); if (o.sheet_nhat_ky && !/^[a-zA-Z0-9_-]{20,}$/.test(o.sheet_nhat_ky)) loi_('Link Google Sheet chưa đúng'); }
    if (yc.ma_lop) {
      var l = doc_('Lop').filter(function (x) { return x.ma_lop === yc.ma_lop; })[0];
      if (!l) loi_('Không thấy lớp');
      if (yc.dang_hoc !== undefined) o.dang_hoc = yc.dang_hoc ? '' : 'khong';
      sua_('Lop', l._dong, o);
      return { ma_lop: l.ma_lop };
    }
    // Mã lớp = tên lớp viết liền, không dấu, chữ thường: học sinh gõ tên lớp này khi đăng nhập
    var ma = ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (!ma) loi_('Tên lớp cần có chữ hoặc số');
    if (doc_('Lop').some(function (x) { return chuan_(x.ma_lop) === ma; })) loi_('Đã có lớp tên ' + ten);
    o.ma_lop = ma; o.ngay_bat_dau = yc.ngay_bat_dau || homNay_(); o.mau = o.mau || ['#FFC93C', '#7ED3B2', '#F6B8D1', '#FF6A2B'][doc_('Lop').length % 4];
    them_('Lop', o);
    return { ma_lop: ma };
  },
  gvXoaLop: function (yc) {
    docToken_(yc.token, 'gv');
    var l = doc_('Lop').filter(function (x) { return x.ma_lop === yc.ma_lop; })[0];
    if (!l) loi_('Không thấy lớp');
    if (hocSinhLop_(l.ma_lop).length) loi_('Lớp còn học sinh. Chuyển hoặc xoá các em trước.');
    if (doc_('BaiGiao').some(function (g) { return g.ma_lop === l.ma_lop && g.trang_thai !== 'xoa'; })) { sua_('Lop', l._dong, { dang_hoc: 'khong' }); return { an: true }; }
    xoa_('Lop', l._dong);
    return { ok: true };
  },
  gvLuuHs: function (yc) {
    docToken_(yc.token, 'gv');
    var hoTen = String(yc.ho_ten || '').trim(), ngay = String(yc.ngay_sinh || '').replace(/\D/g, '');
    var lops = (Array.isArray(yc.lop) ? yc.lop : ds_(yc.lop)).filter(String);
    if (!hoTen) loi_('Chưa có họ tên');
    var nam = '';
    if (/^\d{8}$/.test(ngay)) { nam = ngay.slice(4); ngay = ngay.slice(0, 4); if (Number(nam) < 1990 || Number(nam) > Number(homNay_().slice(0, 4))) loi_('Năm sinh ' + nam + ' không đúng'); }
    if (!/^\d{4}$/.test(ngay)) loi_('Ngày sinh gõ ngày, tháng (và năm), ví dụ 24/02/2012 là 24022012');
    var dd = Number(ngay.slice(0, 2)), mm = Number(ngay.slice(2));
    if (dd < 1 || dd > 31 || mm < 1 || mm > 12) loi_('Ngày sinh ' + ngay + ' không đúng (ngày trước, tháng sau)');
    if (!lops.length) loi_('Chưa chọn lớp');
    lops.forEach(function (m) { if (!doc_('Lop').some(function (l) { return l.ma_lop === m; })) loi_('Không có lớp ' + m); });
    var trung = doc_('HocSinh').filter(function (h) { return h.ma_hs !== yc.ma_hs && h.ten_dang_nhap === ngay && ds_(h.lop).some(function (m) { return lops.indexOf(m) >= 0; }); })[0];
    if (trung) loi_('Trong lớp đã có ' + (trung.ten_goi || trung.ho_ten) + ' cùng ngày sinh ' + ngay + '. Hai em cùng lớp không được trùng ngày sinh.');
    // Phụ huynh: theo số điện thoại; có rồi thì dùng chung (anh chị em), chưa có thì tạo, mật khẩu 6 số
    var cu = yc.ma_hs ? doc_('HocSinh').filter(function (x) { return x.ma_hs === yc.ma_hs; })[0] : null;
    if (!nam && cu && cu.ten_dang_nhap === ngay) nam = cu.nam_sinh || '';
    var phTrong = cu && cu.ma_ph ? doc_('PhuHuynh').filter(function (p) { return p.ma_ph === cu.ma_ph && !String(p.sdt).trim(); })[0] : null; // tài khoản chưa có SĐT
    var maPh = phTrong ? phTrong.ma_ph : '', sdt = String(yc.ph_sdt || '').replace(/\D/g, '');
    if (sdt) {
      if (sdt.length < 9) loi_('Số điện thoại phụ huynh chưa đủ số');
      var ph = doc_('PhuHuynh').filter(function (p) { var a = String(p.sdt).replace(/\D/g, ''); return a === sdt || '0' + a === sdt || a === '0' + sdt; })[0];
      if (ph) { maPh = ph.ma_ph; if (String(yc.ph_ten || '').trim() && String(yc.ph_ten).trim() !== ph.ho_ten) sua_('PhuHuynh', ph._dong, { ho_ten: String(yc.ph_ten).trim() }); }
      else {
        var mk = String(100000 + parseInt(nen.uuid().replace(/-/g, '').slice(0, 8), 16) % 900000);
        var oPh = { ho_ten: String(yc.ph_ten || '').trim() || ('Phụ huynh ' + (String(yc.ten_goi || '').trim() || hoTen)), sdt: sdt.charAt(0) === '0' ? sdt : '0' + sdt, mat_khau: mk };
        if (phTrong) sua_('PhuHuynh', phTrong._dong, oPh);
        else { maPh = oPh.ma_ph = maMoi_('ph-'); them_('PhuHuynh', oPh); }
      }
    }
    var o = { ho_ten: hoTen, ten_goi: String(yc.ten_goi || '').trim() || hoTen.split(/\s+/).slice(-2).join(' '), ten_dang_nhap: ngay, mat_khau: ngay, nam_sinh: nam, lop: lops.join(','), ma_ph: maPh, ghi_chu: String(yc.ghi_chu || '').trim() };
    if (yc.ma_hs) {
      var h = cu;
      if (!h) loi_('Không thấy học sinh');
      sua_('HocSinh', h._dong, o);
      return { ma_hs: h.ma_hs };
    }
    o.ma_hs = maMoi_('hs-');
    them_('HocSinh', o);
    return { ma_hs: o.ma_hs };
  },
  gvXoaHs: function (yc) {
    docToken_(yc.token, 'gv');
    var h = doc_('HocSinh').filter(function (x) { return x.ma_hs === yc.ma_hs; })[0];
    if (!h) loi_('Không thấy học sinh');
    xoa_('HocSinh', h._dong);
    // Phụ huynh không còn con nào học thì xoá luôn
    if (h.ma_ph && !doc_('HocSinh').some(function (x) { return x.ma_ph === h.ma_ph; })) {
      var p = doc_('PhuHuynh').filter(function (x) { return x.ma_ph === h.ma_ph; })[0];
      if (p) xoa_('PhuHuynh', p._dong);
    }
    return { ok: true };
  },

  // ---------- học sinh ----------
  hsTrangChu: function (yc) {
    var me = docToken_(yc.token, 'hs');
    return trangHocSinh_(me.id);
  },
  hsBai: async function (yc) {
    var me = docToken_(yc.token, 'hs');
    var g = baiCuaEm_(me.id, yc.ma_giao);
    var tatKq = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === me.id; });
    var thay = tatKq.filter(laThay_).pop();
    var kq = tatKq.filter(function (r) { return !laThay_(r); })
      .map(function (r) { return { luot: Number(r.luot), diem: Number(r.diem), diem_toi_da: Number(r.diem_toi_da), phan_tram: pt_(r), thoi_gian_giay: Number(r.thoi_gian_giay), luc: String(r.thoi_diem), ghi_chu: r.ghi_chu || '' }; });
    var mt = moTaBaiEm_(g, me.id); mt.noi_dung = String(g.noi_dung || '');
    var cuoi = tatKq.filter(function (r) { return !laThay_(r); }).pop();
    var anh = cuoi && cuoi.anh ? await nen.linkAnh(ds_(cuoi.anh)) : [];
    var td = doc_('TienDo').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === me.id; }).pop();
    return { bai: mt, luot: kq, anh: anh, diem_thay: thay ? { phan_tram: pt_(thay), ghi_chu: thay.ghi_chu || '' } : null,
      tien_do: td ? { du_lieu: td.du_lieu, bat_dau: Number(td.bat_dau) || 0, da_lam_giay: Number(td.da_lam_giay) || 0, roi_tab: Number(td.roi_tab) || 0, luc: td.luc } : null };
  },
  // Bài làm dở: web cất hộ bài (bài theo Chuẩn bài v2), mỗi em mỗi bài một bản
  hsLuuTienDo: function (yc) {
    var me = docToken_(yc.token, 'hs');
    var g = baiCuaEm_(me.id, yc.ma_giao);
    var d = String(yc.du_lieu || '');
    if (!d) loi_('Không có dữ liệu');
    if (d.length > 150000) loi_('Phần làm dở quá lớn, không lưu được');
    var o = { ma_giao: g.ma_giao, ma_hs: me.id, du_lieu: d, bat_dau: Number(yc.bat_dau) || '', da_lam_giay: Number(yc.da_lam_giay) || 0, roi_tab: Number(yc.roi_tab) || 0, luc: bayGio_() };
    var cu = doc_('TienDo').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === me.id; });
    if (cu.length) { sua_('TienDo', cu[0]._dong, o); cu.slice(1).forEach(function (r) { xoa_('TienDo', r._dong); }); }
    else them_('TienDo', o);
    return { luc: o.luc };
  },
  hsXoaTienDo: function (yc) {
    var me = docToken_(yc.token, 'hs');
    doc_('TienDo').filter(function (r) { return r.ma_giao === yc.ma_giao && r.ma_hs === me.id; }).forEach(function (r) { xoa_('TienDo', r._dong); });
    return { ok: true };
  },
  nopKetQua: function (yc) {
    var me = docToken_(yc.token, 'hs');
    var g = baiCuaEm_(me.id, yc.ma_giao);
    var k = yc.ket_qua || {};
    var diem = Number(k.diem), toiDa = Number(k.diem_toi_da);
    if (!(toiDa > 0) || isNaN(diem)) loi_('Kết quả bài không hợp lệ');
    var cau = Array.isArray(k.cau) ? k.cau.slice(0, 300) : [];
    var luot = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === me.id && !laThay_(r); }).length + 1;
    var luc = bayGio_();
    them_('KetQua', { thoi_diem: luc, ma_giao: g.ma_giao, ma_hs: me.id, luot: luot, diem: diem, diem_toi_da: toiDa,
      phan_tram: Math.round(diem / toiDa * 100), thoi_gian_giay: Number(k.thoi_gian_giay) || '', so_cau: cau.length, roi_tab: k.kieu === 'kiem_tra' ? (Number(k.roi_tab) || 0) : '' });
    doc_('TienDo').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === me.id; }).forEach(function (r) { xoa_('TienDo', r._dong); });
    themNhieu_('KetQuaCau', cau.map(function (c) {
      c = c || {};
      return { thoi_diem: luc, ma_giao: g.ma_giao, ma_hs: me.id, luot: luot, ma_cau: String(c.ma || '').slice(0, 40),
        de: String(c.de || '').slice(0, 500), dang: String(c.dang || '').slice(0, 30), dap_an_dung: String(c.dap_an_dung == null ? '' : c.dap_an_dung).slice(0, 200),
        em_tra_loi: String(c.em_tra_loi == null ? '' : c.em_tra_loi).slice(0, 200), dung: c.dung === true, kien_thuc: String(c.kien_thuc || '').slice(0, 100),
        lua_chon: Array.isArray(c.lua_chon) ? JSON.stringify(c.lua_chon.slice(0, 8).map(function (x) { return String(x).slice(0, 200); })) : '' };
    }));
    return { luot: luot, phan_tram: Math.round(diem / toiDa * 100) };
  },
  hsTrang: function (yc) {
    var me = docToken_(yc.token, 'hs');
    var t = trangCuaEm_(me.id, yc.ma_giao), hom = homNay_();
    var bai = doc_('BaiGiao').filter(function (g) { return g.thuoc_trang === t.ma_giao && g.trang_thai !== 'xoa' && apDung_(g, me.id) && !daBo_(g.ma_giao, me.id); }).map(function (g) {
      var kq = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === me.id; });
      var o = moTaBaiEm_(g, me.id); o.so_luot = kq.length; o.diem_cao = maxPt_(kq); o.qua_han = !kq.length && o.han_nop && o.han_nop < hom;
      return o;
    });
    var mt = moTaBai_(t); mt.noi_dung = String(t.noi_dung || '');
    return { trang: mt, bai: bai };
  },
  hsDanhDauXong: async function (yc) {
    var me = docToken_(yc.token, 'hs');
    var g = baiCuaEm_(me.id, yc.ma_giao);
    if (g.cach_cham !== 'danh_dau') loi_('Bài này tự chấm điểm, em làm bài rồi bấm Nộp bài nhé');
    var cu = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === me.id && !laThay_(r); });
    var gc = String(yc.ghi_chu || '').trim().slice(0, 1000);
    // Ảnh chụp bài làm: gửi ảnh mới thì thay toàn bộ ảnh cũ (tối đa 20 ảnh, mỗi ảnh dưới khoảng 2 MB)
    var anhMoi = Array.isArray(yc.anh) ? yc.anh.slice(0, 20) : null, duong = null;
    if (anhMoi && anhMoi.length) {
      duong = [];
      for (var i = 0; i < anhMoi.length; i++) {
        var a = String(anhMoi[i] || ''), m = a.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
        if (!m) loi_('Ảnh thứ ' + (i + 1) + ' không đọc được');
        if (m[2].length > 2800000) loi_('Ảnh thứ ' + (i + 1) + ' quá lớn');
        var p = g.ma_giao + '/' + me.id + '/' + nen.uuid().replace(/-/g, '').slice(0, 12) + (m[1] === 'image/png' ? '.png' : m[1] === 'image/webp' ? '.webp' : '.jpg');
        await nen.luuAnh(p, m[2], m[1]);
        duong.push(p);
      }
      var anhCu = cu.length ? ds_(cu[cu.length - 1].anh) : [];
      if (anhCu.length) { try { await nen.xoaAnh(anhCu); } catch (e) {} }
    }
    var o = { ghi_chu: gc }; if (duong) o.anh = duong.join(',');
    // Nộp lại giữ nguyên lúc nộp lần đầu, để thầy biết em có nộp đúng hạn không.
    if (!cu.length) them_('KetQua', Object.assign({ thoi_diem: bayGio_(), ma_giao: g.ma_giao, ma_hs: me.id, luot: 1, diem: '', diem_toi_da: '', phan_tram: '', thoi_gian_giay: '', so_cau: 0 }, o));
    else sua_('KetQua', cu[cu.length - 1]._dong, o);
    return { luot: cu.length || 1, ghi_chu: gc };
  },
  hsKetQua: function (yc) {
    var me = docToken_(yc.token, 'hs');
    return ketQuaThang_(me.id, yc.thang || homNay_().slice(0, 7));
  },

  // ---------- phụ huynh ----------
  phTrangChu: function (yc) {
    var me = docToken_(yc.token, 'ph');
    var ph = doc_('PhuHuynh').filter(function (x) { return x.ma_ph === me.id; })[0];
    var thang = yc.thang || homNay_().slice(0, 7);
    var con = doc_('HocSinh').filter(function (x) { return x.ma_ph === me.id; }).map(function (hs) {
      var kq = ketQuaThang_(hs.ma_hs, thang);
      kq.forEach(function (k) { // % BTVN theo nhật ký buổi học (em và trung bình lớp)
        k.btvn_nk = tbPt_(lichHocEm_(hs.ma_hs, k.ma_lop, thang).map(function (x) { return x.pt_btvn; }));
        var tatCa = []; hocSinhLop_(k.ma_lop).forEach(function (h) { tatCa = tatCa.concat(lichHocEm_(h.ma_hs, k.ma_lop, thang).map(function (x) { return x.pt_btvn; })); });
        k.btvn_nk_lop = tbPt_(tatCa);
      });
      return { ma_hs: hs.ma_hs, ten: hs.ten_goi || hs.ho_ten, ho_ten: hs.ho_ten, ket_qua: kq,
        bao_cao: doc_('BaoCao').filter(function (b) { return b.ma_hs === hs.ma_hs && b.trang_thai === 'da_gui'; }).map(function (b) { return { thang: b.thang, ma_lop: b.ma_lop, ngay_gui: b.ngay_gui || '' }; }),
        hoc_phi: doc_('HocPhi').filter(function (h) { return h.ma_hs === hs.ma_hs; }).map(function (h) {
          return { thang: String(h.thang), so_tien: Number(h.so_tien), so_buoi: h.so_buoi, han: ngay_(h.han), trang_thai: h.trang_thai, noi_dung_ck: h.noi_dung_ck };
        }) };
    });
    return { ten: ph ? ph.ho_ten : '', con: con, chuyen_khoan: { ngan_hang: caiDat_('ngan_hang'), so_tai_khoan: caiDat_('so_tai_khoan'), chu_tai_khoan: caiDat_('chu_tai_khoan') } };
  },

  // Web phụ huynh: mọi thứ của các con, gom theo buổi. Không trả điểm trung bình lớp.
  phBuoi: function (yc) {
    var me = docToken_(yc.token, 'ph'), ph = phTheoMa_(me.id);
    return { ten: ph ? ph.ho_ten : '', hom_nay: homNay_(), con: doc_('HocSinh').filter(function (x) { return x.ma_ph === me.id; }).map(function (hs) {
      return { ma_hs: hs.ma_hs, ten: hs.ten_goi || hs.ho_ten, ho_ten: hs.ho_ten,
        lop: ds_(hs.lop).map(function (m) { var l = lopTheoMa_(m); return l ? { ma_lop: m, ten: l.ten_lop, thu: ds_(l.thu), buoi: buoiChoPh_(hs, m) } : null; }).filter(Boolean),
        bao_cao: doc_('BaoCao').filter(function (b) { return b.ma_hs === hs.ma_hs && b.trang_thai === 'da_gui'; }).map(function (b) { return { thang: b.thang, ma_lop: b.ma_lop, ngay_gui: b.ngay_gui || '' }; }),
        hoc_phi: doc_('HocPhi').filter(function (h) { return h.ma_hs === hs.ma_hs; }).map(function (h) {
          return { thang: String(h.thang), so_tien: Number(h.so_tien), so_buoi: h.so_buoi, han: ngay_(h.han), trang_thai: h.trang_thai, noi_dung_ck: h.noi_dung_ck };
        }) };
    }), chuyen_khoan: { ngan_hang: caiDat_('ngan_hang'), so_tai_khoan: caiDat_('so_tai_khoan'), chu_tai_khoan: caiDat_('chu_tai_khoan') } };
  },
  phKhoaBao: async function (yc) { docToken_(yc.token, 'ph'); return { khoa: await nen.khoaDay() }; },
  phBatBao: async function (yc) { // bật thông báo trên máy này, gửi luôn một thông báo mẫu
    var me = docToken_(yc.token, 'ph'), d = yc.dk || {}, k = d.keys || {};
    if (!nen.diaChiDay(d.endpoint) || !/^[\w-]{80,100}=*$/.test(k.p256dh || '') || !/^[\w-]{16,40}=*$/.test(k.auth || '')) loi_('Máy này chưa đăng ký được thông báo');
    var o = { ma_ph: me.id, endpoint: d.endpoint, p256dh: k.p256dh, auth: k.auth, may: String(yc.may || '').slice(0, 40), luc: bayGio_() };
    var cu = doc_('DangKyBao').filter(function (x) { return x.endpoint === d.endpoint; })[0];
    if (cu) sua_('DangKyBao', cu._dong, o);
    else {
      var cua = doc_('DangKyBao').filter(function (x) { return x.ma_ph === me.id; });
      if (cua.length >= 10) xoa_('DangKyBao', cua[0]._dong);
      them_('DangKyBao', o);
    }
    var con = doc_('HocSinh').filter(function (x) { return x.ma_ph === me.id; }), tin = null;
    con.forEach(function (hs) { ds_(hs.lop).forEach(function (m) { var b = buoiChoPh_(hs, m)[0]; if (!tin && b) tin = tinBuoi_(hs, b, m); }); });
    return { gui: await nen.day(o, tin || { tieu_de: 'Phụ huynh đã bật thông báo', noi_dung: 'Thầy Thịnh sẽ báo kết quả của con ở đây.' }) };
  },
  // Phụ huynh bấm "Tôi đã chuyển tiền": chuyển sang chờ thầy xác nhận (huy: bấm nhầm)
  phBaoDaNop: function (yc) {
    var me = docToken_(yc.token, 'ph'), hs = doc_('HocSinh').filter(function (x) { return x.ma_hs === yc.ma_hs && x.ma_ph === me.id; })[0];
    var hp = hs && doc_('HocPhi').filter(function (x) { return x.ma_hs === hs.ma_hs && String(x.thang) === String(yc.thang); })[0];
    if (!hp) loi_('Web không tìm thấy học phí tháng này');
    if (hp.trang_thai === 'Đã đóng') loi_('Thầy Thịnh đã xác nhận học phí tháng này rồi');
    sua_('HocPhi', hp._dong, { trang_thai: yc.huy ? 'Chưa đóng' : 'Chờ xác nhận' });
    return { trang_thai: yc.huy ? 'Chưa đóng' : 'Chờ xác nhận' };
  },
  // ---------- học phí (giáo viên) ----------
  gvHocPhi: function (yc) {
    docToken_(yc.token, 'gv');
    var thang = /^\d{4}-\d{2}$/.test(yc.thang || '') ? yc.thang : homNay_().slice(0, 7);
    return { thang: thang, lop: doc_('Lop').filter(dangHoc_).map(function (l) { return { ma_lop: l.ma_lop, ten: l.ten_lop, hs: hocSinhLop_(l.ma_lop).map(function (h) {
      var hp = doc_('HocPhi').filter(function (x) { return x.ma_hs === h.ma_hs && String(x.thang) === thang; })[0] || {};
      return { ma_hs: h.ma_hs, ten: h.ten_goi || h.ho_ten, so_buoi: hp.so_buoi || '', so_tien: hp.so_tien || '', han: ngay_(hp.han), trang_thai: hp.trang_thai || '' };
    }) }; }) };
  },
  gvLuuHocPhi: function (yc) { // ds: [{ ma_hs, so_buoi, so_tien, han, trang_thai }]; số tiền trống thì bỏ học phí tháng đó
    docToken_(yc.token, 'gv');
    if (!/^\d{4}-\d{2}$/.test(yc.thang || '')) loi_('Chưa chọn tháng');
    (yc.ds || []).forEach(function (d) {
      var hs = doc_('HocSinh').filter(function (x) { return x.ma_hs === d.ma_hs; })[0]; if (!hs) loi_('Không thấy học sinh');
      var ten = hs.ten_goi || hs.ho_ten, tien = String(d.so_tien || '').replace(/\D/g, ''), cu = doc_('HocPhi').filter(function (x) { return x.ma_hs === hs.ma_hs && String(x.thang) === yc.thang; })[0];
      if (!tien) { if (cu) xoa_('HocPhi', cu._dong); return; }
      if (Number(tien) < 1000) loi_('Số tiền của ' + ten + ' chưa đúng, gõ đủ số, ví dụ 1600000');
      var tt = ['Chưa đóng', 'Chờ xác nhận', 'Đã đóng'].indexOf(d.trang_thai) >= 0 ? d.trang_thai : 'Chưa đóng';
      var o = { so_tien: tien, so_buoi: String(d.so_buoi || '').replace(/\D/g, ''), han: ngay_(d.han), trang_thai: tt, noi_dung_ck: (boDau_(ten) + ' hoc phi t' + Number(yc.thang.slice(5))).toUpperCase() };
      if (cu) sua_('HocPhi', cu._dong, o); else them_('HocPhi', Object.assign({ ma_hs: hs.ma_hs, thang: yc.thang }, o));
    });
    return { ok: true };
  },
  phTatBao: function (yc) {
    var me = docToken_(yc.token, 'ph');
    doc_('DangKyBao').filter(function (x) { return x.ma_ph === me.id && x.endpoint === yc.endpoint; }).forEach(function (x) { xoa_('DangKyBao', x._dong); });
    return { ok: true };
  },
  // Máy chủ tự gọi 5 phút một lần (pg_cron). Trước giờ học 1 tiếng: báo phụ huynh con đủ hay thiếu bài về nhà.
  nhacBai: async function (yc) {
    var khoa = nen.bien('KHOA_CRON'); if (!khoa || String(yc.khoa || '') !== khoa) loi_('Khoá không đúng');
    var nay = bayGio_(), hom = homNay_(), tu = caiDat_('ph_tu_ngay') || hom, xong = [];
    var lops = doc_('Lop').filter(function (l) { var g = gioCuaNgay_(l, hom); return dangHoc_(l) && g && nay >= truPhut_(hom + 'T' + g + ':00', 60) && nay < hom + 'T' + g + ':00'; });
    for (var i = 0; i < lops.length; i++) {
      var l = lops[i], daNhac = {}; doc_('NhacBai').forEach(function (x) { daNhac[x.ma_giao] = 1; });
      var bai = doc_('BaiGiao').filter(function (g) { return !laTrang_(g) && g.ma_lop === l.ma_lop && g.trang_thai !== 'xoa' && !ds_(g.hoc_sinh).length && ngay_(g.ngay_buoi) >= tu && ngay_(g.han_nop) && ngay_(g.han_nop) <= hom && !daNhac[g.ma_giao]; });
      if (!bai.length) continue;
      bai.forEach(function (g) { them_('NhacBai', { ma_giao: g.ma_giao, luc: nay }); });
      var hs = hocSinhLop_(l.ma_lop), n = 0;
      for (var j = 0; j < hs.length; j++) {
        var ds = bai.filter(function (g) { return !daBo_(g.ma_giao, hs[j].ma_hs); }).map(function (g) { return baiPh_(g, hs[j].ma_hs, l); }).filter(function (x) { return x.tt !== 'cho'; });
        if (ds.length && await guiPh_(hs[j], tinBai_(hs[j], ds, l.ma_lop)) === 'da') n++;
      }
      xong.push({ lop: l.ma_lop, bai: bai.length, da_gui: n });
    }
    return xong;
  },
  // Thầy bấm "Báo phụ huynh" ở một buổi: gửi cho mọi máy đã bật thông báo
  gvBaoPh: async function (yc) {
    docToken_(yc.token, 'gv');
    var b = doc_('Buoi').filter(function (x) { return x.ma_buoi === yc.ma_buoi; })[0]; if (!b) loi_('Không thấy buổi học');
    var da = [], chua = [], loi = [], hs = hocSinhLop_(b.ma_lop);
    for (var i = 0; i < hs.length; i++) {
      var bu = buoiChoPh_(hs[i], b.ma_lop).filter(function (x) { return x.ngay === b.ngay; })[0];
      var kq = bu ? await guiPh_(hs[i], tinBuoi_(hs[i], bu, b.ma_lop)) : 'chua';
      (kq === 'da' ? da : kq === 'loi' ? loi : chua).push(hs[i].ten_goi || hs[i].ho_ten);
    }
    return { da_gui: da, chua_bat: chua, loi: loi };
  },

  phLichHoc: function (yc) {
    var me = docToken_(yc.token, 'ph');
    var thang = yc.thang ? String(yc.thang).slice(0, 7) : '';
    return { con: doc_('HocSinh').filter(function (x) { return x.ma_ph === me.id; }).map(function (hs) {
      return { ma_hs: hs.ma_hs, ten: hs.ten_goi || hs.ho_ten, lop: ds_(hs.lop).map(function (m) { var l = lopTheoMa_(m); return l ? { ma_lop: m, ten: l.ten_lop, buoi: lichHocEm_(hs.ma_hs, m, thang) } : null; }).filter(Boolean) };
    }) };
  },
  phBaoCao: function (yc) {
    var me = docToken_(yc.token, 'ph');
    return { con: doc_('HocSinh').filter(function (x) { return x.ma_ph === me.id; }).map(function (hs) {
      var bc = doc_('BaoCao').filter(function (b) { return b.ma_hs === hs.ma_hs && b.trang_thai === 'da_gui'; }).sort(function (a, b) { return a.thang < b.thang ? 1 : -1; });
      return { ma_hs: hs.ma_hs, ten: hs.ten_goi || hs.ho_ten, ho_ten: hs.ho_ten, bao_cao: bc.map(function (b) {
        var l = lopTheoMa_(b.ma_lop), kq = ketQuaThang_(hs.ma_hs, b.thang).filter(function (k) { return k.ma_lop === b.ma_lop; })[0];
        return { thang: b.thang, ma_lop: b.ma_lop, ten_lop: l ? l.ten_lop : b.ma_lop, ket_qua: kq, btvn_nk: tbPt_(lichHocEm_(hs.ma_hs, b.ma_lop, b.thang).map(function (x) { return x.pt_btvn; })),
          diem_sang: b.diem_sang, can_co: b.can_co, loi_nhan: b.loi_nhan, ngay_gui: b.ngay_gui };
      }) };
    }) };
  },

  // ---------- giáo viên ----------
  gvDuLieu: function (yc) {
    docToken_(yc.token, 'gv');
    return {
      lop: doc_('Lop').filter(dangHoc_).map(lopRa_),
      hoc_sinh: doc_('HocSinh').map(function (h) { return { ma_hs: h.ma_hs, ho_ten: h.ho_ten, ten_goi: h.ten_goi, lop: ds_(h.lop) }; }),
      nhan: ds_(caiDat_('nhan') || 'Bài trên web,Phiếu kèm clip,Clip chữa bài,Đề kiểm tra'),
      web_goc: prop_('WEB_GOC'), co_github: !!prop_('GITHUB_TOKEN')
    };
  },
  gvTongQuan: function (yc) {
    docToken_(yc.token, 'gv');
    var hom = homNay_();
    var lops = doc_('Lop').filter(dangHoc_).map(function (l) {
      var hsLop = hocSinhLop_(l.ma_lop);
      var giao = doc_('BaiGiao').filter(function (g) { return !laTrang_(g) && g.ma_lop === l.ma_lop && g.trang_thai !== 'xoa' && !ds_(g.hoc_sinh).length; })
        .sort(function (a, b) { return ngay_(b.ngay_buoi) < ngay_(a.ngay_buoi) ? -1 : 1; });
      var buoi = giao.length ? ngay_(giao[0].ngay_buoi) : '';
      var baiBuoi = giao.filter(function (g) { return ngay_(g.ngay_buoi) === buoi && !ds_(g.hoc_sinh).length; });
      var du = 0, dang = 0, chua = [];
      hsLop.forEach(function (h) {
        var can = baiBuoi.filter(function (g) { return apDung_(g, h.ma_hs) && !daBo_(g.ma_giao, h.ma_hs); });
        if (!can.length) return;
        var conLai = can.filter(function (g) { return !daLam_(g.ma_giao, h.ma_hs); });
        if (!conLai.length) du++; else if (conLai.length < can.length) dang++;
        else chua.push({ ma_hs: h.ma_hs, ten: h.ten_goi || h.ho_ten, ho_ten: h.ho_ten, ma_giao: conLai.map(function (g) { return g.ma_giao; }) });
      });
      var tb = trungBinhLop_(l.ma_lop, hom.slice(0, 7));
      return { ma_lop: l.ma_lop, ten: l.ten_lop, lich: l.lich, mau: l.mau || '#FFC93C', si_so: hsLop.length, buoi: buoi,
        du: du, dang: dang, chua_lam: chua, tb_thang: tb, chua_mo: !hsLop.length };
    });
    return { lop: lops };
  },
  gvBangLop: function (yc) {
    docToken_(yc.token, 'gv');
    var hsLop = hocSinhLop_(yc.ma_lop);
    var giao = doc_('BaiGiao').filter(function (g) { return !laTrang_(g) && g.ma_lop === yc.ma_lop && g.trang_thai !== 'xoa' && (!yc.ngay_buoi || ngay_(g.ngay_buoi) === yc.ngay_buoi); })
      .sort(function (a, b) { return ngay_(b.ngay_buoi) < ngay_(a.ngay_buoi) ? -1 : 1; }).slice(0, 30);
    var hom = homNay_();
    var lop = doc_('Lop').filter(function (l) { return l.ma_lop === yc.ma_lop; })[0] || {};
    var gioHoc = !!gioBatDau_(lop.gio);
    function hanLuc(g, maHs) { var h = hanEm_(g, maHs); return h ? h + 'T' + (gioCuaNgay_(lop, h) || '23:59') + ':00' : ''; }
    function hanNop(g, luc, maHs) { // so lúc nộp lần đầu với hạn (hạn = giờ vào học ngày hạn, lớp chưa có giờ thì hết ngày hạn)
      var hl = hanLuc(g, maHs); luc = String(luc || '').slice(0, 19);
      if (!hl || !luc) return { nop_luc: luc, dung_han: null, muon_ngay: 0 };
      if (luc <= hl) return { nop_luc: luc, dung_han: true, muon_ngay: 0 };
      var n = Math.round((new Date(luc.slice(0, 10) + 'T12:00:00') - new Date(hl.slice(0, 10) + 'T12:00:00')) / 864e5);
      return { nop_luc: luc, dung_han: false, muon_ngay: n };
    }
    return {
      gio_hoc: gioHoc,
      bai: giao.map(function (g) { var o = moTaBai_(g); o.han_luc = hanLuc(g); return o; }),
      hang: hsLop.map(function (h) {
        return { ma_hs: h.ma_hs, ten: h.ho_ten, o: giao.map(function (g) {
          if (!apDung_(g, h.ma_hs)) return { trang_thai: 'khong_giao' };
          if (daBo_(g.ma_giao, h.ma_hs)) return { trang_thai: 'da_bo' };
          var kq = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === h.ma_hs; });
          var ll = lamLai_(g.ma_giao, h.ma_hs), them = ll ? { lam_lai: true, han_em: hanLuc(g, h.ma_hs) } : {};
          if (!kq.length) return Object.assign({ trang_thai: (hanLuc(g, h.ma_hs) && hanLuc(g, h.ma_hs) < bayGio_()) ? 'qua_han' : 'chua_lam' }, them);
          var tu = kq.filter(function (r) { return !laThay_(r); }).sort(function (a, b) { return String(a.thoi_diem) < String(b.thoi_diem) ? -1 : 1; }), th = kq.filter(laThay_).pop();
          if (!tu.length) return { trang_thai: 'da_lam', thay_nhap: true, ghi_chu_thay: th.ghi_chu || '', luot: 0, phan_tram_dau: null, phan_tram_cao: pt_(th), thoi_gian_giay: 0, ghi_chu: '', luc: th.thoi_diem, so_anh: 0, nop_luc: '', dung_han: null, muon_ngay: 0 };
          kq = tu.concat(th ? [th] : []);
          var roi = tu.filter(function (r) { return r.roi_tab !== ''; }).map(function (r) { return Number(r.roi_tab) || 0; });
          return Object.assign({ trang_thai: 'da_lam', roi_tab: roi.length ? roi[roi.length - 1] : null, thay_nhap: !!th, ghi_chu_thay: th ? th.ghi_chu || '' : '', luot: tu.length, phan_tram_dau: pt_(tu[0]), phan_tram_cao: maxPt_(kq), thoi_gian_giay: Number(tu[0].thoi_gian_giay) || 0, ghi_chu: tu[tu.length - 1].ghi_chu || '', luc: tu[tu.length - 1].thoi_diem, so_anh: ds_(tu[tu.length - 1].anh).length }, hanNop(g, tu[0].thoi_diem, h.ma_hs), them);
        }) };
      })
    };
  },
  gvGiaoBai: async function (yc) {
    docToken_(yc.token, 'gv');
    var lop = doc_('Lop').filter(function (l) { return l.ma_lop === yc.ma_lop; })[0];
    if (!lop) loi_('Chưa chọn lớp');
    if (!String(yc.ten_bai || '').trim()) loi_('Chưa có tên bài');
    var link = String(yc.link || '').trim(), maBai = String(yc.ma_bai || '').trim();
    if (yc.file_html) {
      kiemChuanBai_(yc.file_html);
      maBai = maBai.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
      if (!maBai) loi_('Chưa có phần cuối của link bài');
      link = await dayLenGithub_(maBai, yc.file_html, yc.ghi_de === true);
    }
    var noiDung = String(yc.noi_dung || '');
    if (noiDung.length > 45000) loi_('Nội dung quá dài (tối đa khoảng 45.000 ký tự)');
    if (yc.cach === 'noi_dung' && !noiDung.replace(/<[^>]*>/g, '').trim()) loi_('Chưa có nội dung');
    if (!link && !noiDung) loi_('Chưa có file bài, link bài hoặc nội dung');
    var ngayBuoi = yc.ngay_buoi || homNay_();
    var g = { ma_giao: maMoi_('g'), ma_bai: maBai || (link ? chuanLink_(link) : 'noi-dung'), ten_bai: String(yc.ten_bai).trim(), link: link,
      nhan: yc.nhan || '', ma_lop: lop.ma_lop, hoc_sinh: (yc.hoc_sinh || []).join(','), ngay_buoi: ngayBuoi,
      han_nop: yc.han_nop || hanMacDinh_(lop, ngayBuoi), cach_cham: yc.cach_cham || (noiDung ? 'danh_dau' : (yc.file_html || laBaiWeb_(link) ? 'web' : 'danh_dau')), loi_dan: yc.loi_dan || '',
      ngay_tao: bayGio_(), trang_thai: 'dang_giao', noi_dung: noiDung, nop_anh: yc.nop_anh === 'khong' ? 'khong' : '' };
    them_('BaiGiao', g);
    return moTaBai_(g);
  },
  gvGiaoTrang: async function (yc) {
    docToken_(yc.token, 'gv');
    var lop = doc_('Lop').filter(function (l) { return l.ma_lop === yc.ma_lop; })[0];
    if (!lop) loi_('Chưa chọn lớp');
    if (!String(yc.ten_bai || '').trim()) loi_('Chưa có tên trang (ví dụ: Bài tập buổi 30/11)');
    var noiDung = String(yc.noi_dung || ''), ds = Array.isArray(yc.bai) ? yc.bai : [];
    if (noiDung.length > 45000) loi_('Nội dung quá dài (tối đa khoảng 45.000 ký tự)');
    var taiLieu = yc.tai_lieu === true; // trang chỉ để xem (ôn tập, mở rộng): không có bài, không tính vào thống kê
    if (taiLieu) ds = [];
    if (!ds.length && !taiLieu) loi_('Trang chưa có bài tập nào');
    if (taiLieu && !noiDung.replace(/<[^>]*>/g, '').trim() && noiDung.indexOf('href=') < 0) loi_('Chưa có nội dung');
    if (ds.length > 15) loi_('Một trang tối đa 15 bài');
    // Kiểm tra hết trước, rồi mới đưa file lên
    ds.forEach(function (b, i) {
      if (!String(b.ten_bai || '').trim()) loi_('Bài thứ ' + (i + 1) + ' chưa có tên');
      if (b.file_html) { try { kiemChuanBai_(b.file_html); } catch (e) { loi_('Bài "' + b.ten_bai + '": ' + e.message); } }
      else if (!/^https?:\/\//.test(String(b.link || '').trim())) loi_('Bài "' + b.ten_bai + '" chưa có link hoặc file');
    });
    var ngayBuoi = yc.ngay_buoi || homNay_(), han = yc.han_nop || hanMacDinh_(lop, ngayBuoi), luc = bayGio_();
    var maTrang = maMoi_('t'), hs = (yc.hoc_sinh || []).join(',');
    var links = [], maBais = [];
    for (var k = 0; k < ds.length; k++) {
      var b0 = ds[k], link0 = String(b0.link || '').trim(), mb0 = '';
      if (b0.file_html) {
        mb0 = String(b0.ma_bai || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        if (!mb0) loi_('Bài "' + b0.ten_bai + '" chưa có phần cuối của link');
        link0 = await dayLenGithub_(mb0, b0.file_html, b0.ghi_de === true);
      }
      links.push(link0); maBais.push(mb0);
    }
    var hang = ds.map(function (b, i) {
      var link = links[i], maBai = maBais[i];
      var g = { ma_giao: maMoi_('g'), ma_bai: maBai || chuanLink_(link), ten_bai: String(b.ten_bai).trim(), link: link, nhan: b.nhan || '',
        ma_lop: lop.ma_lop, hoc_sinh: hs, ngay_buoi: ngayBuoi, han_nop: han, cach_cham: (b.file_html || laBaiWeb_(link)) ? 'web' : 'danh_dau', loi_dan: '', ngay_tao: luc, trang_thai: 'dang_giao', noi_dung: '', thuoc_trang: maTrang, nop_anh: b.nop_anh === 'khong' ? 'khong' : '' };
      noiDung = noiDung.split('data-bai="' + String(b.tam || '').replace(/[^a-z0-9]/gi, '') + '"').join('data-bai="' + g.ma_giao + '"');
      return g;
    });
    var trang = { ma_giao: maTrang, ma_bai: 'trang', ten_bai: String(yc.ten_bai).trim(), link: '', nhan: taiLieu ? 'Tài liệu' : 'Trang buổi học', ma_lop: lop.ma_lop, hoc_sinh: hs,
      ngay_buoi: ngayBuoi, han_nop: han, cach_cham: 'trang', loi_dan: '', ngay_tao: luc, trang_thai: 'dang_giao', noi_dung: noiDung, thuoc_trang: '' };
    themNhieu_('BaiGiao', [trang].concat(hang));
    var r = moTaBai_(trang); r.bai = hang.map(moTaBai_);
    return r;
  },
  gvKiemTrung: function (yc) {
    docToken_(yc.token, 'gv');
    var link = chuanLink_(yc.link || ''), ten = chuan_(yc.ten_bai);
    var giao = doc_('BaiGiao').filter(function (g) { return g.trang_thai !== 'xoa'; });
    return {
      trung_link: link ? giao.filter(function (g) { return chuanLink_(g.link) === link; }).map(moTaBai_) : [],
      gan_ten: ten ? giao.filter(function (g) { var t = chuan_(g.ten_bai); return t === ten || (ten.length > 8 && (t.indexOf(ten) >= 0 || ten.indexOf(t) >= 0)); }).map(moTaBai_) : []
    };
  },
  gvBoBai: function (yc) {
    docToken_(yc.token, 'gv');
    (yc.ma_hs_ds || [yc.ma_hs]).forEach(function (m) { if (m && !daBo_(yc.ma_giao, m)) them_('BoBai', { ma_giao: yc.ma_giao, ma_hs: m, ngay: bayGio_() }); });
    return { ok: true };
  },
  gvHoanBoBai: function (yc) {
    docToken_(yc.token, 'gv');
    var r = doc_('BoBai').filter(function (x) { return x.ma_giao === yc.ma_giao && x.ma_hs === yc.ma_hs; });
    r.forEach(function (x) { xoa_('BoBai', x._dong); });
    return { ok: true };
  },
  // Thầy cho em làm lại: xoá sạch mọi lần làm của em ở bài này (điểm, từng câu, ảnh, bài làm dở, điểm thầy nhập),
  // không tính gì nữa; em làm lại từ đầu với hạn mới riêng (mặc định trước buổi học tiếp theo tính từ hôm nay).
  gvChoLamLai: async function (yc) {
    docToken_(yc.token, 'gv');
    var g = doc_('BaiGiao').filter(function (x) { return x.ma_giao === yc.ma_giao && x.trang_thai !== 'xoa' && !laTrang_(x); })[0];
    if (!g) loi_('Không thấy bài');
    var dsHs = (yc.ma_hs_ds || [yc.ma_hs]).filter(Boolean);
    if (!dsHs.length) loi_('Chưa chọn học sinh');
    var lop = doc_('Lop').filter(function (l) { return l.ma_lop === g.ma_lop; })[0] || {};
    var han = ngay_(yc.han_nop) || hanMacDinh_(lop, homNay_());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(han)) loi_('Hạn nộp không hợp lệ');
    var anh = [];
    dsHs.forEach(function (m) {
      doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === m; }).forEach(function (r) { anh = anh.concat(ds_(r.anh)); xoa_('KetQua', r._dong); });
      doc_('KetQuaCau').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === m; }).forEach(function (r) { xoa_('KetQuaCau', r._dong); });
      doc_('TienDo').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === m; }).forEach(function (r) { xoa_('TienDo', r._dong); });
      doc_('BoBai').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === m; }).forEach(function (r) { xoa_('BoBai', r._dong); });
      doc_('LamLai').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === m; }).forEach(function (r) { xoa_('LamLai', r._dong); });
      them_('LamLai', { ma_giao: g.ma_giao, ma_hs: m, han_nop: han, luc: bayGio_() });
    });
    if (anh.length) { try { await nen.xoaAnh(anh); } catch (e) {} }
    return { han_nop: han, so_em: dsHs.length };
  },
  gvXoaBai: function (yc) {
    docToken_(yc.token, 'gv');
    var g = doc_('BaiGiao').filter(function (x) { return x.ma_giao === yc.ma_giao; })[0];
    if (!g) loi_('Không thấy bài');
    sua_('BaiGiao', g._dong, { trang_thai: 'xoa' });
    if (laTrang_(g)) doc_('BaiGiao').filter(function (x) { return x.thuoc_trang === g.ma_giao && x.trang_thai !== 'xoa'; }).forEach(function (x) { sua_('BaiGiao', x._dong, { trang_thai: 'xoa' }); });
    return { ok: true };
  },
  // Xem bài nộp (ảnh chụp, link, ghi chú) của một bài
  gvBaiNop: async function (yc) {
    docToken_(yc.token, 'gv');
    var g = doc_('BaiGiao').filter(function (x) { return x.ma_giao === yc.ma_giao; })[0];
    if (!g) loi_('Không thấy bài');
    var hs = hocSinhLop_(g.ma_lop).filter(function (h) { return apDung_(g, h.ma_hs) && !daBo_(g.ma_giao, h.ma_hs); });
    var ds = [];
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i], kq = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === h.ma_hs; }), tu = kq.filter(function (r) { return !laThay_(r); }), cuoi = tu[tu.length - 1] || kq[kq.length - 1];
      ds.push({ ma_hs: h.ma_hs, ten: h.ten_goi || h.ho_ten, da_lam: !!cuoi, luc: cuoi ? cuoi.thoi_diem : '', ghi_chu: cuoi ? cuoi.ghi_chu : '', phan_tram: cuoi ? maxPt_(kq) : null,
        anh: cuoi && cuoi.anh ? await nen.linkAnh(ds_(cuoi.anh)) : [] });
    }
    return { bai: moTaBai_(g), hoc_sinh: ds };
  },
  // ---------- Sửa bài đã giao ----------
  gvChiTietBai: function (yc) {
    docToken_(yc.token, 'gv');
    var g = doc_('BaiGiao').filter(function (x) { return x.ma_giao === yc.ma_giao && x.trang_thai !== 'xoa'; })[0];
    if (!g) loi_('Không thấy bài');
    var o = moTaBai_(g); o.noi_dung = String(g.noi_dung || ''); o.hoc_sinh = ds_(g.hoc_sinh);
    o.bai_web = laBaiWeb_(g.link) && !laTrang_(g);
    if (laTrang_(g)) o.bai = doc_('BaiGiao').filter(function (x) { return x.thuoc_trang === g.ma_giao && x.trang_thai !== 'xoa'; }).map(function (x) {
      var m = moTaBai_(x); m.so_kq = doc_('KetQua').filter(function (r) { return r.ma_giao === x.ma_giao; }).length; return m;
    });
    return o;
  },
  gvSuaBai: async function (yc) {
    docToken_(yc.token, 'gv');
    var g = doc_('BaiGiao').filter(function (x) { return x.ma_giao === yc.ma_giao && x.trang_thai !== 'xoa'; })[0];
    if (!g) loi_('Không thấy bài');
    var lop = lopTheoMa_(g.ma_lop) || {};
    var ten = String(yc.ten_bai == null ? g.ten_bai : yc.ten_bai).trim();
    if (!ten) loi_('Chưa có tên bài');
    var ngayBuoi = yc.ngay_buoi || ngay_(g.ngay_buoi) || homNay_();
    var taiLieu = laTrang_(g) && !doc_('BaiGiao').some(function (x) { return x.thuoc_trang === g.ma_giao && x.trang_thai !== 'xoa'; }) && !(yc.bai || []).length;
    var han = yc.han_nop === undefined ? ngay_(g.han_nop) : (yc.han_nop || (taiLieu ? '' : hanMacDinh_(lop, ngayBuoi)));
    var doi = { ten_bai: ten, ngay_buoi: ngayBuoi, han_nop: han };
    if (yc.nhan !== undefined && !laTrang_(g)) doi.nhan = String(yc.nhan || '');
    if (yc.loi_dan !== undefined) doi.loi_dan = String(yc.loi_dan || '');
    if (yc.nop_anh !== undefined) doi.nop_anh = yc.nop_anh === 'khong' ? 'khong' : '';
    var noiDung = yc.noi_dung === undefined ? null : String(yc.noi_dung || '');
    if (noiDung !== null && noiDung.length > 45000) loi_('Nội dung quá dài (tối đa khoảng 45.000 ký tự)');
    if (yc.file_html) { // thay file bài: ghi đè đúng link cũ
      if (!laBaiWeb_(g.link)) loi_('Bài này không phải file trên web, không thay file được');
      kiemChuanBai_(yc.file_html);
      var ma = String(g.link).replace(/\/+$/, '').split('/bai/').pop().split('/')[0];
      await dayLenGithub_(ma, yc.file_html, true);
      doc_('TienDo').filter(function (r) { return r.ma_giao === g.ma_giao; }).forEach(function (r) { xoa_('TienDo', r._dong); }); // bài mới: bỏ phần làm dở của bài cũ
    } else if (yc.link !== undefined && !laTrang_(g)) {
      var link = String(yc.link || '').trim();
      if (link && !/^https?:\/\//.test(link)) loi_('Link phải bắt đầu bằng https://');
      if (link !== g.link) {
        doi.link = link; doi.ma_bai = chuanLink_(link) || g.ma_bai;
        if (!String(g.noi_dung || '') && link) doi.cach_cham = laBaiWeb_(link) ? 'web' : 'danh_dau';
      }
    }
    var themMoi = [], boDi = [];
    if (laTrang_(g)) {
      var con = doc_('BaiGiao').filter(function (x) { return x.thuoc_trang === g.ma_giao && x.trang_thai !== 'xoa'; });
      var ds = Array.isArray(yc.bai) ? yc.bai : [];
      if (con.length + ds.length > 15) loi_('Một trang tối đa 15 bài');
      ds.forEach(function (b, i) {
        if (!String(b.ten_bai || '').trim()) loi_('Bài mới thứ ' + (i + 1) + ' chưa có tên');
        if (b.file_html) { try { kiemChuanBai_(b.file_html); } catch (e) { loi_('Bài "' + b.ten_bai + '": ' + e.message); } }
        else if (!/^https?:\/\//.test(String(b.link || '').trim())) loi_('Bài "' + b.ten_bai + '" chưa có link hoặc file');
      });
      if (noiDung !== null) { // khối bài con bị xoá khỏi nội dung thì bỏ bài con đó
        con.forEach(function (x) { if (noiDung.indexOf('data-bai="' + x.ma_giao + '"') < 0) boDi.push(x); });
      }
      for (var k = 0; k < ds.length; k++) {
        var b0 = ds[k], link0 = String(b0.link || '').trim(), mb0 = '';
        if (b0.file_html) {
          mb0 = String(b0.ma_bai || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
          if (!mb0) loi_('Bài "' + b0.ten_bai + '" chưa có phần cuối của link');
          link0 = await dayLenGithub_(mb0, b0.file_html, b0.ghi_de === true);
        }
        var c = { ma_giao: maMoi_('g'), ma_bai: mb0 || chuanLink_(link0), ten_bai: String(b0.ten_bai).trim(), link: link0, nhan: b0.nhan || '', ma_lop: g.ma_lop, hoc_sinh: g.hoc_sinh,
          ngay_buoi: ngayBuoi, han_nop: han, cach_cham: (b0.file_html || laBaiWeb_(link0)) ? 'web' : 'danh_dau', loi_dan: '', ngay_tao: bayGio_(), trang_thai: 'dang_giao', noi_dung: '', thuoc_trang: g.ma_giao, nop_anh: b0.nop_anh === 'khong' ? 'khong' : '' };
        if (noiDung !== null) noiDung = noiDung.split('data-bai="' + String(b0.tam || '').replace(/[^a-z0-9]/gi, '') + '"').join('data-bai="' + c.ma_giao + '"');
        themMoi.push(c);
      }
      boDi.forEach(function (x) { sua_('BaiGiao', x._dong, { trang_thai: 'xoa' }); });
      con.filter(function (x) { return boDi.indexOf(x) < 0; }).forEach(function (x) { // bài con theo ngày, hạn của trang
        if (ngay_(x.ngay_buoi) !== ngayBuoi || ngay_(x.han_nop) !== han) sua_('BaiGiao', x._dong, { ngay_buoi: ngayBuoi, han_nop: han });
      });
      themNhieu_('BaiGiao', themMoi);
      if (!taiLieu && !con.length && !themMoi.length) { /* trang tài liệu */ }
    }
    if (noiDung !== null && (laTrang_(g) || String(g.noi_dung || ''))) {
      if (!laTrang_(g) && !noiDung.replace(/<[^>]*>/g, '').trim()) loi_('Chưa có nội dung');
      doi.noi_dung = noiDung;
    }
    sua_('BaiGiao', g._dong, doi);
    var r = moTaBai_(g); r.them = themMoi.length; r.bo = boDi.length;
    return r;
  },

  // ---------- Thầy nhập điểm cho em (làm ngoài, link lỗi...) ----------
  gvNhapDiem: function (yc) {
    docToken_(yc.token, 'gv');
    var g = doc_('BaiGiao').filter(function (x) { return x.ma_giao === yc.ma_giao && x.trang_thai !== 'xoa' && !laTrang_(x); })[0];
    if (!g) loi_('Không thấy bài');
    if (!doc_('HocSinh').some(function (h) { return h.ma_hs === yc.ma_hs; })) loi_('Không thấy học sinh');
    var cu = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === yc.ma_hs && laThay_(r); });
    cu.forEach(function (r) { xoa_('KetQua', r._dong); });
    if (yc.xoa) return { ok: true };
    var gc = String(yc.ghi_chu || '').trim().slice(0, 300), o = { thoi_diem: bayGio_(), ma_giao: g.ma_giao, ma_hs: yc.ma_hs, luot: '', so_cau: 0, thoi_gian_giay: '', ghi_chu: gc, anh: '', nguon: 'gv' };
    if (yc.phan_tram === '' || yc.phan_tram == null) { o.diem = ''; o.diem_toi_da = ''; o.phan_tram = ''; }
    else {
      var diem = Number(String(yc.diem == null ? yc.phan_tram : yc.diem).replace(',', '.')), toiDa = Number(String(yc.diem_toi_da || 100).replace(',', '.'));
      if (isNaN(diem) || !(toiDa > 0) || diem < 0 || diem > toiDa) loi_('Điểm không hợp lệ');
      o.diem = diem; o.diem_toi_da = toiDa; o.phan_tram = Math.round(diem / toiDa * 100);
    }
    them_('KetQua', o);
    return { ok: true, phan_tram: o.phan_tram === '' ? null : o.phan_tram };
  },

  // ---------- Tải tệp đi kèm bài (video, âm thanh, ảnh tách khỏi file bài) ----------
  gvTaiTep: async function (yc) {
    docToken_(yc.token, 'gv');
    var ma = String(yc.ma_bai || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    if (!ma) loi_('Chưa có phần cuối của link bài');
    var ten = String(yc.ten || '');
    if (!/^[a-z0-9-]{1,40}\.(mp4|webm|mov|m4a|mp3|wav|ogg|jpg|jpeg|png|gif|webp|svg)$/.test(ten)) loi_('Tên tệp không hợp lệ');
    var b64 = String(yc.b64 || '');
    if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64.slice(0, 2000))) loi_('Tệp không đọc được');
    if (b64.length > 34000000) loi_('Tệp ' + ten + ' quá lớn (tối đa khoảng 25 MB một tệp)');
    if (yc.dau && !yc.ghi_de) { // tệp đầu tiên: kiểm tra link bài đã có chưa
      var cu = await nen.fetch(ghUrl_('bai/' + ma + '/index.html'), { headers: ghDau_() });
      if (cu.status === 200) loi_('Đã có bài với link /bai/' + ma + '/. Đổi phần cuối của link, hoặc chọn ghi đè.');
    }
    await ghGhi_('bai/' + ma + '/tep/' + ten, b64, 'Thêm tệp ' + ten + ' cho bài ' + ma);
    return { duong: 'tep/' + ten };
  },
  gvKho: function (yc) {
    docToken_(yc.token, 'gv');
    return doc_('BaiGiao').filter(function (g) { return g.trang_thai !== 'xoa' && (!yc.ma_lop || g.ma_lop === yc.ma_lop); })
      .sort(function (a, b) { return ngay_(b.ngay_buoi) < ngay_(a.ngay_buoi) ? -1 : 1; }).map(function (g) {
        var hs = hocSinhLop_(g.ma_lop).filter(function (h) { return apDung_(g, h.ma_hs); });
        var lam = hs.filter(function (h) { return daLam_(g.ma_giao, h.ma_hs); }).length;
        var o = moTaBai_(g); o.da_lam = lam; o.tong = hs.length;
        o.so_nop = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && (r.anh || r.ghi_chu); }).length;
        o.chua_lam = hs.filter(function (h) { return !daLam_(g.ma_giao, h.ma_hs) && !daBo_(g.ma_giao, h.ma_hs); }).map(function (h) { return { ma_hs: h.ma_hs, ten: h.ho_ten }; });
        return o;
      });
  }
};

// ======================= NGHIỆP VỤ =======================
function laTrang_(g) { return g.cach_cham === 'trang'; }
// Bài nằm trên web của thầy (/bai/...) mới tự gửi điểm; link ngoài (Google Doc, Kahoot, web khác) thì học sinh tự báo làm xong
function laBaiWeb_(link) { var w = String(prop_('WEB_GOC') || '').replace(/\/+$/, '').toLowerCase(); return !!w && String(link || '').toLowerCase().indexOf(w + '/bai/') === 0; }
function dangHoc_(l) { return String(l.dang_hoc).toLowerCase() !== 'khong'; }
function lopRa_(l) { return { ma_lop: l.ma_lop, ten: l.ten_lop, lich: l.lich, thu: ds_(l.thu), gio: l.gio, mau: l.mau || '#FFC93C' }; }
function lopTheoMa_(ma) { return doc_('Lop').filter(function (l) { return l.ma_lop === ma; })[0]; }
function laLopSheet_(ma) { var l = lopTheoMa_(ma); return !!(l && l.sheet_nhat_ky); }
function maSheet_(s) { var m = String(s || '').match(/\/d\/([a-zA-Z0-9_-]{20,})/); return m ? m[1] : String(s || '').trim(); }
function boDau_(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim(); }
function vietLien_(s) { return boDau_(s).replace(/[^a-z0-9]/g, ''); }
// Phụ huynh đăng nhập bằng tên con viết liền không dấu + ngày sinh của con.
// Chỉ mở cho lớp / học sinh ghi trong CaiDat ph_dang_nhap_ten (mã lớp hoặc mã học sinh, cách nhau dấu phẩy).
function moTenCon_(h) { var mo = ds_(caiDat_('ph_dang_nhap_ten')); return mo.indexOf(h.ma_hs) >= 0 || ds_(h.lop).some(function (m) { return mo.indexOf(m) >= 0; }); }
function phTheoTenCon_(ten, mk) {
  var t = vietLien_(ten), so = String(mk || '').replace(/\D/g, '');
  var hop = doc_('HocSinh').filter(function (h) {
    if (!t || !h.mat_khau || !moTenCon_(h) || (vietLien_(h.ten_goi) !== t && vietLien_(h.ho_ten) !== t)) return false;
    // Có năm sinh: phải gõ đúng cả 8 số. Thầy chưa nhập năm sinh: chỉ so được ngày và tháng.
    return h.nam_sinh ? so === String(h.mat_khau) + h.nam_sinh : (so.length === 4 || so.length === 8) && so.slice(0, 4) === String(h.mat_khau);
  });
  if (!hop.length) loi_('Phụ huynh gõ chưa đúng tên hoặc ngày sinh của con. Tên con viết liền, không dấu, ví dụ vanan. Ngày sinh có đủ ngày, tháng, năm, ví dụ 05032012.');
  if (hop.length > 1) loi_('Có hai học sinh trùng tên và ngày sinh, phụ huynh nhắn thầy Thịnh nhé');
  var hs = hop[0], tim = function (ma) { return doc_('PhuHuynh').filter(function (p) { return p.ma_ph === ma; })[0]; };
  var ph = hs.ma_ph && tim(hs.ma_ph);
  if (!ph) { // em chưa có phụ huynh: tạo tài khoản chưa có số điện thoại
    var ma = maMoi_('ph-');
    them_('PhuHuynh', { ma_ph: ma, ho_ten: 'Phụ huynh ' + (hs.ten_goi || hs.ho_ten), sdt: '', mat_khau: '' });
    sua_('HocSinh', hs._dong, { ma_ph: ma });
    ph = tim(ma);
  }
  return ph;
}
function hocSinhLop_(maLop) { return doc_('HocSinh').filter(function (h) { return ds_(h.lop).indexOf(maLop) >= 0; }); }
function apDung_(g, maHs) { var d = ds_(g.hoc_sinh); return !d.length || d.indexOf(maHs) >= 0; }
function daBo_(maGiao, maHs) { return doc_('BoBai').some(function (b) { return b.ma_giao === maGiao && b.ma_hs === maHs; }); }
function daLam_(maGiao, maHs) { return doc_('KetQua').some(function (r) { return r.ma_giao === maGiao && r.ma_hs === maHs; }); }
function chuanLink_(l) { return String(l || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/\/index\.html?$/i, '').toLowerCase(); }

function baiCuaEm_(maHs, maGiao) {
  var hs = doc_('HocSinh').filter(function (h) { return h.ma_hs === maHs; })[0];
  var g = doc_('BaiGiao').filter(function (x) { return x.ma_giao === maGiao && x.trang_thai !== 'xoa' && !laTrang_(x); })[0];
  if (!hs || !g || ds_(hs.lop).indexOf(g.ma_lop) < 0 || !apDung_(g, maHs) || daBo_(maGiao, maHs)) loi_('Không tìm thấy bài này');
  return g;
}
function trangCuaEm_(maHs, maGiao) {
  var hs = doc_('HocSinh').filter(function (h) { return h.ma_hs === maHs; })[0];
  var t = doc_('BaiGiao').filter(function (x) { return x.ma_giao === maGiao && x.trang_thai !== 'xoa' && laTrang_(x); })[0];
  if (!hs || !t || ds_(hs.lop).indexOf(t.ma_lop) < 0 || !apDung_(t, maHs)) loi_('Không tìm thấy trang này');
  return t;
}
function lamLai_(maGiao, maHs) { return doc_('LamLai').filter(function (x) { return x.ma_giao === maGiao && x.ma_hs === maHs; }).pop(); }
function hanEm_(g, maHs) { var l = maHs && lamLai_(g.ma_giao, maHs); return l ? ngay_(l.han_nop) : ngay_(g.han_nop); }
function moTaBaiEm_(g, maHs) { // bài nhìn từ phía một em: thầy cho làm lại thì dùng hạn mới
  var o = moTaBai_(g), l = lamLai_(g.ma_giao, maHs);
  if (l) { o.han_nop = ngay_(l.han_nop); o.lam_lai = true; }
  return o;
}

function moTaBai_(g) {
  return { ma_giao: g.ma_giao, ma_bai: g.ma_bai, ten_bai: g.ten_bai, link: g.link, nhan: g.nhan, ma_lop: g.ma_lop,
    rieng: ds_(g.hoc_sinh).length > 0, ngay_buoi: ngay_(g.ngay_buoi), han_nop: ngay_(g.han_nop), cach_cham: g.cach_cham, loi_dan: g.loi_dan, co_noi_dung: !!String(g.noi_dung || ''), thuoc_trang: g.thuoc_trang || '', la_trang: laTrang_(g), nop_anh: g.nop_anh === 'khong' ? 'khong' : '' };
}
function gioBatDau_(gio) { // '18:00', '18h', '18h30 - 20h' -> '18:00'
  var m = String(gio || '').match(/^\s*(\d{2})(\d{2})\b/) || String(gio || '').match(/(\d{1,2})\s*(?:[:hg.]\s*(\d{2})?)/i); // cả '1730'
  if (!m || Number(m[1]) > 23) return '';
  return ('0' + Number(m[1])).slice(-2) + ':' + (m[2] || '00');
}

// Giờ học của một ngày. Lop.gio ghi chung '18:00' hoặc riêng từng thứ 'T4 20:00, CN 8:30'.
function gioCuaNgay_(lop, ngay) {
  var thu = new Date(ngay + 'T12:00:00Z').getUTCDay(), chung = '', rieng = null;
  String((lop && lop.gio) || '').split(/[,;\n]/).forEach(function (p) {
    var m = p.trim().match(/^(?:T|Thứ\s*)([2-7])\b\s*:?\s*(.*)$/i) || p.trim().match(/^(CN|Chủ nhật)\b\s*:?\s*(.*)$/i);
    if (!m) { chung = chung || gioBatDau_(p); return; }
    rieng = rieng || {}; rieng[/^c/i.test(m[1]) ? 0 : Number(m[1]) - 1] = gioBatDau_(m[2]);
  });
  return rieng ? (rieng[thu] || '') : chung;
}
function truPhut_(luc, phut) { return new Date(new Date(luc + 'Z').getTime() - phut * 6e4).toISOString().slice(0, 19); }
// Lúc phụ huynh xem được điểm bài về nhà: trước giờ học 1 tiếng, ở buổi học đầu tiên từ ngày hạn trở đi.
// Lớp chưa có giờ học thì hết ngày hạn.
function lucChot_(lop, han) {
  if (!han) return '';
  var thu = ds_(lop && lop.thu).map(function (t) { return /^cn$/i.test(t) ? 0 : Number(t) - 1; });
  for (var i = 0; i < 7; i++) {
    var d = new Date(new Date(han + 'T12:00:00Z').getTime() + i * 864e5), n = d.toISOString().slice(0, 10), g = gioCuaNgay_(lop, n);
    if (g && (thu.length ? thu.indexOf(d.getUTCDay()) >= 0 : true)) return truPhut_(n + 'T' + g + ':00', 60);
  }
  return han + 'T23:59:59';
}

function hanMacDinh_(lop, ngayBuoi) {
  // Trước buổi học tiếp theo: tìm thứ học kế tiếp sau ngày buổi.
  var thu = ds_(lop.thu).map(function (t) { t = t.toUpperCase(); return t === 'CN' ? 0 : Number(t) - 1; }).filter(function (n) { return n >= 0 && n <= 6; });
  var d = new Date(ngayBuoi + 'T12:00:00');
  for (var i = 1; i <= 14 && thu.length; i++) {
    var x = new Date(d.getTime() + i * 864e5);
    if (thu.indexOf(x.getDay()) >= 0) return dinhNgay_(x);
  }
  return dinhNgay_(new Date(d.getTime() + 2 * 864e5));
}

function trangHocSinh_(maHs) {
  var hs = doc_('HocSinh').filter(function (h) { return h.ma_hs === maHs; })[0];
  if (!hs) loi_('Không thấy học sinh');
  var hom = homNay_(), lopEm = ds_(hs.lop);
  var tatCa = doc_('BaiGiao').filter(function (g) { return g.trang_thai !== 'xoa' && lopEm.indexOf(g.ma_lop) >= 0 && apDung_(g, maHs) && !daBo_(g.ma_giao, maHs); });
  var giao = tatCa.filter(function (g) { return !laTrang_(g); });
  var trangs = tatCa.filter(laTrang_);
  function goi(g) {
    var kq = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === maHs; });
    var o = moTaBaiEm_(g, maHs);
    o.so_luot = kq.length;
    o.diem_cao = maxPt_(kq);
    o.qua_han = !kq.length && o.han_nop && o.han_nop < hom;
    return o;
  }
  var lops = doc_('Lop').filter(function (l) { return lopEm.indexOf(l.ma_lop) >= 0 && dangHoc_(l); }).map(function (l) {
    var bai = giao.filter(function (g) { return g.ma_lop === l.ma_lop && !ds_(g.hoc_sinh).length; }).map(goi)
      .sort(function (a, b) { return a.ngay_buoi < b.ngay_buoi ? 1 : -1; });
    var can = bai.filter(function (b) { return !b.so_luot; }).sort(function (a, b) { return (a.han_nop || '9') < (b.han_nop || '9') ? -1 : 1; });
    var o = lopRa_(l);
    o.bai = bai; o.can_lam = can.length; o.qua_han = can.filter(function (b) { return b.qua_han; }).length;
    o.han_gan = can.length ? can[0].han_nop : '';
    o.trang = trangs.filter(function (t) { return t.ma_lop === l.ma_lop && !ds_(t.hoc_sinh).length; }).map(function (t) { return moTaTrang_(t, giao, bai); })
      .sort(function (a, b) { return a.ngay_buoi < b.ngay_buoi ? 1 : -1; });
    return o;
  });
  var boTro = giao.filter(function (g) { return ds_(g.hoc_sinh).length; }).map(goi);
  var trangRieng = trangs.filter(function (t) { return ds_(t.hoc_sinh).length; }).map(function (t) { return moTaTrang_(t, giao, boTro); });
  return { ten: hs.ten_goi || hs.ho_ten, ho_ten: hs.ho_ten, ten_dang_nhap: hs.ten_dang_nhap, lop: lops, bo_tro: boTro, trang_rieng: trangRieng,
    bo_tro_can_lam: boTro.filter(function (b) { return !b.so_luot; }).length, hom_nay: hom };
}

function moTaTrang_(t, giao, daMoTa) {
  var con = giao.filter(function (g) { return g.thuoc_trang === t.ma_giao; }).map(function (g) { return g.ma_giao; });
  var trangThai = (daMoTa || []).filter(function (b) { return con.indexOf(b.ma_giao) >= 0; });
  return { ma_giao: t.ma_giao, ten_bai: t.ten_bai, ngay_buoi: ngay_(t.ngay_buoi), han_nop: ngay_(t.han_nop), so_bai: con.length, tai_lieu: !con.length,
    con_lam: trangThai.filter(function (b) { return !b.so_luot; }).length };
}
function ketQuaThang_(maHs, thang) {
  var hs = doc_('HocSinh').filter(function (h) { return h.ma_hs === maHs; })[0];
  if (!hs) loi_('Không thấy học sinh');
  return ds_(hs.lop).map(function (maLop) {
    var l = doc_('Lop').filter(function (x) { return x.ma_lop === maLop; })[0];
    if (!l) return null;
    var tinhBoTro = chuan_(caiDat_('bo_tro_tinh_vao_thang')) === 'co';
    var giao = doc_('BaiGiao').filter(function (g) { return !laTrang_(g) && g.ma_lop === maLop && g.trang_thai !== 'xoa' && ngay_(g.ngay_buoi).slice(0, 7) === thang && apDung_(g, maHs) && !daBo_(g.ma_giao, maHs) && (tinhBoTro || !ds_(g.hoc_sinh).length); })
      .sort(function (a, b) { return ngay_(a.ngay_buoi) < ngay_(b.ngay_buoi) ? -1 : 1; });
    var bai = giao.map(function (g) {
      var kq = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === maHs; });
      return { ma_giao: g.ma_giao, ten_bai: g.ten_bai, ngay_buoi: ngay_(g.ngay_buoi), da_lam: kq.length > 0,
        dau: kq.length ? pt_(kq[0]) : null, cao: maxPt_(kq), so_luot: kq.filter(function (r) { return !laThay_(r); }).length, thay_nhap: kq.some(laThay_) };
    });
    var lam = bai.filter(function (b) { return b.da_lam; });
    var coDiem = lam.filter(function (b) { return b.cao !== null; });
    var tb = coDiem.length ? Math.round(coDiem.reduce(function (s, b) { return s + b.cao; }, 0) / coDiem.length) : null;
    var kt = diemKTThang_(maHs, maLop, thang), ktTb = tb10_(kt);
    return { ma_lop: maLop, ten: l.ten_lop, thang: thang, so_bai: bai.length, da_lam: lam.length, chua_lam: bai.length - lam.length,
      tb: tb, tb_lop: trungBinhLop_(maLop, thang), bai: bai,
      kt: { tb: ktTb, tb_lop: tbKTLop_(maLop, thang), ds: kt }, chuyen_can: chuyenCan_(maHs, maLop, thang) };
  }).filter(Boolean);
}

// ---------- điểm kiểm tra (thang 10) ----------
// Đọc điểm dạng chữ: "8,5" | "8.5" | "10/12 = 8,3đ" (lấy số sau dấu =) | "10/12" (quy ra thang 10)
function soDiem_(s, toiDa) {
  s = String(s == null ? '' : s).trim(); if (!s) return null;
  if (s.indexOf('=') >= 0) s = s.split('=').pop();
  var phan = s.match(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/);
  if (phan) { var a = Number(phan[1].replace(',', '.')), b = Number(phan[2].replace(',', '.')); return b ? Math.round(a / b * 100) / 10 : null; }
  var m = s.match(/\d+(?:[.,]\d+)?/); if (!m) return null;
  var v = Number(m[0].replace(',', '.')), max = Number(toiDa) || 10;
  return Math.round(v / max * 100) / 10;
}
function tb10_(ds) { var c = ds.filter(function (x) { return x.diem10 != null; }); return c.length ? Math.round(c.reduce(function (t, x) { return t + x.diem10; }, 0) / c.length * 10) / 10 : null; }
function diemKTThang_(maHs, maLop, thang) {
  var ds = [];
  doc_('KiemTra').filter(function (k) { return k.ma_lop === maLop && String(k.ngay).slice(0, 7) === thang; }).forEach(function (k) {
    var d = doc_('DiemKT').filter(function (x) { return x.ma_kt === k.ma_kt && x.ma_hs === maHs; })[0];
    if (d && String(d.diem).trim() !== '') ds.push({ ten: k.ten, ngay: k.ngay, diem: d.diem, diem_toi_da: Number(k.diem_toi_da) || 10, diem10: soDiem_(d.diem, k.diem_toi_da), nhan_xet: d.nhan_xet, nguon: 'kiem_tra' });
  });
  doc_('Buoi').filter(function (b) { return b.ma_lop === maLop && String(b.ngay).slice(0, 7) === thang; }).forEach(function (b) {
    var n = doc_('NhatKy').filter(function (x) { return x.ma_buoi === b.ma_buoi && x.ma_hs === maHs; })[0];
    if (n && String(n.kt_dau_gio).trim()) ds.push({ ten: 'KT đầu giờ buổi ' + b.so_buoi, ngay: b.ngay, diem: n.kt_dau_gio, diem_toi_da: 10, diem10: soDiem_(n.kt_dau_gio, 10), nguon: 'dau_gio' });
  });
  return ds.sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; });
}
function tbKTLop_(maLop, thang) {
  var all = [];
  hocSinhLop_(maLop).forEach(function (h) { all = all.concat(diemKTThang_(h.ma_hs, maLop, thang)); });
  return tb10_(all);
}
function chuyenCan_(maHs, maLop, thang) {
  var co = 0, muon = 0, nghi = 0, buoi = [];
  doc_('Buoi').filter(function (b) { return b.ma_lop === maLop && String(b.ngay).slice(0, 7) === thang; }).forEach(function (b) {
    var n = doc_('NhatKy').filter(function (x) { return x.ma_buoi === b.ma_buoi && x.ma_hs === maHs; })[0];
    if (!n || !n.diem_danh) return;
    if (/Có mặt|Đi muộn/.test(n.diem_danh)) co++; if (/muộn/.test(n.diem_danh)) muon++; if (/Nghỉ/.test(n.diem_danh)) nghi++;
    buoi.push({ ngay: b.ngay, diem_danh: n.diem_danh });
  });
  return { co_mat: co, muon: muon, nghi: nghi, tong: co + nghi, buoi: buoi.sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; }) };
}
function ptBtvnNk_(n) {
  var dm = { '✓ Đủ': 1, '↻ Nộp bù': 1, '◐ Thiếu': 0.5, '✗ Chưa làm': 0 }, t = 0, c = 0;
  ['btvn1', 'btvn2', 'btvn3', 'btvn4'].forEach(function (k) { var v = String(n[k] || '').trim(); if (v in dm) { t += dm[v]; c++; } });
  return c ? Math.round(t / c * 100) : null;
}
function lichHocEm_(maHs, maLop, thang) {
  return doc_('Buoi').filter(function (b) { return b.ma_lop === maLop && (!thang || String(b.ngay).slice(0, 7) === thang) && b.ngay <= homNay_(); }).map(function (b) {
    var n = doc_('NhatKy').filter(function (x) { return x.ma_buoi === b.ma_buoi && x.ma_hs === maHs; })[0] || {};
    var btvn = []; for (var i = 1; i <= 4; i++) { if (new RegExp('BTVN\\s*' + i, 'i').test(b.noi_dung) || n['btvn' + i]) btvn.push({ so: i, tt: n['btvn' + i] || '' }); }
    return { ngay: b.ngay, so_buoi: b.so_buoi, noi_dung: b.noi_dung, diem_danh: n.diem_danh || '', muon_phut: n.muon_phut || '', btvn: btvn, pt_btvn: ptBtvnNk_(n),
      ngay_nop_bu: n.ngay_nop_bu || '', kt_dau_gio: n.kt_dau_gio || '', y_thuc: n.y_thuc || '', nhan_xet: n.nhan_xet || '' };
  }).sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; });
}
function phTheoMa_(ma) { return doc_('PhuHuynh').filter(function (x) { return x.ma_ph === ma; })[0]; }
// Các buổi phụ huynh thấy (mới nhất trước), kể từ CaiDat ph_tu_ngay. Bài về nhà thuộc BUỔI GIAO bài.
function buoiChoPh_(hs, maLop) {
  var tu = caiDat_('ph_tu_ngay'), lop = lopTheoMa_(maLop), ds = lichHocEm_(hs.ma_hs, maLop, '').filter(function (b) { return !tu || b.ngay >= tu; });
  ds = themBuoiGiao_(ds, hs.ma_hs, lop, tu);
  return ds.map(function (b, i) {
    var ten = {}; String(b.noi_dung || '').split('\n').forEach(function (d) { var m = d.trim().match(/^BTVN\s*(\d)\s*:\s*(.*)$/i); if (m) ten[m[1]] = m[2].trim(); });
    var bh = String(b.noi_dung || '').match(/^\s*Bài học\s*:[ \t]*(.*)$/im), tich = b.btvn.filter(function (x) { return x.tt; });
    var cho = ds_(lop.thu).length ? lucChot_(lop, hanMacDinh_(lop, b.ngay)) : ''; // bài chưa lên web: lúc phụ huynh xem được điểm, theo buổi học kế tiếp
    return { ngay: b.ngay, so_buoi: b.so_buoi, chot_sau: cho && bayGio_() < cho ? cho : '', bai_hoc: bh ? bh[1].trim() : '', diem_danh: b.diem_danh, muon_phut: b.muon_phut, diem: soDiem_(b.kt_dau_gio, 10), y_thuc: b.y_thuc,
      // Dòng "Tài liệu: ..." trong ô Nhận xét là mục chuẩn bị tài liệu, tách riêng
      tai_lieu: (String(b.nhan_xet || '').match(/^\s*Tài liệu\s*:[ \t]*(.*)$/im) || ['', ''])[1].trim(), nhan_xet: String(b.nhan_xet || '').replace(/^\s*Tài liệu\s*:.*$/gim, '').trim(),
      // Thầy tích BTVN trong bảng thì theo bảng, không tích thì web tự xem bài giao từ buổi này tới trước buổi sau
      bai: tich.length ? tich.map(function (x) { return { ten: (ten[x.so] || 'Bài về nhà ' + x.so).replace(/https?:\/\/\S+/g, '').trim() || 'Bài về nhà ' + x.so, tt: /Đủ/.test(x.tt) ? 'du' : /Nộp bù/.test(x.tt) ? 'bu' : /Thiếu/.test(x.tt) ? 'do_dang' : 'chua', ngay_bu: /Nộp bù/.test(x.tt) ? ngay_(b.ngay_nop_bu) : '', diem: null }; })
        : baiLop_(hs.ma_hs, maLop).filter(function (g) { var n = ngay_(g.ngay_buoi); return n >= b.ngay && (i === 0 || n < ds[i - 1].ngay); }).map(function (g) { return baiPh_(g, hs.ma_hs, lop); }) };
  });
}
// Ngày học có giao bài nhưng thầy chưa ghi nhật ký: vẫn hiện trên lịch (chưa điểm danh) để phụ huynh xem được bài về nhà
function themBuoiGiao_(ds, maHs, lop, tu) {
  var co = {}, hom = homNay_(), them = [], thu = ds_(lop.thu).map(function (t) { return /^cn$/i.test(t) ? 0 : Number(t) - 1; });
  ds.forEach(function (b) { co[b.ngay] = 1; });
  baiLop_(maHs, lop.ma_lop).forEach(function (g) {
    var n = ngay_(g.ngay_buoi); if (!n || co[n] || n > hom || (tu && n < tu)) return;
    if (thu.indexOf(new Date(n + 'T12:00:00Z').getUTCDay()) < 0 && ds.some(function (b) { return b.ngay < n; })) return; // không phải ngày học: bài tính cho buổi trước đó
    co[n] = 1; them.push({ ngay: n, so_buoi: '', noi_dung: '', diem_danh: '', muon_phut: '', btvn: [], kt_dau_gio: '', y_thuc: '', nhan_xet: '' });
  });
  return ds.concat(them).sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; });
}
function baiLop_(maHs, maLop) { return doc_('BaiGiao').filter(function (g) { return !laTrang_(g) && g.ma_lop === maLop && g.trang_thai !== 'xoa' && !ds_(g.hoc_sinh).length && !daBo_(g.ma_giao, maHs); }); }
// Một bài về nhà nhìn từ phụ huynh. Chưa tới lúc chốt thì tt = 'cho', chưa cho xem điểm.
function baiPh_(g, maHs, lop) {
  var han = hanEm_(g, maHs), chot = lucChot_(lop, han);
  if (!chot || bayGio_() < chot) return { ten: g.ten_bai, tt: 'cho', han: han, chot: chot, diem: null };
  var gio = gioCuaNgay_(lop, han), vaoHoc = gio ? han + 'T' + gio + ':00' : han + 'T23:59:59';
  var nop = doc_('KetQua').filter(function (r) { return r.ma_giao === g.ma_giao && r.ma_hs === maHs; });
  var luc = nop.map(function (r) { return String(r.thoi_diem); }).filter(String).sort()[0] || '';
  return { ten: g.ten_bai, tt: nop.length ? (luc > vaoHoc ? 'bu' : 'du') : 'chua', ngay_bu: luc.slice(0, 10), han: han, diem: nop.length ? maxPt_(nop) : null };
}
async function guiPh_(hs, tin) { // gửi tới mọi máy phụ huynh đã bật thông báo: 'da' | 'loi' | 'chua' (chưa bật)
  var may = hs.ma_ph ? doc_('DangKyBao').filter(function (x) { return x.ma_ph === hs.ma_ph; }) : [], tot = false;
  for (var j = 0; j < may.length; j++) {
    var ma = await nen.day(may[j], tin);
    if (ma >= 200 && ma < 300) tot = true; else if (ma === 404 || ma === 410) xoa_('DangKyBao', may[j]._dong);
  }
  return !may.length ? 'chua' : tot ? 'da' : 'loi';
}
function thieuBai_(ds) { return ds.filter(function (x) { return x.tt === 'chua' || x.tt === 'do_dang'; }).length; }
function moBuoi_(hs, maLop, ngay) { return '#/buoi/' + encodeURIComponent(hs.ma_hs) + '/' + encodeURIComponent(maLop) + '/' + ngay; }
function tinBuoi_(hs, b, maLop) { // thông báo kết quả một buổi
  var c = [];
  if (/nghỉ/i.test(b.diem_danh)) c.push('Con nghỉ buổi này.'); else if (/muộn/i.test(b.diem_danh)) c.push('Con đến muộn' + (b.muon_phut ? ' ' + b.muon_phut + ' phút' : '') + '.');
  if (b.diem != null) c.push('Con được ' + String(b.diem).replace('.', ',') + ' điểm kiểm tra.');
  if (/chưa|thiếu|quên/i.test(b.tai_lieu)) c.push('Con ' + b.tai_lieu.charAt(0).toLowerCase() + b.tai_lieu.slice(1) + '.');
  if (b.nhan_xet) c.push('Thầy có nhận xét cho con.');
  return { tieu_de: (hs.ten_goi || hs.ho_ten) + ', buổi ' + ngayGon_(b.ngay), noi_dung: c.join(' ') || 'Phụ huynh ấn vào để xem buổi học của con.', ngay: 'buoi-' + b.ngay, mo: moBuoi_(hs, maLop, b.ngay) };
}
function tinBai_(hs, ds, maLop) { // thông báo trước giờ học 1 tiếng
  var n = thieuBai_(ds), b = buoiChoPh_(hs, maLop).filter(function (x) { return x.bai.some(function (y) { return y.tt !== 'cho'; }); })[0];
  return { tieu_de: 'Bài về nhà của ' + (hs.ten_goi || hs.ho_ten), noi_dung: n ? 'Con còn thiếu ' + n + (ds.length > 1 ? '/' + ds.length : '') + ' bài về nhà. Phụ huynh ấn vào để xem.' : 'Con đã nộp đủ bài về nhà. Phụ huynh ấn vào để xem điểm của con.', ngay: 'bai-' + homNay_(), mo: b ? moBuoi_(hs, maLop, b.ngay) : '#/' };
}
function ngayGon_(d) { return Number(d.slice(8)) + '/' + Number(d.slice(5, 7)); }
function soThang_(t) { return Number(String(t).slice(5, 7)); }
function tbPt_(ds) { var c = ds.filter(function (x) { return x != null; }); return c.length ? Math.round(c.reduce(function (t, x) { return t + x; }, 0) / c.length) : null; }
function trungBinhLop_(maLop, thang) {
  var giao = doc_('BaiGiao').filter(function (g) { return !laTrang_(g) && g.ma_lop === maLop && g.trang_thai !== 'xoa' && ngay_(g.ngay_buoi).slice(0, 7) === thang; });
  var tong = 0, n = 0;
  giao.forEach(function (g) {
    var cao = {}, theoEm = {};
    doc_('KetQua').forEach(function (r) { if (r.ma_giao === g.ma_giao) (theoEm[r.ma_hs] = theoEm[r.ma_hs] || []).push(r); });
    Object.keys(theoEm).forEach(function (k) { var p = maxPt_(theoEm[k]); if (p !== null) cao[k] = p; });
    Object.keys(cao).forEach(function (k) { tong += cao[k]; n++; });
  });
  return n ? Math.round(tong / n) : null;
}

// ======================= BÀI CHUẨN & GITHUB =======================
function kiemChuanBai_(html) {
  html = String(html || '');
  if (html.length > 2500000) loi_('File bài quá lớn (tối đa khoảng 2,5 MB sau khi tách video, ảnh, âm thanh ra file riêng)');
  if (html.indexOf('mrthinh-ket-qua') < 0 || !/CHUẨN BÀI MR THINH v[12]/.test(html)) loi_('File chưa có đoạn Chuẩn bài Mr Thinh, web sẽ không nhận điểm. Hãy thêm theo lời dặn rồi tải lại.');
  if (!/guiKetQua\s*\(/.test(html.replace(/window\.guiKetQua\s*=/, ''))) loi_('File chưa gọi guiKetQua khi nộp bài');
}
function ghUrl_(duong) {
  var kho = prop_('GITHUB_KHO'); if (!prop_('GITHUB_TOKEN') || !kho || !prop_('WEB_GOC')) loi_('Chưa nối GitHub (thiếu GITHUB_TOKEN, GITHUB_KHO hoặc WEB_GOC). Tạm thời dùng cách Dán link.');
  return 'https://api.github.com/repos/' + kho + '/contents/' + duong;
}
function ghDau_() { return { Authorization: 'Bearer ' + prop_('GITHUB_TOKEN'), Accept: 'application/vnd.github+json', 'User-Agent': 'mrthinh-web' }; }
// Ghi một tệp (nội dung base64) lên kho, có rồi thì ghi đè
async function ghGhi_(duong, b64, loiNhan) {
  var url = ghUrl_(duong), dau = ghDau_();
  var cu = await nen.fetch(url, { headers: Object.assign({}, dau, { Accept: 'application/vnd.github.object' }) }), sha = null; // kiểu object: tệp trên 1 MB vẫn lấy được sha
  if (cu.status === 200) sha = (await cu.json()).sha;
  var than = { message: loiNhan, content: b64 }; if (sha) than.sha = sha;
  dau['Content-Type'] = 'application/json';
  var r = await nen.fetch(url, { method: 'PUT', headers: dau, body: JSON.stringify(than) });
  if (r.status >= 300) loi_('GitHub từ chối (' + r.status + '): ' + (await r.text()).slice(0, 200));
}
async function dayLenGithub_(maBai, html, ghiDe) {
  var token = prop_('GITHUB_TOKEN'), kho = prop_('GITHUB_KHO'), web = prop_('WEB_GOC');
  if (!token || !kho || !web) loi_('Chưa nối GitHub (thiếu GITHUB_TOKEN, GITHUB_KHO hoặc WEB_GOC). Tạm thời dùng cách Dán link.');
  var duong = 'bai/' + maBai + '/index.html';
  var url = 'https://api.github.com/repos/' + kho + '/contents/' + duong;
  var dauDe = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
  dauDe['User-Agent'] = 'mrthinh-web';
  var cu = await nen.fetch(url, { headers: Object.assign({}, dauDe, { Accept: 'application/vnd.github.object' }) });
  var sha = null;
  if (cu.status === 200) {
    if (!ghiDe) loi_('Đã có bài với link /bai/' + maBai + '/. Đổi phần cuối của link, hoặc chọn ghi đè.');
    sha = (await cu.json()).sha;
  }
  var than = { message: 'Thêm bài ' + maBai + ' (giao từ web)', content: nen.b64utf8(html) };
  if (sha) than.sha = sha;
  dauDe['Content-Type'] = 'application/json';
  var r = await nen.fetch(url, { method: 'PUT', headers: dauDe, body: JSON.stringify(than) });
  if (r.status >= 300) loi_('GitHub từ chối (' + r.status + '): ' + (await r.text()).slice(0, 200));
  return web.replace(/\/+$/, '') + '/bai/' + maBai + '/';
}


// ======================= DỮ LIỆU MẪU (để chạy thử) =======================
/**
 * Dữ liệu mẫu để thử web. Chạy taoDuLieuMau() một lần trong trình sửa Apps Script.
 * Khi dùng thật: xoá các dòng mẫu trong từng tab (hoặc chạy xoaDuLieuMau()).
 * Tài khoản mẫu: học sinh lớp mau-builder, ngày sinh 0101   phụ huynh  0900000001 / 1234   giáo viên: mật khẩu trong tab CaiDat.
 */
function taoDuLieuMau() {
  caiDatLanDau();
  var hom = homNay_();
  function cong(n) { return dinhNgay_(new Date(new Date(hom + 'T12:00:00').getTime() + n * 864e5)); }
  themNhieu_('Lop', [
    { ma_lop: 'mau-builder', ten_lop: 'Builder (mẫu)', lich: 'Thứ Tư và Chủ nhật, 18:00', thu: '4,CN', gio: '18:00', ngay_bat_dau: cong(-20), mau: '#FFC93C', ghi_chu: 'Lớp mẫu' },
    { ma_lop: 'mau-ielts', ten_lop: 'IELTS 6.5 (mẫu)', lich: 'Thứ Bảy, 09:00', thu: '7', gio: '09:00', ngay_bat_dau: cong(-30), mau: '#F6B8D1', ghi_chu: 'Lớp mẫu' }
  ]);
  themNhieu_('PhuHuynh', [{ ma_ph: 'mau-ph1', ho_ten: 'Phụ huynh mẫu', sdt: '0900000001', mat_khau: '1234' }]);
  themNhieu_('HocSinh', [
    { ma_hs: 'mau-an', ho_ten: 'Nguyễn Văn An (mẫu)', ten_goi: 'An', ten_dang_nhap: '0101', mat_khau: '0101', lop: 'mau-builder,mau-ielts', ma_ph: 'mau-ph1' },
    { ma_hs: 'mau-binh', ho_ten: 'Trần Thị Bình (mẫu)', ten_goi: 'Bình', ten_dang_nhap: '0202', mat_khau: '0202', lop: 'mau-builder', ma_ph: '' },
    { ma_hs: 'mau-chau', ho_ten: 'Lê Minh Châu (mẫu)', ten_goi: 'Châu', ten_dang_nhap: '0303', mat_khau: '0303', lop: 'mau-builder,mau-ielts', ma_ph: '' }
  ]);
  var web = prop_('WEB_GOC') || 'https://englishwithmrthinh.github.io';
  themNhieu_('BaiGiao', [
    { ma_giao: 'mau-g1', ma_bai: 'bai-mau', ten_bai: 'Plural nouns (bài mẫu)', link: web + '/bai/bai-mau/', nhan: 'Bài trên web', ma_lop: 'mau-builder', hoc_sinh: '', ngay_buoi: cong(-1), han_nop: cong(2), cach_cham: 'web', loi_dan: 'Làm cẩn thận, sai câu nào chép vào vở.', ngay_tao: bayGio_(), trang_thai: 'dang_giao' },
    { ma_giao: 'mau-g2', ma_bai: 'bai-mau', ten_bai: 'Ôn danh từ buổi trước (bài mẫu)', link: web + '/bai/bai-mau/', nhan: 'Bài trên web', ma_lop: 'mau-builder', hoc_sinh: '', ngay_buoi: cong(-5), han_nop: cong(-2), cach_cham: 'web', loi_dan: '', ngay_tao: bayGio_(), trang_thai: 'dang_giao' },
    { ma_giao: 'mau-g3', ma_bai: 'bai-mau', ten_bai: 'Bài thầy giao riêng (mẫu)', link: web + '/bai/bai-mau/', nhan: 'Bài trên web', ma_lop: 'mau-builder', hoc_sinh: 'mau-an', ngay_buoi: cong(-1), han_nop: cong(4), cach_cham: 'web', loi_dan: '', ngay_tao: bayGio_(), trang_thai: 'dang_giao' }
  ]);
  themNhieu_('KetQua', [
    { thoi_diem: bayGio_(), ma_giao: 'mau-g2', ma_hs: 'mau-binh', luot: 1, diem: 5, diem_toi_da: 6, phan_tram: 83, thoi_gian_giay: 240, so_cau: 6 },
    { thoi_diem: bayGio_(), ma_giao: 'mau-g1', ma_hs: 'mau-binh', luot: 1, diem: 4, diem_toi_da: 6, phan_tram: 67, thoi_gian_giay: 300, so_cau: 6 }
  ]);
  themNhieu_('HocPhi', [{ ma_hs: 'mau-an', thang: hom.slice(0, 7), so_tien: 1600000, so_buoi: 8, han: cong(5), trang_thai: 'Chưa đóng', noi_dung_ck: 'AN BUILDER ' + hom.slice(5, 7) }]);
  return 'Đã tạo dữ liệu mẫu.';
}
function xoaDuLieuMau() {
  Object.keys(BANG).forEach(function (ten) {
    if (!_bang[ten]) return;
    _bang[ten].slice().forEach(function (r) {
      if (BANG[ten].some(function (c) { var v = String(r[c] == null ? '' : r[c]); return v.indexOf('mau-') === 0 || v.indexOf('(mẫu)') >= 0; })) xoa_(ten, r._dong);
    });
  });
  return 'Đã xoá dữ liệu mẫu.';
}

return { xuLy: xuLy, API: API };
}
