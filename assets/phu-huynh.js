// Web phụ huynh: Tổng quan (điểm bằng vòng tròn, đi học), Lịch học, Báo cáo tháng, Học phí.
(function () {
  var $ = function (s, g) { return (g || document).querySelector(s); };
  var esc = MT.esc, VAI = 'ph', nd = $('#noiDung'), duLieu = null;
  var KHOA_XEM = 'mrthinh_ph_bc_xem', chonBuoi = {};

  function so10(n) { return n == null ? '–' : String(n).replace('.', ','); }
  function thangChu(t) { return 'Tháng ' + Number(String(t).slice(5, 7)); }
  function thangTruoc(t) { var y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7)); return m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'); }
  function thangSau(t) { var y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7)); return m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0'); }
  function dongChu(s) { return esc(String(s || '').trim()).replace(/\n+/g, '<br>'); }
  function coLink(s) { return esc(s).replace(/(https?:\/\/[^\s<]+)/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>'; }); }

  // ---------- vòng tròn: giá trị trên thang max, vạch đen = trung bình lớp ----------
  function vong(gt, lop, max, mau, chu) {
    var c = 238.76, tile = function (v) { return Math.max(0, Math.min(1, v / max)); };
    var dai = gt == null ? 0 : tile(gt) * c;
    var vach = (lop == null || gt == null) ? '' : '<line x1="48" y1="4" x2="48" y2="18" stroke="#241B3A" stroke-width="3" stroke-linecap="round" transform="rotate(' + (tile(lop) * 360).toFixed(1) + ' 48 48)"/>';
    return '<svg aria-hidden="true" width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="38" fill="none" stroke="#EDE4D6" stroke-width="12"/>' +
      (dai ? '<circle cx="48" cy="48" r="38" fill="none" stroke="' + mau + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + dai.toFixed(1) + ' ' + c + '" transform="rotate(-90 48 48)"/>' : '') + vach +
      '<text x="48" y="55" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="700" font-size="19" fill="#241B3A">' + (gt == null ? '–' : chu) + '</text></svg>';
  }
  function soSanh(a, b) {
    if (a == null || b == null) return '';
    if (a >= b) return '<span class="vien-tron vt-xanh" style="margin-top:6px">↑ Hơn cả lớp</span>';
    return '<span class="vien-tron vt-vang" style="margin-top:6px">↓ Thấp hơn lớp</span>';
  }

  // ---------- điểm danh: màu và chữ ----------
  function loaiDd(dd) { dd = String(dd || ''); if (/muộn/i.test(dd)) return 'muon'; if (/nghỉ/i.test(dd)) return 'nghi'; if (/có mặt/i.test(dd)) return 'co'; return 'chua'; }
  var MAU_DD = { co: '#7ED3B2', muon: '#FFC93C', nghi: '#E5484D', chua: '#fff' };
  function chuDd(b) {
    var l = loaiDd(b.diem_danh);
    if (l === 'muon') return b.muon_phut ? 'Muộn ' + b.muon_phut + ' phút' : 'Đi muộn';
    if (l === 'chua') return 'Chưa có';
    return b.diem_danh;
  }
  function chipDd(b) {
    var l = loaiDd(b.diem_danh), cls = { co: 'vt-xanh', muon: 'vt-vang', nghi: 'vt-do', chua: 'vt-xam' }[l];
    return '<span class="vien-tron ' + cls + '">' + esc(chuDd(b)) + '</span>';
  }

  // ---------- báo cáo đã xem (nhãn "Mới") ----------
  function daXem() { try { return JSON.parse(localStorage.getItem(KHOA_XEM) || '[]'); } catch (e) { return []; } }
  function khoaBc(maHs, b) { return maHs + '|' + b.ma_lop + '|' + b.thang + '|' + (b.ngay_gui || ''); }
  function ghiXem(ds) { var x = daXem(); ds.forEach(function (k) { if (x.indexOf(k) < 0) x.push(k); }); try { localStorage.setItem(KHOA_XEM, JSON.stringify(x.slice(-200))); } catch (e) {} }
  function bcMoi() {
    var x = daXem(), moi = [];
    (duLieu.con || []).forEach(function (c) { (c.bao_cao || []).forEach(function (b) { var k = khoaBc(c.ma_hs, b); if (x.indexOf(k) < 0) moi.push(k); }); });
    return moi;
  }
  function chuaDong() {
    return (duLieu.con || []).some(function (c) {
      var ds = (c.hoc_phi || []).slice().sort(function (a, b) { return a.thang < b.thang ? 1 : -1; });
      return ds.length && !/đã/i.test(ds[0].trang_thai || '');
    });
  }
  function veThanhDuoi(tab) {
    document.querySelectorAll('#thanhDuoi a').forEach(function (a) {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      var huy = a.querySelector('.huy'); if (huy) huy.remove();
      var gan = '';
      if (a.dataset.tab === 'bao-cao' && bcMoi().length) gan = '<span class="huy huy-moi">Mới</span>';
      if (a.dataset.tab === 'hoc-phi' && chuaDong()) gan = '<span class="huy huy-cham" aria-label="Chưa đóng"></span>';
      if (gan) a.insertAdjacentHTML('beforeend', gan);
    });
  }

  // ---------- vào lần đầu: chọn máy, cài lên màn hình chính, đăng nhập ----------
  var LA_APP = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var UA = navigator.userAgent, LA_IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), LA_ANDROID = /Android/.test(UA), TRONG_ZALO = /Zalo/i.test(UA);
  var moiCai = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); moiCai = e; var n = $('#caiNgay'); if (n) n.classList.remove('an'); });
  var LOGO = '<p class="logo">Mr Thinh<span>.</span></p>';
  var BT = {
    chiaSe: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A7AFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',
    them: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    ngang: '<b aria-hidden="true" style="font-size:20px;letter-spacing:1px">•••</b>', doc: '<b aria-hidden="true" style="font-size:22px;width:22px;text-align:center">⋮</b>'
  };
  function nut(hinh, chu) { return '<div class="ve-nut">' + hinh + '<span>' + chu + '</span></div>'; }
  function buoc(n, t, p, h) { return '<section class="buoc"><b>' + n + '</b><div><h2>' + t + '</h2>' + (p ? '<p>' + p + '</p>' : '') + (h || '') + '</div></section>'; }

  function veVao(trang) {
    $('#thanhDuoi').classList.add('an');
    if (LA_APP || trang === 'dang-nhap' || !(LA_IOS || LA_ANDROID)) return veDangNhap();
    window.scrollTo(0, 0);
    nd.innerHTML = '<div class="vao">' + LOGO + '<h1>Anh/chị đang dùng điện thoại nào?</h1><p class="dan">Cài một lần, từ sau bấm vào biểu tượng trên màn hình là xem được kết quả của con.</p>' +
      '<div class="chon-may"><a href="#/cai/iphone"' + (LA_IOS ? ' data-goi' : '') + '><span>iPhone<small>Điện thoại của Apple</small></span></a>' +
      '<a href="#/cai/android"' + (LA_ANDROID ? ' data-goi' : '') + '><span>Android<small>Samsung, Oppo, Xiaomi, Vivo và các máy khác</small></span></a></div>' +
      '<p class="giua"><a href="#/dang-nhap">Không cài, xem luôn trên trình duyệt</a></p></div>';
  }
  function veCai(may) {
    $('#thanhDuoi').classList.add('an'); window.scrollTo(0, 0);
    var ios = may !== 'android', tb = ios ? 'Safari' : 'Chrome', h = '<div class="vao">' + LOGO + '<h1>Cài trên ' + (ios ? 'iPhone' : 'Android') + '</h1><p class="dan">Làm lần lượt từng bước, khoảng 1 phút.</p>';
    if (TRONG_ZALO) h += '<div class="luu-y">Anh/chị đang mở trong Zalo nên chưa cài được. Làm bước 1 trước nhé.</div>';
    h += buoc(1, 'Mở trang này bằng ' + tb, 'Nếu bấm link từ Zalo: bấm dấu ba chấm ở góc trên, chọn mở bằng trình duyệt. Hoặc chép link rồi dán vào ' + tb + '.', '<p><button class="nut nho vang" id="chepLink">Chép link</button></p>');
    if (ios) h += buoc(2, 'Bấm nút Chia sẻ', 'Hình ô vuông có mũi tên lên. Không thấy thì bấm dấu ••• cạnh thanh địa chỉ trước, rồi chọn Chia sẻ.', nut(BT.chiaSe, 'Chia sẻ')) +
      buoc(3, 'Kéo xuống, chọn “Thêm vào MH chính”', 'Máy để tiếng Anh thì là “Add to Home Screen”.', nut(BT.them, 'Thêm vào MH chính')) +
      buoc(4, 'Bấm “Thêm” ở góc trên bên phải', 'Nếu có dòng “Mở dưới dạng ứng dụng web” thì để bật.');
    else h += '<p id="caiNgay" class="' + (moiCai ? '' : 'an') + '"><button class="nut chinh" style="width:100%">Cài ngay</button></p>' +
      buoc(2, 'Bấm dấu ba chấm ở góc trên bên phải', '', nut(BT.doc, 'Menu của Chrome')) +
      buoc(3, 'Chọn “Thêm vào màn hình chính”', 'Có máy ghi là “Cài đặt ứng dụng”.', nut(BT.them, 'Thêm vào màn hình chính')) +
      buoc(4, 'Bấm “Cài đặt” hoặc “Thêm”', '');
    h += buoc(5, 'Mở biểu tượng “Mr Thinh PH” và đăng nhập', 'Biểu tượng nằm trên màn hình điện thoại. Chỉ cần đăng nhập một lần.', '<img src="/phu-huynh/app/icon-192.png" alt="Biểu tượng Mr Thinh PH" width="64" height="64" style="display:block;margin-top:10px;border-radius:15px">') +
      '<p class="giua"><a href="#/cai/' + (ios ? 'android' : 'iphone') + '">Tôi dùng ' + (ios ? 'Android' : 'iPhone') + '</a></p><p class="giua"><a href="#/dang-nhap">Không cài, xem luôn trên trình duyệt</a></p></div>';
    nd.innerHTML = h;
    $('#chepLink').onclick = function () { MT.chep(location.origin + '/phu-huynh/'); };
    var c = $('#caiNgay'); if (c) c.onclick = function () { if (moiCai) { moiCai.prompt(); moiCai = null; c.classList.add('an'); } };
  }
  function veDangNhap() {
    $('#thanhDuoi').classList.add('an'); window.scrollTo(0, 0);
    nd.innerHTML = '<div class="vao">' + LOGO + '<div class="ph-the" style="box-shadow:5px 5px 0 var(--vien);padding:20px 18px"><h1>Phụ huynh đăng nhập</h1>' +
      '<form id="fDn" style="display:flex;flex-direction:column;gap:14px;margin-top:16px">' +
      '<label class="nhan-o">Tên của con, viết liền, không dấu<input class="o-nhap" style="font-size:17px" id="dnTen" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Ví dụ: vanan" required></label>' +
      '<label class="nhan-o">Ngày tháng năm sinh của con<input class="o-nhap" style="font-size:17px" id="dnMk" type="text" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="Ví dụ: 05032012" required></label>' +
      '<div id="dnLoi" class="loi-hop an" role="alert"></div><button class="nut chinh" id="dnNut">Đăng nhập</button>' +
      '<p class="nhan-nho" style="text-align:center">Không vào được thì nhắn thầy Thịnh nhé.</p></form></div><p class="giua"><a href="/">Tôi là học sinh</a></p></div>';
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

  // ---------- điều hướng ----------
  async function dieuHuong(yen) {
    yen = yen === true;
    var phan = location.hash.replace(/^#\/?/, '').split('/');
    if (phan[0] === 'cai') return veCai(phan[1]);
    if (!MT.phien(VAI)) return veVao(phan[0]);
    if (phan[0] === 'sap-co') { location.replace('#/' + (phan[1] || '')); return; } // link cũ
    $('#thanhDuoi').classList.remove('an'); if (!yen) { window.scrollTo(0, 0); nd.innerHTML = '<p class="dang-tai">Đang tải...</p>'; }
    try {
      duLieu = await MT.goi('phTrangChu', {}, VAI);
      var thangXem = MT.homNay().slice(0, 7);
      if (!phan[0] && trongThang(duLieu)) { // đầu tháng chưa học buổi nào: hiện tháng gần nhất có dữ liệu
        var truoc = thangTruoc(thangXem), dt = await MT.goi('phTrangChu', { thang: truoc }, VAI);
        if (!trongThang(dt)) { duLieu = dt; thangXem = truoc; }
      }
      var tab = { lich: 'lich', 'bao-cao': 'bao-cao', 'hoc-phi': 'hoc-phi' }[phan[0]] || 'tong-quan';
      if (tab === 'hoc-phi') veHocPhi();
      else if (tab === 'lich') await veLich(/^\d{4}-\d{2}$/.test(phan[1] || '') ? phan[1] : '');
      else if (tab === 'bao-cao') await veBaoCao(/^\d{4}-\d{2}$/.test(phan[1] || '') ? phan[1] : '');
      else veTongQuan(thangXem);
      veThanhDuoi(tab);
    } catch (e) {
      if (e.hetPhien) return veVao('dang-nhap');
      nd.innerHTML = '<div class="loi-hop">' + esc(e.message) + '</div><p><button class="nut" onclick="location.reload()">Thử lại</button></p>';
    }
  }
  window.addEventListener('hashchange', function () { dieuHuong(); });
  window.addEventListener('mt-moi', function () { if (MT.phien(VAI)) dieuHuong(true); });

  function dauTrang(tieuDe, phu) {
    return '<div class="ph-dau"><div><p class="nhan-nho">' + esc(duLieu.ten || 'Phụ huynh') + '</p><h1>' + esc(tieuDe) + '</h1></div><button class="nut nho" id="thoat">Đăng xuất</button></div>';
  }
  function dauCon(tieuDe, phu) { // trang con: nút ‹ về Tổng quan
    return '<div class="ph-dau"><div style="display:flex;align-items:center;gap:10px"><a class="nut-ve" href="#/" aria-label="Quay về Tổng quan"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
      '<div>' + (phu ? '<p class="nhan-nho">' + esc(phu) + '</p>' : '') + '<h1>' + esc(tieuDe) + '</h1></div></div></div>';
  }
  function ganThoat() { var b = $('#thoat'); if (b) b.onclick = function () { MT.thoat(VAI); duLieu = null; location.hash = '#/dang-nhap'; }; }
  function tenCon() { return (duLieu.con || []).map(function (c) { return c.ten; }).join(', '); }

  // ---------- Tổng quan ----------
  function trongThang(d) { return (d.con || []).every(function (c) { return c.ket_qua.every(function (k) { return !k.bai.length && !(k.chuyen_can || {}).tong && (k.kt || {}).tb == null && k.btvn_nk == null; }); }); }
  function veTongQuan(thangXem) {
    var thang = Number(thangXem.slice(5, 7)), h = dauTrang('Tổng quan');
    if (!duLieu.con.length) h += '<div class="ph-the">Chưa có học sinh nào gắn với số điện thoại này. Phụ huynh nhắn thầy Thịnh nhé.</div>';
    duLieu.con.forEach(function (c) {
      c.ket_qua.forEach(function (k) {
        var chua = k.bai.filter(function (b) { return !b.da_lam; }), kt = k.kt || {}, cc = k.chuyen_can || {};
        var bt = k.btvn_nk != null ? { v: k.btvn_nk, lop: k.btvn_nk_lop } : { v: k.tb, lop: k.tb_lop }; // ưu tiên % BTVN trong nhật ký, như báo cáo tháng
        h += '<section class="ph-the"><h2>Điểm của ' + esc(c.ten) + ', tháng ' + thang + '</h2><p class="nhan-nho" style="margin:-6px 0 10px">Lớp ' + esc(k.ten) + '</p>' +
          '<div class="vong"><div><p class="nhan-nho">Bài tập về nhà</p>' + vong(bt.v, bt.lop, 100, '#1F9E6A', bt.v + '%') + soSanh(bt.v, bt.lop) + '</div>' +
          '<div><p class="nhan-nho">Kiểm tra tại lớp</p>' + vong(kt.tb, kt.tb_lop, 10, '#4A2A7A', so10(kt.tb)) + soSanh(kt.tb, kt.tb_lop) + '</div></div>' +
          '<p class="nhan-nho" style="margin-top:8px">' + (k.so_bai ? 'Đã làm ' + k.da_lam + '/' + k.so_bai + ' bài trên web. ' : '') + 'Vạch đen trên vòng là mức trung bình cả lớp. Điểm kiểm tra tính trên thang 10.</p>' +
          '<a class="di-hoc" href="#/lich"><div><p class="nhan-nho">Đi học</p><p class="so-to" style="font-size:22px">' + (cc.tong ? cc.co_mat + '/' + cc.tong + ' <small>buổi</small>' : '–') + '</p>' +
          (cc.muon ? '<p class="nhan-nho">Đi muộn ' + cc.muon + ' lần</p>' : '') + '</div>' +
          '<div class="o-buoi">' + (cc.buoi || []).map(function (b) { return '<span title="' + esc(MT.ngayNgan(b.ngay) + ': ' + b.diem_danh) + '" style="background:' + MAU_DD[loaiDd(b.diem_danh)] + '">' + Number(String(b.ngay).slice(8, 10)) + '</span>'; }).join('') +
          (cc.tong ? '' : '<span class="nhan-nho" style="border:0;background:none;width:auto">Chưa điểm danh buổi nào</span>') + '</div><b class="mui" aria-hidden="true">›</b></a>' +
          (chua.length ? '<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--do-nen)"><p style="margin:0;font-weight:800;color:var(--do-chu)">Cần chú ý: còn ' + chua.length + ' bài chưa làm</p>' +
            chua.slice(0, 4).map(function (b) { return '<p style="margin:4px 0 0;font-size:13px;font-weight:700;color:var(--do-chu)">' + esc(b.ten_bai) + ', buổi ' + esc(MT.ngayNgan(b.ngay_buoi)) + '</p>'; }).join('') + '</div>' : '') +
          '</section>';
      });
    });
    nd.innerHTML = h; ganThoat();
  }

  // ---------- Lịch học ----------
  function tachNoiDung(s) { // "Bài học: ...", "BTVN n: ...", các dòng khác
    var o = { bai_hoc: '', btvn: {}, khac: [] };
    String(s || '').split('\n').forEach(function (d) {
      var t = d.trim(); if (!t) return;
      var m = t.match(/^Bài học\s*:\s*(.*)$/i); if (m) { o.bai_hoc = m[1]; return; }
      m = t.match(/^BTVN\s*(\d)\s*:\s*(.*)$/i); if (m) { o.btvn[m[1]] = m[2]; o.khac.push(t); return; }
      o.khac.push(t);
    });
    o.co_them = o.khac.some(function (t) { return !/^BTVN\s*\d?\s*:\s*(chưa có)?$/i.test(t); });
    return o;
  }
  function chuBtvn(x, b) {
    var v = x.tt || '';
    if (/Đủ/.test(v)) return ['Đủ', 'var(--xanh)'];
    if (/Nộp bù/.test(v)) return ['Nộp bù' + (b.ngay_nop_bu ? ' ' + MT.ngayNgan(b.ngay_nop_bu) : ''), 'var(--phu)'];
    if (/Thiếu/.test(v)) return ['Thiếu', 'var(--do)'];
    if (/Chưa làm/.test(v)) return ['Chưa làm', 'var(--do)'];
    return ['Chưa chấm', 'var(--phu)'];
  }
  function diemKt(s) { s = String(s || '').trim(); if (!s) return ''; if (s.indexOf('=') >= 0) s = s.split('=').pop(); return s.replace(/đ\s*$/i, '').trim(); }

  async function veLich(thang) {
    var hom = MT.homNay(), tuChon = !thang; thang = thang || hom.slice(0, 7);
    var d = await MT.goi('phLichHoc', { thang: thang }, VAI);
    var coBuoi = function (x) { return (x.con || []).some(function (c) { return (c.lop || []).some(function (l) { return l.buoi.length; }); }); };
    if (tuChon && !coBuoi(d)) { // tháng này chưa có buổi nào: mở tháng trước nếu có
      var dt = await MT.goi('phLichHoc', { thang: thangTruoc(thang) }, VAI);
      if (coBuoi(dt)) { d = dt; thang = thangTruoc(thang); }
    }
    var h = dauCon('Lịch học', tenCon());
    var nut = '<div class="lich-dau"><a class="nut-thang" href="#/lich/' + thangTruoc(thang) + '" aria-label="Tháng trước">‹</a><b>' + thangChu(thang) + '/' + thang.slice(0, 4) + '</b>' +
      (thang < hom.slice(0, 7) ? '<a class="nut-thang" href="#/lich/' + thangSau(thang) + '" aria-label="Tháng sau">›</a>' : '<span class="nut-thang tat" aria-hidden="true">›</span>') + '</div>';
    var phan = [];
    (d.con || []).forEach(function (c) { (c.lop || []).forEach(function (l) { phan.push({ c: c, l: l }); }); });
    if (!phan.length) { nd.innerHTML = h + '<div class="ph-the">Chưa có lớp học nào.</div>'; return; }
    phan.forEach(function (p, i) {
      var khoa = p.c.ma_hs + '|' + p.l.ma_lop, theoNgay = {};
      p.l.buoi.forEach(function (b) { theoNgay[b.ngay] = b; });
      var chon = theoNgay[chonBuoi[khoa]] ? chonBuoi[khoa] : (p.l.buoi[0] ? p.l.buoi[0].ngay : '');
      chonBuoi[khoa] = chon;
      var y = Number(thang.slice(0, 4)), m = Number(thang.slice(5, 7)), soNgay = new Date(y, m, 0).getDate(), dau = (new Date(y, m - 1, 1).getDay() + 6) % 7;
      var o = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (t) { return '<span class="lich-thu">' + t + '</span>'; }).join('');
      for (var k = 0; k < dau; k++) o += '<span></span>';
      for (var n = 1; n <= soNgay; n++) {
        var ngay = thang + '-' + String(n).padStart(2, '0'), b = theoNgay[ngay];
        if (!b) { o += '<span class="lich-ngay' + (ngay === hom ? ' hom-nay' : '') + '">' + n + '</span>'; continue; }
        var l2 = loaiDd(b.diem_danh);
        o += '<button type="button" class="lich-buoi l-' + l2 + (ngay === chon ? ' dang-chon' : '') + '" data-khoa="' + esc(khoa) + '" data-ngay="' + ngay + '" aria-label="Buổi ' + n + '/' + m + ', ' + esc(chuDd(b)) + '" aria-pressed="' + (ngay === chon) + '">' + n + '</button>';
      }
      h += '<section class="ph-the" style="box-shadow:3px 3px 0 var(--vien)">' + (phan.length > 1 || i === 0 ? '<h2>' + esc(p.c.ten) + ', lớp ' + esc(p.l.ten) + '</h2>' : '') + nut +
        '<div class="lich">' + o + '</div>' +
        '<div class="chu-giai"><span><i style="background:#7ED3B2"></i>Có mặt</span><span><i style="background:#FFC93C"></i>Đi muộn</span><span><i style="background:#E5484D"></i>Nghỉ</span><span><i style="background:#fff;border-style:dashed"></i>Chưa có điểm</span></div>' +
        (p.l.buoi.length ? '' : '<p class="nhan-nho" style="margin-top:8px">Tháng này chưa có buổi học nào được ghi.</p>') + '</section>' +
        (chon ? veChiTiet(theoNgay[chon]) : '');
    });
    nd.innerHTML = h;
    nd.querySelectorAll('.lich-buoi').forEach(function (bt) {
      bt.onclick = function () { chonBuoi[bt.dataset.khoa] = bt.dataset.ngay; veLich(thang).then(function () { var ct = nd.querySelector('.ct-buoi[data-ngay="' + bt.dataset.ngay + '"]'); if (ct && ct.getBoundingClientRect().top > innerHeight - 120) ct.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); };
    });
  }
  function veChiTiet(b) {
    var t = tachNoiDung(b.noi_dung), kt = diemKt(b.kt_dau_gio);
    var yt = b.y_thuc || '', mauYt = !yt ? 'var(--phu)' : (/tốt|chăm|hăng|tích cực|giỏi/i.test(yt) ? 'var(--xanh)' : 'var(--cam-dam)');
    var bt = (b.btvn || []).map(function (x) {
      var ch = chuBtvn(x, b), ten = t.btvn[x.so] ? 'BTVN ' + x.so + ': ' + t.btvn[x.so] : 'Bài về nhà ' + x.so;
      return '<div class="ct-bai"><span>' + esc(ten.length > 90 ? ten.slice(0, 88) + '…' : ten) + '</span><b style="color:' + ch[1] + '">' + esc(ch[0]) + '</b></div>';
    }).join('');
    return '<section class="ph-the ct-buoi" data-ngay="' + esc(b.ngay) + '" aria-label="Chi tiết buổi">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><p class="nhan-nho">' + esc(MT.THU[new Date(b.ngay + 'T12:00:00').getDay()]) + (b.so_buoi ? ', buổi số ' + esc(b.so_buoi) : '') + '</p>' +
      '<p class="so-to" style="font-size:17px;color:var(--tim)">Buổi ' + esc(MT.ngayNgan(b.ngay)) + '</p></div>' + chipDd(b) + '</div>' +
      (t.bai_hoc ? '<p style="margin:6px 0 0;font-size:13px;font-weight:700;color:var(--phu-2)">' + esc(t.bai_hoc) + '</p>' : '') +
      '<div class="ct-so"><div style="background:var(--vang-nen)"><p class="nhan-nho" style="color:#5C4200">Bài về nhà</p><p class="so-to" style="font-size:20px">' + (b.pt_btvn != null ? b.pt_btvn + '%' : (b.btvn.length ? 'Chưa chấm' : 'Không có')) + '</p></div>' +
      '<div style="background:var(--tim-nen)"><p class="nhan-nho" style="color:#3A1F63">Kiểm tra đầu giờ</p><p class="so-to" style="font-size:20px;color:#3A1F63">' + (kt ? esc(kt) : 'Không có') + '</p></div></div>' +
      (bt ? '<div style="display:flex;flex-direction:column;gap:5px;margin-top:10px">' + bt + '</div>' : '') +
      '<div class="ct-dong"><span class="nhan-nho" style="font-size:12.5px">Ý thức trong lớp</span><b style="color:' + mauYt + '">' + esc(yt || 'Chưa có') + '</b></div>' +
      '<div class="ct-nx"><p class="nhan-nho">Thầy nhận xét</p><p>' + (b.nhan_xet ? dongChu(b.nhan_xet) : 'Thầy chưa có nhận xét cho buổi này.') + '</p></div>' +
      (t.co_them ? '<details class="ct-nd"><summary>Nội dung buổi học</summary><div>' + t.khac.map(function (x) { return '<p>' + coLink(x) + '</p>'; }).join('') + '</div></details>' : '') +
      '</section>';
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
  async function veBaoCao(thang) {
    var d = await MT.goi('phBaoCao', {}, VAI), xem = daXem();
    var ds = [];
    (d.con || []).forEach(function (c) { (c.bao_cao || []).forEach(function (b) { ds.push({ c: c, b: b, khoa: khoaBc(c.ma_hs, b) }); }); });
    var h = dauCon('Báo cáo tháng', tenCon());
    if (!ds.length) { nd.innerHTML = h + '<div class="ph-the"><p style="margin:0;font-weight:800">Thầy chưa gửi báo cáo tháng nào.</p><p class="nhan-nho" style="margin-top:6px">Mỗi tháng thầy gửi một báo cáo. Chi tiết từng buổi luôn có ở mục Lịch học.</p></div>'; return; }
    var cacThang = ds.map(function (x) { return x.b.thang; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).sort().reverse();
    if (cacThang.indexOf(thang) < 0) thang = cacThang[0];
    h += '<div class="chip-thang">' + cacThang.map(function (t) { return '<a href="#/bao-cao/' + t + '"' + (t === thang ? ' aria-current="page"' : '') + '>' + thangChu(t) + (cacThang.some(function (u) { return u.slice(0, 4) !== t.slice(0, 4); }) ? '/' + t.slice(2, 4) : '') + '</a>'; }).join('') + '</div>';
    var hien = ds.filter(function (x) { return x.b.thang === thang; });
    hien.forEach(function (x, i) {
      var r = x.b, s = baSo(r), moi = xem.indexOf(x.khoa) < 0;
      h += '<section class="ph-the" style="box-shadow:3px 3px 0 var(--vien)"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div>' +
        '<p class="so-to" style="font-size:16px;color:var(--tim)">Báo cáo ' + thangChu(r.thang).toLowerCase() + '</p>' +
        '<p class="nhan-nho" style="margin-top:2px">' + esc(x.c.ten) + ', lớp ' + esc(r.ten_lop) + '</p>' +
        '<p class="nhan-nho" style="margin-top:2px">' + [s.den ? 'Tính đến buổi ' + MT.ngayNgan(s.den) : '', r.ngay_gui ? 'thầy gửi ngày ' + MT.ngayNgan(String(r.ngay_gui).slice(0, 10)) : ''].filter(Boolean).join(', ').replace(/^t/, 'T') + '</p></div>' +
        (moi ? '<span class="vien-tron" style="background:var(--bac-ha);border:1.5px solid var(--vien)">Mới</span>' : '') + '</div>' +
        '<div class="bc-ba"><div style="background:var(--vang-nen)"><b>' + esc(s.btvn) + '</b><span style="color:#5C4200">Bài về nhà</span></div>' +
        '<div style="background:var(--tim-nen)"><b style="color:#3A1F63">' + esc(s.kt) + '</b><span style="color:#3A1F63">Kiểm tra</span></div>' +
        '<div style="background:var(--xanh-nen)"><b style="color:var(--xanh-chu)">' + esc(s.di_hoc) + '</b><span style="color:var(--xanh-chu)">Đi học</span></div></div></section>' +
        '<div class="bc-muc">' +
        (r.diem_sang ? '<div style="border-left-color:var(--bac-ha)"><p class="nhan-nho" style="color:#1F7A55">Điểm sáng</p><p>' + dongChu(r.diem_sang) + '</p></div>' : '') +
        (r.can_co ? '<div style="border-left-color:var(--cam)"><p class="nhan-nho" style="color:#C2410C">Cần cố thêm</p><p>' + dongChu(r.can_co) + '</p></div>' : '') +
        (r.loi_nhan ? '<div style="border-left-color:var(--tim)"><p class="nhan-nho" style="color:var(--tim)">Lời nhắn của thầy</p><p>' + dongChu(r.loi_nhan) + '</p></div>' : '') + '</div>' +
        '<div class="bc-nut"><button type="button" class="nut chinh" data-pdf="' + ds.indexOf(x) + '">Tải PDF</button><a class="nut" href="#/lich/' + esc(r.thang) + '">Xem từng buổi</a></div>' +
        (i < hien.length - 1 ? '<hr class="ngan">' : '');
    });
    h += '<p class="nhan-nho" style="margin-top:12px;text-align:center">Mỗi tháng thầy gửi một báo cáo. Chi tiết từng buổi luôn có ở mục Lịch học.</p>';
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
    var ck = duLieu.chuyen_khoan || {}, h = dauCon('Học phí', tenCon()), coHp = false;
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
    nd.innerHTML = h;
    nd.querySelectorAll('[data-chep]').forEach(function (b) { b.onclick = function () { MT.chep(b.dataset.chep); b.textContent = 'Đã chép'; }; });
  }

  dieuHuong();
})();
