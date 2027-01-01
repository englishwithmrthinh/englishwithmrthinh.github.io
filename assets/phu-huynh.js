// Web phụ huynh. Thứ tự ưu tiên: điểm kiểm tra buổi gần nhất, bài về nhà, nhận xét của thầy; còn lại là phụ.
(function () {
  var $ = function (s, g) { return (g || document).querySelector(s); };
  var esc = MT.esc, VAI = 'ph', nd = $('#noiDung'), duLieu = null, moBuoi = '';
  var KHOA_XEM = 'mrthinh_ph_bc_xem';

  function so10(n) { return n == null ? '–' : String(n).replace('.', ','); }
  function thangChu(t) { return 'Tháng ' + Number(String(t).slice(5, 7)); }
  function dongChu(s) { return esc(String(s || '').trim()).replace(/\n+/g, '<br>'); }
  function tien(n) { return Number(n || 0).toLocaleString('vi-VN') + 'đ'; }
  function loaiDd(dd) { dd = String(dd || ''); if (/muộn/i.test(dd)) return 'muon'; if (/nghỉ/i.test(dd)) return 'nghi'; if (/có mặt/i.test(dd)) return 'co'; return 'chua'; }
  var MAU_DD = { co: '#7ED3B2', muon: '#FFC93C', nghi: '#E5484D', chua: '#fff' };
  function chuDd(b) { return loaiDd(b.diem_danh) === 'muon' ? (b.muon_phut ? 'Muộn ' + b.muon_phut + ' phút' : 'Đi muộn') : b.diem_danh; }
  function chipDd(b) { var l = loaiDd(b.diem_danh); return l === 'chua' ? '' : '<span class="chip-dd dd-' + l + '">' + esc(chuDd(b)) + '</span>'; }

  // ---------- thang điểm 10 ----------
  function muc(d) { return d >= 8 ? { ten: 'Giỏi', lop: 'm4' } : d >= 6.5 ? { ten: 'Khá', lop: 'm3' } : d >= 5 ? { ten: 'Trung bình', lop: 'm2' } : { ten: 'Cần cố gắng', lop: 'm1' }; }
  function thang(d) {
    var m = muc(d).lop;
    return '<div class="thang" role="img" aria-label="' + so10(d) + ' trên thang điểm 10, mức ' + muc(d).ten + '"><div class="thang-doan">' +
      [['m1', 50], ['m2', 15], ['m3', 15], ['m4', 20]].map(function (x) { return '<i class="' + x[0] + (x[0] === m ? ' dang' : '') + '" style="width:' + x[1] + '%"></i>'; }).join('') +
      '<b style="left:' + Math.max(2, Math.min(98, d * 10)) + '%"></b></div><div class="thang-so">' + [0, 5, 6.5, 8, 10].map(function (x) { return '<span style="left:' + x * 10 + '%">' + so10(x) + '</span>'; }).join('') + '</div></div>';
  }
  function lenXuong(d, truoc) {
    if (truoc == null) return '';
    var c = Math.round((d - truoc) * 10) / 10;
    return '<span class="doi ' + (c > 0 ? 'len' : c < 0 ? 'xuong' : '') + '">' + (c > 0 ? '▲ Tăng ' + so10(c) : c < 0 ? '▼ Giảm ' + so10(-c) : 'Bằng') + ' so với lần trước</span>';
  }
  function bieuDo(buoi) { // cũ -> mới, tối đa 8 lần có điểm
    var ds = buoi.filter(function (b) { return b.diem != null; }).slice(0, 8).reverse();
    if (ds.length < 2) return '';
    return '<section class="o"><h2>Điểm kiểm tra các buổi</h2><div class="bd"><div class="bd-vach" aria-hidden="true"><span style="bottom:100%">10</span><span style="bottom:80%">8</span><span style="bottom:50%">5</span><span style="bottom:0">0</span></div><div class="bd-cot">' +
      ds.map(function (b, i) { return '<div class="' + (i === ds.length - 1 ? 'moi' : '') + '"><i class="' + muc(b.diem).lop + '" style="height:' + Math.max(2, b.diem * 10) + '%"><b>' + so10(b.diem) + '</b></i><span>' + MT.ngayNgan(b.ngay) + '</span></div>'; }).join('') + '</div></div></section>';
  }

  // ---------- bài về nhà ----------
  function diemBai(x) { return so10(Math.round(x.diem) / 10) + ' điểm'; }
  function thieu(b) { return b.bai.filter(function (x) { return x.tt === 'chua' || x.tt === 'do_dang'; }).length; }
  function tomBai(b) {
    var n = b.bai.length, t = thieu(b); if (!n) return null;
    if (t) return { chu: 'Thiếu ' + t + (n > 1 ? '/' + n : '') + ' bài', lop: 'do' };
    if (b.bai.some(function (x) { return x.tt === 'con_han'; })) return { chu: 'Còn bài chưa tới hạn', lop: 'vang' };
    if (b.bai.some(function (x) { return x.tt === 'bu'; })) return { chu: 'Đủ bài, có bài làm bù', lop: 'vang' };
    return { chu: n > 1 ? 'Làm đủ ' + n + ' bài' : b.bai[0].diem != null ? 'Được ' + diemBai(b.bai[0]) : 'Đã làm đủ', lop: 'xanh' };
  }
  var TT = { du: ['✓', 'Đã làm', 'xanh'], bu: ['✓', 'Làm bù', 'vang'], do_dang: ['!', 'Làm thiếu', 'do'], chua: ['✕', 'Chưa làm', 'do'], con_han: ['…', 'Còn hạn', 'xam'] };
  function dongBai(x) {
    var t = TT[x.tt];
    return '<li class="tt-' + t[2] + '"><i aria-hidden="true">' + t[0] + '</i><span>' + esc(x.ten) + '</span><b>' + (x.diem != null ? diemBai(x) + (x.tt === 'bu' ? '<small>Làm bù ' + MT.ngayNgan(x.ngay_bu) + '</small>' : '') : t[1] + (x.tt === 'bu' && x.ngay_bu ? ' ' + MT.ngayNgan(x.ngay_bu) : '')) + '</b></li>';
  }
  function oBai(b) {
    var t = tomBai(b); if (!t) return '';
    return '<section class="o"><h2>Bài về nhà</h2><p class="to c-' + t.lop + '">' + t.chu + '</p><ul class="bai">' + b.bai.slice().sort(function (x, y) { return (TT[x.tt][2] === 'do' ? 0 : 1) - (TT[y.tt][2] === 'do' ? 0 : 1); }).map(dongBai).join('') + '</ul></section>';
  }
  function oNhanXet(b) {
    return (b.nhan_xet ? '<section class="o nx"><h2>Nhận xét của thầy</h2><p class="loi">' + dongChu(b.nhan_xet) + '</p></section>' : '') +
      (b.tai_lieu || b.y_thuc ? '<section class="o"><h2>Ý thức học</h2>' + yThuc(b) + '</section>' : '');
  }
  function yThuc(b) {
    var xau = /chưa|thiếu|quên|mất tập trung|nhắc nhở|nói chuyện/i;
    return '<ul class="bai">' + [['Chuẩn bị tài liệu', b.tai_lieu], ['Trong lớp', b.y_thuc]].filter(function (x) { return x[1]; }).map(function (x) { var k = xau.test(x[1]); return '<li class="tt-' + (k ? 'do' : 'xanh') + '"><i aria-hidden="true">' + (k ? '!' : '✓') + '</i><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></li>'; }).join('') + '</ul>';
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
    nd.innerHTML = '<div class="vao"><p class="logo">Mr Thinh<span>.</span></p><h1>Kết quả học tập của con</h1>' +
      '<form id="fDn"><label>Tên của con<small>Viết liền, không dấu</small><input class="o-nhap" id="dnTen" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Ví dụ: vanan" required></label>' +
      '<label>Ngày sinh của con<small>Ngày, tháng, năm viết liền</small><input class="o-nhap" id="dnMk" type="text" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="Ví dụ: 05032012" required></label>' +
      '<div id="dnLoi" class="loi-hop an" role="alert"></div><button class="nut chinh" id="dnNut">Đăng nhập</button></form><p class="phu giua">Không vào được thì nhắn thầy Thịnh nhé.</p></div>';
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
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data === 'mo-thong-bao') { if (location.hash === '#/' || !location.hash) dieuHuong(); else location.hash = '#/'; } });
  }
  async function dangKyCu() { if (!CO_BAO) return null; var r = await navigator.serviceWorker.getRegistration('/phu-huynh/'); return r ? r.pushManager.getSubscription() : null; }
  function giaiKhoa(s) { var b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  async function veOBao() {
    var o = $('#oBao'); if (!o) return;
    if (!CO_BAO) { o.innerHTML = LA_IOS && !LA_APP ? '<p class="phu">Muốn nhận thông báo trên iPhone: thêm trang này vào màn hình chính, rồi mở từ biểu tượng đó.</p>' : ''; return; }
    var bat = Notification.permission === 'granted' && await dangKyCu();
    o.innerHTML = bat ? '<div class="bao"><span><b>Đang bật thông báo</b><small>Có kết quả mới là điện thoại báo</small></span><button class="nut nho" id="tatBao">Tắt</button></div>'
      : '<div class="bao"><span><b>Nhận thông báo</b><small>Có kết quả mới là điện thoại báo</small></span><button class="nut nho vang" id="batBao">Bật</button></div>';
    if ($('#batBao')) $('#batBao').onclick = async function () {
      var b = this; 
      try {
        var q = await Notification.requestPermission(); // phải gọi ngay khi bấm, iPhone mới cho hỏi
        if (q !== 'granted') { MT.thongBao('Điện thoại đang chặn thông báo. Vào Cài đặt của máy để cho phép.', 'xau'); return; }
        b.disabled = true; b.textContent = 'Đang bật...';
        var k = await MT.goi('phKhoaBao', {}, VAI), r = await navigator.serviceWorker.ready;
        var dk = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: giaiKhoa(k.khoa) });
        var kq = await MT.goi('phBatBao', { dk: dk.toJSON(), may: LA_IOS ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Khác' }, VAI);
        MT.thongBao(kq.gui >= 200 && kq.gui < 300 ? 'Đã bật, thông báo mẫu đang tới' : 'Đã bật nhưng chưa gửi được thông báo mẫu', kq.gui >= 200 && kq.gui < 300 ? 'tot' : 'xau');
      } catch (e) { MT.thongBao('Chưa bật được: ' + e.message, 'xau'); }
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
      var tab = { lich: 'lich', 'bao-cao': 'bao-cao', 'hoc-phi': 'hoc-phi' }[phan[0]] || 'tong-quan';
      if (tab === 'hoc-phi') veHocPhi();
      else if (tab === 'lich') veCacBuoi(phan[1] || '');
      else if (tab === 'bao-cao') await veBaoCao(/^\d{4}-\d{2}$/.test(phan[1] || '') ? phan[1] : '');
      else veTongQuan();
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

  // ---------- Tổng quan ----------
  function veTongQuan() {
    var h = '', ds = phanLop();
    if (!ds.length) h = dau('Kết quả của con') + '<section class="o"><p>Chưa có học sinh nào gắn với tài khoản này. Phụ huynh nhắn thầy Thịnh nhé.</p></section>';
    ds.forEach(function (p) {
      var b = p.l.buoi[0]; h += dau(p.c.ten, 'Lớp ' + p.l.ten);
      if (!b) { h += '<section class="o"><p>Chưa có buổi học nào. Sau buổi học tới, kết quả của con hiện ở đây.</p></section>'; return; }
      var truoc = p.l.buoi.slice(1).filter(function (x) { return x.diem != null; })[0];
      h += '<section class="chinh"><div class="chinh-dau"><p>Buổi gần nhất<b>' + esc(MT.ngayCoThu(b.ngay)) + '</b></p>' + chipDd(b) + '</div>';
      if (b.diem != null) h += '<p class="chu-nho">Điểm kiểm tra</p><div class="diem"><strong>' + so10(b.diem) + '</strong><span>/10</span><em class="' + muc(b.diem).lop + '">' + muc(b.diem).ten + '</em></div>' + thang(b.diem) + lenXuong(b.diem, truoc ? truoc.diem : null);
      else h += '<p class="khong-diem">' + (loaiDd(b.diem_danh) === 'nghi' ? 'Con nghỉ buổi này' : loaiDd(b.diem_danh) === 'muon' ? 'Con đến muộn, không có điểm kiểm tra' : 'Chưa có điểm kiểm tra') + '</p>';
      h += '</section>' + oBai(b) + oNhanXet(b) + bieuDo(p.l.buoi);
    });
    duLieu.con.forEach(function (c) {
      var hp = hocPhiMoi(c)[0]; if (!hp || daDong(hp)) return;
      h += '<a class="o hang" href="#/hoc-phi"><span><small>Học phí ' + thangChu(hp.thang).toLowerCase() + (duLieu.con.length > 1 ? ', ' + esc(c.ten) : '') + '</small><b>' + tien(hp.so_tien) + '</b></span><em class="c-' + (choXn(hp) ? 'vang">Chờ thầy xác nhận ›' : 'do">Chưa đóng ›') + '</em></a>';
    });
    nd.innerHTML = h + '<div id="oBao"></div><p class="giua"><button class="nut-chu" id="thoat">Đăng xuất</button></p>';
    $('#thoat').onclick = async function () { this.disabled = true; await tatBao(); MT.thoat(VAI); duLieu = null; if (location.hash === '#/' || !location.hash) veDangNhap(); else location.hash = '#/'; };
    veOBao();
  }

  // ---------- Các buổi ----------
  function veCacBuoi() {
    var h = dau('Các buổi học', tenCon()), ds = phanLop(), co = false;
    ds.forEach(function (p) {
      if (ds.length > 1) h += '<h2 class="ten-lop">' + esc(p.c.ten) + ', lớp ' + esc(p.l.ten) + '</h2>';
      p.l.buoi.forEach(function (b, i) {
        co = true;
        var k = p.c.ma_hs + p.l.ma_lop + b.ngay, t = tomBai(b), d = MT.ngayCoThu(b.ngay).split(' '), ngay = d.pop();
        h += '<details class="o buoi" data-k="' + esc(k) + '"' + ((moBuoi ? moBuoi === k : i === 0 && ds[0] === p) ? ' open' : '') + '><summary><span class="ngay"><b>' + ngay + '</b><small>' + d.join(' ') + '</small></span>' +
          '<span class="giua-buoi">' + (t ? '<b class="c-' + t.lop + '">' + t.chu + '</b>' : '<b>' + (esc(b.bai_hoc) || 'Buổi ' + esc(b.so_buoi)) + '</b>') + (b.diem_danh ? '<small>' + esc(chuDd(b)) + '</small>' : '') + '</span>' +
          (b.diem != null ? '<span class="diem-nho ' + muc(b.diem).lop + '">' + so10(b.diem) + '</span>' : '<span class="diem-nho trong">–</span>') + '</summary><div class="trong-buoi">' +
          (b.diem != null ? '<h3>Điểm kiểm tra</h3><div class="sang">' + thang(b.diem) + '</div>' : '') +
          (b.bai.length ? '<h3>Bài về nhà</h3><ul class="bai">' + b.bai.map(dongBai).join('') + '</ul>' : '') +
          (b.nhan_xet ? '<h3>Nhận xét của thầy</h3><p class="loi">' + dongChu(b.nhan_xet) + '</p>' : '') +
          (b.tai_lieu || b.y_thuc ? '<h3>Ý thức học</h3>' + yThuc(b) : '') + (b.bai_hoc ? '<p class="phu">Bài học <b>' + esc(b.bai_hoc) + '</b></p>' : '') +
          (b.bai_moi.length ? '<h3>Bài giao cho buổi sau</h3>' + b.bai_moi.map(function (x) { return '<p class="phu"><b>' + esc(x.ten) + '</b><br>' + (x.xong ? 'Con đã làm' : x.han ? 'Hạn ' + esc(MT.ngayCoThu(x.han)) : 'Chưa làm') + '</p>'; }).join('') : '') +
          '</div></details>';
      });
    });
    nd.innerHTML = h + (co ? '' : '<section class="o"><p>Chưa có buổi học nào.</p></section>');
    nd.querySelectorAll('details').forEach(function (x) { x.addEventListener('toggle', function () { if (x.open) moBuoi = x.dataset.k; }); });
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
    if (!ds.length) { nd.innerHTML = h + '<section class="o"><p class="to">Chưa có báo cáo</p><p class="phu">Cuối mỗi tháng thầy gửi một báo cáo tổng kết ở đây. Kết quả từng buổi xem ở mục Các buổi.</p></section>'; return; }
    var cacThang = ds.map(function (x) { return x.b.thang; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).sort().reverse();
    if (cacThang.indexOf(chon) < 0) chon = cacThang[0];
    if (cacThang.length > 1) h += '<div class="chip-thang">' + cacThang.map(function (t) { return '<a href="#/bao-cao/' + t + '"' + (t === chon ? ' aria-current="page"' : '') + '>' + thangChu(t) + '</a>'; }).join('') + '</div>';
    var hien = ds.filter(function (x) { return x.b.thang === chon; });
    hien.forEach(function (x) {
      var r = x.b, s = baSo(r), tb = ((r.ket_qua || {}).kt || {}).tb;
      h += '<section class="chinh"><div class="chinh-dau"><p>' + esc(x.c.ten) + ', lớp ' + esc(r.ten_lop) + '<b>' + thangChu(r.thang) + '/' + r.thang.slice(0, 4) + '</b></p></div>' +
        (tb != null ? '<p class="chu-nho">Điểm kiểm tra trung bình của con</p><div class="diem"><strong>' + so10(tb) + '</strong><span>/10</span><em class="' + muc(tb).lop + '">' + muc(tb).ten + '</em></div>' + thang(tb) : '<p class="khong-diem">Tháng này chưa có điểm kiểm tra</p>') + '</section>' +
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
    if (!w) { MT.thongBao('Trình duyệt chặn cửa sổ mới, vui lòng cho phép cửa sổ bật lên', 'xau'); return; }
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
      if (!xong && choXn(hp)) h += '<section class="o nx"><h2>Đã báo chuyển tiền</h2><p class="loi">Anh/chị nhắn lại thầy Thịnh một câu để thầy kiểm tra nhé.</p><p><button class="nut vang rong" data-chep="' + esc('Em gửi học phí ' + thangChu(hp.thang).toLowerCase() + ' của ' + c.ten + ', ' + tien(hp.so_tien) + ' rồi ạ. Thầy kiểm tra giúp em nhé.') + '">Chép tin nhắn cho thầy</button></p><p class="giua"><button class="nut-chu" data-nop="' + esc(c.ma_hs + '|' + hp.thang) + '" data-huy="1">Bấm nhầm, tôi chưa chuyển</button></p></section>';
      if (!xong && !choXn(hp) && ck.so_tai_khoan) {
        var nh = /vikki/i.test(ck.ngan_hang) ? '' : ck.ngan_hang; // Vikki chưa nhận chuyển khoản qua mã VietQR, chỉ hiện nút chép
        if (nh) h += '<section class="o"><h2>Quét mã để chuyển</h2><img class="qr" alt="Mã QR chuyển khoản" onerror="this.parentNode.remove()" src="' + esc('https://img.vietqr.io/image/' + encodeURIComponent(nh) + '-' + encodeURIComponent(ck.so_tai_khoan) + '-qr_only.png?amount=' + encodeURIComponent(hp.so_tien || '') + '&addInfo=' + encodeURIComponent(hp.noi_dung_ck || '') + '&accountName=' + encodeURIComponent(ck.chu_tai_khoan || '')) + '"></section>';
        h += '<section class="o"><h2>Thông tin chuyển khoản</h2>' + [['Số tài khoản', ck.so_tai_khoan, 1], ['Ngân hàng', ck.ngan_hang], ['Chủ tài khoản', ck.chu_tai_khoan], ['Số tiền', String(hp.so_tien || ''), 1], ['Nội dung', hp.noi_dung_ck, 1]].filter(function (d) { return d[1]; }).map(function (d) {
          return '<div class="dong-ck"><span><small>' + d[0] + '</small><b>' + esc(d[0] === 'Số tiền' ? tien(d[1]) : d[1]) + '</b></span>' + (d[2] ? '<button class="nut nho" data-chep="' + esc(d[1]) + '">Chép</button>' : '') + '</div>';
        }).join('') + '</section>';
      }
      if (!xong && !choXn(hp)) h += '<p><button class="nut chinh rong" data-nop="' + esc(c.ma_hs + '|' + hp.thang) + '">Tôi đã chuyển tiền</button></p>';
      if (ds.length > 1) h += '<section class="o"><h2>Các tháng trước</h2>' + ds.slice(1, 7).map(function (x) { return '<div class="dong-ck"><span><small>' + thangChu(x.thang) + '</small><b>' + tien(x.so_tien) + '</b></span><em class="c-' + (daDong(x) ? 'xanh' : 'do') + '">' + (daDong(x) ? 'Đã đóng' : 'Chưa đóng') + '</em></div>'; }).join('') + '</section>';
    });
    if (!co) h += '<section class="o"><p class="to">Chưa có thông báo</p><p class="phu">Khi thầy gửi học phí ' + thangChu(duLieu.hom_nay).toLowerCase() + ', số tiền và cách chuyển khoản hiện ở đây.</p></section>';
    nd.innerHTML = h;
    nd.querySelectorAll('[data-chep]').forEach(function (b) { b.onclick = function () { MT.chep(b.dataset.chep); b.textContent = 'Đã chép'; }; });
  }

  nd.addEventListener('click', async function (ev) {
    var b = ev.target.closest('[data-nop]'); if (!b) return;
    if (!b.dataset.huy && !b.dataset.hoi) { b.dataset.hoi = 1; b.textContent = 'Bấm lần nữa để xác nhận'; return; }
    var k = b.dataset.nop.split('|'); b.disabled = true;
    try { await MT.goi('phBaoDaNop', { ma_hs: k[0], thang: k[1], huy: !!b.dataset.huy }, VAI); await dieuHuong(); } catch (e) { MT.thongBao(e.message, 'xau'); b.disabled = false; }
  });

  dieuHuong();
})();
