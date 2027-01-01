// Web học sinh: đăng nhập, trang chủ, bài tập, làm bài, kết quả, cá nhân.
(function () {
  var $ = function (s, g) { return (g || document).querySelector(s); };
  var esc = MT.esc, VAI = 'hs';
  var nd = $('#noiDung'), dau = $('#dau');
  var duLieu = null; // trang chủ học sinh (lớp, bài)

  // ---------- Nhân vật nhỏ (hình tạm, sẽ thay bằng nhân vật 3D của thầy) ----------
  function banNho(vui) {
    var mat = vui
      ? '<g class="mat"><path d="M60 74 Q66 68 72 74" fill="none" stroke="#241B3A" stroke-width="3.5" stroke-linecap="round"/><path d="M86 74 Q92 68 98 74" fill="none" stroke="#241B3A" stroke-width="3.5" stroke-linecap="round"/></g><path d="M66 88 Q79 104 92 88 Z" fill="#241B3A"/>'
      : '<g class="mat"><ellipse cx="66" cy="74" rx="6" ry="8" fill="#241B3A"/><ellipse cx="92" cy="74" rx="6" ry="8" fill="#241B3A"/><circle cx="68" cy="71" r="2" fill="#fff"/><circle cx="94" cy="71" r="2" fill="#fff"/></g><path d="M68 90 Q79 101 90 90" fill="none" stroke="#241B3A" stroke-width="3" stroke-linecap="round"/>';
    return '<svg class="ban-nho" aria-hidden="true" width="130" height="134" viewBox="0 0 130 134">' +
      '<path class="sao" d="M14 30 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" fill="#fff" stroke="#241B3A" stroke-width="2"/>' +
      '<path class="sao s2" d="M40 14 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2z" fill="#7ED3B2" stroke="#241B3A" stroke-width="2"/>' +
      '<line x1="78" y1="36" x2="78" y2="22" stroke="#241B3A" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M78 8 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1z" fill="#FFC93C" stroke="#241B3A" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M36 134 C30 76 46 38 78 38 C110 38 124 76 118 134 Z" fill="#7B4FC0" stroke="#241B3A" stroke-width="3"/>' + mat +
      '<circle cx="56" cy="88" r="5" fill="#F6B8D1"/><circle cx="102" cy="88" r="5" fill="#F6B8D1"/>' +
      '<g class="tay"><path d="M44 106 L26 86" stroke="#241B3A" stroke-width="13" stroke-linecap="round"/><path d="M44 106 L26 86" stroke="#7B4FC0" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="6" y="50" width="12" height="28" rx="6" fill="#FFC93C" stroke="#241B3A" stroke-width="3" transform="rotate(-14 12 76)"/>' +
      '<rect x="8" y="68" width="34" height="27" rx="9" fill="#FFC93C" stroke="#241B3A" stroke-width="3"/>' +
      '<path d="M24 75 h14 M24 81.5 h14 M24 88 h12" stroke="#241B3A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M16 73 q4 4 0 9" fill="none" stroke="#241B3A" stroke-width="2" stroke-linecap="round"/></g></svg>';
  }
  var HINH = [
    '<svg class="hinh" aria-hidden="true" width="190" height="190" viewBox="0 0 190 190"><circle cx="110" cy="110" r="80" fill="#FF6A2B"/><g transform="rotate(-10 95 120)"><rect x="40" y="120" width="120" height="26" rx="6" fill="#4A2A7A" stroke="#241B3A" stroke-width="3"/><rect x="50" y="94" width="104" height="26" rx="6" fill="#7ED3B2" stroke="#241B3A" stroke-width="3"/><rect x="34" y="68" width="112" height="26" rx="6" fill="#fff" stroke="#241B3A" stroke-width="3"/><line x1="48" y1="81" x2="120" y2="81" stroke="#241B3A" stroke-width="3" stroke-linecap="round"/></g></svg>',
    '<svg class="hinh" aria-hidden="true" width="190" height="190" viewBox="0 0 190 190"><circle cx="110" cy="110" r="80" fill="#4A2A7A"/><path d="M60 120 a40 40 0 0 1 80 0" fill="none" stroke="#241B3A" stroke-width="10" stroke-linecap="round"/><rect x="46" y="112" width="26" height="42" rx="10" fill="#FF6A2B" stroke="#241B3A" stroke-width="3"/><rect x="128" y="112" width="26" height="42" rx="10" fill="#FF6A2B" stroke="#241B3A" stroke-width="3"/></svg>',
    '<svg class="hinh" aria-hidden="true" width="150" height="150" viewBox="0 0 150 150" style="right:6px;bottom:6px"><rect x="30" y="20" width="90" height="112" rx="12" fill="#fff" stroke="#241B3A" stroke-width="3" transform="rotate(8 75 76)"/><g transform="rotate(8 75 76)" stroke="#C9B8EC" stroke-width="5" stroke-linecap="round"><line x1="46" y1="50" x2="104" y2="50"/><line x1="46" y1="68" x2="104" y2="68"/><line x1="46" y1="86" x2="86" y2="86"/></g><circle cx="112" cy="110" r="20" fill="#FF6A2B" stroke="#241B3A" stroke-width="3"/><path d="M103 110 l6 6 l12 -12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>'
  ];

  // ---------- Điều hướng ----------
  function datTab(tab) {
    document.querySelectorAll('#menu a').forEach(function (a) { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function loiVe(e) {
    if (e.hetPhien) { location.hash = '#/dang-nhap'; return; }
    nd.innerHTML = '<div class="loi-hop" style="margin-top:24px">' + esc(e.message) + '</div><p><button class="nut" onclick="location.reload()">Thử lại</button></p>';
  }
  async function taiDuLieu(lamMoi) {
    if (!duLieu || lamMoi) duLieu = await MT.goi('hsTrangChu', {}, VAI);
    $('#chuDau').textContent = (duLieu.ten || '?').trim().charAt(0).toUpperCase();
    return duLieu;
  }
  async function dieuHuong(yen) {
    yen = yen === true;
    var h = location.hash.replace(/^#\/?/, ''), phan = h.split('/');
    var p = MT.phien(VAI);
    if (!p && phan[0] !== 'dang-nhap') { location.hash = '#/dang-nhap'; return; }
    if (!yen) window.scrollTo(0, 0);
    if (phan[0] === 'dang-nhap') { dau.classList.add('an'); return veDangNhap(); }
    dau.classList.remove('an');
    if (!yen) nd.innerHTML = '<p class="dang-tai">Đang tải...</p>';
    try {
      if (phan[0] === '' || phan[0] === 'trang-chu') { datTab('trang-chu'); return await veTrangChu(); }
      if (phan[0] === 'bai-tap') { datTab('bai-tap'); return await veBaiTap(); }
      if (phan[0] === 'lop') { datTab('bai-tap'); return await veLop(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'trang') { datTab('bai-tap'); return await veTrang(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'lam') { datTab('bai-tap'); return await veLamBai(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'ket-qua') { datTab('ket-qua'); return await veKetQua(phan[1]); }
      if (phan[0] === 'ca-nhan') { datTab('ca-nhan'); return await veCaNhan(); }
      location.hash = '#/';
    } catch (e) { loiVe(e); }
  }
  window.addEventListener('hashchange', function () { dieuHuong(); });
  // Bản mới từ máy chủ khác bản đang hiện: vẽ lại tại chỗ (trừ lúc đang làm bài, đang đăng nhập)
  window.addEventListener('mt-moi', function () {
    var p0 = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (p0 === 'lam' || p0 === 'dang-nhap' || !MT.phien(VAI)) return;
    duLieu = null; dieuHuong(true);
  });

  // ---------- Đăng nhập ----------
  function lopNho() { try { return localStorage.getItem('mrthinh_lop'); } catch (e) { return ''; } }
  function veDangNhap() {
    var vai = 'hs';
    nd.innerHTML = '<div class="dn"><div class="the">' +
      '<p class="logo" style="margin:0">Mr Thinh<span>.</span></p>' +
      '<h1 style="margin-top:14px;font-size:24px;color:var(--tim)">Đăng nhập</h1>' +
      '<div class="chon-vai" role="group" aria-label="Em là"><button type="button" data-vai="hs" aria-pressed="true">Học sinh</button><button type="button" data-vai="ph" aria-pressed="false">Phụ huynh</button></div>' +
      '<form id="fDn" style="display:flex;flex-direction:column;gap:12px">' +
      '<label class="nhan-o"><span id="nhanTen">Lớp</span><input class="o-nhap" id="dnTen" autocomplete="username" autocapitalize="characters" placeholder="Ví dụ: GB9" required></label>' +
      '<label class="nhan-o"><span id="nhanMk">Ngày sinh (ngày và tháng, 4 số)</span><input class="o-nhap" id="dnMk" type="text" inputmode="numeric" maxlength="4" placeholder="Ví dụ: 24/02 gõ 2402" autocomplete="off" required></label>' +
      '<div id="dnLoi" class="loi-hop an"></div>' +
      '<button class="nut chinh" id="dnNut" style="margin-top:4px">Vào học</button>' +
      '<p class="nhan-nho" style="text-align:center">Quên mật khẩu thì nhắn thầy Thịnh nhé.</p></form></div></div>';
    $('#dnTen').value = lopNho() || '';
    nd.querySelectorAll('.chon-vai button').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.vai === 'ph') { location.href = '/phu-huynh/'; return; } // phụ huynh có màn đăng nhập riêng
        vai = b.dataset.vai;
        nd.querySelectorAll('.chon-vai button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var ph = vai === 'ph', o = $('#dnTen'), m = $('#dnMk');
        $('#nhanTen').textContent = ph ? 'Số điện thoại' : 'Lớp';
        $('#nhanMk').textContent = ph ? 'Mật khẩu' : 'Ngày sinh (ngày và tháng, 4 số)';
        o.inputMode = ph ? 'tel' : 'text'; o.placeholder = ph ? '' : 'Ví dụ: GB9'; o.value = ph ? '' : (lopNho() || '');
        m.type = ph ? 'password' : 'text'; m.inputMode = ph ? 'text' : 'numeric'; m.maxLength = ph ? 100 : 4; m.placeholder = ph ? '' : 'Ví dụ: 24/02 gõ 2402'; m.value = '';
      };
    });
    $('#fDn').onsubmit = async function (ev) {
      ev.preventDefault();
      var nut = $('#dnNut'), loi = $('#dnLoi'); nut.disabled = true; nut.textContent = 'Đang vào...'; loi.classList.add('an');
      try {
        var r = vai === 'ph'
          ? await MT.goi('dangNhap', { vai: vai, ten: $('#dnTen').value, mat_khau: $('#dnMk').value })
          : await MT.goi('dangNhap', { vai: vai, lop: $('#dnTen').value, ten: $('#dnMk').value.replace(/\D/g, ''), mat_khau: $('#dnMk').value.replace(/\D/g, '') });
        if (vai === 'hs') { try { localStorage.setItem('mrthinh_lop', $('#dnTen').value.trim()); } catch (e) {} }
        MT.luu(vai, r.token, r.ten); MT.moiKho(vai, r.kem);
        if (vai === 'ph') { location.href = '/phu-huynh/'; return; }
        duLieu = null; location.hash = '#/';
      } catch (e) { loi.textContent = e.message; loi.classList.remove('an'); nut.disabled = false; nut.textContent = 'Vào học'; }
    };
  }

  // ---------- Trang chủ ----------
  function tatCaBaiCan(d) {
    var ds = [];
    d.lop.forEach(function (l) { l.bai.forEach(function (b) { if (!b.so_luot) ds.push(Object.assign({ ten_lop: l.ten }, b)); }); });
    d.bo_tro.forEach(function (b) { if (!b.so_luot) ds.push(Object.assign({ ten_lop: 'Bài bổ trợ' }, b)); });
    return ds.sort(function (a, b) { return (a.han_nop || '9') < (b.han_nop || '9') ? -1 : 1; });
  }
  async function veTrangChu() {
    var hua = MT.goi('hsKetQua', {}, VAI).catch(function () { return []; });
    var d = await taiDuLieu(true);
    var can = tatCaBaiCan(d), gap = can[0];
    var kq = await hua;
    var hn = d.hom_nay || MT.homNay(), dHn = new Date(hn + 'T12:00:00');
    var ngayTo = (MT.THU[dHn.getDay()] + ', ' + dHn.getDate() + ' tháng ' + (dHn.getMonth() + 1)).toUpperCase();
    var h = '<section class="hero"><div class="hero-chu"><p class="hero-ngay">' + esc(ngayTo) + '</p>' +
      '<h1 class="hero-chao">Chào <span>' + esc(d.ten) + '!<svg aria-hidden="true" viewBox="0 0 200 18" preserveAspectRatio="none"><path d="M3 11c30-8 62-8 94-2s70 6 100-4" fill="none" stroke="#FFC93C" stroke-width="7" stroke-linecap="round"/></svg></span></h1>' +
      '<div class="hero-lop">' + d.lop.map(function (l) { return '<span>Lớp ' + esc(l.ten) + '</span>'; }).join('') + '</div>' +
      '<p class="hero-con">' + (can.length ? 'Hôm nay em có <mark>' + can.length + ' bài</mark> cần làm.' : 'Em đã làm hết bài rồi, giỏi lắm!') + '</p></div>' +
      '<div class="hero-hinh" aria-hidden="true"><div class="hh1"></div><div class="hh2"></div><div class="hh3"></div>' +
      '<svg class="hh-sao" width="44" height="44" viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="#FFC93C" stroke="#241B3A" stroke-width=".8"/></svg>' +
      '<div class="hh-ban">' + banNho(!can.length) + '</div></div></section>';
    h += '<div class="hai-the">';
    if (gap) {
      h += '<section class="the-gap" aria-labelledby="hGap"><div class="tg-trai"><p id="hGap" class="tg-nhan">Cần làm gấp nhất</p>' +
        '<h2>' + esc(gap.ten_bai) + '</h2><p class="tg-lop">' + esc(gap.ten_lop) + '</p>' +
        (gap.loi_dan ? '<p class="tg-dan">Lời dặn: ' + esc(gap.loi_dan) + '</p>' : '') +
        '<a class="tg-nut" href="#/lam/' + encodeURIComponent(gap.ma_giao) + '">Làm bài ngay<span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M7 17L17 7M9 7h8v8"/></svg></span></a></div>' +
        '<div class="tg-phai"><div class="tg-hinh" aria-hidden="true"><i class="cham-bi"></i><b><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#241B3A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h11l3 3V20.5H5z"/><path d="M8 10h8M8 13.5h8M8 17h5"/></svg></b></div>' +
        '<div class="tg-o"><p>Hạn nộp</p><p style="color:' + (gap.qua_han ? '#B42318' : '#C2410C') + '">' + esc(MT.hanChu(gap.han_nop)) + '</p></div>' +
        '<div class="tg-o"><p>Còn phải làm</p><p>' + can.length + ' bài</p></div></div></section>';
    } else {
      h += '<section class="the-gap xong"><div class="tg-trai"><p class="tg-nhan">Bài tập</p><h2>Không còn bài nào cần làm</h2><p class="tg-lop">Có bài mới thầy giao, bài sẽ hiện ở đây.</p><a class="tg-nut" href="#/bai-tap">Xem bài đã làm<span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M7 17L17 7M9 7h8v8"/></svg></span></a></div></section>';
    }
    var bai = []; kq.forEach(function (k) { bai = bai.concat(k.bai); });
    bai.sort(function (a, b) { return a.ngay_buoi < b.ngay_buoi ? -1 : 1; });
    var lam = bai.filter(function (b) { return b.da_lam; });
    var coDiem = lam.filter(function (b) { return b.cao != null; });
    var tb = coDiem.length ? Math.round(coDiem.reduce(function (s, b) { return s + b.cao; }, 0) / coDiem.length) : null;
    var hanCua = {}; d.lop.forEach(function (l) { l.bai.forEach(function (b) { hanCua[b.ma_giao] = b; }); });
    var quaHan = bai.filter(function (b) { return !b.da_lam && hanCua[b.ma_giao] && hanCua[b.ma_giao].qua_han; }).length;
    var conLam = bai.length - lam.length - quaHan;
    h += '<section class="the-thang" aria-labelledby="hThang"><div class="tt-dau"><div><h2 id="hThang">Tháng ' + (dHn.getMonth() + 1) + ' của em</h2><p>' + (bai.length ? 'Xong ' + lam.length + ' trên ' + bai.length + ' bài' : 'Tháng này chưa có bài') + '</p></div>' +
      '<p class="tt-so">' + (tb == null ? '–' : tb + '%') + '</p></div>';
    if (bai.length) {
      var gan = bai.slice(-10);
      h += '<div class="tt-dai" style="grid-template-columns:repeat(' + gan.length + ',minmax(0,1fr))">' + gan.map(function (b) {
        var mau = b.da_lam ? '#7ED3B2' : (hanCua[b.ma_giao] && hanCua[b.ma_giao].qua_han ? '#E5484D' : '#FFC93C');
        return '<span title="' + esc(b.ten_bai) + '"><i style="background:' + mau + '"></i>' + esc(MT.ngayNgan(b.ngay_buoi)) + '</span>';
      }).join('') + '</div>';
    }
    h += '<div class="tt-ba"><div class="x"><p>' + lam.length + '</p><p>Đã xong</p></div><div class="v"><p>' + conLam + '</p><p>Còn làm</p></div><div class="d"><p>' + quaHan + '</p><p>Quá hạn</p></div></div>' +
      '<a class="nut nho" style="align-self:flex-start" href="#/ket-qua">Xem kết quả →</a></section></div>';
    nd.innerHTML = h;
  }

  // ---------- Bài tập (các ô lớp) ----------
  async function veBaiTap() {
    var d = await taiDuLieu(true);
    var tong = d.lop.reduce(function (s, l) { return s + l.can_lam; }, 0) + d.bo_tro_can_lam;
    var h = '<section class="tieu-de"><div><h1>Bài tập</h1><p>Chọn ô để làm bài.</p></div><div style="text-align:right"><p class="nhan-nho">Còn phải làm</p><p class="so-to" style="font-size:24px">' + tong + ' bài</p></div></section><div class="luoi">';
    var oCo = function (o, i) {
      var co = o.can > 0;
      return '<a href="' + o.href + '" class="o-lop ' + (co ? 'co' : 'khong') + '" style="' + (co ? 'background:' + esc(o.mau) : '') + '">' +
        HINH[i % HINH.length] + '<span class="bong-bong">' + esc(co ? (o.can === 1 ? 'Cố lên, 1 bài thôi!' : 'Cố lên, ' + o.can + ' bài thôi!') : 'Hết bài rồi, giỏi lắm!') + '</span>' + banNho(!co) +
        '<span class="vien-tron ' + (co ? 'vt-den' : 'vt-xam') + '" style="position:relative">' + esc(o.lich) + '</span>' +
        '<h2>' + esc(o.ten) + '</h2>' +
        (co ? '<div class="hang"><div><p class="nhan-nho" style="color:var(--chu)">Cần làm</p><p class="so-to">' + o.can + ' bài</p></div>' +
          '<div style="padding-bottom:4px"><p class="nhan-nho" style="color:var(--chu)">Hạn gần nhất</p><p style="margin:1px 0 0;font-weight:800;font-size:17px">' + esc(MT.hanChu(o.han)) + '</p></div></div>' +
          (o.qua ? '<p style="position:relative;margin:12px 0 0"><span class="vien-tron vt-do">' + o.qua + ' bài quá hạn</span></p>' : '')
          : '<div style="position:relative;margin-top:16px"><p class="nhan-nho">Cần làm</p><p class="so-to ghi" style="font-size:20px;font-weight:600">Không có bài</p><p class="ghi" style="margin:8px 0 0;font-size:13px;font-weight:700">Em đã làm hết bài của ' + esc(o.cua) + '.</p></div>') +
        '<span class="cta">' + (co ? 'Làm bài →' : 'Xem lại bài đã làm →') + '</span></a>';
    };
    d.lop.forEach(function (l, i) { h += oCo({ href: '#/lop/' + encodeURIComponent(l.ma_lop), mau: l.mau, can: l.can_lam, lich: l.lich, ten: l.ten, han: l.han_gan, qua: l.qua_han, cua: 'lớp này' }, i); });
    if (d.bo_tro.length) {
      var hanBt = d.bo_tro.filter(function (b) { return !b.so_luot; }).map(function (b) { return b.han_nop; }).sort()[0];
      h += oCo({ href: '#/lop/bo-tro', mau: '#F6B8D1', can: d.bo_tro_can_lam, lich: 'Thầy giao riêng cho em', ten: 'Bài bổ trợ', han: hanBt, qua: d.bo_tro.filter(function (b) { return b.qua_han; }).length, cua: 'phần này' }, 2);
    }
    if (!d.lop.length && !d.bo_tro.length) h += '<p class="the">Em chưa được xếp vào lớp nào. Nhắn thầy Thịnh nhé.</p>';
    h += '</div>';
    nd.innerHTML = h;
    // Trên điện thoại: chạm thì cho bạn nhỏ trồi lên like một cái rồi mới mở lớp.
    if (window.matchMedia('(hover: none)').matches) {
      nd.querySelectorAll('.o-lop').forEach(function (a) {
        a.addEventListener('click', function (ev) {
          if (a.classList.contains('cham')) return;
          ev.preventDefault(); a.classList.add('cham');
          setTimeout(function () { location.hash = a.getAttribute('href'); }, 750);
        });
      });
    }
  }

  // ---------- Một lớp ----------
  function dongBai(b) {
    var xong = b.so_luot > 0;
    return '<li class="dong-bai' + (xong ? ' da' : '') + '"><div class="ten"><b>' + esc(b.ten_bai) + '</b><span>Buổi ' + esc(MT.ngayCoThu(b.ngay_buoi)) + (b.nhan ? ', ' + esc(b.nhan) : '') + '</span>' + (b.lam_lai && !xong ? '<span style="color:var(--tim);font-weight:800">Thầy yêu cầu em làm lại bài này</span>' : '') + '</div>' +
      (xong ? (b.diem_cao == null ? '<div><p class="nhan-nho">Trạng thái</p><p style="margin:0;font-weight:800;font-size:16px;color:#1F7A55">Đã làm xong</p></div>' : '<div><p class="nhan-nho">Điểm cao nhất</p><p style="margin:0;font-weight:800;font-size:18px">' + b.diem_cao + '%</p></div>')
        : '<div><p class="nhan-nho">Hạn nộp</p><p class="han' + (b.qua_han ? ' gap' : '') + '" style="margin:0">' + esc(MT.hanChu(b.han_nop)) + '</p></div>') +
      '<a class="nut ' + (xong ? '' : 'chinh') + '" href="#/lam/' + encodeURIComponent(b.ma_giao) + '">' + (xong ? (b.diem_cao == null ? 'Xem lại' : 'Làm lại') : 'Làm bài') + '</a></li>';
  }
  async function veLop(ma) {
    var d = await taiDuLieu(true);
    var l = ma === 'bo-tro' ? { ten: 'Bài bổ trợ', lich: 'Thầy giao riêng cho em', bai: d.bo_tro, trang: d.trang_rieng || [] } : d.lop.filter(function (x) { return x.ma_lop === ma; })[0];
    if (!l) { location.hash = '#/bai-tap'; return; }
    var can = l.bai.filter(function (b) { return !b.so_luot; }).sort(function (a, b) { return (a.han_nop || '9') < (b.han_nop || '9') ? -1 : 1; });
    var da = l.bai.filter(function (b) { return b.so_luot; });
    var h = '<p style="margin:16px 0 0"><a href="#/bai-tap" style="font-weight:800">← Bài tập</a></p>' +
      '<section class="tieu-de" style="padding-top:8px"><div><h1>' + esc(l.ten) + '</h1><p>' + esc(l.lich || '') + '</p></div></section>';
    var trangs = (l.trang || []).slice(0, 6);
    if (trangs.length) {
      h += '<h2 style="font-size:19px;margin-bottom:10px">Trang buổi học</h2><div class="luoi-trang">' + trangs.map(function (t) {
        var xong = !t.con_lam;
        if (t.tai_lieu || !t.so_bai) return '<a class="the-trang xong" href="#/trang/' + encodeURIComponent(t.ma_giao) + '"><span class="vien-tron vt-xam">Buổi ' + esc(MT.ngayCoThu(t.ngay_buoi)) + '</span>' +
          '<b>' + esc(t.ten_bai) + '</b><span class="nhan-nho">Tài liệu ôn tập, mở rộng. Không phải bài tập, không tính điểm.</span><span class="nut nho" style="align-self:flex-start">Xem →</span></a>';
        return '<a class="the-trang' + (xong ? ' xong' : '') + '" href="#/trang/' + encodeURIComponent(t.ma_giao) + '"><span class="vien-tron ' + (xong ? 'vt-xanh' : 'vt-den') + '">Buổi ' + esc(MT.ngayCoThu(t.ngay_buoi)) + '</span>' +
          '<b>' + esc(t.ten_bai) + '</b><span class="tt-dong"><span><span class="nhan-nho">Bài tập</span><span class="so-to" style="font-size:22px">' + t.so_bai + ' bài</span></span>' +
          '<span><span class="nhan-nho">' + (xong ? 'Trạng thái' : 'Còn phải làm') + '</span><span style="display:block;font-weight:800;font-size:16px;color:' + (xong ? '#1F7A55' : 'var(--cam-dam)') + '">' + (xong ? 'Đã làm hết' : t.con_lam + ' bài') + '</span></span></span>' +
          '<span class="nut ' + (xong ? '' : 'chinh') + ' nho" style="align-self:flex-start">Mở trang →</span></a>';
      }).join('') + '</div>';
    }
    h += '<h2 style="font-size:19px;margin-bottom:10px">Bài cần làm</h2>' + (can.length ? '<ul class="ds-bai">' + can.map(dongBai).join('') + '</ul>' : '<p class="the" style="font-weight:800;background:var(--xanh-nen)">Không còn bài nào cần làm.</p>');
    if (da.length) h += '<h2 style="font-size:19px;margin:24px 0 10px">Đã làm</h2><ul class="ds-bai">' + da.map(dongBai).join('') + '</ul>';
    nd.innerHTML = h;
  }

  // ---------- Làm bài ----------
  var ngheBai = null;
  async function veLamBai(maGiao) {
    var r = await MT.goi('hsBai', { ma_giao: maGiao }, VAI);
    var b = r.bai, luot = r.luot;
    var quay = b.thuoc_trang ? '#/trang/' + encodeURIComponent(b.thuoc_trang) : (b.rieng ? '#/lop/bo-tro' : '#/lop/' + encodeURIComponent(b.ma_lop));
    if (b.noi_dung || b.cach_cham === 'danh_dau') return veBaiLinkNgoai(b, luot, quay, r.anh);
    nd.innerHTML = '<div class="thanh-lam"><div style="display:flex;align-items:center;gap:12px;min-width:0">' +
      '<a class="nut nho" href="' + quay + '" aria-label="Quay lại">←</a><div style="min-width:0"><h1 style="font-size:18px">' + esc(b.ten_bai) + '</h1>' +
      '<p class="nhan-nho">' + (b.lam_lai && !luot.length ? 'Thầy yêu cầu em làm lại, hạn ' : 'Hạn ') + esc(MT.hanChu(b.han_nop)) + (luot.length ? ', đã làm ' + luot.length + ' lần, cao nhất ' + Math.max.apply(null, luot.map(function (x) { return x.phan_tram; })) + '%' : '') + '</p></div></div>' +
      '<span style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><span class="trang-thai-bai vt-xam" id="ttBai">Đang mở bài...</span>' +
      '<button type="button" class="nut nho vang an" id="nutDung">⏸ Tạm dừng</button>' +
      '<a class="nut nho" href="' + esc(b.link) + '" target="_blank" rel="noopener">Mở ở tab mới</a></span></div>' +
      (b.loi_dan ? '<p class="the" style="padding:10px 14px;margin:0 0 10px;background:var(--vang-nen);border-color:#E3C879;font-weight:700">Thầy dặn: ' + esc(b.loi_dan) + '</p>' : '') +
      '<div class="boc-khung"><iframe class="khung-bai" id="khungBai" title="' + esc(b.ten_bai) + '" src="' + esc(b.link) + '" sandbox="allow-scripts allow-forms allow-popups allow-modals allow-downloads" allow="autoplay; microphone"></iframe><div class="lop-phu an" id="lopPhu"></div></div>';
    var khung = $('#khungBai'), cuaSo = khung.contentWindow, tt = $('#ttBai'), chuan = false, kieu = 'luyen_tap', daHoi = false;
    var tienDo = r.tien_do, dangLuu = null, choLuu = null, choDung = false;
    function datTT(chu, kieuTT) { tt.textContent = chu; tt.className = 'trang-thai-bai ' + kieuTT; }
    function guiBai(m) { try { cuaSo.postMessage(m, '*'); } catch (e) {} }
    function phu(html) { var l = $('#lopPhu'); if (!l) return; l.innerHTML = html ? '<div class="the hop-phu">' + html + '</div>' : ''; l.classList.toggle('an', !html); }
    // Chỉ báo "chưa tự lưu điểm" khi bài đã tải xong hẳn mà vẫn không báo sẵn sàng (bài nặng tải lâu thì không báo nhầm)
    khung.addEventListener('load', function () { setTimeout(function () { if (!chuan && $('#khungBai') === khung) datTT('Bài này chưa tự lưu điểm: làm xong em chụp màn hình gửi thầy', 'vt-vang'); }, 4000); });
    // Lưu bài làm dở lên máy chủ: mỗi lúc một yêu cầu, bản mới nhất thắng
    function luuTienDo(m) {
      choLuu = m; if (dangLuu) return dangLuu;
      dangLuu = (async function () {
        while (choLuu) {
          var x = choLuu; choLuu = null;
          try { await MT.goi('hsLuuTienDo', { ma_giao: maGiao, du_lieu: x.du_lieu, bat_dau: x.bat_dau, da_lam_giay: x.da_lam_giay, roi_tab: x.roi_tab }, VAI); tienDo = x; } catch (e) {}
        }
        dangLuu = null;
      })();
      return dangLuu;
    }
    function napLai() { guiBai({ loai: 'mrthinh-nap-tien-do', du_lieu: tienDo.du_lieu, bat_dau: tienDo.bat_dau, da_lam_giay: tienDo.da_lam_giay, roi_tab: tienDo.roi_tab }); }
    function hoiLamTiep() {
      var luc = String(tienDo.luc || '');
      phu('<h2 style="font-size:18px;color:var(--tim);margin:0">Em đang làm dở bài này</h2>' +
        '<p style="margin:0;font-weight:700">Lưu lúc ' + esc(luc.slice(11, 16)) + ' ngày ' + esc(MT.ngayNgan(luc.slice(0, 10))) + '. Em muốn làm tiếp hay làm lại từ đầu?</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="nut chinh" id="lamTiep">Làm tiếp chỗ cũ</button><button type="button" class="nut" id="lamLai">Làm lại từ đầu</button></div>');
      $('#lamTiep').onclick = function () { phu(''); napLai(); };
      $('#lamLai').onclick = function () { phu(''); tienDo = null; MT.goi('hsXoaTienDo', { ma_giao: maGiao }, VAI).catch(function () {}); };
    }
    $('#nutDung').onclick = function () { choDung = true; this.disabled = true; this.textContent = 'Đang lưu...'; guiBai({ loai: 'mrthinh-tam-dung' }); };
    if (ngheBai) window.removeEventListener('message', ngheBai);
    ngheBai = async function (e) {
      if (e.source !== cuaSo) return;
      var g = e.data || {};
      if (g.loai === 'mrthinh-san-sang') {
        chuan = true; kieu = g.kieu === 'kiem_tra' ? 'kiem_tra' : 'luyen_tap';
        datTT(kieu === 'kiem_tra' ? 'Bài kiểm tra: làm xong bấm Nộp bài, web tự lưu điểm' : 'Làm xong bấm Nộp bài, web tự lưu điểm', 'vt-xanh');
        var nutDung = $('#nutDung');
        if (nutDung) { nutDung.classList.toggle('an', !(g.co_tien_do && kieu === 'luyen_tap')); nutDung.disabled = false; nutDung.textContent = '⏸ Tạm dừng'; }
        if (g.co_tien_do && tienDo && !daHoi) {
          daHoi = true;
          if (kieu === 'kiem_tra') { napLai(); MT.thongBao('Bài kiểm tra: mở lại chỗ em đang làm, thời gian vẫn tính tiếp', 'tot'); }
          else hoiLamTiep();
        }
      }
      if (g.loai === 'mrthinh-tien-do' && typeof g.du_lieu === 'string') {
        await luuTienDo(g);
      }
      if (g.loai === 'mrthinh-da-nap') MT.thongBao('Đã mở lại chỗ em đang làm', 'tot');
      if (g.loai === 'mrthinh-tien-do-loi') {
        tienDo = null; MT.goi('hsXoaTienDo', { ma_giao: maGiao }, VAI).catch(function () {});
        MT.thongBao('Không mở lại được chỗ cũ, em làm lại từ đầu nhé', 'xau');
      }
      if (g.loai === 'mrthinh-da-tam-dung' && choDung) {
        choDung = false;
        if (dangLuu) await dangLuu;
        var nd2 = $('#nutDung'); if (nd2) { nd2.disabled = false; nd2.textContent = '⏸ Tạm dừng'; }
        phu('<h2 style="font-size:18px;color:var(--tim);margin:0">' + (tienDo ? 'Đã lưu chỗ em đang làm' : 'Em chưa làm câu nào để lưu') + '</h2>' +
          (tienDo ? '<p style="margin:0;font-weight:700">Lần sau mở bài này (máy nào cũng được), em làm tiếp từ chỗ này.</p>' : '') +
          '<div style="display:flex;flex-wrap:wrap;gap:8px"><a class="nut chinh" href="' + quay + '">Thoát</a><button type="button" class="nut" id="tiepTuc">Làm tiếp bây giờ</button></div>');
        $('#tiepTuc').onclick = function () { phu(''); };
      }
      if (g.loai === 'mrthinh-ket-qua') {
        chuan = true; datTT('Đang lưu điểm...', 'vt-xam');
        try {
          var kq = await MT.goi('nopKetQua', { ma_giao: maGiao, ket_qua: g }, VAI);
          tienDo = null; choLuu = null;
          datTT('Đã lưu lần ' + kq.luot + ': ' + kq.phan_tram + '%', 'vt-xanh');
          duLieu = null;
          phu('<p class="nhan-nho" style="margin:0">Đã lưu điểm lần ' + kq.luot + '</p><p class="so-to" style="margin:0;color:var(--tim)">' + kq.phan_tram + '%</p>' +
            '<p style="margin:0;font-weight:800">Thầy đã nhận được điểm. Em không cần chụp màn hình gửi thầy nữa.</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px"><a class="nut chinh" href="' + quay + '">Xong, quay lại</a><button type="button" class="nut" id="xemLai">Xem lại bài</button></div>');
          $('#xemLai').onclick = function () { phu(''); };
        } catch (err) { datTT('Chưa lưu được điểm: ' + err.message, 'vt-do'); MT.thongBao('Chưa lưu được điểm, em chụp màn hình gửi thầy nhé', 'xau'); }
      }
    };
    window.addEventListener('message', ngheBai);
  }

  // ---------- Trang buổi học (lời dặn + nhiều bài) ----------
  function theBaiTrang(b) {
    var xong = b.so_luot > 0;
    var tt = xong ? (b.diem_cao == null ? '<span class="vien-tron vt-xanh">Đã làm xong</span>' : '<span class="vien-tron vt-xanh">Đã làm, cao nhất ' + b.diem_cao + '%</span>')
      : '<span class="vien-tron ' + (b.qua_han ? 'vt-do' : 'vt-vang') + '">' + (b.qua_han ? 'Quá hạn ' + esc(MT.ngayNgan(b.han_nop)) : 'Hạn ' + esc(MT.hanChu(b.han_nop))) + '</span>';
    if (b.lam_lai && !xong) tt += '<span class="vien-tron" style="background:var(--tim-nen);color:var(--tim)">Thầy yêu cầu làm lại</span>';
    return '<span class="the-bai-trang' + (xong ? ' xong' : '') + '"><span class="tbt-chu"><b>' + esc(b.ten_bai) + '</b>' + tt + '</span>' +
      '<a class="nut ' + (xong ? '' : 'chinh') + '" href="#/lam/' + encodeURIComponent(b.ma_giao) + '">' + (xong ? (b.diem_cao == null ? 'Xem lại' : 'Làm lại') : 'Vào làm →') + '</a></span>';
  }
  async function veTrang(ma) {
    var r = await MT.goi('hsTrang', { ma_giao: ma }, VAI);
    var t = r.trang, theoMa = {};
    r.bai.forEach(function (b) { theoMa[b.ma_giao] = b; });
    var con = r.bai.filter(function (b) { return !b.so_luot; }).length, tl = !r.bai.length;
    nd.innerHTML = '<p style="margin:16px 0 0"><a href="' + (t.rieng ? '#/lop/bo-tro' : '#/lop/' + encodeURIComponent(t.ma_lop)) + '" style="font-weight:800">← Quay lại</a></p>' +
      '<section class="tieu-de" style="padding-top:8px"><div><h1 style="font-size:clamp(24px,4vw,36px)">' + esc(t.ten_bai) + '</h1><p>Buổi ' + esc(MT.ngayCoThu(t.ngay_buoi)) + (tl ? ', tài liệu ôn tập, mở rộng' : ', hạn ' + esc(MT.hanChu(t.han_nop))) + '</p></div>' +
      (tl ? '' : '<div style="text-align:right"><p class="nhan-nho">Còn phải làm</p><p class="so-to" style="font-size:24px;color:' + (con ? 'var(--cam-dam)' : '#1F7A55') + '">' + (con ? con + '/' + r.bai.length + ' bài' : 'Xong hết') + '</p></div>') + '</section>' +
      '<article class="the noi-dung-bai trang-buoi" id="trangND">' + MT.veNoiDung(t.noi_dung, 'Mở →') + '</article>';
    var daDat = {};
    nd.querySelectorAll('#trangND span[data-bai]').forEach(function (sp) {
      var b = theoMa[sp.getAttribute('data-bai')];
      if (!b) { sp.remove(); return; }
      daDat[b.ma_giao] = 1; sp.outerHTML = theBaiTrang(b);
    });
    var conLai = r.bai.filter(function (b) { return !daDat[b.ma_giao]; });
    if (conLai.length) $('#trangND').insertAdjacentHTML('beforeend', conLai.map(theBaiTrang).join(''));
  }

  // Thu nhỏ ảnh trước khi gửi (cạnh dài tối đa 1400px, JPEG), để gửi nhanh và đỡ tốn chỗ.
  // Ảnh HEIC/HEIF (một số máy Samsung, iPhone lưu kiểu này, trình duyệt không mở được) thì đổi sang JPEG trước.
  var SO_ANH_TOI_DA = 20;
  function moAnh(blob) {
    return new Promise(function (ok, hong) {
      var url = URL.createObjectURL(blob), img = new Image();
      img.onload = function () { ok({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); hong(new Error('khong-mo')); };
      img.src = url;
    });
  }
  var napHeic = null;
  function heicSangJpeg(file) {
    if (!napHeic) napHeic = new Promise(function (ok, hong) {
      var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
      sc.onload = function () { ok(window.heic2any); }; sc.onerror = function () { napHeic = null; hong(new Error('Không tải được bộ đổi ảnh, kiểm tra mạng rồi thử lại')); };
      document.head.appendChild(sc);
    });
    return napHeic.then(function (h) { return h({ blob: file, toType: 'image/jpeg', quality: 0.8 }); }).then(function (r) { return Array.isArray(r) ? r[0] : r; });
  }
  async function nenAnh(file) {
    var mo;
    try { mo = await moAnh(file); }
    catch (e) {
      try { mo = await moAnh(await heicSangJpeg(file)); }
      catch (e2) { throw new Error('Không mở được ảnh "' + (file.name || '') + '". Em mở ảnh đó lên, chụp màn hình lại rồi gửi ảnh chụp màn hình nhé.'); }
    }
    var img = mo.img, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var k = Math.min(1, 1400 / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(mo.url);
    return c.toDataURL('image/jpeg', 0.72);
  }
  // Trang ngoài không cho nhúng vào web khác: mở ở tab mới
  function khongNhung(link) {
    var u; try { u = new URL(link); } catch (e) { return true; }
    var h = u.hostname.replace(/^www\./, '');
    if (h === 'docs.google.com') return !/^\/forms\//.test(u.pathname);
    return /(^|\.)(drive\.google\.com|claude\.ai|facebook\.com|zalo\.me|chat\.zalo\.me|tiktok\.com|instagram\.com|github\.com)$/.test(h);
  }
  function linkNhung(link) { // YouTube: đổi sang dạng nhúng được
    var m = String(link).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
    return m ? 'https://www.youtube.com/embed/' + m[1] : link;
  }
  // Bài ở trang ngoài hoặc nội dung thầy soạn: làm ngay trong web, ô nộp bài ở bên cạnh
  function veBaiLinkNgoai(b, luot, quay, anhCu) {
    var xong = luot.length > 0, gc = xong ? (luot[luot.length - 1].ghi_chu || '') : '', anhMoi = [];
    var canAnh = b.nop_anh !== 'khong', nhung = b.link && !khongNhung(b.link);
    var panel = '<aside class="o-nop" id="oNop"><button type="button" class="nut-mo-nop" id="moNop" aria-expanded="false">' + (xong ? '✓ Em đã nộp bài này' : (canAnh ? 'Nộp bài (gửi ảnh) ▲' : 'Em làm xong rồi ▲')) + '</button>' +
      '<div class="o-nop-trong">' +
      (canAnh ? '<p style="margin:0;font-weight:800">Gửi ảnh bài làm</p><p class="nhan-nho" style="margin:0">Chụp vở hoặc màn hình kết quả. Tối đa ' + SO_ANH_TOI_DA + ' ảnh, chọn nhiều lần được.</p>' +
        '<label class="nut" style="align-self:flex-start;cursor:pointer">📷 Chọn ảnh<input type="file" id="chonAnh" accept="image/*,.heic,.heif" multiple hidden></label>' +
        '<div id="anhSeNop" class="luoi-anh"></div>' +
        ((anhCu || []).length ? '<p class="nhan-nho" style="margin:0">Ảnh em đã nộp (nộp lại có ảnh mới thì thay):</p><div class="luoi-anh">' + anhCu.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + esc(u) + '" alt="Ảnh đã nộp"></a>'; }).join('') + '</div>' : '')
        : '<p style="margin:0;font-weight:800">Làm xong bài thì bấm nút dưới đây.</p>') +
      '<label class="nhan-o">Ghi chú cho thầy (không bắt buộc)<textarea class="o-nhap" id="ghiChuBai" rows="2" style="min-height:52px;padding:10px;font-family:inherit">' + esc(gc) + '</textarea></label>' +
      '<button class="nut chinh" id="nutXong">' + (xong ? (canAnh ? 'Nộp lại' : 'Báo lại đã làm xong') : (canAnh ? 'Nộp bài' : 'Em làm xong rồi')) + '</button>' +
      (xong ? '<span class="vien-tron vt-xanh" style="align-self:flex-start">Em đã nộp bài này</span>' : '') + '</div></aside>';
    var chinh = (b.noi_dung ? '<article class="the noi-dung-bai" style="margin-bottom:10px">' + MT.veNoiDung(b.noi_dung) + '</article>' : '') +
      (b.link ? (nhung ? '<iframe class="khung-bai khung-ngoai" title="' + esc(b.ten_bai) + '" src="' + esc(linkNhung(b.link)) + '" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads" allow="autoplay; microphone; fullscreen" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
          '<p class="nhan-nho" style="margin:6px 0 0">Bài không hiện? <a href="' + esc(b.link) + '" target="_blank" rel="noopener" style="font-weight:800">Mở ở tab mới</a>, làm xong quay lại đây nộp bài.</p>'
        : '<div class="the" style="display:flex;flex-direction:column;gap:10px;align-items:flex-start"><p style="margin:0;font-weight:800">Trang bài này không mở được ngay trong web.</p><a class="nut chinh" href="' + esc(b.link) + '" target="_blank" rel="noopener">Mở bài ở tab mới →</a><p class="nhan-nho" style="margin:0">Làm xong quay lại đây nộp bài.</p></div>') : '');
    nd.innerHTML = '<div class="thanh-lam"><div style="display:flex;align-items:center;gap:12px;min-width:0">' +
      '<a class="nut nho" href="' + quay + '" aria-label="Quay lại">←</a><div style="min-width:0"><h1 style="font-size:18px">' + esc(b.ten_bai) + '</h1>' +
      '<p class="nhan-nho">Hạn ' + esc(MT.hanChu(b.han_nop)) + (xong ? ', em đã nộp' : '') + '</p></div></div>' +
      (b.link && nhung ? '<a class="nut nho" href="' + esc(b.link) + '" target="_blank" rel="noopener">Mở ở tab mới</a>' : '') + '</div>' +
      (b.loi_dan ? '<p class="the" style="padding:10px 14px;margin:0 0 10px;background:var(--vang-nen);border-color:#E3C879;font-weight:700">Thầy dặn: ' + esc(b.loi_dan) + '</p>' : '') +
      '<div class="lam-ngoai' + (b.link && nhung ? ' co-khung' : '') + '"><div class="lam-ngoai-chinh">' + chinh + '</div>' + panel + '</div>';
    $('#moNop').onclick = function () { var o = $('#oNop'), mo = !o.classList.contains('mo'); o.classList.toggle('mo', mo); this.setAttribute('aria-expanded', mo); };
    function veAnhMoi() {
      $('#anhSeNop').innerHTML = anhMoi.map(function (u, i) { return '<span class="anh-chon"><img src="' + u + '" alt="Ảnh sẽ nộp ' + (i + 1) + '"><button type="button" data-boanh="' + i + '" aria-label="Bỏ ảnh ' + (i + 1) + '">×</button></span>'; }).join('');
    }
    if (canAnh) {
      $('#anhSeNop').addEventListener('click', function (e) { var b2 = e.target.closest('[data-boanh]'); if (!b2) return; anhMoi.splice(Number(b2.dataset.boanh), 1); veAnhMoi(); });
      $('#chonAnh').onchange = async function () {
        var inp = this, f = [].slice.call(inp.files || []);
        if (!f.length) return;
        var cho = SO_ANH_TOI_DA - anhMoi.length;
        if (f.length > cho) { MT.thongBao(cho > 0 ? 'Chỉ lấy thêm ' + cho + ' ảnh (tối đa ' + SO_ANH_TOI_DA + ')' : 'Đã đủ ' + SO_ANH_TOI_DA + ' ảnh', 'xau'); f = f.slice(0, Math.max(0, cho)); }
        $('#anhSeNop').insertAdjacentHTML('beforeend', '<p class="nhan-nho">Đang chuẩn bị ảnh...</p>');
        for (var i = 0; i < f.length; i++) { try { anhMoi.push(await nenAnh(f[i])); } catch (e) { MT.thongBao(e.message, 'xau'); } }
        inp.value = ''; veAnhMoi();
      };
    }
    var nut = $('#nutXong');
    nut.onclick = async function () {
      if (canAnh && !anhMoi.length && !(anhCu && anhCu.length) && !$('#ghiChuBai').value.trim()) { MT.thongBao('Em chọn ảnh bài làm trước khi nộp nhé', 'xau'); return; }
      var cu = nut.textContent; nut.disabled = true; nut.textContent = anhMoi.length ? 'Đang gửi ảnh...' : 'Đang nộp...';
      try {
        var yc = { ma_giao: b.ma_giao, ghi_chu: $('#ghiChuBai').value }; if (anhMoi.length) yc.anh = anhMoi;
        await MT.goi('hsDanhDauXong', yc, VAI); duLieu = null; MT.thongBao('Giỏi lắm! Đã nộp bài cho thầy', 'tot'); veLamBai(b.ma_giao);
      } catch (e) { nut.disabled = false; nut.textContent = cu; MT.thongBao(e.message, 'xau'); }
    };
  }

  // ---------- Kết quả ----------
  async function veKetQua(thang) {
    var hn = MT.homNay(); thang = /^\d{4}-\d{2}$/.test(thang || '') ? thang : hn.slice(0, 7);
    var kq = await MT.goi('hsKetQua', { thang: thang }, VAI);
    var y = Number(thang.slice(0, 4)), m = Number(thang.slice(5, 7));
    var truoc = (m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'));
    var sau = (m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0'));
    var h = '<section class="tieu-de"><div><h1>Kết quả</h1><p>Điểm trung bình chỉ tính các bài em đã làm.</p></div>' +
      '<div style="display:flex;align-items:center;gap:8px"><a class="nut nho" href="#/ket-qua/' + truoc + '" aria-label="Tháng trước">←</a><b style="font-size:17px">Tháng ' + m + '/' + y + '</b>' +
      (thang < hn.slice(0, 7) ? '<a class="nut nho" href="#/ket-qua/' + sau + '" aria-label="Tháng sau">→</a>' : '') + '</div></section>';
    if (!kq.length) h += '<p class="the">Chưa có lớp nào.</p>';
    kq.forEach(function (k) {
      h += '<section class="the" style="margin-bottom:16px"><h2 style="font-size:19px">' + esc(k.ten) + '</h2>' +
        '<div style="display:flex;flex-wrap:wrap;gap:26px;margin:12px 0 4px">' +
        '<div><p class="nhan-nho">Điểm trung bình</p><p class="so-to">' + (k.tb == null ? '–' : k.tb + '%') + '</p></div>' +
        '<div><p class="nhan-nho">Đã làm</p><p class="so-to">' + k.da_lam + '/' + k.so_bai + '</p></div>' +
        '<div><p class="nhan-nho">Chưa làm</p><p class="so-to" style="color:' + (k.chua_lam ? 'var(--do)' : 'inherit') + '">' + k.chua_lam + '</p></div>' +
        '<div><p class="nhan-nho">Cả lớp</p><p class="so-to" style="font-size:22px;color:var(--phu-2)">' + (k.tb_lop == null ? '–' : k.tb_lop + '%') + '</p></div></div>';
      if (k.bai.length) {
        h += '<div style="overflow-x:auto"><table style="width:100%;min-width:420px"><thead><tr style="text-align:left;font-size:12px;color:var(--phu)"><th style="padding:0 8px">Bài</th><th style="padding:0 8px">Lần đầu</th><th style="padding:0 8px">Cao nhất</th></tr></thead><tbody>' +
          k.bai.map(function (b) {
            return '<tr style="background:' + (b.da_lam ? 'var(--kem)' : 'var(--do-nen)') + '"><td style="padding:8px;border-radius:12px 0 0 12px"><b>' + esc(b.ten_bai) + '</b><br><span class="nhan-nho">Buổi ' + esc(MT.ngayNgan(b.ngay_buoi)) + '</span></td>' +
              (b.da_lam && b.cao == null ? '<td colspan="2" style="padding:8px;border-radius:0 12px 12px 0;font-weight:800;color:#1F7A55">Đã làm xong</td>' :
               b.da_lam ? '<td style="padding:8px;font-weight:800">' + b.dau + '%</td><td style="padding:8px;border-radius:0 12px 12px 0;font-weight:800">' + b.cao + '%' + (b.so_luot > 1 ? ' <span class="nhan-nho">(' + b.so_luot + ' lần)</span>' : '') + '</td>'
                : '<td colspan="2" style="padding:8px;border-radius:0 12px 12px 0;font-weight:800;color:var(--do-chu)">Chưa làm</td>') + '</tr>';
          }).join('') + '</tbody></table></div>';
      } else h += '<p class="nhan-nho" style="margin-top:8px">Tháng này chưa có bài.</p>';
      if (k.kt && k.kt.ds.length) {
        h += '<h3 style="font-size:16px;margin:16px 0 6px">Điểm kiểm tra trên lớp' + (k.kt.tb != null ? ': trung bình ' + String(k.kt.tb).replace('.', ',') + '/10' : '') + '</h3>' +
          k.kt.ds.map(function (x) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:12px;background:var(--kem);margin-bottom:5px"><span><b>' + esc(x.ten) + '</b><br><span class="nhan-nho">' + esc(MT.ngayNgan(x.ngay)) + (x.nhan_xet ? ', ' + esc(x.nhan_xet) : '') + '</span></span><b style="font-size:17px;white-space:nowrap">' + (x.nguon === 'kiem_tra' ? esc(x.diem) + '/' + x.diem_toi_da : esc(x.diem)) + '</b></div>'; }).join('');
      }
      h += '</section>';
    });
    nd.innerHTML = h;
  }

  // ---------- Cá nhân ----------
  async function veCaNhan() {
    var d = await taiDuLieu();
    nd.innerHTML = '<section class="tieu-de"><div><h1>Cá nhân</h1></div></section><section class="the" style="max-width:520px">' +
      '<p class="nhan-nho">Họ tên</p><p style="margin:2px 0 12px;font-weight:800;font-size:18px">' + esc(d.ho_ten) + '</p>' +
      '<p class="nhan-nho">Tên đăng nhập</p><p style="margin:2px 0 12px;font-weight:800">' + esc(d.ten_dang_nhap) + '</p>' +
      '<p class="nhan-nho">Lớp</p><p style="margin:2px 0 16px;font-weight:800">' + esc(d.lop.map(function (l) { return l.ten; }).join(', ') || 'Chưa có') + '</p>' +
      '<p class="nhan-nho" style="margin-bottom:14px">Cần đổi mật khẩu thì nhắn thầy Thịnh.</p>' +
      '<button class="nut do" id="nutThoat">Đăng xuất</button></section>';
    $('#nutThoat').onclick = function () { MT.thoat(VAI); duLieu = null; location.hash = '#/dang-nhap'; };
  }

  dieuHuong();
})();
