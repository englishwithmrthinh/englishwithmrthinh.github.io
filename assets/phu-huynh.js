// Web phụ huynh. Thứ tự ưu tiên: điểm kiểm tra buổi gần nhất, bài về nhà, nhận xét của thầy; còn lại là phụ.
(function () {
  var $ = function (s, g) { return (g || document).querySelector(s); };
  var esc = MT.esc, VAI = 'ph', nd = $('#noiDung'), duLieu = null;
  var KHOA_XEM = 'mrthinh_ph_bc_xem';

  function so10(n) { return n == null ? '–' : String(n).replace('.', ','); }
  function thangChu(t) { return 'Tháng ' + Number(String(t).slice(5, 7)); }
  function dongChu(s) { return esc(String(s || '').trim()).replace(/\n+/g, '<br>'); }
  function tien(n) { return Number(n || 0).toLocaleString('vi-VN') + 'đ'; }
  function loaiDd(dd) { dd = String(dd || ''); if (/muộn/i.test(dd)) return 'muon'; if (/nghỉ/i.test(dd)) return 'nghi'; if (/có mặt/i.test(dd)) return 'co'; return 'chua'; }
  var MAU_DD = { co: '#7ED3B2', muon: '#FFC93C', nghi: '#E5484D', chua: '#fff' };
  function chuDd(b) { return loaiDd(b.diem_danh) === 'muon' ? (b.muon_phut ? 'Muộn ' + b.muon_phut + ' phút' : 'Đi muộn') : b.diem_danh; }

  // ---------- thang điểm 10 ----------
  function muc(d) { return d >= 8 ? { ten: 'Giỏi', lop: 'm4' } : d >= 6.5 ? { ten: 'Khá', lop: 'm3' } : d >= 5 ? { ten: 'Trung bình', lop: 'm2' } : { ten: 'Cần cố gắng', lop: 'm1' }; }
  function thang10(d) {
    var m = muc(d).lop;
    return '<div class="thang" role="img" aria-label="' + so10(d) + ' trên thang điểm 10, mức ' + muc(d).ten + '"><div class="thang-doan">' +
      [['m1', 50], ['m2', 15], ['m3', 15], ['m4', 20]].map(function (x) { return '<i class="' + x[0] + (x[0] === m ? ' dang' : '') + '" style="width:' + x[1] + '%"></i>'; }).join('') +
      '<b style="left:' + Math.max(2, Math.min(98, d * 10)) + '%"></b></div><div class="thang-so">' + [0, 5, 6.5, 8, 10].map(function (x) { return '<span style="left:' + x * 10 + '%">' + so10(x) + '</span>'; }).join('') + '</div></div>';
  }
  function lenXuong(d, truoc, so) {
    if (truoc == null) return '';
    var c = Math.round((d - truoc) * 10) / 10;
    return '<span class="doi ' + (c > 0 ? 'len' : c < 0 ? 'xuong' : '') + '">' + (c > 0 ? '▲ Con tăng ' + so10(c) + ' điểm' : c < 0 ? '▼ Con giảm ' + so10(-c) + ' điểm' : 'Điểm của con giữ nguyên') + ' so với ' + (so || 'lần trước') + '</span>';
  }
  // ---------- bài về nhà ----------
  function diemBai(x) { return so10(Math.round(x.diem) / 10) + ' điểm'; }
  function thieu(b) { return b.bai.filter(function (x) { return x.tt === 'chua' || x.tt === 'do_dang'; }).length; }
  function lucChu(s) { var g = s.slice(11, 16).split(':'); return (s.slice(11, 16) === '23:59' ? 'cuối ngày' : Number(g[0]) + ':' + g[1]) + ' ' + MT.ngayCoThu(s.slice(0, 10)); }
  var TT = { du: ['✓', 'Con đã làm', 'xanh'], bu: ['✓', 'Con làm bù', 'vang'], do_dang: ['!', 'Con làm thiếu', 'do'], chua: ['✕', 'Con chưa làm', 'do'], cho: ['…', 'Bài chưa tới hạn', 'xam'] };
  function dongBai(x) {
    var t = TT[x.tt];
    return '<li class="tt-' + t[2] + '"><i aria-hidden="true">' + t[0] + '</i><span>' + esc(x.ten) + '</span><b>' + (x.diem != null ? diemBai(x) + (x.tt === 'bu' ? '<small>Con làm bù ' + MT.ngayNgan(x.ngay_bu) + '</small>' : '') : t[1] + (x.tt === 'bu' && x.ngay_bu ? ' ' + MT.ngayNgan(x.ngay_bu) : '')) + '</b></li>';
  }
  function oBai(b) {
    var n = b.bai.length, t = thieu(b), cho = b.bai.filter(function (x) { return x.tt === 'cho'; }), chot = cho.map(function (x) { return x.chot; }).filter(Boolean).sort()[0];
    var h = '<section class="o"><h2 class="ten-o">Bài về nhà thầy giao buổi này</h2>';
    if (!n) return h + '<p class="phu">' + (b.chot_sau ? 'Phụ huynh xem được điểm của con từ <b>' + esc(lucChu(b.chot_sau)) + '</b>.' : 'Buổi này không có bài về nhà trên web.') + '</p></section>';
    if (cho.length === n) h += '<p class="phu">' + (chot ? 'Phụ huynh xem được điểm của con từ <b>' + esc(lucChu(chot)) + '</b>.' : 'Con chưa tới hạn nộp bài.') + '</p>';
    else if (t) h += '<p class="to c-do">Con thiếu ' + t + (n > 1 ? '/' + n : '') + ' bài</p>';
    else if (n === 1 && b.bai[0].diem != null) h += '<p class="to c-' + TT[b.bai[0].tt][2] + '">Con được ' + diemBai(b.bai[0]) + '</p>';
    else h += '<p class="to c-xanh">Con ' + (cho.length ? 'đã làm các bài tới hạn' : 'làm đủ ' + n + ' bài') + '</p>';
    return h + '<ul class="bai">' + b.bai.slice().sort(function (x, y) { return (TT[x.tt][2] === 'do' ? 0 : 1) - (TT[y.tt][2] === 'do' ? 0 : 1); }).map(dongBai).join('') + '</ul></section>';
  }
  function oNhanXet(b) { return b.nhan_xet ? '<section class="o nx"><h2>Nhận xét của thầy</h2><p class="loi">' + dongChu(b.nhan_xet) + '</p></section>' : ''; }
  // Ô đầu của một buổi: các mục trong buổi, mỗi mục một dòng chữ. Không dùng số to và thang điểm, kẻo nhầm với điểm trung bình ở Tổng quan.
  function oYThuc(b) {
    var l = loaiDd(b.diem_danh), xau = /chưa|thiếu|quên|mất tập trung|nhắc nhở|nói chuyện/i, thuong = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); }, ds = [];
    if (l !== 'chua') ds.push(['Đi học', l === 'co' ? 'Con đến đúng giờ' : l === 'muon' ? 'Con đến muộn' + (b.muon_phut ? ' ' + b.muon_phut + ' phút' : '') : 'Con ' + thuong(b.diem_danh), l === 'co' ? 'xanh' : l === 'muon' ? 'vang' : 'do']);
    if (b.diem != null) ds.push(['Kiểm tra bài cũ', 'Con được ' + so10(b.diem) + ' điểm', b.diem >= 6.5 ? 'xanh' : b.diem >= 5 ? 'vang' : 'do']);
    else if (l !== 'nghi') ds.push(['Kiểm tra bài cũ', l === 'muon' ? 'Con không có điểm' : 'Thầy chưa nhập điểm', l === 'muon' ? 'vang' : 'xam']);
    if (b.tai_lieu) ds.push(['Chuẩn bị tài liệu', 'Con ' + thuong(b.tai_lieu), xau.test(b.tai_lieu) ? 'do' : 'xanh']);
    if (b.y_thuc) ds.push(['Ý thức trong lớp', b.y_thuc, xau.test(b.y_thuc) ? 'do' : 'xanh']);
    return '<section class="o"><h2 class="ten-o">Ý thức học của con</h2><ul class="bai">' + ds.map(function (x) { return '<li class="tt-' + x[2] + '"><i aria-hidden="true">' + ({ xanh: '✓', vang: '!', 'do': '✕', xam: '…' })[x[2]] + '</i><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></li>'; }).join('') + '</ul></section>';
  }
  // Có từ 2 buổi có điểm trở lên: đặt điểm buổi trước cạnh điểm buổi này
  function oSoSanh(b, truoc) {
    if (b.diem == null || !truoc) return '';
    var c = Math.round((b.diem - truoc.diem) * 10) / 10, cot = function (x, moi) { return '<div' + (moi ? ' class="moi"' : '') + '><span>' + (moi ? 'Buổi này' : 'Buổi trước') + '<small>' + MT.ngayNgan(x.ngay) + '</small></span><i><u style="width:' + Math.max(3, x.diem * 10) + '%"></u></i><b>' + so10(x.diem) + '</b></div>'; };
    return '<section class="o"><h2 class="ten-o">Điểm bài cũ so với buổi trước</h2><p class="loi c-' + (c > 0 ? 'xanh' : c < 0 ? 'do' : 'xam') + '">' + (c > 0 ? '▲ Con tăng ' + so10(c) + ' điểm' : c < 0 ? '▼ Con giảm ' + so10(-c) + ' điểm' : 'Con giữ nguyên điểm') + '</p><div class="ss">' + cot(truoc) + cot(b, 1) + '</div></section>';
  }

  // ---------- báo cáo đã xem (nhãn "Mới"), học phí chưa đóng ----------
  function daXem() { try { return JSON.parse(localStorage.getItem(KHOA_XEM) || '[]'); } catch (e) { return []; } }
  function khoaBc(maHs, b) { return maHs + '|' + b.ma_lop + '|' + b.thang + '|' + (b.ngay_gui || ''); }
  function ghiXem(ds) { var x = daXem(); ds.forEach(function (k) { if (x.indexOf(k) < 0) x.push(k); }); try { localStorage.setItem(KHOA_XEM, JSON.stringify(x.slice(-200))); } catch (e) {} }
  function bcMoi() { var x = daXem(), n = 0; duLieu.con.forEach(function (c) { c.bao_cao.forEach(function (b) { if (x.indexOf(khoaBc(c.ma_hs, b)) < 0) n++; }); }); return n; }
  function hocPhiMoi(c) { return c.hoc_phi.slice().sort(function (a, b) { return a.thang < b.thang ? 1 : -1; }); }
  function daDong(hp) { return /đã/i.test(hp.trang_thai || ''); }
  function choXn(hp) { return /chờ/i.test(hp.trang_thai || ''); }
  function chuaDong() { return duLieu.con.some(function (c) { var d = hocPhiMoi(c); return d.length && !daDong(d[0]) && !choXn(d[0]); }); }
  function veThanhDuoi(tab) {
    document.querySelectorAll('#thanhDuoi a').forEach(function (a) {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      var huy = a.querySelector('.huy'); if (huy) huy.remove();
      if (a.dataset.tab === 'bao-cao' && bcMoi()) a.insertAdjacentHTML('beforeend', '<span class="huy huy-moi">Mới</span>');
      if (a.dataset.tab === 'hoc-phi' && chuaDong()) a.insertAdjacentHTML('beforeend', '<span class="huy huy-cham" aria-label="Chưa đóng"></span>');
    });
  }

  // ---------- đăng nhập ----------
  function veDangNhap() {
    $('#thanhDuoi').classList.add('an'); window.scrollTo(0, 0);
    nd.innerHTML = '<div class="vao"><p class="logo">Mr Thinh<span>.</span></p><h1>Phụ huynh xem kết quả của con</h1>' +
      '<form id="fDn"><label>Phụ huynh gõ tên của con<small>Tên con viết liền, không dấu</small><input class="o-nhap" id="dnTen" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Ví dụ: vanan" required></label>' +
      '<label>Phụ huynh gõ ngày sinh của con<small>Ngày, tháng, năm sinh viết liền</small><input class="o-nhap" id="dnMk" type="text" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="Ví dụ: 05032012" required></label>' +
      '<div id="dnLoi" class="loi-hop an" role="alert"></div><button class="nut chinh" id="dnNut">Đăng nhập</button></form><p class="phu giua">Phụ huynh không vào được thì nhắn thầy Thịnh nhé.</p></div>';
    $('#fDn').onsubmit = async function (ev) {
      ev.preventDefault();
      var n = $('#dnNut'), l = $('#dnLoi'); n.disabled = true; n.textContent = 'Đang vào...'; l.classList.add('an');
      try {
        var r = await MT.goi('dangNhap', { vai: 'ph', ten: $('#dnTen').value, mat_khau: $('#dnMk').value });
        MT.luu(VAI, r.token, r.ten); MT.moiKho(VAI, r.kem);
        if (location.hash === '#/' || !location.hash) dieuHuong(); else location.hash = '#/';
      } catch (e) { l.textContent = e.message; l.classList.remove('an'); n.disabled = false; n.textContent = 'Đăng nhập'; }
    };
  }

  // ---------- thông báo đẩy ----------
  var CO_BAO = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var LA_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent), LA_APP = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/phu-huynh/sw.js', { scope: '/phu-huynh/' }).catch(function () {});
    navigator.serviceWorker.addEventListener('message', function (e) { var m = e.data && e.data.mo; if (m) { if (location.hash === m) dieuHuong(); else location.hash = m; } });
  }
  async function dangKyCu() { if (!CO_BAO) return null; var r = await navigator.serviceWorker.getRegistration('/phu-huynh/'); return r ? r.pushManager.getSubscription() : null; }
  function giaiKhoa(s) { var b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  async function veOBao() {
    var o = $('#oBao'); if (!o) return;
    if (!CO_BAO) { o.innerHTML = LA_IOS && !LA_APP ? '<p class="phu">Phụ huynh muốn nhận thông báo trên iPhone thì thêm trang này vào màn hình chính, rồi mở từ biểu tượng đó.</p>' : ''; return; }
    var bat = Notification.permission === 'granted' && await dangKyCu();
    o.innerHTML = bat ? '<div class="bao"><span><b>Phụ huynh đang bật thông báo</b><small>Điện thoại báo kết quả của con trước giờ học 1 tiếng</small></span><button class="nut nho" id="tatBao">Tắt</button></div>'
      : '<div class="bao"><span><b>Phụ huynh bật thông báo</b><small>Điện thoại báo kết quả của con trước giờ học 1 tiếng</small></span><button class="nut nho vang" id="batBao">Bật</button></div>';
    if ($('#batBao')) $('#batBao').onclick = async function () {
      var b = this; 
      try {
        var q = await Notification.requestPermission(); // phải gọi ngay khi bấm, iPhone mới cho hỏi
        if (q !== 'granted') { MT.thongBao('Điện thoại đang chặn thông báo. Phụ huynh vào Cài đặt của máy để cho phép.', 'xau'); return; }
        b.disabled = true; b.textContent = 'Đang bật...';
        var k = await MT.goi('phKhoaBao', {}, VAI), r = await navigator.serviceWorker.ready;
        var dk = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: giaiKhoa(k.khoa) });
        var kq = await MT.goi('phBatBao', { dk: dk.toJSON(), may: LA_IOS ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Khác' }, VAI);
        MT.thongBao(kq.gui >= 200 && kq.gui < 300 ? 'Phụ huynh đã bật xong, thông báo mẫu đang tới' : 'Phụ huynh đã bật xong, nhưng web chưa gửi được thông báo mẫu', kq.gui >= 200 && kq.gui < 300 ? 'tot' : 'xau');
      } catch (e) { MT.thongBao('Điện thoại chưa bật được thông báo: ' + e.message, 'xau'); }
      veOBao();
    };
    if ($('#tatBao')) $('#tatBao').onclick = async function () { await tatBao(); veOBao(); };
  }
  async function tatBao() { try { var d = await dangKyCu(); if (d) { await MT.goi('phTatBao', { endpoint: d.endpoint }, VAI).catch(function () {}); await d.unsubscribe(); } } catch (e) {} }

  // ---------- điều hướng ----------
  async function dieuHuong(yen) {
    yen = yen === true;
    var phan = location.hash.replace(/^#\/?/, '').split('/');
    if (!MT.phien(VAI)) return veDangNhap();
    $('#thanhDuoi').classList.remove('an'); if (!yen) { window.scrollTo(0, 0); if (!duLieu) nd.innerHTML = '<p class="dang-tai">Đang tải...</p>'; }
    try {
      duLieu = await MT.goi('phBuoi', {}, VAI);
      var tab = { 'bao-cao': 'bao-cao', 'hoc-phi': 'hoc-phi' }[phan[0]] || 'tong-quan';
      if (tab === 'hoc-phi') veHocPhi();
      else if (tab === 'bao-cao') await veBaoCao(/^\d{4}-\d{2}$/.test(phan[1] || '') ? phan[1] : '');
      else if (phan[0] === 'buoi') veBuoi(decodeURIComponent(phan[1] || ''), decodeURIComponent(phan[2] || ''), phan[3] || '');
      else veTongQuan(phan[0] === 'thang' && /^\d{4}-\d{2}$/.test(phan[1] || '') ? phan[1] : '');
      veThanhDuoi(tab);
    } catch (e) {
      if (e.hetPhien) return veDangNhap();
      nd.innerHTML = '<div class="loi-hop">' + esc(e.message) + '</div><p><button class="nut" onclick="location.reload()">Thử lại</button></p>';
    }
  }
  window.addEventListener('hashchange', function () { dieuHuong(); });
  window.addEventListener('mt-moi', function () { if (MT.phien(VAI)) dieuHuong(true); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && MT.phien(VAI) && duLieu) dieuHuong(true); });

  function phanLop() { var o = []; duLieu.con.forEach(function (c) { c.lop.forEach(function (l) { o.push({ c: c, l: l }); }); }); return o; }
  function dau(tieuDe, phu) { return '<header class="dau-ph"><h1>' + esc(tieuDe) + '</h1>' + (phu ? '<p>' + esc(phu) + '</p>' : '') + '</header>'; }
  function tenCon() { return duLieu.con.map(function (c) { return c.ten; }).join(', '); }

  // ---------- Tổng quan: điểm kiểm tra của tháng, lịch tháng, điểm bài về nhà của tháng ----------
  function tb(ds) { return ds.length ? Math.round(ds.reduce(function (t, x) { return t + x; }, 0) / ds.length * 10) / 10 : null; }
  function cacDiem(buoi, thang) { // mọi số của một tháng
    var ds = buoi.filter(function (b) { return b.ngay.slice(0, 7) === thang; }), bai = []; ds.forEach(function (b) { bai = bai.concat(b.bai); });
    var xong = bai.filter(function (x) { return x.tt !== 'cho'; });
    return { buoi: ds, kt: tb(ds.filter(function (b) { return b.diem != null; }).map(function (b) { return b.diem; })), bt: tb(xong.filter(function (x) { return x.diem != null; }).map(function (x) { return x.diem / 10; })),
      tong: xong.length, thieu: thieu({ bai: bai }), cho: bai.filter(function (x) { return x.tt === 'cho' && x.chot; }).map(function (x) { return x.chot; }).concat(ds.filter(function (b) { return !b.bai.length && b.chot_sau; }).map(function (b) { return b.chot_sau; })).sort()[0] || '' };
  }
  function doiThang(t, n) { var d = new Date(Date.UTC(Number(t.slice(0, 4)), Number(t.slice(5, 7)) - 1 + n, 1)); return d.toISOString().slice(0, 7); }
  function soTo(d) { return '<div class="diem"><strong>' + so10(d) + '</strong><span>/10</span><em class="' + muc(d).lop + '">' + muc(d).ten + '</em></div>'; }
  function lich(p, thang) {
    var hom = duLieu.hom_nay, y = Number(thang.slice(0, 4)), m = Number(thang.slice(5, 7)), so = new Date(y, m, 0).getDate(), dau = (new Date(y, m - 1, 1).getDay() + 6) % 7, theo = {};
    var thu = (p.l.thu || []).map(function (t) { return /^cn$/i.test(t) ? 0 : Number(t) - 1; });
    p.l.buoi.forEach(function (b) { theo[b.ngay] = b; });
    var dauTien = p.l.buoi.length ? p.l.buoi[p.l.buoi.length - 1].ngay.slice(0, 7) : hom.slice(0, 7), o = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (t) { return '<small>' + t + '</small>'; }).join(''), coSap = false, coChua = false;
    for (var k = 0; k < dau; k++) o += '<span></span>';
    for (var n = 1; n <= so; n++) {
      var ngay = thang + '-' + ('0' + n).slice(-2), b = theo[ngay], hn = ngay === hom ? ' hom-nay' : '';
      if (b) { var l = loaiDd(b.diem_danh); if (l === 'chua') coChua = true; o += '<a class="b-' + l + hn + '" href="#/buoi/' + encodeURIComponent(p.c.ma_hs) + '/' + encodeURIComponent(p.l.ma_lop) + '/' + ngay + '" aria-label="Buổi ' + n + '/' + m + (b.diem_danh ? ', con ' + esc(chuDd(b).toLowerCase()) : '') + '">' + n + '</a>'; }
      else if (ngay >= hom && thu.indexOf(new Date(y, m - 1, n).getDay()) >= 0) { coSap = true; o += '<span class="sap' + hn + '">' + n + '</span>'; }
      else o += '<span class="' + hn + '">' + n + '</span>';
    }
    return '<section class="o"><div class="lich-dau">' + (thang > dauTien ? '<a href="#/thang/' + doiThang(thang, -1) + '" aria-label="Tháng trước">‹</a>' : '<i>‹</i>') + '<b>Lịch học tháng ' + m + '</b>' + (thang < hom.slice(0, 7) ? '<a href="#/thang/' + doiThang(thang, 1) + '" aria-label="Tháng sau">›</a>' : '<i>›</i>') + '</div>' +
      '<p class="goi-y">Phụ huynh muốn xem buổi nào thì ấn vào ngày đó trên lịch.</p><div class="lich">' + o + '</div>' +
      '<div class="chu-giai"><span><i style="background:#5FCB9F"></i>Con đi học</span><span><i style="background:#FFC93C"></i>Con đến muộn</span><span><i style="background:#D9363E"></i>Con nghỉ</span>' + (coChua ? '<span><i style="background:#E9DFF7"></i>Thầy chưa điểm danh</span>' : '') + (coSap ? '<span><i style="border:2px dashed #BFA9E3"></i>Buổi sắp tới</span>' : '') + '</div></section>';
  }
  function veTongQuan(chon) {
    var h = '', ds = phanLop(), hom = duLieu.hom_nay.slice(0, 7);
    if (!ds.length) h = dau('Kết quả của con') + '<section class="o"><p>Tài khoản này chưa gắn với học sinh nào. Phụ huynh nhắn thầy Thịnh nhé.</p></section>';
    ds.forEach(function (p) {
      var co = p.l.buoi.map(function (b) { return b.ngay.slice(0, 7); }), thang = chon || (co.indexOf(hom) >= 0 || !co.length ? hom : co[0]); // đầu tháng chưa học buổi nào thì hiện tháng gần nhất
      var d = cacDiem(p.l.buoi, thang), tr = cacDiem(p.l.buoi, doiThang(thang, -1)), t = thangChu(thang).toLowerCase();
      h += dau(p.c.ten, 'Lớp ' + p.l.ten) + '<section class="chinh"><p class="chu-nho">Điểm kiểm tra trung bình ' + t + '</p>' +
        (d.kt != null ? soTo(d.kt) + thang10(d.kt) + lenXuong(d.kt, tr.kt, 'tháng trước') : '<p class="khong-diem">Con chưa có điểm kiểm tra</p>') + '</section>' + lich(p, thang) +
        '<section class="o"><h2>Điểm bài về nhà trung bình ' + t + '</h2>' + (d.bt != null ? soTo(d.bt) + '<div class="sang">' + thang10(d.bt) + '</div>' : d.tong ? '' : '<p class="phu">Con chưa có điểm bài về nhà.' + (d.cho ? ' Phụ huynh xem được điểm từ <b>' + esc(lucChu(d.cho)) + '</b>.' : '') + '</p>') +
        (d.tong ? '<p class="loi c-' + (d.thieu ? 'do">Con còn thiếu ' + d.thieu + '/' + d.tong + ' bài.' : 'xanh">Con đã làm đủ ' + d.tong + ' bài.') + '</p>' : '') + '</section>';
    });
    duLieu.con.forEach(function (c) {
      var hp = hocPhiMoi(c)[0]; if (!hp || daDong(hp)) return;
      h += '<a class="o hang" href="#/hoc-phi"><span><small>Học phí ' + thangChu(hp.thang).toLowerCase() + (duLieu.con.length > 1 ? ', ' + esc(c.ten) : '') + '</small><b>' + tien(hp.so_tien) + '</b></span><em class="c-' + (choXn(hp) ? 'vang">Chờ thầy xác nhận ›' : 'do">Chưa đóng ›') + '</em></a>';
    });
    nd.innerHTML = h + '<div id="oBao"></div><p class="giua"><button class="nut-chu" id="thoat">Đăng xuất</button></p>';
    $('#thoat').onclick = async function () { this.disabled = true; await tatBao(); MT.thoat(VAI); duLieu = null; if (location.hash === '#/' || !location.hash) veDangNhap(); else location.hash = '#/'; };
    veOBao();
  }

  // ---------- Một buổi học ----------
  function veBuoi(maHs, maLop, ngay) {
    var p = phanLop().filter(function (x) { return x.c.ma_hs === maHs && x.l.ma_lop === maLop; })[0], i = -1;
    if (p) p.l.buoi.forEach(function (x, k) { if (x.ngay === ngay) i = k; });
    if (i < 0) { nd.innerHTML = '<section class="o"><p>Web không tìm thấy buổi học này.</p><p><a class="nut" href="#/">Phụ huynh về Tổng quan</a></p></section>'; return; }
    var b = p.l.buoi[i], truoc = p.l.buoi.slice(i + 1).filter(function (x) { return x.diem != null; })[0];
    nd.innerHTML = '<header class="ve"><a href="#/thang/' + ngay.slice(0, 7) + '" aria-label="Phụ huynh về Tổng quan"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a><div><h1>Buổi ' + esc(MT.ngayCoThu(ngay)) + '</h1><p>' + esc(p.c.ten) + ', lớp ' + esc(p.l.ten) + '</p></div></header>' +
      oYThuc(b) + oSoSanh(b, truoc) + oBai(b) + oNhanXet(b);
  }

  // ---------- Báo cáo tháng ----------
  function baSo(r) {
    var k = r.ket_qua || {}, cc = k.chuyen_can || {}, kt = k.kt || {};
    return {
      btvn: r.btvn_nk != null ? r.btvn_nk + '%' : (k.tb != null ? k.tb + '%' : (k.so_bai ? k.da_lam + '/' + k.so_bai : '–')),
      kt: so10(kt.tb), di_hoc: cc.tong ? cc.co_mat + '/' + cc.tong : '–',
      den: (cc.buoi || []).length ? cc.buoi[cc.buoi.length - 1].ngay : ''
    };
  }
  async function veBaoCao(chon) {
    var d = await MT.goi('phBaoCao', {}, VAI), ds = [];
    (d.con || []).forEach(function (c) { c.bao_cao.forEach(function (b) { ds.push({ c: c, b: b, khoa: khoaBc(c.ma_hs, b) }); }); });
    var h = dau('Báo cáo tháng', tenCon());
    if (!ds.length) { nd.innerHTML = h + '<section class="o"><p class="to">Thầy chưa gửi báo cáo</p><p class="phu">Thầy gửi báo cáo tổng kết vào cuối mỗi tháng. Phụ huynh xem kết quả từng buổi trên lịch ở mục Tổng quan.</p></section>'; return; }
    var cacThang = ds.map(function (x) { return x.b.thang; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).sort().reverse();
    if (cacThang.indexOf(chon) < 0) chon = cacThang[0];
    if (cacThang.length > 1) h += '<div class="chip-thang">' + cacThang.map(function (t) { return '<a href="#/bao-cao/' + t + '"' + (t === chon ? ' aria-current="page"' : '') + '>' + thangChu(t) + '</a>'; }).join('') + '</div>';
    var hien = ds.filter(function (x) { return x.b.thang === chon; });
    hien.forEach(function (x) {
      var r = x.b, s = baSo(r), tb = ((r.ket_qua || {}).kt || {}).tb;
      h += '<section class="chinh"><div class="chinh-dau"><p>' + esc(x.c.ten) + ', lớp ' + esc(r.ten_lop) + '<b>' + thangChu(r.thang) + '/' + r.thang.slice(0, 4) + '</b></p></div>' +
        (tb != null ? '<p class="chu-nho">Điểm kiểm tra trung bình của con</p><div class="diem"><strong>' + so10(tb) + '</strong><span>/10</span><em class="' + muc(tb).lop + '">' + muc(tb).ten + '</em></div>' + thang10(tb) : '<p class="khong-diem">Con chưa có điểm kiểm tra tháng này</p>') + '</section>' +
        '<div class="hai"><section class="o"><h2>Bài về nhà</h2><p class="to">' + esc(s.btvn) + '</p></section><section class="o"><h2>Đi học</h2><p class="to">' + esc(s.di_hoc) + '<small> buổi</small></p></section></div>' +
        [['Điểm sáng', r.diem_sang], ['Cần cố thêm', r.can_co], ['Lời nhắn của thầy', r.loi_nhan]].filter(function (m) { return m[1]; }).map(function (m, i) { return '<section class="o' + (m[0] === 'Lời nhắn của thầy' ? ' nx' : '') + '"><h2>' + m[0] + '</h2><p class="loi">' + dongChu(m[1]) + '</p></section>'; }).join('') +
        '<p><button type="button" class="nut rong" data-pdf="' + ds.indexOf(x) + '">Tải báo cáo PDF</button></p>';
    });
    nd.innerHTML = h;
    nd.querySelectorAll('[data-pdf]').forEach(function (bt) { bt.onclick = function () { inBaoCao(ds[Number(bt.dataset.pdf)]); }; });
    ghiXem(hien.map(function (x) { return x.khoa; }));
  }

  function inBaoCao(x) {
    var r = x.b, s = baSo(r), k = r.ket_qua || {}, kt = k.kt || {}, cc = k.chuyen_can || {}, e = esc;
    var w = window.open('', '_blank');
    if (!w) { MT.thongBao('Trình duyệt chặn cửa sổ mới, phụ huynh cho phép cửa sổ bật lên nhé', 'xau'); return; }
    var muc = function (ten, mau, nd2) { return nd2 ? '<div class="muc" style="border-left-color:' + mau + '"><h3>' + ten + '</h3><p>' + dongChu(nd2) + '</p></div>' : ''; };
    var bangKt = (kt.ds || []).length ? '<h3 class="tieu">Điểm kiểm tra trong tháng (thang 10)</h3><table><tr><th>Ngày</th><th>Bài</th><th>Điểm</th></tr>' + kt.ds.map(function (d) {
      return '<tr><td>' + e(MT.ngayNgan(d.ngay)) + '</td><td>' + e(d.ten) + '</td><td><b>' + so10(d.diem10) + '</b></td></tr>'; }).join('') + '</table>' : '';
    var bangDh = (cc.buoi || []).length ? '<h3 class="tieu">Đi học</h3><div class="dh">' + cc.buoi.map(function (b) {
      return '<span style="background:' + MAU_DD[loaiDd(b.diem_danh)] + '"><b>' + e(MT.ngayNgan(b.ngay)) + '</b>' + e(b.diem_danh) + '</span>'; }).join('') + '</div>' : '';
    w.document.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Báo cáo ' + e(thangChu(r.thang).toLowerCase() + ' ' + (x.c.ho_ten || x.c.ten)) + '</title><link rel="stylesheet" href="' + location.origin + '/assets/phong.css"><style>' +
      '@page{size:A4;margin:16mm 15mm}body{font-family:Nunito,sans-serif;color:#241B3A;font-size:12pt;line-height:1.5;margin:0 auto;max-width:180mm;padding:12px}h1,h3,.so b{font-family:Unbounded,sans-serif}' +
      '.dau{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #241B3A;padding-bottom:8px}.dau b{font-family:Unbounded,sans-serif;color:#4A2A7A;font-size:14pt}.dau b i{color:#FF6A2B;font-style:normal}' +
      'h1{font-size:17pt;color:#4A2A7A;margin:14px 0 2px}.tt{margin:0 0 14px;font-weight:700;color:#4E4766}' +
      '.so{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}.so div{border:2px solid #241B3A;border-radius:12px;padding:10px;text-align:center}.so b{display:block;font-size:18pt}.so span{font-weight:800;font-size:10.5pt}' +
      '.muc{border:1.5px solid #E2D9C9;border-left:6px solid;border-radius:10px;padding:8px 12px;margin-bottom:8px;break-inside:avoid}.muc h3{font-size:10.5pt;margin:0 0 2px}.muc p{margin:0;font-weight:600}' +
      '.tieu{font-size:11pt;color:#4A2A7A;margin:14px 0 6px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #CFC8DE;padding:4px 8px;text-align:left;font-size:10.5pt}th{background:#F3ECDF}' +
      '.dh{display:flex;flex-wrap:wrap;gap:6px}.dh span{border:1.5px solid #241B3A;border-radius:8px;padding:3px 8px;font-size:10pt;font-weight:700}.dh b{margin-right:4px}' +
      '.cuoi{margin-top:18px;font-size:10pt;color:#6B6380;font-weight:700}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.nut-in{position:fixed;bottom:16px;right:16px;box-shadow:3px 3px 0 #241B3A;padding:10px 18px;border-radius:999px;border:2px solid #241B3A;background:#FF6A2B;color:#fff;font-weight:800;font-family:inherit;cursor:pointer}@media print{.nut-in{display:none}body{padding:0}}</style></head><body>' +
      '<button class="nut-in" onclick="print()">In / Lưu PDF</button>' +
      '<div class="dau"><b>Mr Thinh<i>.</i></b><span>Báo cáo ' + e(thangChu(r.thang).toLowerCase() + '/' + r.thang.slice(0, 4)) + '</span></div>' +
      '<h1>' + e(x.c.ho_ten || x.c.ten) + '</h1><p class="tt">Lớp ' + e(r.ten_lop) + (s.den ? ', tính đến buổi ' + e(MT.ngayNgan(s.den)) : '') + (r.ngay_gui ? ', thầy gửi ngày ' + e(MT.ngayNgan(String(r.ngay_gui).slice(0, 10))) : '') + '</p>' +
      '<div class="so"><div style="background:#FFF0C7"><b>' + e(s.btvn) + '</b><span>Bài về nhà</span></div><div style="background:#E9DFF7"><b>' + e(s.kt) + '</b><span>Kiểm tra (thang 10)</span></div><div style="background:#DDF3EA"><b>' + e(s.di_hoc) + '</b><span>Buổi đi học</span></div></div>' +
      muc('Điểm sáng', '#7ED3B2', r.diem_sang) + muc('Cần cố thêm', '#FF6A2B', r.can_co) + muc('Lời nhắn của thầy', '#4A2A7A', r.loi_nhan) +
      bangKt + bangDh + '<p class="cuoi">English with Mr Thinh, englishwithmrthinh.github.io</p></body></html>');
    w.document.close();
  }

  // ---------- Học phí ----------
  function veHocPhi() {
    var ck = duLieu.chuyen_khoan || {}, h = dau('Học phí', tenCon()), co = false;
    duLieu.con.forEach(function (c) {
      var ds = hocPhiMoi(c); if (!ds.length) return; co = true;
      var hp = ds[0], xong = daDong(hp);
      h += '<section class="chinh' + (xong ? ' xong' : '') + '"><div class="chinh-dau"><p>' + esc(c.ten) + '<b>' + thangChu(hp.thang) + '/' + String(hp.thang).slice(0, 4) + '</b></p><span class="chip-dd dd-' + (xong ? 'co' : choXn(hp) ? 'muon' : 'nghi') + '">' + (xong ? 'Đã đóng' : choXn(hp) ? 'Chờ thầy xác nhận' : 'Chưa đóng') + '</span></div>' +
        '<div class="diem"><strong class="tien">' + tien(hp.so_tien) + '</strong></div><p class="chu-nho">' + [hp.so_buoi ? esc(hp.so_buoi) + ' buổi' : '', hp.han && !xong ? 'hạn ' + esc(MT.ngayCoThu(hp.han)) : ''].filter(Boolean).join(', ') + '</p></section>';
      if (!xong && choXn(hp)) h += '<section class="o nx"><h2>Phụ huynh đã báo chuyển tiền</h2><p class="loi">Phụ huynh nhắn lại thầy Thịnh một câu để thầy kiểm tra nhé.</p><p><button class="nut vang rong" data-chep="' + esc('Em gửi học phí ' + thangChu(hp.thang).toLowerCase() + ' của ' + c.ten + ', ' + tien(hp.so_tien) + ' rồi ạ. Thầy kiểm tra giúp em nhé.') + '">Chép tin nhắn cho thầy</button></p><p class="giua"><button class="nut-chu" data-nop="' + esc(c.ma_hs + '|' + hp.thang) + '" data-huy="1">Phụ huynh ấn nhầm, phụ huynh chưa chuyển</button></p></section>';
      if (!xong && !choXn(hp) && ck.so_tai_khoan) {
        var nh = /vikki/i.test(ck.ngan_hang) ? '' : ck.ngan_hang; // Vikki chưa nhận chuyển khoản qua mã VietQR, chỉ hiện nút chép
        if (nh) h += '<section class="o"><h2>Phụ huynh quét mã để chuyển</h2><img class="qr" alt="Mã QR chuyển khoản" onerror="this.parentNode.remove()" src="' + esc('https://img.vietqr.io/image/' + encodeURIComponent(nh) + '-' + encodeURIComponent(ck.so_tai_khoan) + '-qr_only.png?amount=' + encodeURIComponent(hp.so_tien || '') + '&addInfo=' + encodeURIComponent(hp.noi_dung_ck || '') + '&accountName=' + encodeURIComponent(ck.chu_tai_khoan || '')) + '"></section>';
        h += '<section class="o"><h2>Thông tin chuyển khoản</h2>' + [['Số tài khoản', ck.so_tai_khoan, 1], ['Ngân hàng', ck.ngan_hang], ['Chủ tài khoản', ck.chu_tai_khoan], ['Số tiền', String(hp.so_tien || ''), 1], ['Nội dung', hp.noi_dung_ck, 1]].filter(function (d) { return d[1]; }).map(function (d) {
          return '<div class="dong-ck"><span><small>' + d[0] + '</small><b>' + esc(d[0] === 'Số tiền' ? tien(d[1]) : d[1]) + '</b></span>' + (d[2] ? '<button class="nut nho" data-chep="' + esc(d[1]) + '">Chép</button>' : '') + '</div>';
        }).join('') + '</section>';
      }
      if (!xong && !choXn(hp)) h += '<p><button class="nut chinh rong" data-nop="' + esc(c.ma_hs + '|' + hp.thang) + '">Phụ huynh đã chuyển tiền</button></p>';
      if (ds.length > 1) h += '<section class="o"><h2>Các tháng trước</h2>' + ds.slice(1, 7).map(function (x) { return '<div class="dong-ck"><span><small>' + thangChu(x.thang) + '</small><b>' + tien(x.so_tien) + '</b></span><em class="c-' + (daDong(x) ? 'xanh' : 'do') + '">' + (daDong(x) ? 'Đã đóng' : 'Chưa đóng') + '</em></div>'; }).join('') + '</section>';
    });
    if (!co) h += '<section class="o"><p class="to">Thầy chưa báo học phí</p><p class="phu">Phụ huynh xem số tiền và cách chuyển khoản ở đây khi thầy báo học phí ' + thangChu(duLieu.hom_nay).toLowerCase() + '.</p></section>';
    nd.innerHTML = h;
    nd.querySelectorAll('[data-chep]').forEach(function (b) { b.onclick = function () { MT.chep(b.dataset.chep); b.textContent = 'Đã chép'; }; });
  }

  nd.addEventListener('click', async function (ev) {
    var b = ev.target.closest('[data-nop]'); if (!b) return;
    if (!b.dataset.huy && !b.dataset.hoi) { b.dataset.hoi = 1; b.textContent = 'Phụ huynh ấn lần nữa để xác nhận'; return; }
    var k = b.dataset.nop.split('|'); b.disabled = true;
    try { await MT.goi('phBaoDaNop', { ma_hs: k[0], thang: k[1], huy: !!b.dataset.huy }, VAI); await dieuHuong(); } catch (e) { MT.thongBao(e.message, 'xau'); b.disabled = false; }
  });

  dieuHuong();
})();
