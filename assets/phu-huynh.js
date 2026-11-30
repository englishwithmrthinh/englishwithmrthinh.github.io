// Web phụ huynh: tổng quan (điểm bằng hình) và học phí (chép số tài khoản, nội dung).
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var esc = MT.esc, VAI = 'ph', nd = $('#noiDung'), duLieu = null;

  function vong(pt, lop, mau) { // vòng tròn %, vạch đen = trung bình lớp
    var c = 238.76, dai = pt == null ? 0 : Math.max(0, Math.min(100, pt)) / 100 * c;
    var vach = (lop == null || pt == null) ? '' : '<line x1="48" y1="4" x2="48" y2="18" stroke="#241B3A" stroke-width="3" stroke-linecap="round" transform="rotate(' + (lop * 3.6) + ' 48 48)"/>';
    return '<svg aria-hidden="true" width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="38" fill="none" stroke="#EDE4D6" stroke-width="12"/>' +
      (dai ? '<circle cx="48" cy="48" r="38" fill="none" stroke="' + mau + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + dai.toFixed(1) + ' ' + c + '" transform="rotate(-90 48 48)"/>' : '') + vach +
      '<text x="48" y="55" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="700" font-size="19" fill="#241B3A">' + (pt == null ? '–' : pt + '%') + '</text></svg>';
  }
  function soSanh(a, b) {
    if (a == null || b == null) return '';
    if (a >= b) return '<span class="vien-tron vt-xanh" style="margin-top:6px">↑ Hơn cả lớp</span>';
    return '<span class="vien-tron vt-vang" style="margin-top:6px">↓ Thấp hơn lớp</span>';
  }
  function datTab(t) { document.querySelectorAll('#thanhDuoi a').forEach(function (a) { if (a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }

  async function dieuHuong(yen) {
    yen = yen === true;
    var phan = location.hash.replace(/^#\/?/, '').split('/');
    if (!MT.phien(VAI)) { location.href = '/#/dang-nhap'; return; }
    $('#thanhDuoi').classList.remove('an'); if (!yen) { window.scrollTo(0, 0); nd.innerHTML = '<p class="dang-tai">Đang tải...</p>'; }
    try {
      duLieu = await MT.goi('phTrangChu', {}, VAI);
      if (phan[0] === 'hoc-phi') { datTab('hoc-phi'); return veHocPhi(); }
      if (phan[0] === 'sap-co') { datTab(phan[1]); return veSapCo(); }
      datTab('tong-quan'); veTongQuan();
    } catch (e) {
      if (e.hetPhien) { location.href = '/#/dang-nhap'; return; }
      nd.innerHTML = '<div class="loi-hop">' + esc(e.message) + '</div><p><button class="nut" onclick="location.reload()">Thử lại</button></p>';
    }
  }
  window.addEventListener('hashchange', function () { dieuHuong(); });
  window.addEventListener('mt-moi', function () { if (MT.phien(VAI)) dieuHuong(true); });

  function dauTrang(tieuDe) {
    return '<div class="ph-dau"><div><p class="nhan-nho">' + esc(duLieu.ten || 'Phụ huynh') + '</p><h1>' + esc(tieuDe) + '</h1></div><button class="nut nho" id="thoat">Đăng xuất</button></div>';
  }
  function ganThoat() { var b = $('#thoat'); if (b) b.onclick = function () { MT.thoat(VAI); location.href = '/#/dang-nhap'; }; }

  function veTongQuan() {
    var thang = Number(MT.homNay().slice(5, 7)), h = dauTrang('Tổng quan');
    if (!duLieu.con.length) h += '<div class="ph-the">Chưa có học sinh nào gắn với số điện thoại này. Phụ huynh nhắn thầy Thịnh nhé.</div>';
    duLieu.con.forEach(function (c) {
      c.ket_qua.forEach(function (k) {
        var chua = k.bai.filter(function (b) { return !b.da_lam; });
        h += '<section class="ph-the"><h2>Điểm của ' + esc(c.ten) + ', tháng ' + thang + '</h2><p class="nhan-nho" style="margin:-6px 0 10px">Lớp ' + esc(k.ten) + '</p>' +
          '<div class="vong"><div><p class="nhan-nho">Bài tập về nhà</p>' + vong(k.tb, k.tb_lop, '#1F9E6A') + soSanh(k.tb, k.tb_lop) + '</div>' +
          '<div><p class="nhan-nho">Đã làm</p><p class="so-to" style="margin-top:22px">' + k.da_lam + '/' + k.so_bai + '</p><p class="nhan-nho" style="margin-top:6px">bài trong tháng</p></div></div>' +
          '<p class="nhan-nho" style="margin-top:8px">Vạch đen trên vòng là mức trung bình cả lớp.</p>' +
          (chua.length ? '<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--do-nen)"><p style="margin:0;font-weight:800;color:var(--do-chu)">Cần chú ý: còn ' + chua.length + ' bài chưa làm</p>' +
            chua.slice(0, 4).map(function (b) { return '<p style="margin:4px 0 0;font-size:13px;font-weight:700;color:var(--do-chu)">' + esc(b.ten_bai) + ', buổi ' + esc(MT.ngayNgan(b.ngay_buoi)) + '</p>'; }).join('') + '</div>' : '') +
          '</section>';
      });
    });
    nd.innerHTML = h; ganThoat();
  }

  function veHocPhi() {
    var ck = duLieu.chuyen_khoan || {}, h = dauTrang('Học phí'), coHp = false;
    duLieu.con.forEach(function (c) {
      var ds = (c.hoc_phi || []).slice().sort(function (a, b) { return a.thang < b.thang ? 1 : -1; });
      if (!ds.length) return; coHp = true;
      var hp = ds[0], daDong = /đã/i.test(hp.trang_thai || '');
      h += '<section class="ph-the"><h2>' + esc(c.ten) + ', tháng ' + esc(String(hp.thang).slice(5, 7) + '/' + String(hp.thang).slice(0, 4)) + '</h2>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px"><div><p class="nhan-nho">Số tiền</p><p class="so-to" style="font-size:26px">' + Number(hp.so_tien || 0).toLocaleString('vi-VN') + 'đ</p></div>' +
        '<span class="vien-tron ' + (daDong ? 'vt-xanh' : 'vt-do') + '">' + esc(hp.trang_thai || '') + '</span></div>' +
        '<p class="nhan-nho" style="margin-top:6px">' + esc((hp.so_buoi ? hp.so_buoi + ' buổi' : '') + (hp.han ? (hp.so_buoi ? ', hạn ' : 'Hạn ') + MT.ngayCoThu(hp.han) : '')) + '</p>';
      if (!daDong) {
        if (ck.so_tai_khoan && ck.ngan_hang) {
          var qr = 'https://img.vietqr.io/image/' + encodeURIComponent(ck.ngan_hang) + '-' + encodeURIComponent(ck.so_tai_khoan) + '-compact2.png?amount=' + encodeURIComponent(hp.so_tien || '') + '&addInfo=' + encodeURIComponent(hp.noi_dung_ck || '') + '&accountName=' + encodeURIComponent(ck.chu_tai_khoan || '');
          h += '<div style="display:flex;gap:10px;align-items:center;margin-top:12px;padding:10px;border-radius:14px;background:var(--kem)"><img src="' + esc(qr) + '" alt="Mã QR chuyển khoản" onerror="this.parentNode.remove()" width="110" height="110" style="border-radius:10px;border:2px solid var(--vien);background:#fff;object-fit:contain"><p style="margin:0;font-weight:700;color:var(--phu-2)">Quét mã bằng app ngân hàng là có sẵn số tiền và nội dung.</p></div>';
        }
        var dong = [['Ngân hàng', ck.ngan_hang, false], ['Số tài khoản', ck.so_tai_khoan, true], ['Chủ tài khoản', ck.chu_tai_khoan, false], ['Số tiền', String(hp.so_tien || ''), true], ['Nội dung chuyển khoản', hp.noi_dung_ck, true]];
        h += '<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">' + dong.filter(function (d) { return d[1]; }).map(function (d) {
          return '<div class="dong-ck"><span><span class="nhan-nho">' + esc(d[0]) + '</span><b>' + esc(d[1]) + '</b></span>' + (d[2] ? '<button class="nut nho vang" data-chep="' + esc(d[1]) + '">Chép</button>' : '') + '</div>';
        }).join('') + '</div>';
        if (!ck.so_tai_khoan) h += '<p class="nhan-nho" style="margin-top:8px">Thầy sẽ cập nhật số tài khoản sớm.</p>';
      }
      if (ds.length > 1) h += '<p class="nhan-nho" style="margin-top:12px">Các tháng trước</p>' + ds.slice(1, 6).map(function (x) { return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #EDE4D6;font-weight:700"><span>Tháng ' + esc(String(x.thang).slice(5, 7)) + '</span><span>' + Number(x.so_tien || 0).toLocaleString('vi-VN') + 'đ, ' + esc(x.trang_thai || '') + '</span></div>'; }).join('');
      h += '</section>';
    });
    if (!coHp) h += '<div class="ph-the">Chưa có thông tin học phí.</div>';
    nd.innerHTML = h; ganThoat();
    nd.querySelectorAll('[data-chep]').forEach(function (b) { b.onclick = function () { MT.chep(b.dataset.chep); b.textContent = 'Đã chép'; }; });
  }

  function veSapCo() { nd.innerHTML = dauTrang(($('#thanhDuoi a[aria-current]') || {}).textContent || '') + '<div class="ph-the"><p style="margin:0;font-weight:800">Phần này sắp có.</p></div>'; ganThoat(); }

  dieuHuong();
})();
