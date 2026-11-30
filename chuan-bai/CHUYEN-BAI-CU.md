# Chuyển bài cũ sang Chuẩn bài Mr Thinh v1

Dùng khi thầy có một bài HTML cũ (ví dụ các bài gb9-*.netlify.app) và muốn web tự lưu điểm. Cách làm:
1. Mở file index.html của bài cũ, chép toàn bộ code.
2. Mở AI (Claude, ChatGPT, Gemini), dán khung lời dặn dưới đây, rồi dán code bài cũ vào chỗ [DÁN CODE BÀI CŨ VÀO ĐÂY].
3. AI trả về file mới. Thử bằng https://englishwithmrthinh.github.io/cong-cu/thu-bai.html (đủ dấu ✓ xanh là được), rồi giao bài trên web bằng cách Tải file bài lên.

---

```
Đây là một bài tập tiếng Anh dạng HTML đang chạy tốt. Hãy sửa nó để gửi kết quả cho web của thầy Thịnh, theo đúng các yêu cầu sau.

GIỮ NGUYÊN
- Giữ nguyên giao diện, nội dung câu hỏi, đáp án, cách chấm và mọi tính năng hiện có. Không viết lại bài, không đổi màu, không bỏ câu nào.
- Nếu bài có phần chụp màn hình, nộp ảnh hay gửi Zalo thì vẫn giữ.

THÊM
1. Dán NGUYÊN VĂN đoạn mã dưới đây ngay trước thẻ </body>, không sửa chữ nào:

<!-- ===== CHUẨN BÀI MR THINH v1: dán nguyên đoạn này ngay trước </body>, không sửa ===== -->
<script>
(function () {
  var batDau = Date.now();
  var trongWeb = window.parent && window.parent !== window;
  function gui(goi) { if (trongWeb) { try { window.parent.postMessage(goi, '*'); } catch (e) {} } }
  // Báo cho web biết bài này theo chuẩn, để web nhận điểm.
  gui({ loai: 'mrthinh-san-sang', phien_ban: 1 });
  // Bài gọi hàm này MỖI LẦN học sinh nộp bài (làm lại thì gọi lại).
  window.guiKetQua = function (kq) {
    kq = kq || {};
    var cau = Array.isArray(kq.cau) ? kq.cau : [];
    var dung = 0;
    for (var i = 0; i < cau.length; i++) { if (cau[i] && cau[i].dung === true) dung++; }
    var goi = {
      loai: 'mrthinh-ket-qua',
      phien_ban: 1,
      ten_bai: kq.ten_bai || document.title || '',
      diem: typeof kq.diem === 'number' ? kq.diem : dung,
      diem_toi_da: typeof kq.diem_toi_da === 'number' ? kq.diem_toi_da : cau.length,
      thoi_gian_giay: typeof kq.thoi_gian_giay === 'number' ? kq.thoi_gian_giay : Math.round((Date.now() - batDau) / 1000),
      cau: cau
    };
    window.__ketQuaMrThinh = goi;
    gui(goi);
    return goi;
  };
  // Làm lại: bài gọi hàm này khi học sinh bấm Làm lại, để tính lại thời gian.
  window.batDauLaiMrThinh = function () { batDau = Date.now(); };
})();
</script>
<!-- ===== HẾT CHUẨN BÀI MR THINH v1 ===== -->

2. Tìm chỗ bài chấm điểm khi học sinh bấm nộp (hoặc chỗ hiện màn kết quả). Ngay sau khi chấm xong, gọi đúng một lần:
   guiKetQua({ ten_bai: "<tên bài>", diem: <số điểm>, diem_toi_da: <điểm tối đa>, cau: [ ...mọi câu... ] });
   Nếu bài có nút Làm lại: khi bấm, gọi batDauLaiMrThinh(); trước khi cho làm lại.
3. Mảng cau phải có TẤT CẢ các câu (cả câu bỏ trống). Mỗi câu:
   { "ma": "c1", "de": "<đề câu đầy đủ>", "dang": "trac_nghiem | dien_tu | viet_lai | noi | sap_xep | dung_sai | khac",
     "lua_chon": ["A. ...", "B. ..."] hoặc [], "dap_an_dung": "<đáp án đúng>", "em_tra_loi": "<câu trả lời của học sinh, '' nếu bỏ trống>",
     "dung": true/false, "kien_thuc": "<điểm kiến thức ngắn gọn>" }
   Mã câu (ma) cố định, không trùng, không đổi giữa các lần làm. Lấy dữ liệu từ chính các biến/mảng câu hỏi bài đang dùng.
4. Không dùng localStorage, không gọi API, không thêm thư viện ngoài (Google Fonts thì được).

TRẢ VỀ
Toàn bộ file index.html hoàn chỉnh sau khi sửa, trong một khối code, không lược bớt phần nào.

CODE BÀI CŨ:
[DÁN CODE BÀI CŨ VÀO ĐÂY]
```
