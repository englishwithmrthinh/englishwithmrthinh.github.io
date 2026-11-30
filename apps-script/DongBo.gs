/**
 * Đồng bộ Nhật ký buổi học từ Google Sheet (Keeptrack) lên web (Supabase).
 * Sheet vẫn là nơi ghi chính (thầy hoặc AI điền vào Sheet); web chỉ hiện lại.
 *
 * Cài một lần: chạy hàm caiDongBo() trong trình sửa Apps Script, cho phép quyền khi Google hỏi.
 * Sau đó cứ 5 phút script tự đọc Sheet của các lớp có gắn link (màn Lớp trên web, nút Sửa lớp)
 * và gửi lên web nếu có thay đổi. Trên web, nút "Cập nhật ngay" gọi dongBoNgay.
 */
var SUPA_API = 'https://ikopwjgygxvtydjvnoqc.supabase.co/functions/v1/api';

function goiSupa_(o) {
  var r = UrlFetchApp.fetch(SUPA_API, { method: 'post', contentType: 'text/plain', payload: JSON.stringify(o), muteHttpExceptions: true });
  var j = JSON.parse(r.getContentText());
  if (!j.ok) throw new Error(j.loi || 'Lỗi máy chủ web');
  return j.du_lieu;
}

/** Chạy MỘT LẦN: tạo khoá đồng bộ, đăng ký với web, đặt lịch 5 phút một lần, đồng bộ luôn. */
function caiDongBo() {
  var p = PropertiesService.getScriptProperties();
  var k = p.getProperty('KHOA_DONG_BO') || (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  goiSupa_({ hanh_dong: 'dangKyDongBo', khoa: k });
  p.setProperty('KHOA_DONG_BO', k);
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dongBoNhatKy') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dongBoNhatKy').timeBased().everyMinutes(5).create();
  return dongBoNhatKy(true);
}

/** Đọc Sheet các lớp và gửi lên web. epBuoc = true thì gửi cả khi không có gì thay đổi. */
function dongBoNhatKy(epBuoc) {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('KHOA_DONG_BO');
  if (!k) throw new Error('Chưa cài đồng bộ, chạy caiDongBo() trước');
  var kq = [];
  goiSupa_({ hanh_dong: 'dsDongBo', khoa: k }).forEach(function (c) {
    try {
      var buoi = docNhatKy_(c.sheet_id);
      var bam = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(buoi), Utilities.Charset.UTF_8));
      if (epBuoc !== true && p.getProperty('BAM_' + c.ma_lop) === bam) { kq.push(c.ma_lop + ': không đổi'); return; }
      var r = goiSupa_({ hanh_dong: 'dongBoNhatKy', khoa: k, ma_lop: c.ma_lop, buoi: buoi });
      p.setProperty('BAM_' + c.ma_lop, bam);
      kq.push(c.ma_lop + ': ' + r.buoi + ' buổi, ' + r.dong + ' dòng');
    } catch (e) { kq.push(c.ma_lop + ': lỗi ' + e.message); }
  });
  return kq.join('\n');
}

/** Đọc tab có cột "Học sinh" và "Điểm danh" (tab Nhật ký buổi học), trả về danh sách buổi. */
function docNhatKy_(sheetId) {
  var so = SpreadsheetApp.openById(sheetId), tab = null, v = null, dau = -1;
  so.getSheets().some(function (sh) {
    var g = sh.getDataRange().getDisplayValues();
    for (var i = 0; i < Math.min(g.length, 15); i++) {
      var dong = g[i].map(function (x) { return String(x).trim().toLowerCase(); });
      if (dong.indexOf('học sinh') >= 0 && dong.some(function (x) { return x.indexOf('điểm danh') === 0; })) { tab = sh; v = g; dau = i; return true; }
    }
    return false;
  });
  if (!tab) throw new Error('Không thấy tab có cột Học sinh và Điểm danh');
  var td = v[dau].map(function (x) { return String(x).trim().toLowerCase(); });
  function cot(ten) { for (var j = 0; j < td.length; j++) if (td[j].indexOf(ten) === 0) return j; return -1; }
  var C = { buoi: cot('buổi'), ngay: cot('ngày'), noi_dung: cot('nội dung'), ten: cot('học sinh'), diem_danh: cot('điểm danh'), muon_phut: cot('muộn'),
    btvn1: cot('btvn 1'), btvn2: cot('btvn 2'), btvn3: cot('btvn 3'), btvn4: cot('btvn 4'), ngay_nop_bu: cot('ngày nộp bù'),
    kt_dau_gio: cot('kt đầu giờ'), y_thuc: cot('ý thức'), nhan_xet: cot('nhận xét'), da_bao_ph: cot('đã báo') };
  function o(r, ten) { return C[ten] >= 0 ? String(r[C[ten]] || '').trim() : ''; }
  var ds = [], hien = null;
  for (var i = dau + 1; i < v.length; i++) {
    var r = v[i];
    if (o(r, 'buoi')) {
      hien = { so_buoi: o(r, 'buoi').split('\n')[0], ngay: o(r, 'ngay'), noi_dung: o(r, 'noi_dung'), hang: [] };
      ds.push(hien);
    }
    if (!hien || !o(r, 'ten')) continue;
    if (!hien.ngay && o(r, 'ngay')) hien.ngay = o(r, 'ngay');
    var bao = o(r, 'da_bao_ph').toLowerCase();
    hien.hang.push({ ten: o(r, 'ten'), diem_danh: o(r, 'diem_danh'), muon_phut: o(r, 'muon_phut'), btvn1: o(r, 'btvn1'), btvn2: o(r, 'btvn2'), btvn3: o(r, 'btvn3'), btvn4: o(r, 'btvn4'),
      ngay_nop_bu: o(r, 'ngay_nop_bu'), kt_dau_gio: o(r, 'kt_dau_gio'), y_thuc: o(r, 'y_thuc'), nhan_xet: o(r, 'nhan_xet'),
      da_bao_ph: (bao === 'true' || bao === 'có' || bao === 'co' || bao === 'x' || bao === '✓' || bao === 'đã báo') ? 'co' : '' });
  }
  return ds;
}

// Web gọi "Cập nhật ngay" qua cổng doPost của Code.gs
API.dongBoNgay = function () { return dongBoNhatKy(true); };
