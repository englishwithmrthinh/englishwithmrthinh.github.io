// Web giáo viên: tổng quan các lớp, bảng từng em, giao bài mới, kho bài tập.
(function () {
  var $ = function (s, g) { return (g || document).querySelector(s); };
  var esc = MT.esc, VAI = 'gv';
  var nd = $('#noiDung'), ben = $('#ben'), gv = $('#gv');
  var duLieu = null; // lớp, học sinh, nhãn

  function datTab(t) { document.querySelectorAll('#menuGv a').forEach(function (a) { if (a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  function loiVe(e) {
    if (e.hetPhien) { location.hash = '#/dang-nhap'; return; }
    nd.innerHTML = '<div class="loi-hop">' + esc(e.message) + '</div><p><button class="nut" onclick="location.reload()">Thử lại</button></p>';
  }
  async function taiDuLieu(moi) { if (!duLieu || moi) duLieu = await MT.goi('gvDuLieu', {}, VAI); return duLieu; }
  function tenLop(ma) { var l = (duLieu ? duLieu.lop : []).filter(function (x) { return x.ma_lop === ma; })[0]; return l ? l.ten : ma; }

  async function dieuHuong(yen) {
    yen = yen === true;
    var phan = location.hash.replace(/^#\/?/, '').split('/');
    if (!MT.phien(VAI) && phan[0] !== 'dang-nhap') { location.hash = '#/dang-nhap'; return; }
    if (!yen) window.scrollTo(0, 0);
    if (phan[0] === 'dang-nhap') { ben.classList.add('an'); gv.classList.add('dn'); return veDangNhap(); }
    ben.classList.remove('an'); gv.classList.remove('dn');
    if (!yen) nd.innerHTML = '<p class="dang-tai">Đang tải...</p>';
    try {
      if (!phan[0] || phan[0] === 'tong-quan') { datTab('tong-quan'); return await veTongQuan(); }
      if (phan[0] === 'lop') { datTab('tong-quan'); return await veBangLop(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'giao-bai') { datTab('giao-bai'); return await veGiaoBai(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'kho') { datTab('kho'); return await veKho(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'nhat-ky') { datTab('nhat-ky'); return await veNhatKy(decodeURIComponent(phan[1] || ''), decodeURIComponent(phan[2] || '')); }
      if (phan[0] === 'kiem-tra') { datTab('kiem-tra'); return await veKiemTra(decodeURIComponent(phan[1] || ''), decodeURIComponent(phan[2] || '')); }
      if (phan[0] === 'bao-cao') { datTab('bao-cao'); return await veBaoCao(decodeURIComponent(phan[1] || ''), decodeURIComponent(phan[2] || '')); }
      if (phan[0] === 'cau-sai') { datTab('cau-sai'); return await veCauSai(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'hoc-phi') { datTab('hoc-phi'); return await veHocPhi(phan[1] || ''); }
      if (phan[0] === 'cai-dat') { datTab('cai-dat'); return await veCaiDat(); }
      if (phan[0] === 'lop-hs') { datTab('lop-hs'); return await veLopHs(decodeURIComponent(phan[1] || '')); }
      if (phan[0] === 'sap-co') { datTab(phan[1]); return veSapCo(); }
      location.hash = '#/tong-quan';
    } catch (e) { loiVe(e); }
  }
  window.addEventListener('hashchange', function () { dieuHuong(); });
  // Bản mới về: vẽ lại tại chỗ, trừ màn Giao bài (đang soạn thì không xoá)
  window.addEventListener('mt-moi', function () {
    var p0 = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (p0 === 'giao-bai' || p0 === 'dang-nhap' || p0 === 'sap-co' || p0 === 'lop-hs' || p0 === 'nhat-ky' || p0 === 'cai-dat' || p0 === 'kiem-tra' || p0 === 'bao-cao' || p0 === 'cau-sai' || !MT.phien(VAI)) return;
    if (document.querySelector('.hop-mo, [role=dialog]')) return; // đang mở hộp thoại
    duLieu = null; dieuHuong(true);
  });
  $('#thoatGv').onclick = function () { MT.thoat(VAI); duLieu = null; location.hash = '#/dang-nhap'; };

  // ---------- Đăng nhập ----------
  function veDangNhap() {
    nd.innerHTML = '<div style="min-height:80vh;display:flex;align-items:center;justify-content:center"><form id="fDn" class="the" style="width:100%;max-width:380px;box-shadow:6px 6px 0 var(--vien);display:flex;flex-direction:column;gap:12px">' +
      '<p class="logo-gv" style="color:var(--tim)">Mr Thinh<span>.</span></p><h1 style="font-size:22px;color:var(--tim)">Trang giáo viên</h1>' +
      '<label class="nhan-o">Mật khẩu<input class="o-nhap" id="dnMk" type="password" autocomplete="current-password" required></label>' +
      '<div id="dnLoi" class="loi-hop an"></div><button class="nut chinh" id="dnNut">Vào</button></form></div>';
    $('#fDn').onsubmit = async function (ev) {
      ev.preventDefault(); var nut = $('#dnNut'); nut.disabled = true; $('#dnLoi').classList.add('an');
      try { var r = await MT.goi('dangNhap', { vai: 'gv', mat_khau: $('#dnMk').value }); MT.luu('gv', r.token, r.ten); MT.moiKho('gv', r.kem); duLieu = null; location.hash = '#/tong-quan'; }
      catch (e) { $('#dnLoi').textContent = e.message; $('#dnLoi').classList.remove('an'); nut.disabled = false; }
    };
  }

  // ---------- Tổng quan ----------
  async function veTongQuan() {
    var r = await MT.goi('gvTongQuan', {}, VAI), hn = MT.homNay();
    var h = '<div class="dau-gv"><div><p class="nhan-nho" style="color:var(--cam-dam)">' + esc(MT.ngayCoThu(hn)) + '</p><h1>Chào thầy Thịnh</h1></div>' +
      '<a class="nut chinh" href="#/giao-bai">+ Giao bài mới</a></div>';
    h += '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:9px"><h2 style="font-size:17px">Các lớp của thầy</h2><span class="nhan-nho goi-y-gv">' + r.lop.length + ' lớp, bấm vào lớp để xem từng em</span></div><div class="luoi-lop">';
    r.lop.forEach(function (l) {
      if (l.chua_mo) {
        h += '<div class="o-lop-gv mo"><span class="vien-tron vt-den">' + esc(l.lich) + '</span><p style="margin:8px 0 0;font-family:Unbounded,sans-serif;font-weight:700;font-size:16px">' + esc(l.ten) + '</p><p class="nhan-nho" style="margin-top:10px">Chưa có học sinh</p></div>';
        return;
      }
      var tong = l.si_so || 1, pc = function (n) { return Math.round(n / tong * 100) + '%'; };
      var chua = l.chua_lam.length;
      h += '<a class="o-lop-gv" href="#/lop/' + encodeURIComponent(l.ma_lop) + '" style="text-decoration:none;color:inherit"><span class="vien-tron vt-den">' + esc(l.lich) + '</span>' +
        '<p style="margin:8px 0 0;font-family:Unbounded,sans-serif;font-weight:700;font-size:16px">' + esc(l.ten) + '</p>' +
        (l.buoi ? '<p class="nhan-nho" style="margin-top:10px">Bài buổi ' + esc(MT.ngayNgan(l.buoi)) + ', đã làm đủ</p><p style="margin:0"><span class="so-to" style="font-size:24px">' + l.du + '</span><b style="color:var(--phu-2)">/' + l.si_so + ' em</b></p>' +
          '<div class="thanh-3"><span style="width:' + pc(l.du) + ';background:var(--xanh)"></span><span style="width:' + pc(l.dang) + ';background:var(--vang)"></span><span style="width:' + pc(chua) + ';background:#E5484D"></span></div>'
          : '<p class="nhan-nho" style="margin-top:10px">Chưa giao bài nào</p>') +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:9px">' + (chua ? '<span class="vien-tron vt-do">' + chua + ' em chưa làm</span>' : '') +
        '<span class="vien-tron" style="background:#fff;border:1.5px solid var(--vien)">Điểm TB tháng ' + (l.tb_thang == null ? '–' : l.tb_thang + '%') + '</span></div></a>';
    });
    h += '</div>';
    var nhac = r.lop.filter(function (l) { return l.chua_lam.length; });
    h += '<section class="the" style="margin-top:14px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:6px"><h2 style="font-size:17px;color:var(--tim)">Em chưa làm bài, cả các lớp</h2><span class="nhan-nho">Bấm × để bỏ bài cho em đó</span></div>';
    if (!nhac.length) h += '<p style="margin:10px 0 0;padding:10px 12px;border-radius:14px;background:var(--xanh-nen);color:var(--xanh-chu);font-weight:800">Không còn em nào cần nhắc.</p>';
    else h += '<ul style="margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px">' + nhac.map(function (l) {
      return '<li style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:9px 12px;border-radius:16px;background:var(--kem)"><span style="flex:0 0 160px;font-weight:800">' + esc(l.ten) + '<span class="nhan-nho" style="display:block">Bài buổi ' + esc(MT.ngayNgan(l.buoi)) + '</span></span>' +
        '<span style="flex:1 1 240px;display:flex;flex-wrap:wrap;gap:5px">' + l.chua_lam.map(function (e) {
          return '<span class="chip-em">' + esc(e.ten) + '<button type="button" data-bo="' + esc(JSON.stringify({ ma_hs: e.ma_hs, ma_giao: e.ma_giao })) + '" aria-label="Bỏ bài cho ' + esc(e.ten) + '" title="Bỏ bài này cho em">×</button></span>';
        }).join('') + '</span><button class="nut nho vang" data-chep="' + esc(l.chua_lam.map(function (e) { return e.ho_ten; }).join(', ')) + '">Chép tên gửi Zalo</button></li>';
    }).join('') + '</ul>';
    h += '</section>';
    nd.innerHTML = h;
    nd.querySelectorAll('[data-chep]').forEach(function (b) { b.onclick = function () { MT.chep('Các em chưa làm bài: ' + b.dataset.chep + '. Các em làm bài trên web nhé!'); }; });
    nd.querySelectorAll('[data-bo]').forEach(function (b) {
      b.onclick = async function () {
        var d = JSON.parse(b.dataset.bo); b.disabled = true;
        try { for (var i = 0; i < d.ma_giao.length; i++) await MT.goi('gvBoBai', { ma_giao: d.ma_giao[i], ma_hs: d.ma_hs }, VAI); b.closest('.chip-em').remove(); MT.thongBao('Đã bỏ bài cho em', 'tot'); }
        catch (e) { b.disabled = false; MT.thongBao(e.message, 'xau'); }
      };
    });
  }

  // ---------- Bảng từng em của một lớp ----------
  var MAU_MUON = 'background:#FFE2D1;color:#8A3200', MO_RONG_BANG = {};
  function lucChu(s) { // '2026-12-10T18:00:00' -> 'T5 10/12, 18:00'
    s = String(s || ''); if (!s) return '';
    return MT.ngayCoThu(s.slice(0, 10)) + (s.length > 11 ? ', ' + s.slice(11, 16) : '');
  }
  function thoiLuong(giay) { giay = Math.round(giay); return giay < 60 ? giay + ' giây' : Math.round(giay / 60) + ' phút'; }
  function oHan(o) { // nhãn đúng hạn / muộn + lúc nộp lần đầu
    var nhan = '';
    if (o.dung_han === true) nhan = '<span class="vien-tron vt-xanh" style="font-size:11px">Đúng hạn</span>';
    else if (o.dung_han === false) nhan = '<span class="vien-tron" style="font-size:11px;' + MAU_MUON + '">' + (o.muon_ngay > 0 ? 'Muộn ' + o.muon_ngay + ' ngày' : 'Muộn, nộp sau giờ học') + '</span>';
    var luc = o.nop_luc ? '<span style="display:block;font-size:12px;font-weight:700;margin-top:3px">Nộp ' + esc(lucChu(o.nop_luc)) + '</span>' : '';
    return nhan + luc;
  }
  async function veBangLop(ma, giuSua) {
    await taiDuLieu();
    var r = await MT.goi('gvBangLop', { ma_lop: ma }, VAI);
    var h = '<p style="margin:0 0 6px"><a href="#/tong-quan" style="font-weight:800">← Tất cả các lớp</a></p><div class="dau-gv"><h1>' + esc(tenLop(ma)) + '</h1>' +
      '<div style="display:flex;gap:6px"><button class="nut" id="cheDoSua" aria-pressed="false">Sửa điểm</button><button class="nut vang" id="chepChua">Chép tên em chưa làm</button><a class="nut chinh" href="#/giao-bai/' + encodeURIComponent(ma) + '">+ Giao bài</a></div></div>';
    if (!r.bai.length) { nd.innerHTML = h + '<p class="the">Lớp này chưa có bài nào.</p>'; return; }
    // Mặc định chỉ hiện bài của 2 ngày học gần nhất; nút nhỏ ở cuối hàng tiêu đề để xem các buổi trước.
    var ngays = [], moRong = !!MO_RONG_BANG[ma];
    r.bai.forEach(function (b) { if (ngays.indexOf(b.ngay_buoi) < 0) ngays.push(b.ngay_buoi); });
    ngays.sort().reverse();
    var coAn = ngays.length > 2;
    if (coAn && !moRong) {
      var giu = ngays.slice(0, 2), chiSo = [];
      r.bai.forEach(function (b, i) { if (giu.indexOf(b.ngay_buoi) >= 0) chiSo.push(i); });
      r = Object.assign({}, r, { bai: chiSo.map(function (i) { return r.bai[i]; }), hang: r.hang.map(function (x) { return Object.assign({}, x, { o: chiSo.map(function (i) { return x.o[i]; }) }); }) });
    }
    var nutMoRong = coAn ? '<th style="vertical-align:middle"><button type="button" class="nut-tron-bang" id="moRongBang" aria-label="' + (moRong ? 'Ẩn bài các buổi trước' : 'Xem bài các buổi trước') + '" title="' + (moRong ? 'Ẩn bài các buổi trước' : 'Xem bài các buổi trước') + '">' + (moRong ? '‹' : '›') + '</button></th>' : '';
    h += '<p class="nhan-nho an" id="goiYSua" style="margin:0 0 8px;color:var(--tim)">Đang sửa: bấm ✎ Sửa ở ô của em để sửa điểm, đánh dấu đã làm, hoặc bỏ bài cho em. Bấm Xong khi sửa xong.</p>';
    h += '<p class="nhan-nho" style="margin:0 0 8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="vien-tron vt-xanh">Đúng hạn</span><span class="vien-tron" style="' + MAU_MUON + '">Nộp muộn</span><span class="vien-tron vt-do">Chưa làm, quá hạn</span>' +
      '<span>Hạn là giờ vào học của buổi hạn nộp' + (r.gio_hoc ? '' : ' (lớp chưa có giờ học nên tính hết ngày hạn)') + '. Ngày giờ ghi trong ô là lúc em nộp lần đầu.</span></p>';
    h += '<div class="the" style="overflow-x:auto"><table class="bang" id="bangLop"><thead><tr><th>Học sinh</th>' + r.bai.map(function (b) { return '<th>' + esc(b.ten_bai) + '<br><span style="font-weight:700">Buổi ' + esc(MT.ngayNgan(b.ngay_buoi)) + '</span>' + (b.han_luc ? '<br><span style="font-weight:700;color:var(--chu)">Hạn ' + esc(lucChu(b.han_luc)) + '</span>' : '<br><span style="font-weight:700">Không có hạn</span>') + '</th>'; }).join('') + nutMoRong + '</tr></thead><tbody>';
    var chuaLam = [];
    r.hang.forEach(function (hs) {
      var coChua = hs.o.some(function (o) { return o.trang_thai === 'chua_lam' || o.trang_thai === 'qua_han'; });
      if (coChua) chuaLam.push(hs.ten);
      var dem = { dung: 0, muon: 0, chua: 0 };
      hs.o.forEach(function (o) { if (o.trang_thai === 'qua_han') dem.chua++; else if (o.trang_thai === 'da_lam') { if (o.dung_han === true) dem.dung++; else if (o.dung_han === false) dem.muon++; } });
      var tomTat = [dem.dung ? dem.dung + ' đúng hạn' : '', dem.muon ? dem.muon + ' muộn' : '', dem.chua ? dem.chua + ' chưa làm' : ''].filter(Boolean).join(', ');
      h += '<tr><td' + (coChua ? ' class="o-mau"' : '') + '>' + esc(hs.ten) + (tomTat ? '<span class="nhan-nho" style="display:block;font-weight:700">' + tomTat + '</span>' : '') + '</td>' + hs.o.map(function (o, i) {
        var b = r.bai[i], k = esc(JSON.stringify({ ma_giao: b.ma_giao, ma_hs: hs.ma_hs }));
        var nutDiem = '<br><button class="nut-chu chi-sua" style="font-size:12px" data-diem="' + esc(JSON.stringify({ ma_giao: b.ma_giao, ma_hs: hs.ma_hs, ten: hs.ten, bai: b.ten_bai, thay: !!o.thay_nhap, pt: o.thay_nhap ? o.phan_tram_cao : null, gc: o.ghi_chu_thay || '', tt: o.trang_thai })) + '">✎ Sửa</button>';
        var nhanLamLai = o.lam_lai ? '<span class="vien-tron" style="font-size:11px;background:var(--tim-nen);color:var(--tim)">' + (o.trang_thai === 'da_lam' ? 'Đã làm lại' : 'Làm lại, hạn ' + esc(lucChu(o.han_em))) + '</span><br>' : '';
        var nhanThay = o.thay_nhap ? '<br><span class="vien-tron vt-xam" style="font-size:10.5px" title="' + esc(o.ghi_chu_thay || '') + '">Thầy sửa' + (o.ghi_chu_thay ? ': ' + esc(o.ghi_chu_thay.slice(0, 24)) : '') + '</span>' : '';
        if (o.trang_thai === 'khong_giao') return '<td style="color:var(--phu)">Không giao</td>';
        if (o.trang_thai === 'da_bo') return '<td><b style="color:var(--phu)">Đã bỏ qua</b><br><button class="nut-chu chi-sua" data-hoan="' + k + '">Hoàn tác</button></td>';
        if (o.trang_thai === 'da_lam' && o.phan_tram_cao == null) return '<td>' + nhanLamLai + oHan(o) + '<b style="color:#1F7A55">Đã làm xong</b>' + nhanThay + (o.ghi_chu ? '<br>' + (/^https?:\/\//.test(o.ghi_chu) ? '<a href="' + esc(o.ghi_chu) + '" target="_blank" rel="noopener" style="font-weight:800">Xem bài nộp</a>' : '<span style="font-size:12px">' + esc(o.ghi_chu) + '</span>') : '') + (o.so_anh ? '<br><button class="nut nho vang" style="min-height:28px;margin-top:3px;font-size:11.5px" data-xemnop="' + esc(b.ma_giao) + '">Xem ' + o.so_anh + ' ảnh</button>' : '') + nutDiem + '</td>';
        if (o.trang_thai === 'da_lam') return '<td>' + nhanLamLai + oHan(o) + '<span style="font-size:12px;font-weight:700">' + (o.luot > 1 || (o.thay_nhap && o.luot) ? 'Điểm cao nhất ' : 'Điểm ') + '</span><b style="color:' + (o.phan_tram_cao >= 80 ? '#1F7A55' : o.phan_tram_cao >= 50 ? '#8A5A00' : '#B42318') + '">' + o.phan_tram_cao + '%</b>' +
          (o.luot > 1 ? '<br><span class="nhan-nho" style="display:inline">Làm ' + o.luot + ' lần, lần đầu được ' + o.phan_tram_dau + '%</span>' : '') +
          (o.luot && o.thoi_gian_giay ? '<br><span class="nhan-nho" style="display:inline">Lần đầu làm mất ' + thoiLuong(o.thoi_gian_giay) + '</span>' : '') + (o.roi_tab != null ? '<br><span class="nhan-nho" style="display:inline;color:' + (o.roi_tab ? '#B42318' : '#1F7A55') + '">' + (o.roi_tab ? 'Rời trang ' + o.roi_tab + ' lần' : 'Không rời trang') + '</span>' : '') + nhanThay + nutDiem + '</td>';
        return '<td class="o-mau">' + nhanLamLai + '<b style="color:#B42318">' + (o.trang_thai === 'qua_han' ? 'Chưa làm, quá hạn' : 'Chưa làm') + '</b>' + nutDiem + '</td>';
      }).join('') + (coAn ? '<td></td>' : '') + '</tr>';
    });
    h += '</tbody></table></div>';
    nd.innerHTML = h;
    nd.querySelectorAll('[data-xemnop]').forEach(function (x) { x.onclick = function () { moBaiNop(x.dataset.xemnop); }; });
    nd.querySelectorAll('[data-diem]').forEach(function (x) { x.onclick = function () { moNhapDiem(JSON.parse(x.dataset.diem), function () { veBangLop(ma, true); }); }; });
    function batSua(on) { $('#bangLop').classList.toggle('dang-sua', on); $('#goiYSua').classList.toggle('an', !on); var n = $('#cheDoSua'); n.setAttribute('aria-pressed', on); n.textContent = on ? 'Xong' : 'Sửa điểm'; n.classList.toggle('chinh', on); }
    $('#cheDoSua').onclick = function () { batSua(!$('#bangLop').classList.contains('dang-sua')); };
    if ($('#moRongBang')) $('#moRongBang').onclick = function () { MO_RONG_BANG[ma] = !moRong; veBangLop(ma, $('#bangLop').classList.contains('dang-sua')); };
    if (giuSua) batSua(true);
    $('#chepChua').onclick = function () { MT.chep(chuaLam.length ? 'Các em chưa làm bài: ' + chuaLam.join(', ') : 'Cả lớp đã làm đủ'); };
    nd.querySelectorAll('[data-bo],[data-hoan]').forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true; var d = JSON.parse(b.dataset.bo || b.dataset.hoan);
        try { await MT.goi(b.dataset.bo ? 'gvBoBai' : 'gvHoanBoBai', d, VAI); await veBangLop(ma, true); } catch (e) { b.disabled = false; MT.thongBao(e.message, 'xau'); }
      };
    });
  }

  // ---------- Giao bài mới ----------
  async function veGiaoBai(maLopChon) {
    var d = await taiDuLieu(true);
    var tt = { lop: maLopChon || (d.lop[0] && d.lop[0].ma_lop) || '', choAi: 'ca_lop', em: [], nhan: d.nhan[0] || '', cach: 'file', file: null, loai: '' };
    var web = (d.web_goc || location.origin).replace(/\/+$/, '');
    nd.innerHTML = '<div class="dau-gv"><h1>Giao bài mới</h1></div><form id="fGiao" class="form-gv" novalidate>' +
      '<div class="the">' +
      '<div id="phanLop"><p class="nhan-o" style="margin-bottom:5px">Giao cho lớp</p><div id="chonLop" style="display:flex;flex-wrap:wrap;gap:6px"></div></div>' +
      '<div><p class="nhan-o" style="margin-bottom:5px">Ai làm</p><div style="display:flex;gap:6px"><button type="button" class="chip" data-ai="ca_lop">Cả lớp</button><button type="button" class="chip" data-ai="tung_em">Chọn từng em</button></div><div id="dsEm" class="an" style="display:flex;flex-direction:column;gap:10px;margin-top:8px"></div></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="nhan-o">Bài của buổi<input class="o-nhap" type="date" id="gNgay" value="' + MT.homNay() + '"></label>' +
      '<label class="nhan-o">Hạn nộp<input class="o-nhap" type="date" id="gHan"></label></div>' +
      '<p class="nhan-nho" style="margin-top:-6px">Bài tính cho buổi đã chọn. Để trống hạn nộp thì web tự đặt là trước buổi học tiếp theo.</p>' +
      '<label class="nhan-o"><span id="nhanTenBai">Tên bài</span><input class="o-nhap" id="gTen" placeholder="Ví dụ: Practice conditional sentences part 1"></label>' +
      '<div><p class="nhan-o" style="margin-bottom:5px">Nhãn</p><div id="chonNhan" style="display:flex;flex-wrap:wrap;gap:6px"></div></div>' +
      '<div><p class="nhan-o" style="margin-bottom:5px">Bài lấy từ đâu</p><div style="display:flex;gap:6px"><button type="button" class="chip" data-cach="file">Tải file bài lên</button><button type="button" class="chip" data-cach="link">Dán link có sẵn</button><button type="button" class="chip" data-cach="noi_dung">Soạn nội dung</button></div></div>' +
      '<div id="phanLoai" class="an"><p class="nhan-o" style="margin-bottom:5px">Đây là</p><div style="display:flex;flex-wrap:wrap;gap:6px"><button type="button" class="chip" data-loai="bai">Bài tập, học sinh phải làm</button><button type="button" class="chip" data-loai="tai_lieu">Tài liệu ôn tập, mở rộng</button></div>' +
      '<p class="nhan-nho" id="moTaLoai" style="margin-top:6px">Chọn một. Bài tập thì web tính em nào đã làm, chưa làm. Tài liệu thì học sinh chỉ xem, không tính vào bài về nhà, không nhắc ai chưa làm.</p></div>' +
      '<div id="phanFile"><label class="tha-file" id="thaFile"><input type="file" id="gFile" accept=".html,.htm,text/html" class="sr"><span id="tenFile">Kéo file index.html vào đây, hoặc bấm để chọn</span><span class="nhan-nho">File AI làm theo Chuẩn bài Mr Thinh</span></label>' +
      '<ul class="kiem" id="kiemFile" style="margin-top:8px"></ul>' +
      '<label class="nhan-o" style="margin-top:10px">Link bài sẽ là<span style="display:flex;align-items:center;margin-top:4px;border-radius:14px;border:2px solid var(--vien);background:#fff;overflow:hidden"><span style="padding:10px 0 10px 12px;color:var(--phu);white-space:nowrap">' + esc(web.replace(/^https?:\/\//, '')) + '/bai/</span><input id="gMa" aria-label="Phần cuối của link bài" style="flex:1;min-width:0;border:0;outline:none;padding:10px 12px 10px 0;font-weight:800;background:transparent"></span></label>' +
      (d.co_github ? '' : '<p class="loi-hop" style="margin-top:8px;font-size:13px">Chưa nối GitHub nên chưa tải file lên được. Tạm thời dùng cách Dán link.</p>') + '</div>' +
      '<div id="phanNoiDung" class="an">' + THANH_CONG_CU + '<div class="soan" id="soan" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Nội dung bài" data-goi-y="Viết dặn dò, nội dung bài... Nút Link chèn link tài liệu (học sinh thấy nút Mở). Nút + Bài tập chèn bài phải làm."></div>' +
      '<p class="nhan-nho" style="margin-top:6px">Bấm <b>+ Bài tập</b> để chèn từng bài tập về nhà vào trang (mỗi bài có điểm riêng, chỉ các bài này được tính). Link chèn bằng nút Link là tài liệu đọc thêm, không tính.</p></div>' +
      '<div id="phanLink" class="an"><label class="nhan-o">Link bài<input class="o-nhap" id="gLink" placeholder="https://..."></label><div id="trungLink" style="margin-top:8px"></div></div>' +
'<label id="phanAnh" class="an" style="display:flex;align-items:center;gap:8px;font-weight:700"><input type="checkbox" id="gCanAnh" checked style="width:18px;height:18px;accent-color:var(--tim)"> Học sinh phải gửi ảnh bài làm khi nộp<span class="nhan-nho" style="font-weight:600">(bỏ tích thì em chỉ bấm "Em làm xong rồi")</span></label>' +
      '<label class="nhan-o">Lời dặn học sinh (không bắt buộc)<textarea class="o-nhap" id="gDan" rows="2"></textarea></label>' +
      '<div id="gLoi" class="loi-hop an"></div>' +
      '<button class="nut chinh" id="gNut" style="align-self:flex-start">Giao bài</button></div>' +
      '<div id="ketQuaGiao"></div></form>';
    function veChon() {
      $('#chonLop').innerHTML = d.lop.map(function (l) { return '<button type="button" class="chip" data-lop="' + esc(l.ma_lop) + '" aria-pressed="' + (l.ma_lop === tt.lop) + '">' + esc(l.ten) + '</button>'; }).join('') || '<span class="nhan-nho">Chưa có lớp nào (thêm lớp trong tab Lop của Sheet)</span>';
      $('#chonNhan').innerHTML = d.nhan.map(function (n) { return '<button type="button" class="chip" data-nhan="' + esc(n) + '" aria-pressed="' + (n === tt.nhan) + '">' + esc(n) + '</button>'; }).join('');
      nd.querySelectorAll('[data-ai]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ai === tt.choAi); });
      nd.querySelectorAll('[data-cach]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cach === tt.cach); });
      nd.querySelectorAll('[data-loai]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.loai === tt.loai); });
      var coBlock = tt.cach === 'noi_dung' && !!$('#soan').querySelector('span[data-bai]');
      $('#phanLoai').classList.toggle('an', tt.cach === 'file' || coBlock);
      $('#gHan').disabled = tt.loai === 'tai_lieu' && tt.cach !== 'file' && !coBlock;
      var thuTu = d.lop.filter(function (l) { return l.ma_lop === tt.lop; }).concat(d.lop.filter(function (l) { return l.ma_lop !== tt.lop; }));
      $('#dsEm').innerHTML = '<p class="nhan-nho" style="margin:0">Chọn em ở bất kỳ lớp nào. ' + (tt.em.length ? '<b style="color:var(--tim)">Đã chọn ' + tt.em.length + ' em' + (demLop() > 1 ? ' ở ' + demLop() + ' lớp' : '') + '</b>' : '') + '</p>' +
        thuTu.map(function (l) {
          var hs = d.hoc_sinh.filter(function (h) { return h.lop.indexOf(l.ma_lop) >= 0; });
          if (!hs.length) return '';
          return '<div><p class="nhan-o" style="margin-bottom:4px">' + esc(l.ten) + '</p><div style="display:flex;flex-wrap:wrap;gap:6px">' + hs.map(function (h) {
            var k = l.ma_lop + '|' + h.ma_hs;
            return '<button type="button" class="chip" data-em="' + esc(k) + '" aria-pressed="' + (tt.em.indexOf(k) >= 0) + '">' + esc(h.ho_ten) + '</button>';
          }).join('') + '</div></div>';
        }).join('');
      $('#dsEm').classList.toggle('an', tt.choAi !== 'tung_em');
      $('#phanLop').classList.toggle('an', tt.choAi === 'tung_em');
      $('#phanFile').classList.toggle('an', tt.cach !== 'file'); $('#phanLink').classList.toggle('an', tt.cach !== 'link'); $('#phanNoiDung').classList.toggle('an', tt.cach !== 'noi_dung');
      $('#phanAnh').classList.toggle('an', tt.cach === 'file' || coBlock || tt.loai !== 'bai');
      $('#nhanTenBai').textContent = tt.cach === 'noi_dung' ? 'Tên trang (ví dụ: Bài tập về nhà buổi 30/11)' : 'Tên bài';
    }
    function nhomEm() { // { ma_lop: [ma_hs] } theo các em đã chọn
      var n = {}; tt.em.forEach(function (k) { var p = k.split('|'); (n[p[0]] = n[p[0]] || []).push(p[1]); }); return n;
    }
    function demLop() { return Object.keys(nhomEm()).length; }
    veChon();
    var baiTrong = {}, demTam = 0;
    ganSoan($('#soan'), $('#thanhSoan'), function (info) { var tam = 'tam' + (++demTam) + Date.now().toString(36); baiTrong[tam] = info; return tam; });
    $('#soan').addEventListener('input', function () { veChon(); }); // có/không có khối + Bài tập thì ẩn/hiện lựa chọn loại
    nd.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !nd.contains(b) || b.closest('#thanhSoan')) return;
      if (b.dataset.lop) tt.lop = b.dataset.lop;
      else if (b.dataset.nhan) tt.nhan = b.dataset.nhan;
      else if (b.dataset.ai) tt.choAi = b.dataset.ai;
      else if (b.dataset.cach) tt.cach = b.dataset.cach;
      else if (b.dataset.loai) { tt.loai = b.dataset.loai; $('#gLoi').classList.add('an'); }
      else if (b.dataset.em) { var i = tt.em.indexOf(b.dataset.em); if (i >= 0) tt.em.splice(i, 1); else tt.em.push(b.dataset.em); }
      else return;
      veChon();
    });
    function napFile(f) {
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        tt.file = String(rd.result);
        $('#tenFile').textContent = f.name;
        var loi = MT.kiemChuan(tt.file);
        var soCau = (tt.file.match(/\bma\s*:/g) || []).length;
        $('#kiemFile').innerHTML = loi.length ? loi.map(function (l) { return '<li class="xau">✗ ' + esc(l) + '</li>'; }).join('') + '<li class="xau">Gửi lại file cho AI kèm lời dặn "Chuyển bài cũ sang chuẩn" rồi tải lại.</li>'
          : '<li class="tot">✓ Có đoạn Chuẩn bài Mr Thinh, web sẽ nhận điểm</li><li class="tot">✓ Bài có gọi guiKetQua khi nộp</li>';
        if (!$('#gMa').value) $('#gMa').value = f.name.replace(/\.html?$/i, '').toLowerCase().replace(/^index$/, '').replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        if (!$('#gTen').value) $('#gTen').value = tieuDe(tt.file);
      };
      rd.readAsText(f);
    }
    $('#gFile').onchange = function (e) { napFile(e.target.files[0]); };
    var tha = $('#thaFile');
    ['dragenter', 'dragover'].forEach(function (n) { tha.addEventListener(n, function (e) { e.preventDefault(); tha.classList.add('on'); }); });
    ['dragleave', 'drop'].forEach(function (n) { tha.addEventListener(n, function (e) { e.preventDefault(); tha.classList.remove('on'); }); });
    tha.addEventListener('drop', function (e) { napFile(e.dataTransfer.files[0]); });
    $('#gLink').addEventListener('change', async function () {
      var v = this.value.trim(); if (!v) { $('#trungLink').innerHTML = ''; return; }
      try {
        var t = await MT.goi('gvKiemTrung', { link: v, ten_bai: $('#gTen').value }, VAI);
        $('#trungLink').innerHTML = t.trung_link.length ? '<div class="loi-hop" style="font-size:13px">Link này đã giao ' + t.trung_link.length + ' lần: ' + t.trung_link.map(function (g) { return esc(tenLop(g.ma_lop)) + ' buổi ' + esc(MT.ngayNgan(g.ngay_buoi)); }).join(', ') + '. Giao tiếp thì lần này được tính riêng.</div>' : '';
      } catch (e) {}
    });
    $('#fGiao').onsubmit = async function (ev) {
      ev.preventDefault();
      var loi = $('#gLoi'), nut = $('#gNut'); loi.classList.add('an');
      function bao(m) { loi.textContent = m; loi.classList.remove('an'); }
      if (!tt.lop) return bao('Chưa chọn lớp');
      if (tt.choAi === 'tung_em' && !tt.em.length) return bao('Chưa chọn em nào');
      if (!$('#gTen').value.trim()) return bao('Chưa có tên bài');
      var yc = { ma_lop: tt.lop, hoc_sinh: [], ngay_buoi: $('#gNgay').value, han_nop: $('#gHan').value, ten_bai: $('#gTen').value.trim(), nhan: tt.nhan, loi_dan: $('#gDan').value.trim() };
      if (tt.cach === 'file') {
        if (!tt.file) return bao('Chưa chọn file bài');
        var l = MT.kiemChuan(tt.file); if (l.length) return bao(l[0]);
        if (!$('#gMa').value.trim()) return bao('Chưa có phần cuối của link bài');
        yc.file_html = tt.file; yc.ma_bai = $('#gMa').value.trim();
      } else if (tt.cach === 'noi_dung') {
        var html = MT.lamSach($('#soan').innerHTML);
        var tam = document.createElement('div'); tam.innerHTML = html;
        var cacTam = [].map.call(tam.querySelectorAll('span[data-bai]'), function (x) { return x.getAttribute('data-bai'); }).filter(function (k) { return baiTrong[k]; });
        if (!tam.textContent.trim() && !cacTam.length) return bao('Chưa có nội dung');
        if (cacTam.length) {
          yc.laTrang = true; yc.noi_dung = html;
          yc.bai = cacTam.map(function (k) { return Object.assign({ tam: k, nhan: tt.nhan }, baiTrong[k]); });
        } else if (!tt.loai) return bao('Chọn: đây là Bài tập hay Tài liệu ôn tập, mở rộng');
        else if (tt.loai === 'tai_lieu') { yc.laTrang = true; yc.tai_lieu = true; yc.noi_dung = html; yc.bai = []; }
        else { yc.cach = 'noi_dung'; yc.noi_dung = html; yc.cach_cham = 'danh_dau'; yc.nop_anh = $('#gCanAnh').checked ? '' : 'khong'; }
      } else {
        if (!/^https?:\/\//.test($('#gLink').value.trim())) return bao('Link bài phải bắt đầu bằng https://');
        if (!tt.loai) return bao('Chọn: đây là Bài tập hay Tài liệu ôn tập, mở rộng');
        if (tt.loai === 'tai_lieu') { // tài liệu: thành trang chỉ để xem, có nút Mở link
          yc.laTrang = true; yc.tai_lieu = true; yc.bai = [];
          yc.noi_dung = '<p><a href="' + esc($('#gLink').value.trim()) + '">' + esc(yc.ten_bai) + '</a></p>' + (yc.loi_dan ? '<p>' + esc(yc.loi_dan) + '</p>' : '');
        } else { yc.link = $('#gLink').value.trim(); yc.nop_anh = $('#gCanAnh').checked ? '' : 'khong'; }
      }
      if (yc.tai_lieu) { yc.han_nop = ''; yc.noi_dung = yc.noi_dung + (tt.cach === 'noi_dung' && yc.loi_dan ? '<p>' + esc(yc.loi_dan) + '</p>' : ''); }
      var nhom = tt.choAi === 'tung_em' ? nhomEm() : {}; if (tt.choAi !== 'tung_em') nhom[tt.lop] = [];
      var cacLop = Object.keys(nhom);
      nut.disabled = true; nut.textContent = tt.cach === 'file' ? 'Đang đưa bài lên...' : 'Đang giao...';
      try {
        var laTrang = !!yc.laTrang; delete yc.laTrang;
        await tachTepTruoc(yc, nut);
        var kq = [];
        for (var iL = 0; iL < cacLop.length; iL++) { // mỗi lớp một bản, chỉ các em đã chọn ở lớp đó thấy
          var yc1 = Object.assign({}, yc, { ma_lop: cacLop[iL], hoc_sinh: nhom[cacLop[iL]] });
          var g1 = await MT.goi(laTrang ? 'gvGiaoTrang' : 'gvGiaoBai', yc1, VAI);
          if (laTrang) g1.link = web + '/#/trang/' + g1.ma_giao;
          kq.push(g1);
          if (iL === 0) { // file chỉ đưa lên GitHub một lần, các lớp sau dùng link đã có
            if (yc.file_html) { delete yc.file_html; delete yc.ma_bai; yc.link = g1.link; }
            if (yc.bai) yc.bai = yc.bai.map(function (b, j) { if (!b.file_html) return b; var c = Object.assign({}, b); delete c.file_html; delete c.ma_bai; c.link = g1.bai[j].link; return c; });
          }
        }
        var g = kq[0];
        $('#ketQuaGiao').innerHTML = '<div class="the" style="background:var(--xanh-nen);display:flex;flex-direction:column;gap:8px"><h2 style="font-size:17px;color:var(--xanh-chu)">' + (yc.tai_lieu ? 'Đã gửi tài liệu (không tính là bài tập)' : laTrang ? 'Đã giao trang buổi học, ' + g.bai.length + ' bài' : 'Đã giao bài') + '</h2>' +
          '<p style="margin:0;font-weight:800">' + esc(g.ten_bai) + '</p>' + (tt.choAi === 'tung_em' ? '<p style="margin:0;font-weight:700">Giao riêng cho ' + tt.em.length + ' em: ' + kq.map(function (x) { return esc(tenLop(x.ma_lop)) + ' (' + nhom[x.ma_lop].length + ' em)'; }).join(', ') + '</p>' : '') +
          '<p class="nhan-nho" style="color:var(--xanh-chu)">' + (kq.length > 1 ? '' : esc(tenLop(g.ma_lop)) + ', ') + 'buổi ' + esc(MT.ngayCoThu(g.ngay_buoi)) + (yc.tai_lieu ? '' : ', hạn ' + esc(MT.ngayCoThu(g.han_nop))) + '</p>' +
          (g.link ? kq.map(function (x) { return '<p style="margin:0;word-break:break-all">' + (kq.length > 1 && laTrang ? esc(tenLop(x.ma_lop)) + ': ' : '') + '<a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + esc(x.link) + '</a></p>'; }).filter(function (x, i) { return laTrang || i === 0; }).join('') : '<p style="margin:0;font-weight:700">Học sinh xem nội dung ngay trong web.</p>') +
          (tt.cach === 'file' ? '<p class="nhan-nho" style="color:var(--xanh-chu)">Khoảng 1 phút nữa link mới mở được.</p>' : '') +
          (laTrang && !yc.tai_lieu ? '<p class="nhan-nho" style="color:var(--xanh-chu)">Gửi link trang này lên Zalo, học sinh đăng nhập là thấy cả trang.</p>' : '') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (g.link ? '<button type="button" class="nut nho" id="chepLink">' + (laTrang ? 'Chép link trang gửi Zalo' : 'Chép link') + '</button>' : '') + '<a class="nut nho" href="#/lop/' + encodeURIComponent(g.ma_lop) + '">Xem lớp</a></div></div>';
        if ($('#chepLink')) $('#chepLink').onclick = function () { MT.chep(laTrang && kq.length > 1 ? kq.map(function (x) { return tenLop(x.ma_lop) + ': ' + x.link; }).join('\n') : g.link); };
        MT.thongBao('Đã giao bài', 'tot');
        $('#gTen').value = ''; $('#gLink').value = ''; $('#gMa').value = ''; $('#gDan').value = ''; $('#soan').innerHTML = ''; baiTrong = {}; tt.file = null; tt.loai = ''; tt.em = []; $('#gCanAnh').checked = true; veChon(); $('#tenFile').textContent = 'Kéo file index.html vào đây, hoặc bấm để chọn'; $('#kiemFile').innerHTML = '';
      } catch (e) { bao(e.message); }
      nut.disabled = false; nut.textContent = 'Giao bài';
    };
  }


  // File bài có video, âm thanh, ảnh lớn nhúng bên trong: tách ra tệp riêng, đưa lên trước, rồi mới giao
  function tieuDe(html) { var m = String(html || '').match(/<title>([^<]{1,160})<\/title>/i); if (!m) return ''; var t = document.createElement('textarea'); t.innerHTML = m[1]; return t.value.trim(); }
  function slug(m) { return String(m || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, ''); }
  async function tachTepTruoc(yc, nut) {
    var ds = [];
    if (yc.file_html) ds.push(yc);
    (yc.bai || []).forEach(function (b) { if (b.file_html) ds.push(b); });
    for (var i = 0; i < ds.length; i++) {
      var o = ds[i];
      if (!MT.tachTep(o.file_html).tep.length) continue;
      o.ma_bai = slug(o.ma_bai);
      o.file_html = await MT.chuanBiFile(o.ma_bai, o.file_html, function (n, tong) { if (nut) nut.textContent = 'Đang đưa video, âm thanh lên ' + n + '/' + tong + '...'; });
    }
    if (nut && ds.length) nut.textContent = 'Đang đưa bài lên...';
  }

  // ---------- Trình soạn nội dung (kiểu Docs) ----------
  var MAU_CHU = ['#241B3A', '#4A2A7A', '#FF6A2B', '#C0262D', '#1F7A55', '#1D4ED8', '#8A5A00', '#6B6380'];
  var MAU_TO = ['#FFF3A3', '#FFD9C7', '#DDF3EA', '#E9DFF7', '#D6E8FF', '#FCE1E1', 'transparent'];
  var ICON = function (d) { return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var THANH_CONG_CU = '<div class="thanh-soan" id="thanhSoan" role="toolbar" aria-label="Định dạng chữ">' +
    '<button type="button" data-lenh="bold" title="In đậm" aria-label="In đậm"><b>B</b></button>' +
    '<button type="button" data-lenh="italic" title="In nghiêng" aria-label="In nghiêng"><i style="font-family:Georgia,serif">I</i></button>' +
    '<button type="button" data-lenh="underline" title="Gạch chân" aria-label="Gạch chân"><u>U</u></button>' +
    '<span class="vach"></span>' +
    '<label class="co-chu" title="Cỡ chữ"><span class="sr">Cỡ chữ</span><select data-co aria-label="Cỡ chữ"><option value="">Cỡ chữ</option><option value="2">Nhỏ</option><option value="3">Thường</option><option value="5">To</option><option value="6">Rất to</option></select></label>' +
    '<span class="hop-nut"><button type="button" data-mo="mauChu" title="Màu chữ" aria-label="Màu chữ"><span class="chu-a">A<i id="vachMau"></i></span></button><span class="bang-mau an" id="mauChu">' + MAU_CHU.map(function (m) { return '<button type="button" data-mau="' + m + '" style="background:' + m + '" aria-label="Màu ' + m + '"></button>'; }).join('') + '</span></span>' +
    '<span class="hop-nut"><button type="button" data-mo="mauTo" title="Tô nổi bật" aria-label="Tô nổi bật">' + ICON('<path d="M9 11l-5 5v4h4l5-5"/><path d="M14 6l4 4-6 6-4-4z"/><path d="M14 6l2-2 4 4-2 2"/>') + '</button><span class="bang-mau an" id="mauTo">' + MAU_TO.map(function (m) { return '<button type="button" data-to="' + m + '" style="background:' + (m === 'transparent' ? '#fff' : m) + '" aria-label="' + (m === 'transparent' ? 'Bỏ tô' : 'Tô ' + m) + '">' + (m === 'transparent' ? '×' : '') + '</button>'; }).join('') + '</span></span>' +
    '<span class="vach"></span>' +
    '<button type="button" data-lenh="justifyLeft" title="Căn trái" aria-label="Căn trái">' + ICON('<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>') + '</button>' +
    '<button type="button" data-lenh="justifyCenter" title="Căn giữa" aria-label="Căn giữa">' + ICON('<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>') + '</button>' +
    '<button type="button" data-lenh="justifyRight" title="Căn phải" aria-label="Căn phải">' + ICON('<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>') + '</button>' +
    '<button type="button" data-lenh="justifyFull" title="Căn đều hai bên" aria-label="Căn đều hai bên">' + ICON('<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>') + '</button>' +
    '<button type="button" data-lenh="insertUnorderedList" title="Danh sách" aria-label="Danh sách">' + ICON('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>') + '</button>' +
    '<span class="vach"></span>' +
    '<span class="hop-nut"><button type="button" data-mo="hopLink" class="nut-link" title="Chèn link bài" aria-label="Chèn link bài">' + ICON('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>') + '<span>Link</span></button>' +
    '<span class="bang-link an" id="hopLink"><label class="nhan-o">Chữ trên nút<input class="o-nhap" id="lkChu" placeholder="Ví dụ: Bài nghe Unit 4"></label><label class="nhan-o">Link<input class="o-nhap" id="lkUrl" placeholder="https://..."></label><span style="display:flex;gap:6px;justify-content:flex-end"><button type="button" class="nut nho" data-huy-link>Huỷ</button><button type="button" class="nut nho chinh" data-chen-link>Chèn</button></span></span></span>' +
    '<span class="hop-nut"><button type="button" data-mo="hopBai" class="nut-them-bai" title="Chèn bài tập về nhà (có điểm)">+ Bài tập</button>' +
    '<span class="bang-link an" id="hopBai" style="width:300px"><label class="nhan-o">Tên bài<input class="o-nhap" id="btTen" placeholder="Ví dụ: Practice Nouns part 1"></label>' +
    '<span style="display:flex;gap:6px"><button type="button" class="chip" data-btcach="link" aria-pressed="true">Dán link</button><button type="button" class="chip" data-btcach="file" aria-pressed="false">Tải file</button></span>' +
    '<span id="btLinkO" style="display:flex;flex-direction:column;gap:6px"><label class="nhan-o">Link bài<input class="o-nhap" id="btLink" placeholder="https://..."></label><label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:13px"><input type="checkbox" id="btCanAnh" checked> Phải gửi ảnh khi nộp (bài trang ngoài)</label></span>' +
    '<span id="btFileO" class="an" style="display:flex;flex-direction:column;gap:6px"><input type="file" id="btFile" accept=".html,.htm,text/html" style="font-size:12px"><span class="nhan-nho" id="btKiem"></span><label class="nhan-o">Phần cuối của link<input class="o-nhap" id="btMa" placeholder="gs9-nouns-part1"></label></span>' +
    '<span style="display:flex;gap:6px;justify-content:flex-end"><button type="button" class="nut nho" data-huy-link>Huỷ</button><button type="button" class="nut nho chinh" data-chen-bai>Chèn bài</button></span></span></span>' +
    '<button type="button" data-lenh="removeFormat" title="Xoá định dạng" aria-label="Xoá định dạng">' + ICON('<path d="M4 7V5h11v2M9 5l-3 14M13 19H5M16 14l5 5M21 14l-5 5"/>') + '</button>' +
    '</div>';
  function ganSoan(soan, thanh, themBai) {
    var btFile = null, btCach = 'link';
    var vung = null;
    function giu() { var s = window.getSelection(); if (s.rangeCount && soan.contains(s.getRangeAt(0).commonAncestorContainer)) vung = s.getRangeAt(0).cloneRange(); }
    function traLai() { var v = vung; soan.focus(); if (v) { var s = window.getSelection(); s.removeAllRanges(); s.addRange(v); vung = v; } }
    function lenh(c, v) { traLai(); try { document.execCommand('styleWithCSS', false, true); } catch (e) {} document.execCommand(c, false, v == null ? null : v); giu(); }
    function dongHop() { thanh.querySelectorAll('.bang-mau,.bang-link').forEach(function (h) { h.classList.add('an'); }); }
    ['keyup', 'mouseup', 'input', 'focus'].forEach(function (n) { soan.addEventListener(n, giu); });
    document.addEventListener('selectionchange', giu);
    // giữ vùng chọn khi bấm nút trên thanh công cụ
    thanh.addEventListener('mousedown', function (e) { if (e.target.closest('button') && !e.target.closest('.bang-link')) e.preventDefault(); });
    thanh.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lenh) { dongHop(); lenh(b.dataset.lenh); }
      else if (b.dataset.mo) {
        var hop = thanh.querySelector('#' + b.dataset.mo), dangAn = hop.classList.contains('an');
        dongHop(); if (dangAn) hop.classList.remove('an');
        if (b.dataset.mo === 'hopBai' && dangAn) { ['btTen', 'btLink', 'btMa'].forEach(function (i) { $('#' + i).value = ''; }); $('#btCanAnh').checked = true; $('#btFile').value = ''; btFile = null; $('#btKiem').textContent = ''; setTimeout(function () { $('#btTen').focus(); }, 0); }
        if (b.dataset.mo === 'hopLink' && dangAn) { $('#lkChu').value = vung ? vung.toString().trim() : ''; $('#lkUrl').value = ''; setTimeout(function () { ($('#lkChu').value ? $('#lkUrl') : $('#lkChu')).focus(); }, 0); }
      }
      else if (b.dataset.mau) { dongHop(); lenh('foreColor', b.dataset.mau); $('#vachMau').style.background = b.dataset.mau; }
      else if (b.dataset.to) { dongHop(); lenh('hiliteColor', b.dataset.to); }
      else if (b.hasAttribute('data-huy-link')) { dongHop(); traLai(); }
      else if (b.dataset.btcach) {
        btCach = b.dataset.btcach;
        thanh.querySelectorAll('[data-btcach]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        $('#btLinkO').classList.toggle('an', btCach !== 'link'); $('#btFileO').classList.toggle('an', btCach !== 'file');
      }
      else if (b.hasAttribute('data-chen-bai')) {
        var ten = $('#btTen').value.trim();
        if (!ten) { $('#btTen').focus(); MT.thongBao('Chưa có tên bài', 'xau'); return; }
        var info = { ten_bai: ten };
        if (btCach === 'link') {
          info.link = $('#btLink').value.trim(); info.nop_anh = $('#btCanAnh').checked ? '' : 'khong';
          if (!/^https?:\/\//i.test(info.link)) { $('#btLink').focus(); MT.thongBao('Link phải bắt đầu bằng https://', 'xau'); return; }
        } else {
          if (!btFile) { MT.thongBao('Chưa chọn file bài', 'xau'); return; }
          var loiF = MT.kiemChuan(btFile); if (loiF.length) { MT.thongBao(loiF[0], 'xau'); return; }
          info.file_html = btFile; info.ma_bai = $('#btMa').value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
          if (!info.ma_bai) { $('#btMa').focus(); MT.thongBao('Chưa có phần cuối của link bài', 'xau'); return; }
        }
        var tam = themBai(info);
        dongHop();
        lenh('insertHTML', '<p><span data-bai="' + tam + '" contenteditable="false">Bài tập: ' + esc(ten) + '</span></p><p><br></p>');
      }
      else if (b.hasAttribute('data-chen-link')) {
        var url = $('#lkUrl').value.trim(), chu = $('#lkChu').value.trim();
        if (!/^https?:\/\//i.test(url)) { $('#lkUrl').focus(); MT.thongBao('Link phải bắt đầu bằng https://', 'xau'); return; }
        dongHop();
        lenh('insertHTML', '<a href="' + esc(url) + '">' + esc(chu || url) + '</a>&nbsp;');
      }
    });
    thanh.querySelector('#btFile').addEventListener('change', function () {
      var f = this.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () {
        btFile = String(rd.result); var l = MT.kiemChuan(btFile);
        $('#btKiem').textContent = l.length ? '✗ ' + l[0] : '✓ Đúng Chuẩn bài, web sẽ nhận điểm';
        $('#btKiem').style.color = l.length ? '#8A1C1C' : '#1F7A55';
        if (!$('#btMa').value) $('#btMa').value = f.name.replace(/\.html?$/i, '').toLowerCase().replace(/^index$/, '').replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        if (!$('#btTen').value) $('#btTen').value = tieuDe(btFile);
      };
      rd.readAsText(f);
    });
    thanh.querySelector('[data-co]').addEventListener('change', function () { if (this.value) lenh('fontSize', this.value); this.value = ''; });
    // dán từ Word/Docs: giữ định dạng cho phép, bỏ phần rác
    soan.addEventListener('paste', function (e) {
      var cd = e.clipboardData; if (!cd) return;
      var h = cd.getData('text/html'), t = cd.getData('text/plain');
      e.preventDefault();
      if (h) document.execCommand('insertHTML', false, MT.lamSach(h));
      else document.execCommand('insertText', false, t);
    });
  }

  // ---------- Kho bài tập ----------
  async function veKho(maLop) {
    var d = await taiDuLieu();
    maLop = maLop || (d.lop[0] && d.lop[0].ma_lop) || '';
    var ds = await MT.goi('gvKho', { ma_lop: maLop }, VAI);
    var h = '<div class="dau-gv"><h1>Kho bài tập</h1><a class="nut chinh" href="#/giao-bai/' + encodeURIComponent(maLop) + '">+ Giao bài cho lớp này</a></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px">' + d.lop.map(function (l) { return '<a class="chip" href="#/kho/' + encodeURIComponent(l.ma_lop) + '" aria-pressed="' + (l.ma_lop === maLop) + '">' + esc(l.ten) + '</a>'; }).join('') + '</div>';
    if (!ds.length) h += '<div class="the" style="text-align:center;border-style:dashed;border-color:#CFC4B2"><p style="margin:0;font-weight:800">Lớp này chưa giao bài nào trên web</p></div>';
    var theoBuoi = {};
    ds.forEach(function (g) { (theoBuoi[g.ngay_buoi] = theoBuoi[g.ngay_buoi] || []).push(g); });
    h += '<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px">' + Object.keys(theoBuoi).sort().reverse().map(function (ng) {
      return '<li class="the" style="display:flex;flex-wrap:wrap;gap:10px 16px;padding:12px 16px"><div style="flex:0 0 110px"><p class="td" style="margin:0;font-weight:700;font-size:19px">' + esc(MT.ngayNgan(ng)) + '</p><p class="nhan-nho" style="margin-top:4px">' + esc(MT.THU[new Date(ng + 'T12:00:00').getDay()]) + '</p></div>' +
        '<ul style="flex:1 1 380px;min-width:0;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px">' + theoBuoi[ng].map(function (g) {
          return '<li style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 9px;border-radius:14px;background:var(--kem)">' +
            (g.nhan ? '<span class="vien-tron" style="border:2px solid var(--vien);background:var(--vang-nen)">' + esc(g.nhan) + '</span>' : '') +
            '<span style="flex:1 1 200px;font-weight:700">' + esc(g.ten_bai) + (g.rieng ? ' <span class="vien-tron vt-xam">giao riêng</span>' : '') + '</span>' +
            (g.la_trang ? '' : '<span class="nhan-nho" style="white-space:nowrap">' + g.da_lam + '/' + g.tong + ' đã làm</span>') +
            '<button class="nut nho" data-suabai="' + esc(g.ma_giao) + '">Sửa</button>' + (g.la_trang ? '<button class="nut nho den" data-cheptrang="' + esc(g.ma_giao) + '">Chép link trang</button><button class="nut nho do" data-xoatrang="' + esc(g.ma_giao) + '">Xoá trang</button></li>' :
            (g.link ? '<a class="nut nho den" href="' + esc(g.link) + '" target="_blank" rel="noopener">Mở link</a>' : '<span class="vien-tron vt-xam">Nội dung soạn</span>') +
            (g.cach_cham === 'danh_dau' || g.so_nop ? '<button class="nut nho vang" data-xemnop="' + esc(g.ma_giao) + '">Xem bài nộp' + (g.so_nop ? ' (' + g.so_nop + ')' : '') + '</button>' : '') +
            '<button class="nut nho" data-bobai="' + esc(g.ma_giao) + '">Bỏ bài</button></li>');
        }).join('') + '</ul></li>';
    }).join('') + '</ol>';
    nd.innerHTML = h;
    var webGoc = (d.web_goc || location.origin).replace(/\/+$/, '');
    nd.querySelectorAll('[data-cheptrang]').forEach(function (b) { b.onclick = function () { MT.chep(webGoc + '/#/trang/' + b.dataset.cheptrang); }; });
    nd.querySelectorAll('[data-xoatrang]').forEach(function (b) {
      var lan = 0;
      b.onclick = async function () {
        if (!lan++) { b.textContent = 'Bấm lần nữa: xoá trang và các bài trong trang'; return; }
        try { await MT.goi('gvXoaBai', { ma_giao: b.dataset.xoatrang }, VAI); MT.thongBao('Đã xoá trang', 'tot'); veKho(maLop); } catch (e) { MT.thongBao(e.message, 'xau'); }
      };
    });
    nd.querySelectorAll('[data-xemnop]').forEach(function (b) { b.onclick = function () { moBaiNop(b.dataset.xemnop); }; });
    nd.querySelectorAll('[data-suabai]').forEach(function (b) { b.onclick = function () { moSuaBai(b.dataset.suabai, function () { veKho(maLop); }); }; });
    nd.querySelectorAll('[data-bobai]').forEach(function (b) {
      b.onclick = function () { moBoBai(ds.filter(function (g) { return g.ma_giao === b.dataset.bobai; })[0], maLop); };
    });
  }
  // ---------- Thầy nhập điểm cho một em ----------
  function moNhapDiem(o, xong) {
    var hop = document.createElement('div'); hop.className = 'hop-mo';
    hop.innerHTML = '<div class="the" role="dialog" aria-label="Nhập điểm"><h2 style="font-size:17px;color:var(--tim);margin:0">' + 'Sửa cho ' + esc(o.ten) + '</h2><p style="margin:0;font-weight:800">' + esc(o.bai) + '</p>' +
      '<p class="nhan-nho" style="margin:0">Dùng khi em làm trên giấy, làm ở ngoài, link lỗi... Điểm thầy sửa được tính thay cho điểm em tự làm (điểm em tự làm vẫn lưu lại).</p>' +
      '<div style="display:flex;gap:6px"><button type="button" class="chip" data-kieu="diem" aria-pressed="true">Có điểm</button><button type="button" class="chip" data-kieu="xong" aria-pressed="false">Đã làm, không chấm điểm</button></div>' +
      '<label class="nhan-o" id="ndO">Điểm<input class="o-nhap" id="ndDiem" inputmode="decimal" placeholder="Ví dụ: 85 (nghĩa là 85%) hoặc 8/10 hoặc 17/20" value="' + (o.pt != null ? o.pt : '') + '"></label>' +
      '<label class="nhan-o">Ghi chú (không bắt buộc)<input class="o-nhap" id="ndGc" maxlength="300" placeholder="Ví dụ: làm trên giấy, link lỗi" value="' + esc(o.gc) + '"></label>' +
      (o.tt === 'da_lam' ? '<div style="border:2px dashed var(--tim);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:8px">' +
        '<p style="margin:0;font-weight:800;color:var(--tim)">Cho em làm lại từ đầu</p>' +
        '<p class="nhan-nho" style="margin:0">Xoá hết các lần em đã làm bài này (điểm, từng câu, ảnh, điểm thầy nhập). Không tính gì nữa, em thấy bài là chưa làm và làm lại với hạn mới.</p>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px"><label class="nhan-o" style="flex:1 1 160px">Hạn làm lại<input class="o-nhap" type="date" id="ndHanLai"></label><button type="button" class="nut do" id="ndLamLai">Xoá hết, cho làm lại</button></div>' +
        '<p class="nhan-nho" style="margin:0">Để trống hạn thì web đặt là trước buổi học tiếp theo.</p></div>' : '') +
      '<div id="ndLoi" class="loi-hop an"></div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px"><span style="display:flex;gap:6px;flex-wrap:wrap">' + (o.thay ? '<button type="button" class="nut do" id="ndXoa">Xoá điểm thầy nhập</button>' : '') +
      (o.tt === 'chua_lam' || o.tt === 'qua_han' ? '<button type="button" class="nut" id="ndBo" title="Em không phải làm bài này nữa, không tính là chưa làm">Bỏ bài này cho em</button>' : '') + '</span>' +
      '<span style="display:flex;gap:6px"><button type="button" class="nut" id="ndHuy">Huỷ</button><button type="button" class="nut chinh" id="ndLuu">Lưu</button></span></div></div>';
    document.body.appendChild(hop);
    var kieu = o.thay && o.pt == null ? 'xong' : 'diem';
    function veKieu() { hop.querySelectorAll('[data-kieu]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kieu === kieu); }); $('#ndO', hop).classList.toggle('an', kieu !== 'diem'); }
    veKieu();
    hop.querySelectorAll('[data-kieu]').forEach(function (b) { b.onclick = function () { kieu = b.dataset.kieu; veKieu(); }; });
    function dong() { hop.remove(); }
    hop.addEventListener('click', function (e) { if (e.target === hop) dong(); });
    $('#ndHuy', hop).onclick = dong;
    setTimeout(function () { $('#ndDiem', hop).focus(); }, 0);
    async function gui(yc, nut) {
      nut.disabled = true;
      try { await MT.goi('gvNhapDiem', Object.assign({ ma_giao: o.ma_giao, ma_hs: o.ma_hs }, yc), VAI); dong(); MT.thongBao(yc.xoa ? 'Đã xoá điểm thầy nhập' : 'Đã lưu điểm', 'tot'); if (xong) xong(); }
      catch (e) { nut.disabled = false; var l = $('#ndLoi', hop); l.textContent = e.message; l.classList.remove('an'); }
    }
    if ($('#ndXoa', hop)) $('#ndXoa', hop).onclick = function () { gui({ xoa: true }, this); };
    if ($('#ndLamLai', hop)) $('#ndLamLai', hop).onclick = async function () {
      var n = this;
      if (!n.dataset.hoi) { n.dataset.hoi = '1'; n.textContent = 'Bấm lần nữa để xoá hết'; return; }
      n.disabled = true;
      try {
        var kq = await MT.goi('gvChoLamLai', { ma_giao: o.ma_giao, ma_hs: o.ma_hs, han_nop: $('#ndHanLai', hop).value }, VAI);
        dong(); MT.thongBao('Đã xoá bài cũ, ' + o.ten + ' làm lại, hạn ' + MT.ngayCoThu(kq.han_nop), 'tot'); if (xong) xong();
      } catch (e) { n.disabled = false; var l = $('#ndLoi', hop); l.textContent = e.message; l.classList.remove('an'); }
    };
    if ($('#ndBo', hop)) $('#ndBo', hop).onclick = async function () {
      var n = this; n.disabled = true;
      try { await MT.goi('gvBoBai', { ma_giao: o.ma_giao, ma_hs: o.ma_hs }, VAI); dong(); MT.thongBao('Đã bỏ bài cho em', 'tot'); if (xong) xong(); } catch (e) { n.disabled = false; MT.thongBao(e.message, 'xau'); }
    };
    $('#ndLuu', hop).onclick = function () {
      var yc = { ghi_chu: $('#ndGc', hop).value.trim() }, l = $('#ndLoi', hop);
      if (kieu === 'diem') {
        var v = $('#ndDiem', hop).value.trim().replace(/%$/, '').replace(/,/g, '.'), m = v.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
        if (m) { yc.diem = Number(m[1]); yc.diem_toi_da = Number(m[2]); yc.phan_tram = Math.round(yc.diem / yc.diem_toi_da * 100); }
        else if (/^\d+(\.\d+)?$/.test(v) && Number(v) <= 100) { yc.diem = Number(v); yc.diem_toi_da = 100; yc.phan_tram = Math.round(Number(v)); }
        else { l.textContent = 'Điểm chưa đúng: gõ số phần trăm (0 đến 100) hoặc dạng 8/10'; l.classList.remove('an'); return; }
        if (yc.diem > yc.diem_toi_da) { l.textContent = 'Điểm lớn hơn điểm tối đa'; l.classList.remove('an'); return; }
      } else yc.phan_tram = '';
      gui(yc, this);
    };
  }

  // ---------- Sửa bài đã giao ----------
  async function moSuaBai(maGiao, xong) {
    var d = await taiDuLieu();
    var hop = document.createElement('div'); hop.className = 'hop-mo';
    hop.innerHTML = '<div class="the hop-rong" role="dialog" aria-label="Sửa bài"><p class="dang-tai">Đang tải bài...</p></div>';
    document.body.appendChild(hop);
    function dong() { hop.remove(); }
    var g;
    try { g = await MT.goi('gvChiTietBai', { ma_giao: maGiao }, VAI); }
    catch (e) { $('.the', hop).innerHTML = '<div class="loi-hop">' + esc(e.message) + '</div><button class="nut" data-dong>Đóng</button>'; $('[data-dong]', hop).onclick = dong; return; }
    var laTrang = g.la_trang, coSoan = laTrang || g.co_noi_dung, taiLieu = laTrang && !(g.bai || []).length, nhan = g.nhan;
    var tenCon = {}; (g.bai || []).forEach(function (b) { tenCon[b.ma_giao] = b; });
    var h = '<div style="display:flex;justify-content:space-between;align-items:start;gap:8px"><div><h2 style="font-size:17px;color:var(--tim);margin:0">Sửa ' + (laTrang ? (taiLieu ? 'tài liệu' : 'trang buổi học') : 'bài') + '</h2>' +
      '<p class="nhan-nho" style="margin:2px 0 0">' + esc(tenLop(g.ma_lop)) + (g.rieng ? ', giao riêng ' + g.hoc_sinh.length + ' em' : '') + '. Điểm các em đã làm vẫn giữ nguyên.</p></div><button type="button" class="nut nho" data-dong>Đóng</button></div>' +
      '<label class="nhan-o">' + (laTrang ? 'Tên trang' : 'Tên bài') + '<input class="o-nhap" id="sTen" value="' + esc(g.ten_bai) + '"></label>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="nhan-o">Bài của buổi<input class="o-nhap" type="date" id="sNgay" value="' + esc(g.ngay_buoi) + '"></label>' +
      (taiLieu ? '<span></span>' : '<label class="nhan-o">Hạn nộp<input class="o-nhap" type="date" id="sHan" value="' + esc(g.han_nop) + '"></label>') + '</div>' +
      (laTrang ? '' : '<div><p class="nhan-o" style="margin-bottom:5px">Nhãn</p><div id="sNhan" style="display:flex;flex-wrap:wrap;gap:6px">' + d.nhan.concat(nhan && d.nhan.indexOf(nhan) < 0 ? [nhan] : []).map(function (n) { return '<button type="button" class="chip" data-snhan="' + esc(n) + '" aria-pressed="' + (n === nhan) + '">' + esc(n) + '</button>'; }).join('') + '</div></div>') +
      (g.bai_web ? '<div class="the" style="background:#fff;padding:10px 12px;gap:6px"><p class="nhan-o" style="margin:0">Thay file bài (không bắt buộc)</p><input type="file" id="sFile" accept=".html,.htm,text/html" style="font-size:13px"><span class="nhan-nho" id="sKiem">Link bài giữ nguyên: ' + esc(g.link) + '. Chọn file mới thì học sinh thấy bài mới sau khoảng 1 phút.</span></div>' : '') +
      (!laTrang && !g.bai_web && !g.co_noi_dung ? '<label class="nhan-o">Link bài<input class="o-nhap" id="sLink" value="' + esc(g.link) + '" placeholder="https://..."></label>' : '') +
      (coSoan ? '<div>' + THANH_CONG_CU + '<div class="soan" id="soan" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Nội dung"></div>' +
        '<p class="nhan-nho" style="margin-top:6px">' + (laTrang ? 'Bấm <b>+ Bài tập</b> để thêm bài. Xoá khối bài tập màu vàng khỏi nội dung là bỏ bài đó khỏi trang.' : 'Sửa nội dung rồi bấm Lưu.') + '</p></div>' : '') +
      (g.cach_cham === 'danh_dau' ? '<label style="display:flex;align-items:center;gap:8px;font-weight:700"><input type="checkbox" id="sCanAnh"' + (g.nop_anh === 'khong' ? '' : ' checked') + ' style="width:18px;height:18px;accent-color:var(--tim)"> Học sinh phải gửi ảnh bài làm khi nộp</label>' : '') +
      (laTrang ? '' : '<label class="nhan-o">Lời dặn học sinh<textarea class="o-nhap" id="sDan" rows="2">' + esc(g.loi_dan || '') + '</textarea></label>') +
      '<div id="sLoi" class="loi-hop an"></div>' +
      '<div style="display:flex;justify-content:flex-end;gap:6px"><button type="button" class="nut" data-dong>Huỷ</button><button type="button" class="nut chinh" id="sLuu">Lưu thay đổi</button></div>';
    $('.the', hop).innerHTML = h;
    hop.querySelectorAll('[data-dong]').forEach(function (b) { b.onclick = dong; });
    hop.querySelectorAll('[data-snhan]').forEach(function (b) { b.onclick = function () { nhan = b.dataset.snhan; hop.querySelectorAll('[data-snhan]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
    var baiTrong = {}, demTam = 0, fileMoi = null;
    if (coSoan) {
      var soan = $('#soan', hop);
      soan.innerHTML = MT.lamSach(g.noi_dung || '');
      soan.querySelectorAll('span[data-bai]').forEach(function (sp) { var b = tenCon[sp.getAttribute('data-bai')]; sp.setAttribute('contenteditable', 'false'); sp.textContent = 'Bài tập: ' + (b ? b.ten_bai : '(đã xoá)'); });
      ganSoan(soan, $('#thanhSoan', hop), function (info) { var tam = 'tam' + (++demTam) + Date.now().toString(36); baiTrong[tam] = info; return tam; });
    }
    if ($('#sFile', hop)) $('#sFile', hop).onchange = function () {
      var f = this.files[0]; if (!f) { fileMoi = null; return; } var rd = new FileReader();
      rd.onload = function () { fileMoi = String(rd.result); var l = MT.kiemChuan(fileMoi); $('#sKiem', hop).textContent = l.length ? '✗ ' + l[0] : '✓ Đúng Chuẩn bài, bấm Lưu để thay file'; $('#sKiem', hop).style.color = l.length ? '#8A1C1C' : '#1F7A55'; if (l.length) fileMoi = null; };
      rd.readAsText(f);
    };
    var nut = $('#sLuu', hop), hoiBo = false;
    nut.onclick = async function () {
      var loi = $('#sLoi', hop); loi.classList.add('an');
      function bao(m) { loi.textContent = m; loi.classList.remove('an'); }
      var yc = { ma_giao: g.ma_giao, ten_bai: $('#sTen', hop).value.trim(), ngay_buoi: $('#sNgay', hop).value };
      if (!yc.ten_bai) return bao('Chưa có tên');
      if ($('#sHan', hop)) yc.han_nop = $('#sHan', hop).value;
      if (!laTrang) { yc.nhan = nhan; yc.loi_dan = $('#sDan', hop).value.trim(); }
      if ($('#sCanAnh', hop)) yc.nop_anh = $('#sCanAnh', hop).checked ? '' : 'khong';
      if ($('#sLink', hop)) { yc.link = $('#sLink', hop).value.trim(); if (yc.link && !/^https?:\/\//.test(yc.link)) return bao('Link phải bắt đầu bằng https://'); }
      if (coSoan) {
        var html = MT.lamSach($('#soan', hop).innerHTML), tam = document.createElement('div'); tam.innerHTML = html;
        var khoi = [].map.call(tam.querySelectorAll('span[data-bai]'), function (x) { return x.getAttribute('data-bai'); });
        if (!laTrang && !tam.textContent.trim()) return bao('Chưa có nội dung');
        yc.noi_dung = html;
        if (laTrang) {
          yc.bai = khoi.filter(function (k) { return baiTrong[k]; }).map(function (k) { return Object.assign({ tam: k }, baiTrong[k]); });
          var bo = (g.bai || []).filter(function (b) { return khoi.indexOf(b.ma_giao) < 0; });
          if (bo.length && !hoiBo) {
            hoiBo = true; nut.textContent = 'Bấm lần nữa để lưu';
            return bao('Sẽ bỏ khỏi trang: ' + bo.map(function (b) { return b.ten_bai + (b.so_kq ? ' (' + b.so_kq + ' lượt làm, sẽ ẩn đi)' : ''); }).join(', ') + '. Nếu đúng ý thầy thì bấm Lưu lần nữa.');
          }
        }
      }
      if (fileMoi) yc.file_html = fileMoi;
      nut.disabled = true; nut.textContent = 'Đang lưu...';
      try {
        if (yc.file_html && MT.tachTep(yc.file_html).tep.length) {
          var ma = String(g.link).replace(/\/+$/, '').split('/bai/').pop().split('/')[0];
          yc.file_html = await MT.chuanBiFile(ma, yc.file_html, function (n, t) { nut.textContent = 'Đang đưa video, âm thanh lên ' + n + '/' + t + '...'; }, true);
        }
        await tachTepTruoc(yc, nut);
        var r = await MT.goi('gvSuaBai', yc, VAI);
        dong(); MT.thongBao('Đã lưu' + (r.them ? ', thêm ' + r.them + ' bài' : '') + (r.bo ? ', bỏ ' + r.bo + ' bài' : ''), 'tot');
        if (xong) xong();
      } catch (e) { nut.disabled = false; nut.textContent = 'Lưu thay đổi'; bao(e.message); }
    };
  }
  async function moBaiNop(maGiao) {
    var hop = document.createElement('div'); hop.className = 'hop-mo';
    hop.innerHTML = '<div class="the hop-rong" role="dialog" aria-label="Bài nộp"><p class="dang-tai">Đang tải bài nộp...</p></div>';
    document.body.appendChild(hop);
    hop.addEventListener('click', function (e) { if (e.target === hop || e.target.hasAttribute('data-dong')) hop.remove(); });
    try {
      var d = await MT.goi('gvBaiNop', { ma_giao: maGiao }, VAI), nop = d.hoc_sinh.filter(function (x) { return x.da_lam; }), chua = d.hoc_sinh.filter(function (x) { return !x.da_lam; });
      $('.the', hop).innerHTML = '<div style="display:flex;justify-content:space-between;gap:8px;align-items:start"><div><h2 style="font-size:17px;color:var(--tim);margin:0">' + esc(d.bai.ten_bai) + '</h2><p class="nhan-nho" style="margin:2px 0 0">' + nop.length + '/' + d.hoc_sinh.length + ' em đã nộp</p></div><button class="nut nho" data-dong>Đóng</button></div>' +
        (chua.length ? '<p style="margin:0;font-weight:700;font-size:13px">Chưa nộp: ' + chua.map(function (x) { return esc(x.ten); }).join(', ') + '</p>' : '') +
        nop.map(function (x) {
          return '<div class="bai-nop"><p style="margin:0;font-weight:800">' + esc(x.ten) + ' <span class="nhan-nho" style="display:inline;font-weight:700">' + esc(MT.ngayNgan(String(x.luc).slice(0, 10)) + ' ' + String(x.luc).slice(11, 16)) + (x.phan_tram != null ? ', ' + x.phan_tram + '%' : '') + '</span></p>' +
            (x.anh.length ? '<div class="luoi-anh-gv">' + x.anh.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + esc(u) + '" alt="Bài của ' + esc(x.ten) + '" loading="lazy"></a>'; }).join('') + '</div>' : '') +
            (x.ghi_chu ? (/^https?:\/\//.test(x.ghi_chu) ? '<a href="' + esc(x.ghi_chu) + '" target="_blank" rel="noopener" style="font-weight:800">Mở link bài làm</a>' : '<p style="margin:0;font-size:13.5px">' + esc(x.ghi_chu) + '</p>') : '') +
            (!x.anh.length && !x.ghi_chu ? '<p class="nhan-nho" style="margin:0">Bấm làm xong, không gửi ảnh</p>' : '') + '</div>';
        }).join('');
    } catch (e) { $('.the', hop).innerHTML = '<div class="loi-hop">' + esc(e.message) + '</div><button class="nut" data-dong>Đóng</button>'; }
  }
  function moBoBai(g, maLop) {
    var hop = document.createElement('div'); hop.className = 'hop-mo';
    hop.innerHTML = '<div class="the" role="dialog" aria-label="Bỏ bài cho học sinh"><h2 style="font-size:17px;color:var(--tim)">Bỏ bài cho học sinh</h2><p style="margin:0;font-weight:800">' + esc(g.ten_bai) + '</p>' +
      (g.chua_lam.length ? '<p class="nhan-nho">Các em chưa làm bài này</p><div style="display:flex;flex-direction:column;gap:4px">' + g.chua_lam.map(function (e) {
        return '<label style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:#fff;font-weight:700"><input type="checkbox" value="' + esc(e.ma_hs) + '" checked> ' + esc(e.ten) + '</label>';
      }).join('') + '</div>' : '<p style="margin:0;font-weight:700">Các em đều đã làm bài này.</p>') +
      '<p style="margin:0;padding:9px 12px;border-radius:12px;background:var(--vang-nen);font-weight:700;font-size:13px">Em được bỏ bài sẽ không thấy bài này nữa, không bị tính là chưa làm. Điểm của các em đã làm vẫn giữ.</p>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px"><button class="nut do" id="xoaHet">Xoá bài này khỏi cả lớp</button><span style="display:flex;gap:6px"><button class="nut" id="huyBo">Huỷ</button>' +
      (g.chua_lam.length ? '<button class="nut chinh" id="dongYBo">Bỏ bài cho các em đã chọn</button>' : '') + '</span></div></div>';
    document.body.appendChild(hop);
    function dong() { hop.remove(); }
    hop.addEventListener('click', function (e) { if (e.target === hop) dong(); });
    $('#huyBo', hop).onclick = dong;
    var xoa = $('#xoaHet', hop), lan = 0;
    xoa.onclick = async function () {
      if (!lan++) { xoa.textContent = 'Bấm lần nữa để xoá hẳn'; return; }
      try { await MT.goi('gvXoaBai', { ma_giao: g.ma_giao }, VAI); dong(); MT.thongBao('Đã xoá bài', 'tot'); veKho(maLop); } catch (e) { MT.thongBao(e.message, 'xau'); }
    };
    var ok = $('#dongYBo', hop);
    if (ok) ok.onclick = async function () {
      var chon = [].map.call(hop.querySelectorAll('input:checked'), function (i) { return i.value; });
      if (!chon.length) return dong();
      ok.disabled = true;
      try { await MT.goi('gvBoBai', { ma_giao: g.ma_giao, ma_hs_ds: chon }, VAI); dong(); MT.thongBao('Đã bỏ bài cho ' + chon.length + ' em', 'tot'); veKho(maLop); } catch (e) { ok.disabled = false; MT.thongBao(e.message, 'xau'); }
    };
  }

  // ---------- Lớp, học sinh, phụ huynh ----------
  var THU_HOC = [['2', 'T2'], ['3', 'T3'], ['4', 'T4'], ['5', 'T5'], ['6', 'T6'], ['7', 'T7'], ['CN', 'CN']];
  async function veLopHs(ma) {
    var d = await MT.goi('gvLopHs', {}, VAI);
    var lops = d.lop.filter(function (l) { return l.dang_hoc; });
    if (!ma || !lops.some(function (l) { return l.ma_lop === ma; })) ma = lops.length ? lops[0].ma_lop : '';
    var l = lops.filter(function (x) { return x.ma_lop === ma; })[0];
    var phTheoMa = {}; d.phu_huynh.forEach(function (p) { phTheoMa[p.ma_ph] = p; });
    var hsLop = d.hoc_sinh.filter(function (h) { return h.lop.indexOf(ma) >= 0; }).sort(function (a, b) { return a.ten_goi.localeCompare(b.ten_goi, 'vi'); });
    var h = '<div class="dau-gv"><h1>Lớp, học sinh, phụ huynh</h1><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="nut" id="themLop">+ Thêm lớp</button>' +
      (l ? '<button class="nut" id="danDs">Dán danh sách</button><button class="nut chinh" id="themHs">+ Thêm học sinh</button>' : '') + '</div></div>';
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + lops.map(function (x) {
      var n = d.hoc_sinh.filter(function (hs) { return hs.lop.indexOf(x.ma_lop) >= 0; }).length;
      return '<a class="chip" aria-pressed="' + (x.ma_lop === ma) + '" href="#/lop-hs/' + encodeURIComponent(x.ma_lop) + '">' + esc(x.ten) + ' · ' + n + ' em</a>';
    }).join('') + '</div>';
    if (!l) { nd.innerHTML = h + '<div class="the">Chưa có lớp nào. Bấm + Thêm lớp.</div>'; ganLopHs(d, null, ma); return; }
    h += '<div class="the" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;margin-bottom:12px">' +
      '<div style="display:flex;gap:18px;flex-wrap:wrap"><div><p class="nhan-nho" style="margin:0">Học sinh gõ ở ô Lớp</p><p style="margin:2px 0 0;font-weight:800;font-size:18px">' + esc(l.ten) + '</p></div>' +
      '<div><p class="nhan-nho" style="margin:0">Lịch học</p><p style="margin:2px 0 0;font-weight:800">' + esc(l.lich || (l.thu.length ? l.thu.map(function (t) { return t === 'CN' ? 'CN' : 'T' + t; }).join(', ') : 'Chưa có')) + (l.gio ? ', ' + esc(l.gio) : '') + '</p></div></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="nut nho" id="chepDn">Chép cách đăng nhập gửi Zalo</button><button class="nut nho" id="suaLop">Sửa lớp</button><button class="nut nho do" id="xoaLop">Xoá lớp</button></div></div>';
    if (!hsLop.length) h += '<div class="the">Lớp chưa có học sinh. Bấm + Thêm học sinh hoặc Dán danh sách.</div>';
    else {
      h += '<div class="the" style="overflow-x:auto"><table class="bang"><thead><tr><th>Học sinh</th><th>Ngày sinh (đăng nhập)</th><th>Phụ huynh</th><th>Phụ huynh đăng nhập</th><th>Lần vào gần nhất</th><th></th></tr></thead><tbody>';
      hsLop.forEach(function (hs) {
        var p = phTheoMa[hs.ma_ph];
        var lopKhac = hs.lop.filter(function (m) { return m !== ma; }).map(function (m) { var x = d.lop.filter(function (y) { return y.ma_lop === m; })[0]; return x ? x.ten : m; });
        h += '<tr><td>' + esc(hs.ten_goi) + '<br><span class="nhan-nho" style="font-weight:700">' + esc(hs.ho_ten) + (lopKhac.length ? ' · học cả ' + esc(lopKhac.join(', ')) : '') + '</span></td>' +
          '<td style="font-weight:800;font-size:16px">' + esc(hs.ngay_sinh) + (hs.nam_sinh ? '<br><span class="nhan-nho">năm ' + esc(hs.nam_sinh) + '</span>' : '<br><span class="nhan-nho">chưa có năm sinh</span>') + (hs.mat_khau !== hs.ngay_sinh ? '<br><span class="nhan-nho">mật khẩu ' + esc(hs.mat_khau) + '</span>' : '') + '</td>' +
          '<td>' + (p ? esc(p.ho_ten) + '<br><span class="nhan-nho" style="font-weight:700">' + esc(p.sdt) + '</span>' : '<span class="nhan-nho">Chưa có</span>') + '</td>' +
          '<td>' + (hs.ph_ten_con ? esc(hs.ph_ten_con) + '<br>mật khẩu <b>' + esc(hs.ngay_sinh + (hs.nam_sinh || '')) + '</b>' : p ? esc(p.sdt) + '<br>mật khẩu <b>' + esc(p.mat_khau) + '</b>' : '') + '</td>' +
          '<td class="nhan-nho">' + (hs.lan_vao_cuoi ? esc(MT.ngayNgan(hs.lan_vao_cuoi.slice(0, 10)) + ' ' + hs.lan_vao_cuoi.slice(11, 16)) : 'Chưa vào') + '</td>' +
          '<td style="white-space:nowrap"><button class="nut nho" data-sua="' + esc(hs.ma_hs) + '">Sửa</button> <button class="nut nho do" data-xoa="' + esc(hs.ma_hs) + '">Xoá</button></td></tr>';
      });
      h += '</tbody></table></div>';
    }
    nd.innerHTML = h;
    ganLopHs(d, l, ma);
  }
  function ganLopHs(d, l, ma) {
    $('#themLop').onclick = function () { moLop(null); };
    if (!l) return;
    $('#themHs').onclick = function () { moHs(d, null, ma); };
    $('#danDs').onclick = function () { moDanDs(d, ma); };
    $('#suaLop').onclick = function () { moLop(l); };
    var xl = $('#xoaLop'), lan = 0;
    xl.onclick = async function () {
      if (!lan++) { xl.textContent = 'Bấm lần nữa để xoá'; return; }
      try { await MT.goi('gvXoaLop', { ma_lop: l.ma_lop }, VAI); MT.thongBao('Đã xoá lớp', 'tot'); location.hash = '#/lop-hs'; duLieu = null; veLopHs(''); } catch (e) { MT.thongBao(e.message, 'xau'); xl.textContent = 'Xoá lớp'; lan = 0; }
    };
    $('#chepDn').onclick = function () {
      MT.chep('Các em vào làm bài tập về nhà trên web: ' + location.origin + '/\nChọn "Học sinh", ô Lớp gõ ' + l.ten + ', ô Ngày sinh gõ 4 số ngày và tháng sinh của em (ví dụ sinh 24/02 thì gõ 2402).\nPhụ huynh chọn "Phụ huynh", đăng nhập bằng số điện thoại và mật khẩu thầy gửi riêng.');
    };
    nd.querySelectorAll('[data-sua]').forEach(function (b) { b.onclick = function () { moHs(d, d.hoc_sinh.filter(function (x) { return x.ma_hs === b.dataset.sua; })[0], ma); }; });
    nd.querySelectorAll('[data-xoa]').forEach(function (b) {
      var lan2 = 0;
      b.onclick = async function () {
        if (!lan2++) { b.textContent = 'Bấm lần nữa'; return; }
        try { await MT.goi('gvXoaHs', { ma_hs: b.dataset.xoa }, VAI); MT.thongBao('Đã xoá học sinh', 'tot'); duLieu = null; veLopHs(ma); } catch (e) { MT.thongBao(e.message, 'xau'); }
      };
    });
  }
  function hopMo(tieuDe, noiDung) {
    var hop = document.createElement('div'); hop.className = 'hop-mo';
    hop.innerHTML = '<div class="the" role="dialog" aria-label="' + esc(tieuDe) + '"><h2 style="font-size:17px;color:var(--tim)">' + esc(tieuDe) + '</h2>' + noiDung +
      '<div id="hopLoi" class="loi-hop an"></div><div style="display:flex;justify-content:flex-end;gap:6px"><button class="nut" data-dong>Huỷ</button><button class="nut chinh" data-luu>Lưu</button></div></div>';
    document.body.appendChild(hop);
    hop.addEventListener('click', function (e) { if (e.target === hop || e.target.hasAttribute('data-dong')) hop.remove(); });
    hop.loi = function (m) { var x = $('#hopLoi', hop); x.textContent = m; x.classList.remove('an'); };
    return hop;
  }
  function o(id, nhan, giaTri, them) { return '<label class="nhan-o">' + nhan + '<input class="o-nhap" id="' + id + '" value="' + esc(giaTri || '') + '" ' + (them || '') + '></label>'; }
  function moLop(l) {
    var hop = hopMo(l ? 'Sửa lớp' : 'Thêm lớp',
      o('lTen', 'Tên lớp (học sinh gõ tên này khi đăng nhập)', l ? l.ten : '', 'placeholder="Ví dụ: GB8"' + (l ? ' disabled' : '')) +
      (l ? '<p class="nhan-nho" style="margin:-4px 0 0">Tên lớp dùng để đăng nhập nên không đổi được.</p>' : '') +
      '<div class="nhan-o">Thứ học<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">' + THU_HOC.map(function (t) {
        return '<label class="chip"><input type="checkbox" value="' + t[0] + '"' + (l && l.thu.indexOf(t[0]) >= 0 ? ' checked' : '') + ' style="margin-right:5px">' + t[1] + '</label>';
      }).join('') + '</div></div>' +
      o('lGio', 'Giờ học (mỗi thứ một giờ thì ghi T4 20:00, CN 8:30)', l ? l.gio : '', 'placeholder="Ví dụ: 18:00"') +
      o('lLich', 'Ghi lịch cho học sinh xem (tuỳ chọn)', l ? l.lich : '', 'placeholder="Ví dụ: Thứ Ba và Thứ Sáu, 18:00"') +
      o('lSheet', 'Link Google Sheet nhật ký (nếu lớp ghi nhật ký trong Sheet)', l ? l.sheet_nhat_ky : '', 'placeholder="https://docs.google.com/spreadsheets/d/..."') +
      '<p class="nhan-nho" style="margin:-4px 0 0">Có link thì Nhật ký buổi học của lớp lấy từ Sheet (tab có cột Học sinh, Điểm danh), web chỉ hiện lại.</p>');
    $('[data-luu]', hop).onclick = async function () {
      var thu = [].map.call(hop.querySelectorAll('input[type=checkbox]:checked'), function (x) { return x.value; });
      try {
        var r = await MT.goi('gvLuuLop', { ma_lop: l ? l.ma_lop : '', ten_lop: l ? l.ten : $('#lTen', hop).value, thu: thu.join(','), gio: $('#lGio', hop).value, lich: $('#lLich', hop).value, sheet_nhat_ky: $('#lSheet', hop).value }, VAI);
        hop.remove(); MT.thongBao('Đã lưu lớp', 'tot'); duLieu = null; location.hash = '#/lop-hs/' + encodeURIComponent(r.ma_lop); veLopHs(r.ma_lop);
      } catch (e) { hop.loi(e.message); }
    };
  }
  function moHs(d, hs, ma) {
    var p = hs ? d.phu_huynh.filter(function (x) { return x.ma_ph === hs.ma_ph; })[0] : null;
    var lops = d.lop.filter(function (x) { return x.dang_hoc; });
    var hop = hopMo(hs ? 'Sửa học sinh' : 'Thêm học sinh',
      o('hTen', 'Họ và tên', hs ? hs.ho_ten : '', 'placeholder="Ví dụ: Nguyễn Văn An"') +
      o('hGoi', 'Tên gọi (hiện trên web)', hs ? hs.ten_goi : '', 'placeholder="Để trống thì lấy 2 chữ cuối của tên"') +
      o('hNgay', 'Ngày tháng năm sinh (học sinh đăng nhập bằng 4 số đầu, phụ huynh bằng cả 8 số)', hs ? hs.ngay_sinh + (hs.nam_sinh || '') : '', 'maxlength="10" placeholder="Ví dụ: 24022012"') +
      '<div class="nhan-o">Học lớp<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">' + lops.map(function (x) {
        var co = hs ? hs.lop.indexOf(x.ma_lop) >= 0 : x.ma_lop === ma;
        return '<label class="chip"><input type="checkbox" value="' + esc(x.ma_lop) + '"' + (co ? ' checked' : '') + ' style="margin-right:5px">' + esc(x.ten) + '</label>';
      }).join('') + '</div></div>' +
      o('pTen', 'Tên phụ huynh', p ? p.ho_ten : '', 'placeholder="Ví dụ: Nguyễn Thị Lan"') +
      o('pSdt', 'Số điện thoại phụ huynh (dùng để phụ huynh đăng nhập)', p ? p.sdt : '', 'inputmode="tel"') +
      '<p class="nhan-nho" style="margin:-4px 0 0">Số điện thoại đã có (anh chị em) thì dùng chung một tài khoản phụ huynh. Số mới thì web tạo mật khẩu 6 số.</p>');
    $('[data-luu]', hop).onclick = async function () {
      var lopChon = [].map.call(hop.querySelectorAll('input[type=checkbox]:checked'), function (x) { return x.value; });
      try {
        await MT.goi('gvLuuHs', { ma_hs: hs ? hs.ma_hs : '', ho_ten: $('#hTen', hop).value, ten_goi: $('#hGoi', hop).value, ngay_sinh: $('#hNgay', hop).value, lop: lopChon, ph_ten: $('#pTen', hop).value, ph_sdt: $('#pSdt', hop).value }, VAI);
        hop.remove(); MT.thongBao('Đã lưu', 'tot'); duLieu = null; veLopHs(ma);
      } catch (e) { hop.loi(e.message); }
    };
  }
  function moDanDs(d, ma) {
    var l = d.lop.filter(function (x) { return x.ma_lop === ma; })[0];
    var hop = hopMo('Dán danh sách vào lớp ' + l.ten,
      '<p class="nhan-nho" style="margin:0">Mỗi dòng một em: Họ tên, Ngày sinh, Tên phụ huynh, Số điện thoại. Cách nhau bằng dấu phẩy, dấu | hoặc dán thẳng từ Google Sheet. Ngày sinh gõ 24/02 hoặc 24/02/2012 đều được.</p>' +
      '<textarea class="o-nhap" id="dsDan" rows="9" style="min-height:180px;padding:10px;font-family:inherit" placeholder="Nguyễn Văn An, 24/02/2012, Nguyễn Thị Lan, 0912345678"></textarea>');
    var luu = $('[data-luu]', hop); luu.textContent = 'Thêm các em';
    luu.onclick = async function () {
      var dong = $('#dsDan', hop).value.split('\n').map(function (x) { return x.trim(); }).filter(String);
      if (!dong.length) return hop.loi('Chưa dán dòng nào');
      luu.disabled = true; var xong = 0, loi = [];
      for (var i = 0; i < dong.length; i++) {
        var c = dong[i].split(/\t|\||,/).map(function (x) { return x.trim(); });
        var ngay = (c[1] || '').match(/(\d{1,2})\D+(\d{1,2})(?:\D+(\d{4}))?/);
        var ns = ngay ? ('0' + ngay[1]).slice(-2) + ('0' + ngay[2]).slice(-2) + (ngay[3] || '') : (c[1] || '').replace(/\D/g, '');
        luu.textContent = 'Đang thêm ' + (i + 1) + '/' + dong.length;
        try { await MT.goi('gvLuuHs', { ho_ten: c[0], ngay_sinh: ns, lop: [ma], ph_ten: c[2] || '', ph_sdt: c[3] || '' }, VAI); xong++; }
        catch (e) { loi.push((c[0] || 'Dòng ' + (i + 1)) + ': ' + e.message); }
      }
      duLieu = null;
      if (loi.length) { hop.loi('Đã thêm ' + xong + ' em. Chưa thêm được: ' + loi.join(' / ')); luu.disabled = false; luu.textContent = 'Thêm các em'; veLopHs(ma); return; }
      hop.remove(); MT.thongBao('Đã thêm ' + xong + ' em', 'tot'); veLopHs(ma);
    };
  }

  // ---------- Nhật ký buổi học ----------
  var DIEM_DANH = ['Có mặt', 'Đi muộn', 'Nghỉ có phép', 'Nghỉ không phép'];
  var BTVN = ['✓ Đủ', '↻ Nộp bù', '◐ Thiếu', '✗ Chưa làm'];
  var MAU_BTVN = { '✓ Đủ': '#DDF4E9', '↻ Nộp bù': '#FFF1C7', '◐ Thiếu': '#FFE2CC', '✗ Chưa làm': '#FFD9D6' };
  var MAU_DD = { 'Có mặt': '#DDF4E9', 'Đi muộn': '#FFF1C7', 'Nghỉ có phép': '#E6E1F2', 'Nghỉ không phép': '#FFD9D6' };
  function ptBtvn(o, n) {
    var diem = { '✓ Đủ': 1, '↻ Nộp bù': 1, '◐ Thiếu': 0.5, '✗ Chưa làm': 0 }, t = 0, c = 0;
    for (var i = 1; i <= n; i++) { var v = o['btvn' + i]; if (v in diem) { t += diem[v]; c++; } }
    return c ? Math.round(t / c * 100) + '%' : '';
  }
  function soBtvn(noiDung) {
    var m = 0; String(noiDung || '').replace(/BTVN\s*(\d)/gi, function (_, d) { m = Math.max(m, Number(d)); });
    return Math.min(4, Math.max(m, 1));
  }
  function ngayDep(n) { return n ? MT.ngayCoThu(n) : ''; }
  async function veNhatKy(ma, maBuoi) {
    await taiDuLieu();
    var lops = duLieu.lop;
    if (!ma || !lops.some(function (l) { return l.ma_lop === ma; })) ma = lops.length ? lops[0].ma_lop : '';
    var h = '<div class="dau-gv"><h1>Nhật ký buổi học</h1><span id="nkLuu" class="nhan-nho"></span></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + lops.map(function (l) {
        return '<a class="chip" aria-pressed="' + (l.ma_lop === ma) + '" href="#/nhat-ky/' + encodeURIComponent(l.ma_lop) + '">' + esc(l.ten) + '</a>';
      }).join('') + '</div>';
    if (!ma) { nd.innerHTML = h + '<div class="the">Chưa có lớp.</div>'; return; }
    var nk = await MT.goi('gvNhatKy', { ma_lop: ma }, VAI), ds = nk.buoi;
    if (!maBuoi && ds.length) {
      var hn = MT.homNay(), qua = ds.filter(function (b) { return b.ngay <= hn; });
      maBuoi = (qua.length ? qua[0] : ds[ds.length - 1]).ma_buoi; // buổi gần nhất đã học
    }
    if (nk.sheet) h += '<div class="the" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px;background:#EEF8F3">' +
      '<div><p style="margin:0;font-weight:800">Nhật ký lớp này lấy từ Google Sheet</p><p class="nhan-nho" style="margin:2px 0 0">Thầy (hoặc AI) điền trong Sheet, web tự cập nhật 5 phút một lần' + (nk.lan_dong_bo ? '. Lần gần nhất: ' + esc(MT.ngayNgan(nk.lan_dong_bo.slice(0, 10)) + ' ' + nk.lan_dong_bo.slice(11, 16)) : '. Chưa cập nhật lần nào.') + '</p></div>' +
      '<div style="display:flex;gap:6px"><a class="nut nho" href="' + esc(nk.sheet) + '" target="_blank" rel="noopener">Mở Google Sheet</a><button class="nut nho chinh" id="nkDongBo">Cập nhật ngay</button></div></div>';
    h += '<div class="nk-khung"><aside class="nk-ds"><div class="the" style="padding:10px;display:flex;flex-direction:column;gap:6px">' +
      (nk.sheet ? '' : '<div style="display:flex;gap:6px"><input class="o-nhap" type="date" id="nkNgayMoi" value="' + MT.homNay() + '" style="min-height:38px;flex:1"><button class="nut nho chinh" id="nkThem">+ Buổi</button></div>') +
      (ds.length ? ds.slice().sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; }).map(function (b) {
        return '<a class="nk-buoi" aria-current="' + (b.ma_buoi === maBuoi) + '" href="#/nhat-ky/' + encodeURIComponent(ma) + '/' + encodeURIComponent(b.ma_buoi) + '"><b>Buổi ' + esc(b.so_buoi) + '</b> · ' + esc(ngayDep(b.ngay)) +
          '<span>' + (b.da_ghi ? b.co_mat + '/' + b.si_so + ' có mặt' : 'Chưa điểm danh') + '</span></a>';
      }).join('') : '<p class="nhan-nho" style="margin:4px">Chưa có buổi nào. Chọn ngày rồi bấm + Buổi.</p>') + '</div></aside><section class="nk-chinh" id="nkChinh"></section></div>';
    nd.innerHTML = h;
    var nutDb = $('#nkDongBo');
    if (nutDb) nutDb.onclick = async function () {
      var url = (window.CAU_HINH || {}).DONG_BO; if (!url) return MT.thongBao('Chưa có địa chỉ đồng bộ', 'xau');
      nutDb.disabled = true; nutDb.textContent = 'Đang lấy từ Sheet...';
      try {
        var r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ hanh_dong: 'dongBoNgay' }) }).then(function (x) { return x.json(); });
        if (!r.ok) throw new Error(r.loi);
        MT.thongBao('Đã cập nhật từ Sheet', 'tot'); MT.moiKho(VAI, {}); veNhatKy(ma, maBuoi);
      } catch (e) { MT.thongBao('Chưa cập nhật được: ' + e.message, 'xau'); nutDb.disabled = false; nutDb.textContent = 'Cập nhật ngay'; }
    };
    if ($('#nkThem')) $('#nkThem').onclick = async function () {
      try { var r = await MT.goi('gvLuuBuoi', { ma_lop: ma, ngay: $('#nkNgayMoi').value, noi_dung: 'Bài học:\nBTVN 1:\nBTVN 2:' }, VAI); location.hash = '#/nhat-ky/' + encodeURIComponent(ma) + '/' + encodeURIComponent(r.ma_buoi); }
      catch (e) { MT.thongBao(e.message, 'xau'); }
    };
    if (maBuoi) await veBuoi(ma, maBuoi);
  }
  async function veBuoi(ma, maBuoi) {
    var c = $('#nkChinh'); c.innerHTML = '<p class="dang-tai">Đang tải...</p>';
    var d = await MT.goi('gvBuoi', { ma_buoi: maBuoi }, VAI), b = d.buoi, n = soBtvn(b.noi_dung);
    var luuTxt = $('#nkLuu');
    function trangThai(t) { if (luuTxt) luuTxt.textContent = t; }
    var h = '<div class="the" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;justify-content:space-between"><div style="display:flex;gap:8px;align-items:end"><h2 style="margin:0;font-size:18px;color:var(--tim)">Buổi ' + esc(b.so_buoi) + '</h2>' +
      '<input class="o-nhap" type="date" id="nkNgay" value="' + esc(b.ngay) + '" style="min-height:36px;width:auto"></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="nut nho" id="nkCoMat">Cả lớp có mặt</button><button class="nut nho" id="nkChep">Chép nhận xét</button><button class="nut nho vang" id="nkBaoPh">Báo phụ huynh</button><button class="nut nho do" id="nkXoa">Xoá buổi</button></div></div>' +
      '<label class="nhan-o">Nội dung học và BTVN <span class="nhan-nho" style="font-weight:700">(ghi "BTVN 1:", "BTVN 2:"... thì bảng hiện đủ số cột BTVN)</span><textarea class="o-nhap" id="nkNoiDung" rows="4" style="min-height:90px;padding:10px;font-family:inherit;line-height:1.45">' + esc(b.noi_dung) + '</textarea></label>' +
      (d.bai_web.length ? '<p class="nhan-nho" style="margin:0">Bài giao trên web buổi này: ' + d.bai_web.map(function (x) { return esc(x.ten_bai); }).join(', ') + '. Cột "Web" tự đếm em đã làm.</p>' : '') + '</div>';
    h += '<div class="the" style="overflow-x:auto;padding:10px"><table class="bang nk-bang"><thead><tr><th>Học sinh</th><th>Điểm danh</th><th>Muộn</th>';
    for (var i = 1; i <= n; i++) h += '<th>BTVN ' + i + '</th>';
    h += '<th>Nộp bù</th><th>%</th>' + (d.bai_web.length ? '<th>Web</th>' : '') + '<th>KT đầu giờ</th><th>Ý thức</th><th>Nhận xét</th><th>Báo PH</th></tr></thead><tbody>';
    d.hang.forEach(function (o, k) {
      h += '<tr data-hs="' + esc(o.ma_hs) + '"><td>' + esc(o.ten) + '</td>' +
        '<td><select data-c="diem_danh" style="background:' + (MAU_DD[o.diem_danh] || '#fff') + '"><option value=""></option>' + DIEM_DANH.map(function (v) { return '<option' + (o.diem_danh === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></td>' +
        '<td><input data-c="muon_phut" value="' + esc(o.muon_phut) + '" inputmode="numeric" style="width:46px" placeholder="phút"></td>';
      for (var i2 = 1; i2 <= n; i2++) h += '<td><select data-c="btvn' + i2 + '" style="background:' + (MAU_BTVN[o['btvn' + i2]] || '#fff') + '"><option value=""></option>' + BTVN.map(function (v) { return '<option' + (o['btvn' + i2] === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></td>';
      h += '<td><input data-c="ngay_nop_bu" value="' + esc(o.ngay_nop_bu) + '" style="width:86px" placeholder="dd/mm"></td><td class="nk-pt" style="font-weight:800">' + ptBtvn(o, n) + '</td>' +
        (d.bai_web.length ? '<td style="font-weight:800">' + (o.web_tong ? o.web_lam + '/' + o.web_tong : '') + '</td>' : '') +
        '<td><input data-c="kt_dau_gio" value="' + esc(o.kt_dau_gio) + '" style="width:92px" placeholder="vd 8,5"></td>' +
        '<td><input data-c="y_thuc" value="' + esc(o.y_thuc) + '" list="nkYThuc" style="width:96px"></td>' +
        '<td><textarea data-c="nhan_xet" rows="1" style="width:230px">' + esc(o.nhan_xet) + '</textarea></td>' +
        '<td style="text-align:center"><input type="checkbox" data-c="da_bao_ph"' + (o.da_bao_ph ? ' checked' : '') + '></td></tr>';
    });
    h += '</tbody></table><datalist id="nkYThuc"><option>Tốt</option><option>Khá</option><option>Chưa tập trung</option><option>Nói chuyện riêng</option></datalist></div>';
    c.innerHTML = h;
    var nBao = $('#nkBaoPh'), lanBao = 0; // gửi thông báo tới điện thoại phụ huynh đã bật
    nBao.onclick = async function () {
      if (!lanBao++) { nBao.textContent = 'Bấm lần nữa để gửi'; return; }
      nBao.disabled = true; nBao.textContent = 'Đang gửi...';
      try {
        var r = await MT.goi('gvBaoPh', { ma_buoi: maBuoi }, VAI);
        MT.thongBao((r.da_gui.length ? 'Đã báo phụ huynh của ' + r.da_gui.join(', ') + '. ' : '') + (r.loi.length ? 'Gửi lỗi: ' + r.loi.join(', ') + '. ' : '') + (r.chua_bat.length ? 'Chưa bật thông báo: ' + r.chua_bat.join(', ') : ''), r.da_gui.length ? 'tot' : 'xau');
      } catch (e) { MT.thongBao(e.message, 'xau'); }
      nBao.disabled = false; nBao.textContent = 'Báo phụ huynh'; lanBao = 0;
    };
    if (b.tu_sheet) {
      c.classList.add('nk-chi-xem');
      c.querySelectorAll('[data-c], #nkNoiDung, #nkNgay').forEach(function (x) { x.disabled = true; });
      ['#nkCoMat', '#nkXoa'].forEach(function (k) { var x = $(k, c); if (x) x.remove(); });
      var ghiChu = $('label.nhan-o span.nhan-nho', c); if (ghiChu) ghiChu.textContent = '(sửa trong Google Sheet)';
      $('#nkChep').onclick = function () {
        var dong = [].map.call(c.querySelectorAll('tr[data-hs]'), function (tr) { var g = {}; tr.querySelectorAll('[data-c]').forEach(function (x) { g[x.dataset.c] = x.value; }); var t = $('td', tr).textContent; var x = [g.diem_danh, g.kt_dau_gio && 'KT ' + g.kt_dau_gio, g.nhan_xet].filter(Boolean).join('. '); return x ? t + ': ' + x : ''; }).filter(Boolean);
        MT.chep('Buổi ' + b.so_buoi + ' (' + ngayDep(b.ngay) + ')\n' + dong.join('\n'));
      };
      return;
    }
    // Tự lưu: mỗi dòng gom thay đổi, 0,7 giây sau lần gõ cuối thì gửi
    var cho = {}, hen = null;
    function giaTri(tr) { var o = { ma_hs: tr.dataset.hs }; tr.querySelectorAll('[data-c]').forEach(function (x) { o[x.dataset.c] = x.type === 'checkbox' ? (x.checked ? 'co' : '') : x.value; }); return o; }
    function guiSau(tr) {
      cho[tr.dataset.hs] = tr; trangThai('Đang lưu...'); clearTimeout(hen);
      hen = setTimeout(async function () {
        var hang = Object.keys(cho).map(function (k) { return giaTri(cho[k]); }); cho = {};
        try { await MT.goi('gvLuuNhatKy', { ma_buoi: maBuoi, hang: hang }, VAI); trangThai('Đã lưu ' + new Date().toTimeString().slice(0, 5)); }
        catch (e) { trangThai(''); MT.thongBao('Chưa lưu được: ' + e.message, 'xau'); }
      }, 700);
    }
    c.querySelectorAll('tr[data-hs]').forEach(function (tr) {
      tr.querySelectorAll('[data-c]').forEach(function (x) {
        var su = x.tagName === 'SELECT' || x.type === 'checkbox' ? 'change' : 'input';
        x.addEventListener(su, function () {
          if (x.tagName === 'SELECT') x.style.background = (x.dataset.c === 'diem_danh' ? MAU_DD : MAU_BTVN)[x.value] || '#fff';
          if (/^btvn/.test(x.dataset.c)) $('.nk-pt', tr).textContent = ptBtvn(giaTri(tr), n);
          guiSau(tr);
        });
      });
    });
    var nd2 = $('#nkNoiDung'), henNd = null;
    function luuBuoi() {
      clearTimeout(henNd); trangThai('Đang lưu...');
      henNd = setTimeout(async function () {
        try { await MT.goi('gvLuuBuoi', { ma_buoi: maBuoi, ngay: $('#nkNgay').value, noi_dung: nd2.value }, VAI); trangThai('Đã lưu ' + new Date().toTimeString().slice(0, 5)); if (soBtvn(nd2.value) !== n) veBuoi(ma, maBuoi); }
        catch (e) { trangThai(''); MT.thongBao(e.message, 'xau'); }
      }, 900);
    }
    nd2.addEventListener('input', luuBuoi); $('#nkNgay').addEventListener('change', luuBuoi);
    $('#nkCoMat').onclick = function () {
      c.querySelectorAll('tr[data-hs]').forEach(function (tr) { var s2 = $('[data-c=diem_danh]', tr); if (!s2.value) { s2.value = 'Có mặt'; s2.style.background = MAU_DD['Có mặt']; guiSau(tr); } });
    };
    $('#nkChep').onclick = function () {
      var dong = [].map.call(c.querySelectorAll('tr[data-hs]'), function (tr) { var o = giaTri(tr), t = $('td', tr).textContent; var x = [o.diem_danh, o.kt_dau_gio && 'KT ' + o.kt_dau_gio, o.nhan_xet].filter(Boolean).join('. '); return x ? t + ': ' + x : ''; }).filter(Boolean);
      MT.chep('Buổi ' + b.so_buoi + ' (' + ngayDep(b.ngay) + ')\n' + dong.join('\n'));
    };
    var xb = $('#nkXoa'), lan = 0;
    xb.onclick = async function () {
      if (!lan++) { xb.textContent = 'Bấm lần nữa để xoá'; return; }
      try { await MT.goi('gvXoaBuoi', { ma_buoi: maBuoi }, VAI); location.hash = '#/nhat-ky/' + encodeURIComponent(ma); } catch (e) { MT.thongBao(e.message, 'xau'); }
    };
  }

  // ---------- Cài đặt ----------
  async function veCaiDat() {
    var d = await MT.goi('gvCaiDat', {}, VAI);
    function o2(k, nhan, them) { return '<label class="nhan-o">' + nhan + '<input class="o-nhap" data-k="' + k + '" value="' + esc(d[k] || '') + '" ' + (them || '') + '></label>'; }
    nd.innerHTML = '<div class="dau-gv"><h1>Cài đặt</h1><button class="nut chinh" id="cdLuu">Lưu cài đặt</button></div>' +
      '<div class="cd-luoi"><section class="the" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:16px;margin:0">Giáo viên</h2>' +
      o2('ten_giao_vien', 'Tên hiện trên web') + o2('mat_khau_giao_vien', 'Mật khẩu trang giáo viên (ít nhất 6 ký tự)') + '</section>' +
      '<section class="the" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:16px;margin:0">Chuyển khoản học phí</h2><p class="nhan-nho" style="margin:0">Hiện ở trang Học phí của phụ huynh, kèm mã QR.</p>' +
      o2('ngan_hang', 'Ngân hàng', 'placeholder="Ví dụ: Vietcombank hoặc VCB"') + o2('so_tai_khoan', 'Số tài khoản', 'inputmode="numeric"') + o2('chu_tai_khoan', 'Chủ tài khoản', 'placeholder="Viết hoa không dấu, ví dụ NGUYEN CONG THINH"') + '</section>' +
      '<section class="the" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:16px;margin:0">Bài tập về nhà</h2>' +
      o2('nhan', 'Các nhãn bài tập (cách nhau dấu phẩy)') +
      '<label style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" id="cdBoTro"' + (String(d.bo_tro_tinh_vao_thang).toLowerCase() === 'co' ? ' checked' : '') + '> Bài giao riêng (bổ trợ) tính vào kết quả tháng</label></section>' +
      '<section class="the" style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:16px;margin:0">Tải file bài lên từ web</h2><p style="margin:0;font-weight:800">' + (d.co_github ? 'Đã nối GitHub, dùng được.' : 'Chưa nối GitHub.') + '</p>' +
      (d.co_github ? '' : '<p class="nhan-nho" style="margin:0">Thầy tạo token GitHub rồi thêm vào Supabase, mục Edge Functions, Secrets, tên GITHUB_TOKEN. Trong lúc chưa có, giao bài bằng link vẫn bình thường.</p>') + '</section></div>';
    $('#cdLuu').onclick = async function () {
      var moi = {}; nd.querySelectorAll('[data-k]').forEach(function (x) { moi[x.dataset.k] = x.value; });
      moi.bo_tro_tinh_vao_thang = $('#cdBoTro').checked ? 'co' : 'khong';
      var nut = this; nut.disabled = true;
      try { await MT.goi('gvLuuCaiDat', { cai_dat: moi }, VAI); duLieu = null; MT.thongBao('Đã lưu cài đặt', 'tot'); } catch (e) { MT.thongBao(e.message, 'xau'); }
      nut.disabled = false;
    };
  }

  // ---------- chung: hàng chọn lớp ----------
  function chonLop(duongDan, ma) {
    return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + duLieu.lop.map(function (l) {
      return '<a class="chip" aria-pressed="' + (l.ma_lop === ma) + '" href="#/' + duongDan + '/' + encodeURIComponent(l.ma_lop) + '">' + esc(l.ten) + '</a>';
    }).join('') + '</div>';
  }
  function so10(v) { return v == null ? '–' : String(v).replace('.', ','); }

  // ---------- Điểm kiểm tra ----------
  // ---------- Học phí: phụ huynh thấy ngay khi lưu ----------
  async function veHocPhi(thang) {
    var d = await MT.goi('gvHocPhi', { thang: thang }, VAI), t = d.thang, y = Number(t.slice(0, 4)), m = Number(t.slice(5));
    var tr = m === 1 ? (y - 1) + '-12' : y + '-' + ('0' + (m - 1)).slice(-2), sa = m === 12 ? (y + 1) + '-01' : y + '-' + ('0' + (m + 1)).slice(-2);
    var cho = []; d.lop.forEach(function (l) { l.hs.forEach(function (h) { if (h.trang_thai === 'Chờ xác nhận') cho.push(h.ten); }); });
    var h = '<div class="dau-gv"><h1>Học phí</h1><div style="display:flex;gap:8px;align-items:center"><a class="nut nho" href="#/hoc-phi/' + tr + '" aria-label="Tháng trước">‹</a><b>Tháng ' + m + '/' + y + '</b><a class="nut nho" href="#/hoc-phi/' + sa + '" aria-label="Tháng sau">›</a></div></div>' +
      (cho.length ? '<div class="the" style="background:var(--vang-nen);margin-bottom:12px"><b>Phụ huynh báo đã chuyển tiền: ' + esc(cho.join(', ')) + '</b><p style="margin:4px 0 0">Thầy kiểm tra tài khoản rồi đổi sang Đã đóng.</p></div>' : '');
    d.lop.filter(function (l) { return l.hs.length; }).forEach(function (l) {
      h += '<section class="the" data-lop style="margin-bottom:12px;overflow-x:auto"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;justify-content:space-between"><h2 style="font-size:17px;color:var(--tim)">' + esc(l.ten) + '</h2><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:end">' +
        '<label class="nhan-o">Số buổi<input class="o-nhap" data-chung="buoi" inputmode="numeric" style="width:80px"></label><label class="nhan-o">Tiền một buổi<input class="o-nhap" data-chung="gia" inputmode="numeric" placeholder="200000" style="width:130px"></label><label class="nhan-o">Hạn đóng<input class="o-nhap" type="date" data-chung="han" style="width:150px"></label><button class="nut" data-dien>Điền cho cả lớp</button></div></div>' +
        '<table class="bang"><thead><tr><th>Học sinh</th><th>Số buổi</th><th>Số tiền</th><th>Hạn đóng</th><th>Trạng thái</th></tr></thead><tbody>' + l.hs.map(function (x) {
          return '<tr data-hs="' + esc(x.ma_hs) + '"><td>' + esc(x.ten) + '</td><td><input class="o-nhap" data-c="so_buoi" inputmode="numeric" style="width:70px" value="' + esc(x.so_buoi) + '"></td><td><input class="o-nhap" data-c="so_tien" inputmode="numeric" style="width:130px" value="' + (x.so_tien ? Number(x.so_tien).toLocaleString('vi-VN') : '') + '"></td><td><input class="o-nhap" type="date" data-c="han" style="width:150px" value="' + esc(x.han) + '"></td><td><select class="o-nhap" data-c="trang_thai" style="width:auto">' +
            ['Chưa đóng', 'Chờ xác nhận', 'Đã đóng'].map(function (s) { return '<option' + (x.trang_thai === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td></tr>';
        }).join('') + '</tbody></table><div style="display:flex;justify-content:flex-end"><button class="nut chinh" data-luu>Lưu lớp này</button></div></section>';
    });
    nd.innerHTML = h + '<p class="nhan-nho">Em nào để trống số tiền thì phụ huynh chưa thấy học phí tháng này.</p>';
    nd.querySelectorAll('[data-lop]').forEach(function (s) {
      var g = function (k) { return $('[data-chung="' + k + '"]', s).value; };
      $('[data-dien]', s).onclick = function () {
        var b = Number(g('buoi').replace(/\D/g, '')), gia = Number(g('gia').replace(/\D/g, ''));
        if (!b || !gia) return MT.thongBao('Điền số buổi và tiền một buổi trước', 'xau');
        s.querySelectorAll('tr[data-hs]').forEach(function (r) { $('[data-c="so_buoi"]', r).value = b; $('[data-c="so_tien"]', r).value = (b * gia).toLocaleString('vi-VN'); if (g('han')) $('[data-c="han"]', r).value = g('han'); });
      };
      $('[data-luu]', s).onclick = async function () {
        var nut = this; nut.disabled = true;
        try { await MT.goi('gvLuuHocPhi', { thang: t, ds: [].map.call(s.querySelectorAll('tr[data-hs]'), function (r) { var o = { ma_hs: r.dataset.hs }; r.querySelectorAll('[data-c]').forEach(function (x) { o[x.dataset.c] = x.value; }); return o; }) }, VAI); MT.thongBao('Đã lưu, phụ huynh thấy ngay', 'tot'); }
        catch (e) { MT.thongBao(e.message, 'xau'); }
        nut.disabled = false;
      };
    });
  }

  async function veKiemTra(ma, maKt) {
    await taiDuLieu();
    if (!ma || !duLieu.lop.some(function (l) { return l.ma_lop === ma; })) ma = duLieu.lop.length ? duLieu.lop[0].ma_lop : '';
    var h = '<div class="dau-gv"><h1>Điểm kiểm tra</h1><span id="ktLuu" class="nhan-nho"></span></div>' + chonLop('kiem-tra', ma);
    if (!ma) { nd.innerHTML = h + '<div class="the">Chưa có lớp.</div>'; return; }
    var ds = await MT.goi('gvKiemTra', { ma_lop: ma }, VAI);
    if (!maKt && ds.length) maKt = ds[0].ma_kt;
    h += '<div class="the" style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-bottom:12px">' +
      '<label class="nhan-o" style="flex:2 1 220px">Bài kiểm tra mới<input class="o-nhap" id="ktTen" placeholder="Ví dụ: Test Unit 3, Mini test thì quá khứ"></label>' +
      '<label class="nhan-o" style="flex:1 1 140px">Ngày<input class="o-nhap" type="date" id="ktNgay" value="' + MT.homNay() + '"></label>' +
      '<label class="nhan-o" style="flex:0 1 110px">Thang điểm<input class="o-nhap" id="ktMax" value="10" inputmode="decimal"></label>' +
      '<button class="nut chinh" id="ktThem">+ Tạo</button></div>';
    h += '<div class="nk-ds"><div class="the" style="padding:10px;display:flex;gap:6px;overflow-x:auto">' + (ds.length ? ds.map(function (k) {
      return '<a class="nk-buoi" aria-current="' + (k.ma_kt === maKt) + '" href="#/kiem-tra/' + encodeURIComponent(ma) + '/' + encodeURIComponent(k.ma_kt) + '"><b>' + esc(k.ten) + '</b><span>' + esc(MT.ngayNgan(k.ngay)) + ' · ' + k.so_diem + '/' + k.si_so + ' em · TB ' + so10(k.tb10) + '</span></a>';
    }).join('') : '<p class="nhan-nho" style="margin:4px">Lớp chưa có bài kiểm tra nào. Điểm KT đầu giờ ghi trong Nhật ký cũng được tính vào kết quả tháng.</p>') + '</div></div><section id="ktChinh" style="margin-top:12px"></section>';
    nd.innerHTML = h;
    $('#ktThem').onclick = async function () {
      try { var r = await MT.goi('gvLuuKiemTra', { ma_lop: ma, ten: $('#ktTen').value, ngay: $('#ktNgay').value, diem_toi_da: $('#ktMax').value }, VAI); location.hash = '#/kiem-tra/' + encodeURIComponent(ma) + '/' + encodeURIComponent(r.ma_kt); }
      catch (e) { MT.thongBao(e.message, 'xau'); }
    };
    if (maKt) await veBangDiem(ma, maKt);
  }
  async function veBangDiem(ma, maKt) {
    var c = $('#ktChinh'); c.innerHTML = '<p class="dang-tai">Đang tải...</p>';
    var d = await MT.goi('gvBangDiem', { ma_kt: maKt }, VAI), k = d.kiem_tra;
    function tt(t) { var x = $('#ktLuu'); if (x) x.textContent = t; }
    c.innerHTML = '<div class="the" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin-bottom:12px"><div><h2 style="margin:0;font-size:18px;color:var(--tim)">' + esc(k.ten) + '</h2><p class="nhan-nho" style="margin:2px 0 0">' + esc(MT.ngayCoThu(k.ngay)) + ', thang điểm ' + k.diem_toi_da + '</p></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="nut nho" id="ktChep">Chép điểm gửi Zalo</button><button class="nut nho" id="ktSua">Đổi tên, ngày, thang</button><button class="nut nho do" id="ktXoa">Xoá bài</button></div></div>' +
      '<div class="the" style="overflow-x:auto;padding:10px"><table class="bang nk-bang" style="min-width:560px"><thead><tr><th>Học sinh</th><th>Điểm (/' + k.diem_toi_da + ')</th><th>Thang 10</th><th>Nhận xét</th></tr></thead><tbody>' +
      d.hang.map(function (h) {
        return '<tr data-hs="' + esc(h.ma_hs) + '"><td>' + esc(h.ten) + '</td><td><input data-c="diem" value="' + esc(String(h.diem).replace('.', ',')) + '" inputmode="decimal" style="width:70px"></td><td class="kt10" style="font-weight:800">' + so10(h.diem10) + '</td>' +
          '<td><input data-c="nhan_xet" value="' + esc(h.nhan_xet) + '" style="width:260px"></td></tr>';
      }).join('') + '</tbody></table><p class="nhan-nho" style="margin:8px 0 0">Gõ điểm là tự lưu. Em vắng thì để trống (không tính vào trung bình).</p></div>';
    var cho = {}, hen = null;
    function guiSau(tr) {
      cho[tr.dataset.hs] = tr; tt('Đang lưu...'); clearTimeout(hen);
      hen = setTimeout(async function () {
        var hang = Object.keys(cho).map(function (m) { var t = cho[m]; return { ma_hs: m, diem: $('[data-c=diem]', t).value, nhan_xet: $('[data-c=nhan_xet]', t).value }; }); cho = {};
        try { await MT.goi('gvLuuDiem', { ma_kt: maKt, hang: hang }, VAI); tt('Đã lưu ' + new Date().toTimeString().slice(0, 5)); }
        catch (e) { tt(''); MT.thongBao(e.message, 'xau'); }
      }, 700);
    }
    c.querySelectorAll('tr[data-hs]').forEach(function (tr) {
      tr.querySelectorAll('[data-c]').forEach(function (x) { x.addEventListener('input', function () {
        if (x.dataset.c === 'diem') { var v = Number(x.value.replace(',', '.')); $('.kt10', tr).textContent = x.value.trim() === '' || isNaN(v) ? '–' : so10(Math.round(v / k.diem_toi_da * 100) / 10); }
        guiSau(tr);
      }); });
    });
    $('#ktChep').onclick = function () {
      var dong = [].map.call(c.querySelectorAll('tr[data-hs]'), function (tr) { var dd = $('[data-c=diem]', tr).value.trim(), nx = $('[data-c=nhan_xet]', tr).value.trim(); return dd ? $('td', tr).textContent + ': ' + dd + '/' + k.diem_toi_da + (nx ? ' (' + nx + ')' : '') : ''; }).filter(Boolean);
      MT.chep(k.ten + ' (' + MT.ngayNgan(k.ngay) + ')\n' + dong.join('\n'));
    };
    $('#ktSua').onclick = function () {
      var hop = hopMo('Sửa bài kiểm tra', o('sTen', 'Tên', k.ten) + o('sNgay', 'Ngày', k.ngay, 'type="date"') + o('sMax', 'Thang điểm', k.diem_toi_da, 'inputmode="decimal"'));
      $('[data-luu]', hop).onclick = async function () {
        try { await MT.goi('gvLuuKiemTra', { ma_kt: maKt, ten: $('#sTen', hop).value, ngay: $('#sNgay', hop).value, diem_toi_da: $('#sMax', hop).value }, VAI); hop.remove(); veKiemTra(ma, maKt); }
        catch (e) { hop.loi(e.message); }
      };
    };
    var xb = $('#ktXoa'), lan = 0;
    xb.onclick = async function () {
      if (!lan++) { xb.textContent = 'Bấm lần nữa để xoá'; return; }
      try { await MT.goi('gvXoaKiemTra', { ma_kt: maKt }, VAI); location.hash = '#/kiem-tra/' + encodeURIComponent(ma); } catch (e) { MT.thongBao(e.message, 'xau'); }
    };
  }

  // ---------- Báo cáo tháng ----------
  function thangTruoc(t) { var y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7)); return m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'); }
  function thangSau(t) { var y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7)); return m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0'); }
  function goiY(x) { // gợi ý điểm sáng / cần cố từ số liệu, thầy sửa lại
    var k = x.ket_qua || {}, sang = [], co = [], cc = k.chuyen_can || {}, kt = k.kt || {};
    if (cc.tong) { if (cc.co_mat === cc.tong && !cc.muon) sang.push('Đi học đầy đủ, đúng giờ (' + cc.co_mat + '/' + cc.tong + ' buổi).'); else if (cc.nghi || cc.muon) co.push('Đi học: ' + cc.co_mat + '/' + cc.tong + ' buổi' + (cc.muon ? ', đi muộn ' + cc.muon + ' lần' : '') + '.'); }
    var btvn = x.btvn_nk != null ? x.btvn_nk : null;
    if (k.so_bai) { if (!k.chua_lam) sang.push('Làm đủ ' + k.so_bai + '/' + k.so_bai + ' bài trên web.'); else co.push('Còn ' + k.chua_lam + ' bài trên web chưa làm.'); }
    if (btvn != null) { if (btvn >= 90) sang.push('Hoàn thành bài tập về nhà ' + btvn + '%.'); else co.push('Bài tập về nhà mới đạt ' + btvn + '%.'); }
    if (k.tb != null && k.tb_lop != null) { if (k.tb >= k.tb_lop) sang.push('Điểm bài trên web ' + k.tb + '%, cao hơn trung bình lớp.'); else co.push('Điểm bài trên web ' + k.tb + '%, thấp hơn trung bình lớp (' + k.tb_lop + '%).'); }
    if (kt.tb != null) { if (kt.tb_lop == null || kt.tb >= kt.tb_lop) sang.push('Điểm kiểm tra trung bình ' + so10(kt.tb) + '/10.'); else co.push('Điểm kiểm tra trung bình ' + so10(kt.tb) + '/10, cần ôn kỹ hơn.'); }
    return { diem_sang: sang.join('\n'), can_co: co.join('\n') };
  }
  async function veBaoCao(ma, thang) {
    await taiDuLieu();
    if (!ma || !duLieu.lop.some(function (l) { return l.ma_lop === ma; })) ma = duLieu.lop.length ? duLieu.lop[0].ma_lop : '';
    var hn = MT.homNay(); thang = /^\d{4}-\d{2}$/.test(thang) ? thang : (Number(hn.slice(8)) <= 7 ? thangTruoc(hn.slice(0, 7)) : hn.slice(0, 7));
    var h = '<div class="dau-gv"><h1>Báo cáo tháng</h1><div style="display:flex;align-items:center;gap:8px"><a class="nut nho" href="#/bao-cao/' + encodeURIComponent(ma) + '/' + thangTruoc(thang) + '">←</a><b>Tháng ' + Number(thang.slice(5)) + '/' + thang.slice(0, 4) + '</b><a class="nut nho" href="#/bao-cao/' + encodeURIComponent(ma) + '/' + thangSau(thang) + '">→</a></div></div>' + chonLop('bao-cao', ma).replace(/href="#\/bao-cao\/([^"]+)"/g, 'href="#/bao-cao/$1/' + thang + '"');
    if (!ma) { nd.innerHTML = h + '<div class="the">Chưa có lớp.</div>'; return; }
    var d = await MT.goi('gvBaoCao', { ma_lop: ma, thang: thang }, VAI);
    if (!d.hang.length) { nd.innerHTML = h + '<div class="the">Lớp chưa có học sinh.</div>'; return; }
    var daGui = d.hang.filter(function (x) { return x.trang_thai === 'da_gui'; }).length;
    h += '<div class="the" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:12px"><p style="margin:0;font-weight:800">' + daGui + '/' + d.hang.length + ' báo cáo đã gửi phụ huynh</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="nut nho" id="bcGoiY">Điền gợi ý cho em còn trống</button><button class="nut nho chinh" id="bcGuiHet">Gửi tất cả cho phụ huynh</button></div></div>' +
      '<p class="nhan-nho" style="margin:-4px 0 10px">Gõ là tự lưu (bản nháp, phụ huynh chưa thấy). Bấm Gửi thì phụ huynh xem được ở mục Báo cáo, có nút tải PDF.</p>';
    h += d.hang.map(function (x) {
      var k = x.ket_qua || {}, cc = k.chuyen_can || {}, kt = k.kt || {};
      return '<section class="the bc-em" data-hs="' + esc(x.ma_hs) + '" style="margin-bottom:12px;display:flex;flex-direction:column;gap:8px">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0;font-size:17px">' + esc(x.ten) + ' <span class="nhan-nho" style="display:inline;font-weight:700">' + esc(x.ho_ten) + '</span></h2>' +
        (x.trang_thai === 'da_gui' ? '<span class="vien-tron vt-xanh">Đã gửi ' + esc(MT.ngayNgan(x.ngay_gui.slice(0, 10))) + '</span>' : '<span class="vien-tron vt-xam">Bản nháp</span>') + '</div>' +
        '<div class="bc-so"><span><b>' + (cc.tong ? cc.co_mat + '/' + cc.tong : '–') + '</b>buổi đi học</span><span><b>' + (x.btvn_nk != null ? x.btvn_nk + '%' : (k.so_bai ? k.da_lam + '/' + k.so_bai : '–')) + '</b>bài về nhà</span><span><b>' + so10(kt.tb) + '</b>điểm KT (lớp ' + so10(kt.tb_lop) + ')</span><span><b>' + (k.tb == null ? '–' : k.tb + '%') + '</b>bài trên web</span></div>' +
        (x.nhan_xet_buoi.length ? '<details><summary class="nhan-nho" style="cursor:pointer">Nhận xét các buổi (' + x.nhan_xet_buoi.length + ')</summary>' + x.nhan_xet_buoi.map(function (n) { return '<p style="margin:4px 0;font-size:13px"><b>' + esc(MT.ngayNgan(n.ngay)) + ':</b> ' + esc(n.nhan_xet) + '</p>'; }).join('') + '</details>' : '') +
        '<div class="bc-o"><label class="nhan-o">Điểm sáng<textarea class="o-nhap" data-c="diem_sang" rows="3">' + esc(x.diem_sang) + '</textarea></label>' +
        '<label class="nhan-o">Cần cố thêm<textarea class="o-nhap" data-c="can_co" rows="3">' + esc(x.can_co) + '</textarea></label></div>' +
        '<label class="nhan-o">Lời nhắn của thầy<textarea class="o-nhap" data-c="loi_nhan" rows="2">' + esc(x.loi_nhan) + '</textarea></label>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (x.trang_thai === 'da_gui' ? '<button class="nut nho" data-thu="' + esc(x.ma_hs) + '">Thu hồi</button>' : '<button class="nut nho chinh" data-gui="' + esc(x.ma_hs) + '">Gửi phụ huynh</button>') + '<button class="nut nho" data-goiy="' + esc(x.ma_hs) + '">Điền gợi ý</button></div></section>';
    }).join('');
    nd.innerHTML = h;
    var cho = {}, hen = null;
    function giaTri(sec) { var o2 = { ma_hs: sec.dataset.hs }; sec.querySelectorAll('[data-c]').forEach(function (t) { o2[t.dataset.c] = t.value; }); return o2; }
    function luuSau(sec) {
      cho[sec.dataset.hs] = sec; clearTimeout(hen);
      hen = setTimeout(async function () { var hang = Object.keys(cho).map(function (m) { return giaTri(cho[m]); }); cho = {}; try { await MT.goi('gvLuuBaoCao', { ma_lop: ma, thang: thang, hang: hang }, VAI); } catch (e) { MT.thongBao('Chưa lưu được: ' + e.message, 'xau'); } }, 800);
    }
    nd.querySelectorAll('.bc-em').forEach(function (sec) { sec.querySelectorAll('[data-c]').forEach(function (t) { t.addEventListener('input', function () { luuSau(sec); }); }); });
    function dienGoiY(sec, epBuoc) {
      var x = d.hang.filter(function (y) { return y.ma_hs === sec.dataset.hs; })[0], g = goiY(x);
      ['diem_sang', 'can_co'].forEach(function (c2) { var t = $('[data-c=' + c2 + ']', sec); if (epBuoc || !t.value.trim()) t.value = g[c2]; });
      luuSau(sec);
    }
    nd.querySelectorAll('[data-goiy]').forEach(function (b) { b.onclick = function () { dienGoiY(b.closest('.bc-em'), true); }; });
    $('#bcGoiY').onclick = function () { nd.querySelectorAll('.bc-em').forEach(function (sec) { dienGoiY(sec, false); }); MT.thongBao('Đã điền gợi ý, thầy sửa lại cho đúng ý nhé', 'tot'); };
    async function gui(maHs, co) {
      clearTimeout(hen); var sec = nd.querySelector('.bc-em[data-hs="' + maHs + '"]'), o2 = giaTri(sec); o2.gui = co; cho = {};
      try { await MT.goi('gvLuuBaoCao', { ma_lop: ma, thang: thang, hang: [o2] }, VAI); MT.thongBao(co ? 'Đã gửi phụ huynh' : 'Đã thu hồi', 'tot'); veBaoCao(ma, thang); } catch (e) { MT.thongBao(e.message, 'xau'); }
    }
    nd.querySelectorAll('[data-gui]').forEach(function (b) { b.onclick = function () { gui(b.dataset.gui, true); }; });
    nd.querySelectorAll('[data-thu]').forEach(function (b) { b.onclick = function () { gui(b.dataset.thu, false); }; });
    var gh = $('#bcGuiHet'), lan = 0;
    gh.onclick = async function () {
      if (!lan++) { gh.textContent = 'Bấm lần nữa để gửi ' + d.hang.length + ' báo cáo'; return; }
      clearTimeout(hen); cho = {};
      var hang = [].map.call(nd.querySelectorAll('.bc-em'), function (sec) { var o2 = giaTri(sec); o2.gui = true; return o2; });
      try { await MT.goi('gvLuuBaoCao', { ma_lop: ma, thang: thang, hang: hang }, VAI); MT.thongBao('Đã gửi tất cả', 'tot'); veBaoCao(ma, thang); } catch (e) { MT.thongBao(e.message, 'xau'); }
    };
  }

  // ---------- Câu hay sai ----------
  var csDaChon = {};
  async function veCauSai(ma) {
    await taiDuLieu();
    if (!ma || !duLieu.lop.some(function (l) { return l.ma_lop === ma; })) ma = duLieu.lop.length ? duLieu.lop[0].ma_lop : '';
    var h = '<div class="dau-gv"><h1>Câu hay sai</h1></div>' + chonLop('cau-sai', ma);
    if (!ma) { nd.innerHTML = h + '<div class="the">Chưa có lớp.</div>'; return; }
    var chon = csDaChon[ma] || [];
    var d = await MT.goi('gvCauSai', { ma_lop: ma, ma_giao: chon }, VAI);
    if (!d.bai.length) { nd.innerHTML = h + '<div class="the">Lớp chưa có bài tự chấm trên web (file theo Chuẩn bài). Câu hay sai chỉ lấy được từ những bài đó.</div>'; return; }
    var nguong = Number((csDaChon['_nguong'] || 60));
    h += '<div class="cs-khung"><section class="the"><h2 style="font-size:16px;margin:0 0 8px">1. Tích các bài muốn chữa</h2>' + d.bai.map(function (b) {
      return '<label class="cs-bai"><input type="checkbox" value="' + esc(b.ma_giao) + '"' + (chon.indexOf(b.ma_giao) >= 0 ? ' checked' : '') + '><span><b>' + esc(b.ten_bai) + '</b><br><span class="nhan-nho">Buổi ' + esc(MT.ngayNgan(b.ngay_buoi)) + ' · ' + b.so_em + ' em làm · lớp đúng ' + (b.pt_dung == null ? '–' : b.pt_dung + '%') + '</span></span></label>';
    }).join('') + '</section>';
    var lay = d.cau.filter(function (c) { return c.pt_dung < nguong; });
    h += '<section class="the"><h2 style="font-size:16px;margin:0 0 8px">2. Lấy câu lớp làm đúng dưới</h2><div style="display:flex;gap:6px;flex-wrap:wrap">' + [50, 60, 70, 80].map(function (n) { return '<button class="chip" data-nguong="' + n + '" aria-pressed="' + (n === nguong) + '">' + n + '%</button>'; }).join('') + '</div>' +
      '<p style="margin:10px 0 6px;font-weight:800">' + (chon.length ? lay.length + ' câu được lấy (trên ' + d.cau.length + ' câu, tính lượt làm đầu)' : 'Tích ít nhất một bài ở bước 1.') + '</p>' +
      lay.slice(0, 40).map(function (c, i) { return '<div class="cs-cau"><b>' + (i + 1) + '. ' + esc(c.de) + '</b><span class="nhan-nho">Đúng ' + c.pt_dung + '% · đáp án ' + esc(c.dap_an_dung) + (c.hay_nham[0] ? ' · hay chọn nhầm ' + esc(c.hay_nham[0].tra_loi) + ' (' + c.hay_nham[0].pt + '%)' : '') + ' · sai: ' + esc(c.em_sai.join(', ')) + '</span></div>'; }).join('') +
      '</section>';
    h += '<section class="the"><h2 style="font-size:16px;margin:0 0 8px">3. Chép lời nhờ AI soạn đề chữa</h2><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><label class="chip"><input type="radio" name="csKieu" value="moi" checked style="margin-right:5px">Mỗi câu sai thành 2 câu mới</label><label class="chip"><input type="radio" name="csKieu" value="giu" style="margin-right:5px">Giữ nguyên câu cũ</label></div>' +
      '<button class="nut chinh" id="csChep"' + (lay.length ? '' : ' disabled') + '>Chép lời nhờ AI</button><p class="nhan-nho" style="margin:6px 0 0">Dán vào Claude, Gemini hay ChatGPT. AI trả về một khối JSON, thầy dán vào bước 4.</p></section>' +
      '<section class="the"><h2 style="font-size:16px;margin:0 0 8px">4. Dán kết quả AI trả về</h2><textarea class="o-nhap" id="csJson" rows="6" style="min-height:120px;padding:10px;font-family:monospace;font-size:12px" placeholder="{&quot;tieu_de&quot;: ...}"></textarea>' +
      '<div style="display:flex;gap:6px;margin-top:8px"><button class="nut chinh" id="csIn">Xem và in đề</button></div><div id="csLoi" class="loi-hop an" style="margin-top:8px"></div></section></div>';
    nd.innerHTML = h;
    nd.querySelectorAll('.cs-bai input').forEach(function (x) { x.onchange = function () { csDaChon[ma] = [].map.call(nd.querySelectorAll('.cs-bai input:checked'), function (y) { return y.value; }); veCauSai(ma); }; });
    nd.querySelectorAll('[data-nguong]').forEach(function (b) { b.onclick = function () { csDaChon['_nguong'] = Number(b.dataset.nguong); veCauSai(ma); }; });
    $('#csChep').onclick = function () {
      var giu = (nd.querySelector('input[name=csKieu]:checked') || {}).value === 'giu', tenLop2 = tenLop(ma);
      var duLieuCau = lay.map(function (c, i) {
        return '[Câu ' + (i + 1) + '] Bài: ' + c.ten_bai + '. Lớp làm đúng: ' + c.pt_dung + '%. Dạng: ' + (c.dang || 'khác') + (c.kien_thuc ? '. Kiến thức: ' + c.kien_thuc : '') + '\nĐề: ' + c.de +
          (c.lua_chon && c.lua_chon.length ? '\nLựa chọn: ' + c.lua_chon.join(' | ') : '') + '\nĐáp án đúng: ' + c.dap_an_dung + (c.hay_nham.length ? '. Học sinh hay chọn nhầm: ' + c.hay_nham.slice(0, 2).map(function (x) { return x.tra_loi + ' (' + x.pt + '%)'; }).join(', ') : '');
      }).join('\n\n');
      MT.chep('Bạn là trợ lý soạn đề tiếng Anh cho thầy Thịnh (Englishwithmrthinh). Dưới đây là các câu lớp ' + tenLop2 + ' hay làm sai (lấy từ lượt làm đầu tiên của học sinh).\n\nNHIỆM VỤ\n' +
        (giu ? '1. Giữ nguyên các câu bên dưới, chỉ thêm lựa chọn nếu thiếu.\n' : '1. Với mỗi câu bên dưới, viết 2 câu mới cùng điểm kiến thức, cùng dạng bài, độ khó tương đương. Không chép lại câu cũ. Câu trắc nghiệm có 4 lựa chọn A, B, C, D, trong đó có đáp án học sinh hay chọn nhầm.\n') +
        '2. Gom câu theo điểm kiến thức thành các phần (Part 1, Part 2...).\n3. Mỗi câu có giải thích ngắn bằng tiếng Việt: vì sao đúng, vì sao lựa chọn hay nhầm lại sai, một mẹo nhớ.\n4. Viết 3 đến 5 dòng "Lỗi lớp hay gặp" để thầy chữa trên lớp.\n\nDỮ LIỆU\n' + duLieuCau +
        '\n\nĐỊNH DẠNG TRẢ VỀ\nChỉ trả về đúng một khối JSON theo mẫu, không viết thêm gì:\n{"tieu_de":"...","lop":"' + tenLop2 + '","phan":[{"ten":"Part 1. ...","huong_dan":"Choose the best answer.","cau":[{"so":1,"de":"...","lua_chon":["A. ...","B. ...","C. ...","D. ..."],"dap_an":"B","giai_thich":"...","kien_thuc":"..."}]}],"loi_hay_gap":["..."]}\nCâu không phải trắc nghiệm thì "lua_chon" là [] và "dap_an" là đáp án đầy đủ.');
    };
    $('#csIn').onclick = function () {
      var loi = $('#csLoi'); loi.classList.add('an');
      var t = $('#csJson').value.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
      var j; try { j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { loi.textContent = 'Không đọc được JSON. Thầy chép đủ cả khối, từ dấu { đầu đến dấu } cuối.'; loi.classList.remove('an'); return; }
      if (!j || !Array.isArray(j.phan) || !j.phan.length) { loi.textContent = 'JSON thiếu phần "phan".'; loi.classList.remove('an'); return; }
      var thieu = []; j.phan.forEach(function (p) { (p.cau || []).forEach(function (c) { if (!c.de || !c.dap_an) thieu.push(c.so); }); });
      if (thieu.length) { loi.textContent = 'Câu ' + thieu.join(', ') + ' thiếu đề hoặc đáp án. Thầy nhờ AI bổ sung rồi dán lại.'; loi.classList.remove('an'); return; }
      inDeChua(j);
    };
  }
  function inDeChua(j) {
    var e2 = MT.esc, so = 0, cauAll = [];
    var de = j.phan.map(function (p) {
      return '<h3>' + e2(p.ten || '') + '</h3>' + (p.huong_dan ? '<p class="hd">' + e2(p.huong_dan) + '</p>' : '') + (p.cau || []).map(function (c) {
        so++; cauAll.push({ so: so, c: c });
        return '<div class="cau"><p><b>' + so + '.</b> ' + e2(c.de) + '</p>' + (c.lua_chon && c.lua_chon.length ? '<div class="lc">' + c.lua_chon.map(function (x) { return '<span>' + e2(x) + '</span>'; }).join('') + '</div>' : '<p class="dong">..........................................................................................</p>') + '</div>';
      }).join('');
    }).join('');
    var dapAn = '<table class="nhanh"><tr>' + cauAll.map(function (x, i) { return (i && i % 10 === 0 ? '</tr><tr>' : '') + '<td><b>' + x.so + '</b> ' + e2(x.c.dap_an) + '</td>'; }).join('') + '</tr></table>' +
      cauAll.map(function (x) { return '<div class="gt"><p><b>' + x.so + '. ' + e2(x.c.dap_an) + '</b>' + (x.c.kien_thuc ? ' <i>(' + e2(x.c.kien_thuc) + ')</i>' : '') + '</p><p>' + e2(x.c.giai_thich || '') + '</p></div>'; }).join('') +
      ((j.loi_hay_gap || []).length ? '<div class="loi"><b>Lỗi lớp hay gặp</b><ul>' + j.loi_hay_gap.map(function (x) { return '<li>' + e2(x) + '</li>'; }).join('') + '</ul></div>' : '');
    var w = window.open('', '_blank');
    if (!w) { MT.thongBao('Trình duyệt chặn cửa sổ mới, thầy cho phép cửa sổ bật lên nhé', 'xau'); return; }
    w.document.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>' + e2(j.tieu_de || 'Đề chữa') + '</title><link rel="stylesheet" href="' + location.origin + '/assets/phong.css"><style>' +
      '@page{size:A4;margin:16mm 15mm}body{font-family:Nunito,sans-serif;color:#241B3A;font-size:12.5pt;line-height:1.45;margin:0}h1,h2,h3{font-family:Unbounded,sans-serif}' +
      '.trang{page-break-after:always}.trang:last-child{page-break-after:auto}.dau{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #241B3A;padding-bottom:8px;margin-bottom:10px}' +
      '.dau b{font-family:Unbounded,sans-serif;color:#4A2A7A;font-size:14pt}.dau b i{color:#FF6A2B;font-style:normal}h1{font-size:17pt;margin:6px 0 2px;color:#4A2A7A}.thong-tin{display:flex;gap:28px;margin:6px 0 14px;font-weight:700}' +
      'h3{font-size:12pt;margin:16px 0 4px;color:#4A2A7A}.hd{margin:0 0 6px;font-style:italic}.cau{margin:0 0 9px;break-inside:avoid}.cau p{margin:0}.lc{display:grid;grid-template-columns:repeat(4,1fr);gap:4px 10px;margin:3px 0 0 18px}.dong{color:#999}' +
      '.nhanh{border-collapse:collapse;width:100%;margin:8px 0 14px}.nhanh td{border:1px solid #CFC8DE;padding:4px 6px;font-size:11pt}.gt{margin:0 0 8px;break-inside:avoid}.gt p{margin:0}.loi{border:2px solid #241B3A;border-radius:12px;padding:8px 14px;margin-top:12px;background:#FFF6D8}' +
      '.chi{color:#B42318;font-weight:800}.nut-in{position:fixed;top:12px;right:12px;padding:10px 18px;border-radius:999px;border:2px solid #241B3A;background:#FF6A2B;color:#fff;font-weight:800;cursor:pointer}@media print{.nut-in{display:none}}</style></head><body>' +
      '<button class="nut-in" onclick="print()">In / Lưu PDF</button>' +
      '<section class="trang"><div class="dau"><b>Mr Thinh<i>.</i></b><span>Lớp ' + e2(j.lop || '') + '</span></div><h1>' + e2(j.tieu_de || 'Đề chữa') + '</h1><div class="thong-tin"><span>Họ tên: ............................................</span><span>Ngày: ..............</span><span>Điểm: ........</span></div>' + de + '</section>' +
      '<section class="trang"><div class="dau"><b>Mr Thinh<i>.</i></b><span class="chi">Đáp án, chỉ dành cho thầy</span></div><h1>Đáp án: ' + e2(j.tieu_de || '') + '</h1>' + dapAn + '</section></body></html>');
    w.document.close();
  }

  function veSapCo() {
    nd.innerHTML = '<div class="dau-gv"><h1>' + esc(($('#menuGv a[aria-current]') || {}).textContent || '') + '</h1></div><div class="the"><p style="margin:0;font-weight:800">Phần này đang được làm ở đợt tiếp theo.</p><p class="nhan-nho" style="margin-top:6px">Giao diện đã chốt trên bản thiết kế. Cần gấp việc gì ở phần này thì nhắn Claude làm giúp.</p></div>';
  }

  dieuHuong();
})();
