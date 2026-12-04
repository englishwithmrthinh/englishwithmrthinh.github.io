# Chuyển bài cũ sang Chuẩn bài Mr Thinh v2

Dùng khi thầy có một bài HTML cũ (ví dụ các bài gb9-*.netlify.app, hoặc bài theo chuẩn v1) và muốn web tự lưu điểm và ghi nhớ chỗ làm dở. Cách làm:
1. Mở file index.html của bài cũ, chép toàn bộ code.
2. Mở AI, dán khung lời dặn dưới đây, rồi dán code bài cũ vào chỗ [DÁN CODE BÀI CŨ VÀO ĐÂY]. Nếu là bài kiểm tra thì sửa chữ "luyen_tap" thành "kiem_tra" ở dòng đầu.
3. AI trả về file mới. Thử bằng https://englishwithmrthinh.github.io/cong-cu/thu-bai.html (đủ dấu ✓ xanh là được), rồi giao bài trên web bằng cách Tải file bài lên.

---

```
Đây là một bài tập tiếng Anh dạng HTML đang chạy tốt (loại bài: luyen_tap). Hãy sửa nó để gửi kết quả và ghi nhớ chỗ đang làm cho web của thầy Thịnh, theo đúng các yêu cầu sau.

GIỮ NGUYÊN
- Giữ nguyên giao diện, nội dung câu hỏi, đáp án, cách chấm và mọi tính năng hiện có. Không viết lại bài, không đổi màu, không bỏ câu nào.
- Nếu bài có phần chụp màn hình, nộp ảnh hay gửi Zalo thì vẫn giữ. Video, âm thanh nhúng trong file giữ nguyên.

THÊM
1. Dán NGUYÊN VĂN đoạn mã dưới đây ngay trước thẻ </body>, không sửa chữ nào. Nếu file đã có đoạn CHUẨN BÀI MR THINH cũ (v1) thì thay bằng đoạn này, không để hai đoạn:

<!-- ===== CHUẨN BÀI MR THINH v2: dán nguyên đoạn này ngay trước </body>, không sửa ===== -->
<script>
(function () {
  var batDau = Date.now(), daNop = false, roiTab = 0, henLuu = null;
  var trongWeb = window.parent && window.parent !== window;
  var bai = {}, kieu = 'luyen_tap', coTienDo = false;
  function docCauHinh() {
    bai = window.MRTHINH_BAI || {};
    kieu = bai.loai === 'kiem_tra' ? 'kiem_tra' : 'luyen_tap';
    coTienDo = typeof bai.layTienDo === 'function' && typeof bai.napTienDo === 'function';
  }
  function gui(goi) { if (trongWeb) { try { window.parent.postMessage(goi, '*'); } catch (e) {} } }
  // Báo cho web: bài theo chuẩn, loại bài, có ghi nhớ chỗ đang làm hay không (đợi bài chạy xong phần khai báo).
  function baoSanSang() { docCauHinh(); gui({ loai: 'mrthinh-san-sang', phien_ban: 2, kieu: kieu, co_tien_do: coTienDo }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baoSanSang); else setTimeout(baoSanSang, 0);
  function luuNgay(lyDo) {
    if (!coTienDo || daNop) return;
    try {
      var d = bai.layTienDo(); if (d == null) return;
      gui({ loai: 'mrthinh-tien-do', ly_do: lyDo, kieu: kieu, bat_dau: batDau, da_lam_giay: Math.round((Date.now() - batDau) / 1000), roi_tab: roiTab, du_lieu: JSON.stringify(d) });
    } catch (e) {}
  }
  // Bài gọi hàm này sau mỗi lần học sinh trả lời (web tự lưu chỗ đang làm).
  window.luuTienDoMrThinh = function () { clearTimeout(henLuu); henLuu = setTimeout(function () { luuNgay('tu_dong'); }, 600); };
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden') return;
    if (kieu === 'kiem_tra' && !daNop) roiTab++;
    luuNgay('roi_trang');
  });
  window.addEventListener('pagehide', function () { luuNgay('roi_trang'); });
  window.addEventListener('message', function (e) {
    if (!trongWeb || e.source !== window.parent) return;
    var m = e.data || {};
    if (m.loai === 'mrthinh-nap-tien-do' && coTienDo) {
      try {
        var d = JSON.parse(m.du_lieu);
        batDau = kieu === 'kiem_tra' && m.bat_dau ? Number(m.bat_dau) : Date.now() - (Number(m.da_lam_giay) || 0) * 1000;
        roiTab = Number(m.roi_tab) || 0;
        bai.napTienDo(d);
        gui({ loai: 'mrthinh-da-nap' });
      } catch (err) { gui({ loai: 'mrthinh-tien-do-loi', loi: String(err && err.message || err) }); }
    }
    if (m.loai === 'mrthinh-tam-dung' && kieu === 'luyen_tap') {
      try { if (typeof bai.khiTamDung === 'function') bai.khiTamDung(); } catch (err) {}
      luuNgay('tam_dung');
      gui({ loai: 'mrthinh-da-tam-dung' });
    }
  });
  // Bài gọi hàm này MỖI LẦN học sinh nộp bài (làm lại thì gọi lại).
  window.guiKetQua = function (kq) {
    kq = kq || {};
    var cau = Array.isArray(kq.cau) ? kq.cau : [];
    var dung = 0;
    for (var i = 0; i < cau.length; i++) { if (cau[i] && cau[i].dung === true) dung++; }
    var goi = {
      loai: 'mrthinh-ket-qua',
      phien_ban: 2,
      kieu: kieu,
      ten_bai: kq.ten_bai || document.title || '',
      diem: typeof kq.diem === 'number' ? kq.diem : dung,
      diem_toi_da: typeof kq.diem_toi_da === 'number' ? kq.diem_toi_da : cau.length,
      thoi_gian_giay: typeof kq.thoi_gian_giay === 'number' ? kq.thoi_gian_giay : Math.round((Date.now() - batDau) / 1000),
      roi_tab: roiTab,
      cau: cau
    };
    daNop = true; clearTimeout(henLuu);
    window.__ketQuaMrThinh = goi;
    gui(goi);
    return goi;
  };
  // Làm lại: bài gọi hàm này khi học sinh bấm Làm lại.
  window.batDauLaiMrThinh = function () { batDau = Date.now(); daNop = false; roiTab = 0; };
})();
</script>
<!-- ===== HẾT CHUẨN BÀI MR THINH v2 ===== -->

2. Tìm chỗ bài chấm điểm khi học sinh bấm nộp (hoặc chỗ hiện màn kết quả). Ngay sau khi chấm xong, gọi đúng một lần:
   guiKetQua({ ten_bai: "<tên bài>", diem: <số điểm>, diem_toi_da: <điểm tối đa>, cau: [ ...mọi câu... ] });
   Nếu bài có nút Làm lại: khi bấm, gọi batDauLaiMrThinh(); trước khi cho làm lại.
3. Mảng cau phải có TẤT CẢ các câu (cả câu bỏ trống). Mỗi câu:
   { "ma": "c1", "de": "<đề câu đầy đủ>", "dang": "trac_nghiem | dien_tu | viet_lai | noi | sap_xep | dung_sai | khac",
     "lua_chon": ["A. ...", "B. ..."] hoặc [], "dap_an_dung": "<đáp án đúng>", "em_tra_loi": "<câu trả lời của học sinh, '' nếu bỏ trống>",
     "dung": true/false, "kien_thuc": "<điểm kiến thức ngắn gọn>" }
   Mã câu (ma) cố định, không trùng, không đổi giữa các lần làm. Lấy dữ liệu từ chính các biến/mảng câu hỏi bài đang dùng.
4. Không gọi API, không thêm thư viện ngoài (Google Fonts thì được). Nếu bài cũ dùng localStorage, sessionStorage hay cookie thì bỏ đi, thay bằng phần ghi nhớ dưới đây.

GHI NHỚ CHỖ ĐANG LÀM VÀ LOẠI BÀI (bắt buộc)
- Loại bài: mặc định là "luyen_tap" (bài luyện tập). Chỉ khi thầy nói đây là bài kiểm tra / bài thi thì dùng "kiem_tra".
- Trong code của bài, TRƯỚC đoạn mã chuẩn, khai báo (không đặt trong window.onload):
   window.MRTHINH_BAI = {
     loai: "luyen_tap",             // hoặc "kiem_tra"
     layTienDo: function () {        // trả về object JSON (dưới 100 KB) đủ để khôi phục: câu/phần đang ở, mọi đáp án đã chọn hoặc đã gõ, phần đã mở, đồng hồ...; chưa làm gì thì trả null
       return { ... };
     },
     napTienDo: function (d) {       // đưa bài về đúng trạng thái d: điền lại đáp án, mở đúng phần, đúng câu, đặt lại đồng hồ
       ...
     },
     khiTamDung: function () {       // (bài luyện tập) dừng đồng hồ, dừng audio/video đang phát
       ...
     }
   };
- Mỗi khi học sinh chọn/gõ đáp án, chuyển câu hoặc chuyển phần, gọi luuTienDoMrThinh(); (gọi nhiều lần cũng được, web tự gom). Web tự lưu thêm khi học sinh rời trang.
- napTienDo phải chịu được dữ liệu thiếu hoặc cũ (dùng giá trị mặc định, bỏ qua phần không khớp), không được làm hỏng bài. Không hiện đáp án đúng khi khôi phục (trừ phần học sinh đã nộp xong và bài vốn cho xem).
- Bài luyện tập: KHÔNG tự làm nút tạm dừng trong bài (web có sẵn nút Tạm dừng, bấm thì web gọi khiTamDung rồi lưu). Nếu có đồng hồ thì layTienDo lưu số giây còn lại, napTienDo cho chạy tiếp từ đó.
- Bài kiểm tra: không có tạm dừng. Nếu có đồng hồ thì layTienDo lưu thời điểm hết giờ theo giờ thật (Date.now() + thời lượng), napTienDo tính lại thời gian còn lại theo giờ thật, hết giờ thì tự nộp. Bài có thể cảnh báo khi học sinh rời trang; web tự đếm số lần rời trang và gửi cho thầy, bài không cần tự đếm.
- Không dùng localStorage, sessionStorage hay cookie (trong web của thầy sẽ bị lỗi). Việc ghi nhớ chỉ đi qua MRTHINH_BAI như trên.

TRẢ VỀ
Toàn bộ file index.html hoàn chỉnh sau khi sửa, trong một khối code, không lược bớt phần nào.

CODE BÀI CŨ:
[DÁN CODE BÀI CŨ VÀO ĐÂY]
```
