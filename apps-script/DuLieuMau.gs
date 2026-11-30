/**
 * Dữ liệu mẫu để thử web. Chạy taoDuLieuMau() một lần trong trình sửa Apps Script.
 * Khi dùng thật: xoá các dòng mẫu trong từng tab (hoặc chạy xoaDuLieuMau()).
 * Tài khoản mẫu: học sinh  mau.an / 1234   phụ huynh  0900000001 / 1234   giáo viên: mật khẩu trong tab CaiDat.
 */
function taoDuLieuMau() {
  caiDatLanDau();
  var hom = homNay_();
  function cong(n) { return Utilities.formatDate(new Date(new Date(hom + 'T12:00:00').getTime() + n * 864e5), TZ, 'yyyy-MM-dd'); }
  themNhieu_('Lop', [
    { ma_lop: 'mau-builder', ten_lop: 'Builder (mẫu)', lich: 'Thứ Tư và Chủ nhật, 18:00', thu: '4,CN', gio: '18:00', ngay_bat_dau: cong(-20), mau: '#FFC93C', ghi_chu: 'Lớp mẫu' },
    { ma_lop: 'mau-ielts', ten_lop: 'IELTS 6.5 (mẫu)', lich: 'Thứ Bảy, 09:00', thu: '7', gio: '09:00', ngay_bat_dau: cong(-30), mau: '#F6B8D1', ghi_chu: 'Lớp mẫu' }
  ]);
  themNhieu_('PhuHuynh', [{ ma_ph: 'mau-ph1', ho_ten: 'Phụ huynh mẫu', sdt: '0900000001', mat_khau: '1234' }]);
  themNhieu_('HocSinh', [
    { ma_hs: 'mau-an', ho_ten: 'Nguyễn Văn An (mẫu)', ten_goi: 'An', ten_dang_nhap: 'mau.an', mat_khau: '1234', lop: 'mau-builder,mau-ielts', ma_ph: 'mau-ph1' },
    { ma_hs: 'mau-binh', ho_ten: 'Trần Thị Bình (mẫu)', ten_goi: 'Bình', ten_dang_nhap: 'mau.binh', mat_khau: '1234', lop: 'mau-builder', ma_ph: '' },
    { ma_hs: 'mau-chau', ho_ten: 'Lê Minh Châu (mẫu)', ten_goi: 'Châu', ten_dang_nhap: 'mau.chau', mat_khau: '1234', lop: 'mau-builder,mau-ielts', ma_ph: '' }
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
    var sh = trang_(ten), v = sh.getDataRange().getValues();
    for (var i = v.length; i >= 2; i--) if (v[i - 1].some(function (c) { return String(c).indexOf('mau-') === 0 || String(c).indexOf('(mẫu)') >= 0; })) sh.deleteRow(i);
  });
  _cache = {};
  return 'Đã xoá dữ liệu mẫu.';
}
