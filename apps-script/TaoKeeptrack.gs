/**
 * Tạo file Google Sheet keeptrack (nhật ký buổi học) cho các lớp chưa có Sheet, rồi gắn link vào lớp trên web.
 * Cấu trúc giống Sheet "Keeptrack lớp Builder": tab Nhật ký buổi học (tiêu đề dòng 3, mỗi buổi một khối N dòng),
 * Danh sách, Tổng hợp, Bài còn nợ. Danh sách học sinh lấy từ web (không ghi tên trong mã nguồn).
 *
 * Chạy: taoKeeptrackGB()  (cần đã chạy caiDongBo() trước để có khoá đồng bộ)
 */
var SO_BUOI_MAC_DINH = 60;
var DIEM_DANH_DS = ['Có mặt', 'Đi muộn', 'Nghỉ có phép', 'Nghỉ không phép'];
var BTVN_DS = ['✓ Đủ', '◐ Thiếu', '✗ Chưa làm', '↻ Nộp bù'];
var Y_THUC_DS = ['Rất tích cực', 'Tốt', 'Cần nhắc nhở', 'Mất tập trung'];

function taoKeeptrackGB() {
  var k = PropertiesService.getScriptProperties().getProperty('KHOA_DONG_BO');
  if (!k) throw new Error('Chưa cài đồng bộ, chạy caiDongBo() trước');
  var kq = [];
  ['gb7', 'gb8', 'gb9'].forEach(function (ma) {
    var d = goiSupa_({ hanh_dong: 'lopDongBo', khoa: k, ma_lop: ma });
    if (d.sheet_id) { kq.push(ma + ': đã có Sheet ' + d.sheet_id); return; }
    var id = taoKeeptrack_(d.ten_lop, d.hoc_sinh, SO_BUOI_MAC_DINH);
    goiSupa_({ hanh_dong: 'ganSheetDongBo', khoa: k, ma_lop: ma, sheet_id: id });
    kq.push(ma + ': ' + 'https://docs.google.com/spreadsheets/d/' + id + '/edit');
  });
  Logger.log(kq.join('\n'));
  dongBoNhatKy(true);
  return kq.join('\n');
}

function taoKeeptrack_(tenLop, hs, soBuoi, idCo) {
  var buoc = 'bắt đầu';
  try { return taoKeeptrackChay_(tenLop, hs, soBuoi, function (b) { buoc = b; }, idCo); }
  catch (e) { throw new Error('Tạo Sheet lớp ' + tenLop + ' lỗi ở bước ' + buoc + ': ' + e.message); }
}
function taoKeeptrackChay_(tenLop, hs, soBuoi, buoc, idCo) {
  var N = Math.max(hs.length, 1);
  // idCo: điền vào file có sẵn (file trống tạo từ Google Drive), không có thì tạo file mới
  var so = idCo ? SpreadsheetApp.openById(idCo) : SpreadsheetApp.create('Keeptrack lớp ' + tenLop + ' 2026 - 2027');
  so.setSpreadsheetLocale('en_US'); // công thức viết kiểu en_US (dấu phẩy); đổi sang vi_VN ở cuối, Google tự đổi công thức theo
  so.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');
  var nk = so.getSheets()[0]; nk.setName('Nhật ký buổi học');
  var TIM = '#4A2A7A', KEM = '#FBF6EE';

  buoc('nhật ký');
  // ----- Nhật ký buổi học -----
  var cot = ['Buổi', 'Ngày', 'Nội dung học và BTVN', 'STT', 'Học sinh', 'Điểm danh', 'Muộn (phút)', 'BTVN 1', 'BTVN 2', 'BTVN 3', 'BTVN 4',
    'Ngày nộp bù', '% BTVN', 'Tiến độ', 'KT đầu giờ (/10)', 'Ý thức trong lớp', 'Nhận xét', 'Đã báo PH', 'Buổi (tự động)'];
  var soDong = 3 + soBuoi * N;
  if (soDong + 5 > nk.getMaxRows()) nk.insertRowsAfter(nk.getMaxRows(), soDong + 5 - nk.getMaxRows());
  if (nk.getMaxColumns() < cot.length) nk.insertColumnsAfter(nk.getMaxColumns(), cot.length - nk.getMaxColumns());
  nk.getRange('A1').setValue('KEEPTRACK LỚP ' + tenLop.toUpperCase() + '  ·  Englishwithmrthinh').setFontSize(14).setFontWeight('bold').setFontColor(TIM);
  nk.getRange('A2').setValue('Mỗi buổi là một khối ' + N + ' dòng. Ghi ngày vào ô Ngày đầu khối, chọn ở các ô có mũi tên. BTVN: ✓ Đủ · ◐ Thiếu · ✗ Chưa làm · ↻ Nộp bù (kèm ngày nộp bù). Cột % BTVN, Tiến độ, Buổi (tự động) là công thức, đừng gõ đè.').setFontColor('#6B6480').setWrap(false);
  nk.getRange(3, 1, 1, cot.length).setValues([cot]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground(TIM).setWrap(true).setVerticalAlignment('middle');
  var giaTri = [], congThuc = [];
  for (var b = 0; b < soBuoi; b++) {
    for (var i = 0; i < N; i++) {
      var r = 4 + b * N + i, dau = 4 + b * N;
      giaTri.push([i === 0 ? 'Buổi ' + (b + 1) : '', i === 0 ? '' : null, i === 0 ? 'Bài học:\nBTVN 1:\nBTVN 2:' : '', i + 1, hs[i] ? hs[i].ten_goi : '']);
      congThuc.push([
        '=IF(COUNTA(H' + r + ':K' + r + ')=0,"",(COUNTIF(H' + r + ':K' + r + ',"✓ Đủ")+COUNTIF(H' + r + ':K' + r + ',"↻ Nộp bù")+0.5*COUNTIF(H' + r + ':K' + r + ',"◐ Thiếu"))/COUNTA(H' + r + ':K' + r + '))',
        '=IF(M' + r + '="","",REPT("■",ROUND(M' + r + '*10))&REPT("□",10-ROUND(M' + r + '*10)))'
      ]);
    }
  }
  // Cột Ngày: dòng đầu khối để trống cho thầy/AI ghi, các dòng sau lấy theo dòng đầu
  var ngay = giaTri.map(function (x, j) { var b2 = Math.floor(j / N), dau2 = 4 + b2 * N; return [j % N === 0 ? '' : '=IF($B$' + dau2 + '="","",$B$' + dau2 + ')']; });
  nk.getRange(4, 1, giaTri.length, 1).setValues(giaTri.map(function (x) { return [x[0]]; }));
  nk.getRange(4, 2, giaTri.length, 1).setFormulas(ngay.map(function (x) { return [x[0]]; }));
  nk.getRange(4, 3, giaTri.length, 3).setValues(giaTri.map(function (x) { return [x[2], x[3], x[4]]; }));
  nk.getRange(4, 13, congThuc.length, 2).setFormulas(congThuc);
  nk.getRange(4, 19, giaTri.length, 1).setFormulas(giaTri.map(function (x, j) { var b3 = Math.floor(j / N); return ['=$A$' + (4 + b3 * N)]; }));
  nk.getRange(4, 2, giaTri.length, 1).setNumberFormat('dd/MM');
  nk.getRange(4, 12, giaTri.length, 1).setNumberFormat('dd/MM/yyyy');
  nk.getRange(4, 13, giaTri.length, 1).setNumberFormat('0%');
  nk.getRange(4, 15, giaTri.length, 1).setNumberFormat('0.0');
  // Gộp ô Buổi và Nội dung theo khối, kẻ viền khối
  for (var b4 = 0; b4 < soBuoi; b4++) {
    var d4 = 4 + b4 * N;
    if (N > 1) { nk.getRange(d4, 1, N, 1).merge(); nk.getRange(d4, 3, N, 1).merge(); }
    nk.getRange(d4, 1, N, cot.length - 1).setBorder(true, true, true, true, null, null, '#241B3A', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
    nk.getRange(d4, 2).setBackground('#FFF1C7');
  }
  var vung = nk.getRange(4, 1, giaTri.length, cot.length);
  vung.setVerticalAlignment('top').setFontSize(10);
  nk.getRange(4, 3, giaTri.length, 1).setWrap(true);
  nk.getRange(4, 17, giaTri.length, 1).setWrap(true);
  buoc('chọn và màu');
  // Danh sách chọn
  function chon(cotSo, ds) { nk.getRange(4, cotSo, giaTri.length, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ds, true).setAllowInvalid(false).build()); }
  chon(6, DIEM_DANH_DS); [8, 9, 10, 11].forEach(function (c) { chon(c, BTVN_DS); }); chon(16, Y_THUC_DS);
  nk.getRange(4, 18, giaTri.length, 1).insertCheckboxes();
  // Tô màu theo giá trị
  var quy = [];
  function to(vungTo, chu, mau) { quy.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(chu).setBackground(mau).setRanges([vungTo]).build()); }
  var vBtvn = nk.getRange(4, 8, giaTri.length, 4), vDd = nk.getRange(4, 6, giaTri.length, 1);
  to(vBtvn, '✓ Đủ', '#DDF4E9'); to(vBtvn, '↻ Nộp bù', '#FFF1C7'); to(vBtvn, '◐ Thiếu', '#FFE2CC'); to(vBtvn, '✗ Chưa làm', '#FFD9D6');
  to(vDd, 'Có mặt', '#DDF4E9'); to(vDd, 'Đi muộn', '#FFF1C7'); to(vDd, 'Nghỉ có phép', '#E6E1F2'); to(vDd, 'Nghỉ không phép', '#FFD9D6');
  nk.setConditionalFormatRules(quy);
  var rong = [70, 62, 300, 38, 110, 110, 62, 90, 90, 90, 90, 90, 62, 100, 70, 105, 260, 62, 80];
  rong.forEach(function (w, j) { nk.setColumnWidth(j + 1, w); });
  nk.setFrozenRows(3); nk.setFrozenColumns(5);
  nk.hideColumns(19);
  nk.getRange(4, 13, giaTri.length, 2).setBackground('#F3F0F8');

  var NK = "'Nhật ký buổi học'!", H = 4, C = 3 + soBuoi * N;
  function vg(c) { return NK + '$' + c + '$' + H + ':$' + c + '$' + C; }

  buoc('danh sách');
  // ----- Danh sách -----
  var ds = so.insertSheet('Danh sách');
  ds.getRange(1, 1, 1, 4).setValues([['STT', 'Tên gọi', 'Họ và tên', 'Ngày sinh (ngày/tháng)']]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground(TIM);
  if (hs.length) ds.getRange(2, 1, hs.length, 4).setValues(hs.map(function (h, j) { return [j + 1, h.ten_goi, h.ho_ten, h.ngay_sinh ? h.ngay_sinh.slice(0, 2) + '/' + h.ngay_sinh.slice(2) : '']; }));
  ds.getRange('D:D').setNumberFormat('@'); ds.setFrozenRows(1); ds.setColumnWidths(1, 4, 140);

  buoc('tổng hợp');
  // ----- Tổng hợp -----
  var th = so.insertSheet('Tổng hợp');
  th.getRange('A1').setValue('TỔNG HỢP LỚP ' + tenLop.toUpperCase()).setFontSize(14).setFontWeight('bold').setFontColor(TIM);
  th.getRange('A2').setValue('Tự cập nhật từ tab Nhật ký buổi học. Không cần gõ gì ở tab này.').setFontColor('#6B6480');
  th.getRange(3, 1, 1, 9).setValues([['STT', 'Học sinh', 'Buổi đã ghi', 'Có mặt', 'Đi muộn (lần)', 'Tổng phút muộn', 'Nghỉ', '% BTVN TB', 'KT đầu giờ TB']]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground(TIM).setWrap(true);
  var dongTh = hs.map(function (h, j) {
    var r = 4 + j, t = '$B' + r;
    return [j + 1, h.ten_goi,
      '=COUNTIFS(' + vg('E') + ',' + t + ',' + vg('F') + ',"<>")',
      '=COUNTIFS(' + vg('E') + ',' + t + ',' + vg('F') + ',"Có mặt")+COUNTIFS(' + vg('E') + ',' + t + ',' + vg('F') + ',"Đi muộn")',
      '=COUNTIFS(' + vg('E') + ',' + t + ',' + vg('F') + ',"Đi muộn")',
      '=SUMIFS(' + vg('G') + ',' + vg('E') + ',' + t + ')',
      '=COUNTIFS(' + vg('E') + ',' + t + ',' + vg('F') + ',"Nghỉ*")',
      '=IFERROR(AVERAGEIFS(' + vg('M') + ',' + vg('E') + ',' + t + ',' + vg('M') + ',"<>"),"")',
      '=IFERROR(AVERAGEIFS(' + vg('O') + ',' + vg('E') + ',' + t + ',' + vg('O') + ',"<>"),"")'];
  });
  if (dongTh.length) {
    th.getRange(4, 1, dongTh.length, 2).setValues(dongTh.map(function (x) { return [x[0], x[1]]; }));
    th.getRange(4, 3, dongTh.length, 7).setFormulas(dongTh.map(function (x) { return x.slice(2); }));
    th.getRange(4, 8, dongTh.length, 1).setNumberFormat('0%'); th.getRange(4, 9, dongTh.length, 1).setNumberFormat('0.0');
  }
  th.setFrozenRows(3); th.setColumnWidths(1, 9, 110);

  buoc('bài còn nợ');
  // ----- Bài còn nợ -----
  var no = so.insertSheet('Bài còn nợ');
  no.getRange('A1').setValue('BÀI CÒN NỢ (◐ Thiếu hoặc ✗ Chưa làm)').setFontSize(14).setFontWeight('bold').setFontColor(TIM);
  buoc('tiêu đề bài còn nợ');
  no.getRange(3, 1, 1, 7).setValues([['Buổi', 'Ngày', 'Học sinh', 'BTVN 1', 'BTVN 2', 'BTVN 3', 'BTVN 4']]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground(TIM);
  buoc('công thức bài còn nợ');
  var dk = ['H', 'I', 'J', 'K'].map(function (c) { return '(' + vg(c) + '="◐ Thiếu")+(' + vg(c) + '="✗ Chưa làm")'; }).join('+');
  // Mỗi cột một FILTER (tránh mảng {…} vì dấu phân cách khác nhau theo ngôn ngữ)
  var cotNo = [vg('S'), vg('B'), vg('E'), vg('H'), vg('I'), vg('J'), vg('K')];
  no.getRange(4, 1, 1, 7).setFormulas([cotNo.map(function (v, j) { return '=IFERROR(FILTER(' + v + ',' + dk + '),' + (j === 0 ? '"Không còn bài nợ"' : '""') + ')'; })]);
  no.getRange('B4:B').setNumberFormat('dd/MM');
  no.setFrozenRows(3); no.setColumnWidths(1, 7, 110);

  so.setActiveSheet(nk);
  SpreadsheetApp.flush();
  so.setSpreadsheetLocale('vi_VN');
  return so.getId();
}

/**
 * Điền cấu trúc keeptrack vào các file Sheet trống có sẵn rồi gắn vào lớp.
 * ds = [{ ma_lop: 'gb7', id: '<mã file mới>', cu: '<mã file cũ cần đánh dấu thừa, tuỳ chọn>' }]
 */
function dienKeeptrackVao(ds) {
  var k = PropertiesService.getScriptProperties().getProperty('KHOA_DONG_BO');
  var kq = [];
  ds.forEach(function (c) {
    var d = goiSupa_({ hanh_dong: 'lopDongBo', khoa: k, ma_lop: c.ma_lop });
    taoKeeptrack_(d.ten_lop, d.hoc_sinh, SO_BUOI_MAC_DINH, c.id);
    goiSupa_({ hanh_dong: 'ganSheetDongBo', khoa: k, ma_lop: c.ma_lop, sheet_id: c.id });
    if (c.cu) { try { var cu = SpreadsheetApp.openById(c.cu); cu.rename('(BẢN THỪA, XOÁ ĐI) ' + cu.getName()); } catch (e) {} }
    kq.push(c.ma_lop + ': https://docs.google.com/spreadsheets/d/' + c.id + '/edit');
  });
  Logger.log(kq.join('\n'));
  dongBoNhatKy(true);
  return kq.join('\n');
}

/** Sửa công thức bị #ERROR! do đặt ngôn ngữ vi_VN trước khi ghi công thức (lỗi bản đầu). */
function suaCongThucKeeptrack_(id) {
  var so = SpreadsheetApp.openById(id);
  so.setSpreadsheetLocale('en_US');
  SpreadsheetApp.flush();
  var nk = so.getSheetByName('Nhật ký buổi học'), n = nk.getLastRow() - 3;
  [[2, 1], [13, 2], [19, 1]].forEach(function (c) { var g = nk.getRange(4, c[0], n, c[1]); g.setFormulas(g.getFormulas()); });
  var th = so.getSheetByName('Tổng hợp'); if (th.getLastRow() >= 4) { var g2 = th.getRange(4, 3, th.getLastRow() - 3, 7); g2.setFormulas(g2.getFormulas()); }
  var no = so.getSheetByName('Bài còn nợ'); var g3 = no.getRange(4, 1, 1, 7); g3.setFormulas(g3.getFormulas());
  SpreadsheetApp.flush();
  so.setSpreadsheetLocale('vi_VN');
}
function suaCongThucGB() {
  ['1TPZsBI8Bp_80u_xl0IrtLNYwuIalNn1pcABbVZrJ5Io', '1t_yMA7urbuOJwBWT3365jdRJ7HhaHsklFxJ4WaEsw7I', '186SvaBuNhBTUk7DzVgo97uQN_kmmxqfWyLe8b5nRRVA'].forEach(suaCongThucKeeptrack_);
  return 'xong';
}
