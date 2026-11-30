// Gọi API Apps Script và các tiện ích dùng chung.
(function () {
  var KHOA = 'mrthinh_phien';
  function luu(vai, token, ten) { try { localStorage.setItem(KHOA + '_' + vai, JSON.stringify({ token: token, ten: ten })); } catch (e) {} }
  function phien(vai) { try { return JSON.parse(localStorage.getItem(KHOA + '_' + vai) || 'null'); } catch (e) { return null; } }
  function thoat(vai) { try { localStorage.removeItem(KHOA + '_' + vai); } catch (e) {} }

  async function goi(hanhDong, duLieu, vai) {
    var url = (window.CAU_HINH || {}).API;
    if (!url) throw new Error('Web chưa nối dữ liệu (thiếu link API trong assets/cau-hinh.js)');
    var than = Object.assign({ hanh_dong: hanhDong }, duLieu || {});
    var p = vai ? phien(vai) : null;
    if (p && !than.token) than.token = p.token;
    var r;
    try {
      // text/plain để trình duyệt không hỏi trước (Apps Script không trả lời OPTIONS)
      r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(than), redirect: 'follow' });
    } catch (e) { throw new Error('Không kết nối được, kiểm tra mạng rồi thử lại'); }
    var kq;
    try { kq = await r.json(); } catch (e) { throw new Error('Máy chủ trả lời không đúng, thử lại sau ít phút'); }
    if (!kq.ok) {
      if (/Phiên đăng nhập/.test(kq.loi || '') && vai) { thoat(vai); var e2 = new Error(kq.loi); e2.hetPhien = true; throw e2; }
      throw new Error(kq.loi || 'Có lỗi');
    }
    return kq.du_lieu;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  function dNgay(s) { return s ? new Date(s + 'T12:00:00') : null; }
  function homNay() { var d = new Date(Date.now() + 7 * 3600e3); return d.toISOString().slice(0, 10); }
  function ngayNgan(s) { var d = dNgay(s); return d ? d.getDate() + '/' + (d.getMonth() + 1) : ''; }
  function ngayCoThu(s) { var d = dNgay(s); return d ? THU[d.getDay()] + ' ' + ngayNgan(s) : ''; }
  function hanChu(s) {
    if (!s) return 'Không có hạn';
    var hn = homNay(), n = Math.round((dNgay(s) - dNgay(hn)) / 864e5);
    if (n < 0) return 'Quá hạn ' + ngayNgan(s);
    if (n === 0) return 'Hôm nay';
    if (n === 1) return 'Ngày mai';
    return ngayCoThu(s);
  }
  function thongBao(chu, kieu) {
    var el = document.createElement('div'); el.className = 'thong-bao ' + (kieu || ''); el.setAttribute('role', 'status'); el.textContent = chu;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3200);
  }
  async function chep(chu) {
    try { await navigator.clipboard.writeText(chu); thongBao('Đã chép', 'tot'); }
    catch (e) { var t = document.createElement('textarea'); t.value = chu; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); thongBao('Đã chép', 'tot'); }
  }
  // Kiểm tra một file bài có theo Chuẩn bài Mr Thinh v1 không (cùng quy tắc với máy chủ).
  function kiemChuan(html) {
    var loi = [];
    if (html.indexOf('mrthinh-ket-qua') < 0 || html.indexOf('CHUẨN BÀI MR THINH v1') < 0) loi.push('Chưa có đoạn Chuẩn bài Mr Thinh, web sẽ không nhận điểm');
    if (!/guiKetQua\s*\(/.test(html.replace(/window\.guiKetQua\s*=/, ''))) loi.push('Chưa gọi guiKetQua khi nộp bài');
    if (html.length > 900000) loi.push('File quá lớn');
    return loi;
  }
  window.MT = { goi: goi, luu: luu, phien: phien, thoat: thoat, esc: esc, homNay: homNay, ngayNgan: ngayNgan, ngayCoThu: ngayCoThu, hanChu: hanChu, thongBao: thongBao, chep: chep, kiemChuan: kiemChuan, THU: THU };
})();
