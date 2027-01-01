// Gọi API Apps Script và các tiện ích dùng chung.
(function () {
  var KHOA = 'mrthinh_phien';
  function luu(vai, token, ten) { try { localStorage.setItem(KHOA + '_' + vai, JSON.stringify({ token: token, ten: ten })); } catch (e) {} }
  function phien(vai) { try { return JSON.parse(localStorage.getItem(KHOA + '_' + vai) || 'null'); } catch (e) { return null; } }
  function thoat(vai) { try { localStorage.removeItem(KHOA + '_' + vai); localStorage.removeItem(KHO + vai); } catch (e) {} BO_NHO[vai] = null; }

  // ---------- Bộ nhớ tạm: hiện ngay dữ liệu lần trước, lấy bản mới ở phía sau ----------
  // Máy chủ Google mất khoảng 2 đến 3 giây mỗi lần gọi, nên trang hiện bản đã lưu trước,
  // khi bản mới về mà khác thì báo sự kiện 'mt-moi' để trang vẽ lại.
  var KHO = 'mrthinh_kho_';
  var GHI = { gvLuuKiemTra: 1, gvXoaKiemTra: 1, gvLuuDiem: 1, gvLuuBaoCao: 1, gvLuuBuoi: 1, gvXoaBuoi: 1, gvLuuNhatKy: 1, gvLuuCaiDat: 1, gvLuuLop: 1, gvXoaLop: 1, gvLuuHs: 1, gvXoaHs: 1, nopKetQua: 1, hsDanhDauXong: 1, gvGiaoBai: 1, gvGiaoTrang: 1, gvSuaBai: 1, gvNhapDiem: 1, gvTaiTep: 1, gvBoBai: 1, gvHoanBoBai: 1, gvXoaBai: 1, gvDatMatKhau: 1, gvChoLamLai: 1, gvBaoPh: 1, phBatBao: 1, phTatBao: 1, phBaoDaNop: 1, gvLuuHocPhi: 1, dangNhap: 1 };
  var KHONG_LUU = { hsBai: 1, gvKiemTrung: 1, gvBaiNop: 1, gvChiTietBai: 1, hsLuuTienDo: 1, hsXoaTienDo: 1, phKhoaBao: 1 };
  var BO_NHO = {}, DANG_GOI = {};
  function kho(vai) {
    if (!BO_NHO[vai]) { try { BO_NHO[vai] = JSON.parse(localStorage.getItem(KHO + vai) || '{}'); } catch (e) { BO_NHO[vai] = {}; } }
    return BO_NHO[vai];
  }
  function ghiKho(vai) { try { localStorage.setItem(KHO + vai, JSON.stringify(BO_NHO[vai] || {})); } catch (e) {} }
  function khoaGoi(hanhDong, duLieu) { var d = Object.assign({}, duLieu || {}); delete d.token; return hanhDong + ':' + JSON.stringify(d); }
  function moiKho(vai, kem) { // dữ liệu máy chủ gửi kèm lúc đăng nhập
    BO_NHO[vai] = {};
    Object.keys(kem || {}).forEach(function (h) { BO_NHO[vai][khoaGoi(h, {})] = kem[h]; });
    ghiKho(vai);
  }
  var henBao = null;
  function bao(hanhDong) { clearTimeout(henBao); henBao = setTimeout(function () { window.dispatchEvent(new CustomEvent('mt-moi', { detail: hanhDong })); }, 250); }

  async function goi(hanhDong, duLieu, vai) {
    var luuDuoc = vai && !GHI[hanhDong] && !KHONG_LUU[hanhDong];
    if (luuDuoc) {
      var k = khoaGoi(hanhDong, duLieu), c = kho(vai)[k];
      var lay = DANG_GOI[vai + k] || (DANG_GOI[vai + k] = goiMay(hanhDong, duLieu, vai).finally(function () { delete DANG_GOI[vai + k]; }));
      var moi = lay.then(function (r) {
        var cu = JSON.stringify(kho(vai)[k]), ms = JSON.stringify(r);
        kho(vai)[k] = r; ghiKho(vai);
        if (c !== undefined && cu !== ms) bao(hanhDong);
        return r;
      });
      if (c !== undefined) { moi.catch(function () {}); return c; }
      return moi;
    }
    var r = await goiMay(hanhDong, duLieu, vai);
    if (vai && GHI[hanhDong]) { BO_NHO[vai] = {}; ghiKho(vai); } // vừa ghi: bỏ bản cũ
    return r;
  }

  async function goiMay(hanhDong, duLieu, vai) {
    var url = (window.CAU_HINH || {}).API;
    if (!url) throw new Error('Web chưa nối dữ liệu (thiếu link API trong assets/cau-hinh.js)');
    var than = Object.assign({ hanh_dong: hanhDong }, duLieu || {});
    var p = vai ? phien(vai) : null;
    if (p && !than.token) than.token = p.token;
    var r;
    try {
      // text/plain để trình duyệt không hỏi trước (Apps Script không trả lời OPTIONS)
      var thanChu = JSON.stringify(than);
      // Lưu bài làm dở lúc em thoát trang: keepalive để yêu cầu vẫn đi tiếp khi trang đóng
      r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: thanChu, redirect: 'follow', keepalive: hanhDong === 'hsLuuTienDo' && thanChu.length < 60000 });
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
    if (html.indexOf('mrthinh-ket-qua') < 0 || !/CHUẨN BÀI MR THINH v[12]/.test(html)) loi.push('Chưa có đoạn Chuẩn bài Mr Thinh, web sẽ không nhận điểm');
    if (!/guiKetQua\s*\(/.test(html.replace(/window\.guiKetQua\s*=/, ''))) loi.push('Chưa gọi guiKetQua khi nộp bài');
    var nho = tachTep(html).html.length;
    if (nho > 2500000) loi.push('File quá lớn (phần chữ và mã của bài hơn 2,5 MB)');
    return loi;
  }

  // Video, âm thanh, ảnh lớn nhúng thẳng trong file (data:...;base64) được tách ra thành tệp riêng
  // trong thư mục tep/ của bài, file bài chỉ còn đường dẫn. Bài nhẹ đi, tải nhanh, không bị chặn vì quá lớn.
  var DUOI = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/webm': 'webm',
    'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp' };
  function bam(s) { var h = 5381; for (var i = 0; i < s.length; i += 97) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return (h ^ s.length).toString(36).slice(-6); }
  // Bài tự giải mã (atob) chuỗi data: thì giữ dạng data:...;base64,tep/... và gắn đoạn mã nhỏ để atob tải tệp thật.
  var MA_TEP = "<script>/*mrthinh-tep*/(function(){var a=window.atob;window.atob=function(s){s=String(s);if(!/^tep\\/[A-Za-z0-9.-]+$/.test(s))return a.call(window,s);" +
    "var x=new XMLHttpRequest();x.open('GET',s,false);x.overrideMimeType('text/plain; charset=x-user-defined');x.send();if(x.status!==200)throw new Error('Không tải được '+s);" +
    "var t=x.responseText,o=[];for(var i=0;i<t.length;i+=8192){var c=t.slice(i,i+8192),r='';for(var j=0;j<c.length;j++)r+=String.fromCharCode(c.charCodeAt(j)&255);o.push(r);}return o.join('');};" +
    "function sua(v){return typeof v==='string'?v.replace(/^data:[^,]*;base64,(tep\\/[A-Za-z0-9.-]+)$/,'$1'):v}" +
    "[window.HTMLMediaElement,window.HTMLImageElement,window.HTMLSourceElement].forEach(function(C){if(!C)return;var d=Object.getOwnPropertyDescriptor(C.prototype,'src');if(d&&d.set)Object.defineProperty(C.prototype,'src',{get:d.get,set:function(v){d.set.call(this,sua(v))},configurable:true});});" +
    "var sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){return sa.call(this,n,(n==='src'||n==='href'||n==='poster')?sua(v):v)};})();<\/script>";
  function tachTep(html) {
    html = String(html || '');
    var tep = [], daCo = {}, giaiMa = html.indexOf('atob(') >= 0, canMa = false;
    var moi = html.replace(/data:((?:video|audio|image)\/[a-z0-9.+-]+);base64,([A-Za-z0-9+\/=]{30000,})/g, function (all, loai, b64, viTri) {
      var duoi = DUOI[loai.toLowerCase()]; if (!duoi) return all;
      var k = bam(b64), ten = daCo[k];
      if (!ten) { ten = (tep.length + 1) + '-' + k + '.' + duoi; tep.push({ ten: ten, b64: b64, loai: loai }); daCo[k] = ten; }
      var truoc = html.slice(Math.max(0, viTri - 12), viTri);
      if (!giaiMa || /(src|href|poster)\s*=\s*["']?$|url\(\s*["']?$/i.test(truoc)) return 'tep/' + ten;
      canMa = true;
      return 'data:' + loai + ';base64,tep/' + ten;
    });
    if (canMa && moi.indexOf('/*mrthinh-tep*/') < 0) {
      var m = moi.match(/<head[^>]*>/i);
      moi = m ? moi.replace(m[0], m[0] + MA_TEP) : MA_TEP + moi;
    }
    return { html: moi, tep: tep };
  }
  // Đưa các tệp tách được lên trước, trả về file bài đã thay đường dẫn
  async function chuanBiFile(maBai, html, tienDo, ghiDe) {
    var t = tachTep(html);
    for (var i = 0; i < t.tep.length; i++) {
      if (t.tep[i].b64.length > 20000000) throw new Error('Tệp thứ ' + (i + 1) + ' trong bài quá lớn (trên 15 MB). Nén video nhỏ lại rồi thử lại.');
      if (tienDo) tienDo(i + 1, t.tep.length);
      await goi('gvTaiTep', { ma_bai: maBai, ten: t.tep[i].ten, b64: t.tep[i].b64, dau: i === 0, ghi_de: !!ghiDe }, 'gv');
    }
    return t.html;
  }

  // Làm sạch nội dung thầy soạn: chỉ giữ chữ đậm, nghiêng, gạch chân, màu, tô nổi bật, cỡ chữ, căn lề, danh sách, link.
  var THE_OK = { P: 1, DIV: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, SPAN: 1, UL: 1, OL: 1, LI: 1, A: 1, H2: 1, H3: 1 };
  var CO_OK = { 'xx-small': 1, 'x-small': 1, small: 1, medium: 1, large: 1, 'x-large': 1, 'xx-large': 1 };
  function kieuSach(st) {
    var ra = [];
    String(st || '').split(';').forEach(function (p) {
      var i = p.indexOf(':'); if (i < 0) return;
      var k = p.slice(0, i).trim().toLowerCase(), v = p.slice(i + 1).trim().toLowerCase();
      if ((k === 'color' || k === 'background-color') && /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/.test(v)) ra.push(k + ':' + v);
      else if (k === 'font-size' && (CO_OK[v] || /^\d{1,2}(\.\d+)?(px|pt|em|rem)$/.test(v))) ra.push(k + ':' + v);
      else if (k === 'text-align' && /^(left|right|center|justify|start|end)$/.test(v)) ra.push(k + ':' + v);
      else if (k === 'font-weight' && /^(bold|bolder|[5-9]00)$/.test(v)) ra.push(k + ':' + v);
      else if (k === 'font-style' && v === 'italic') ra.push(k + ':' + v);
      else if (k === 'text-decoration' || k === 'text-decoration-line') { if (/underline/.test(v)) ra.push('text-decoration:underline'); }
    });
    return ra.join(';');
  }
  function lamSach(html) {
    var doc = new DOMParser().parseFromString('<div>' + String(html || '') + '</div>', 'text/html');
    var goc = doc.body.firstChild;
    (function di(nut) {
      Array.prototype.slice.call(nut.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1) { c.remove(); return; }
        var t = c.tagName;
        if (t === 'FONT') { // bản cũ của trình duyệt: đổi <font> thành <span style>
          var sp = doc.createElement('span'), st = [];
          if (c.getAttribute('color')) st.push('color:' + c.getAttribute('color'));
          var sz = { 1: 'x-small', 2: 'small', 3: 'medium', 4: 'large', 5: 'x-large', 6: 'xx-large', 7: 'xx-large' }[c.getAttribute('size')];
          if (sz) st.push('font-size:' + sz);
          sp.setAttribute('style', st.join(';'));
          while (c.firstChild) sp.appendChild(c.firstChild);
          c.replaceWith(sp); c = sp; t = 'SPAN';
        }
        if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|svg|SVG|MATH|TEMPLATE|NOSCRIPT)$/.test(t)) { c.remove(); return; }
        if (t === 'IMG') { // ảnh: chỉ nhận ảnh đặt trên web của thầy
          var src = (c.getAttribute('src') || '').trim(), alt = c.getAttribute('alt') || '', rong = c.getAttribute('width') || '';
          if (!/^https:\/\/englishwithmrthinh\.github\.io\/[\w\-\/.]+\.(jpe?g|png|webp)$/i.test(src)) { c.remove(); return; }
          Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
          c.setAttribute('src', src); c.setAttribute('alt', alt); if (/^\d{2,4}$/.test(rong)) c.setAttribute('width', rong);
          return;
        }
        if (!THE_OK[t]) { di(c); while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove(); return; }
        var href = t === 'A' ? (c.getAttribute('href') || '').trim() : '';
        var maBai = t === 'SPAN' ? (c.getAttribute('data-bai') || '') : '';
        var st2 = kieuSach(c.getAttribute('style'));
        Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
        if (st2) c.setAttribute('style', st2);
        if (/^[A-Za-z0-9]{1,40}$/.test(maBai)) { c.setAttribute('data-bai', maBai); c.textContent = ''; return; }
        if (t === 'A') { if (/^https?:\/\//i.test(href)) c.setAttribute('href', href); else { while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove(); return; } }
        di(c);
      });
    })(goc);
    return goc.innerHTML;
  }
  // Nội dung cho học sinh xem: mỗi link thành nút "Vào làm".
  function veNoiDung(html, chuNut) { // chuNut: chữ trên nút link (mặc định "Vào làm →"; tài liệu dùng "Mở →")
    var box = document.createElement('div'); box.innerHTML = lamSach(html);
    box.querySelectorAll('a').forEach(function (a) {
      var ten = a.textContent.trim(), url = a.getAttribute('href');
      var nut = document.createElement('a');
      nut.className = 'nut-lam'; nut.href = url; nut.target = '_blank'; nut.rel = 'noopener';
      nut.innerHTML = '<span>' + esc(ten && ten !== url ? ten : (chuNut ? 'Mở tài liệu' : 'Mở bài')) + '</span><b>' + esc(chuNut || 'Vào làm →') + '</b>';
      a.replaceWith(nut);
    });
    return box.innerHTML;
  }
  window.MT = { goi: goi, moiKho: moiKho, luu: luu, phien: phien, thoat: thoat, esc: esc, homNay: homNay, ngayNgan: ngayNgan, ngayCoThu: ngayCoThu, hanChu: hanChu, thongBao: thongBao, chep: chep, kiemChuan: kiemChuan, tachTep: tachTep, chuanBiFile: chuanBiFile, THU: THU, lamSach: lamSach, veNoiDung: veNoiDung };
})();
