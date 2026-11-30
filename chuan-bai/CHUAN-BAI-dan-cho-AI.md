# Chuẩn bài Mr Thinh v1: dán đoạn này cho AI khi nhờ làm bài tập

Cách dùng: thầy viết yêu cầu bài như bình thường (chủ đề, số câu, dạng bài...), rồi dán TOÀN BỘ phần trong khung dưới đây vào cuối tin nhắn gửi AI (ChatGPT, Gemini, Claude...). AI sẽ trả về một file `index.html`. Thầy kéo file đó vào màn Giao bài mới trên web, hoặc thử trước bằng trang `thu-bai.html`.

---

```
YÊU CẦU KỸ THUẬT BẮT BUỘC (Chuẩn bài Mr Thinh v1)

1. Trả về ĐÚNG MỘT file index.html hoàn chỉnh, chạy được khi mở thẳng trên trình duyệt. Mọi CSS và JavaScript viết trong file. Chỉ được dùng thêm Google Fonts. Không dùng thư viện ngoài, không gọi API, không dùng localStorage.
2. Bài phải đẹp và dễ bấm trên điện thoại (rộng 360px trở lên) lẫn máy tính. Có màn kết quả sau khi nộp và nút Làm lại.
3. Dán NGUYÊN VĂN đoạn mã dưới đây ngay trước thẻ </body>, không sửa chữ nào:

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

4. Mỗi lần học sinh bấm Nộp bài, gọi đúng một lần:
   guiKetQua({ ten_bai: "...", diem: <số câu đúng hoặc điểm>, diem_toi_da: <tổng>, cau: [ ...mọi câu... ] });
   Khi học sinh bấm Làm lại, gọi batDauLaiMrThinh(); rồi cho làm lại từ đầu. Nộp lần sau thì gọi guiKetQua lần nữa.
5. Mảng cau phải có TẤT CẢ các câu (cả câu bỏ trống), mỗi câu là một object:
   {
     "ma": "c1",                 // mã câu cố định, không trùng, không đổi giữa các lần làm (c1, c2, ...)
     "de": "By the time we arrived, the film ____.",   // đề câu đầy đủ, dạng chữ
     "dang": "trac_nghiem",      // một trong: trac_nghiem, dien_tu, viet_lai, noi, sap_xep, dung_sai, khac
     "lua_chon": ["A. has started", "B. had already started", "C. starts", "D. is starting"],  // [] nếu không có lựa chọn
     "dap_an_dung": "B",         // chữ cái với trắc nghiệm; nội dung đáp án với dạng khác
     "em_tra_loi": "A",          // câu trả lời của học sinh; "" nếu bỏ trống
     "dung": false,              // true hoặc false
     "kien_thuc": "Past perfect" // điểm kiến thức của câu, ngắn gọn
   }
6. Chỉ gọi guiKetQua khi học sinh đã nộp. Không hiện đáp án trước khi nộp.
7. Với câu điền từ hoặc viết lại câu: so sánh không phân biệt hoa thường, bỏ khoảng trắng thừa ở đầu cuối, chấp nhận các đáp án đúng tương đương nếu có.
```

---

Ví dụ một lần gọi hợp lệ (để AI tham khảo nếu cần):

```js
guiKetQua({
  ten_bai: "Practice Nouns part 1",
  diem: 4,
  diem_toi_da: 5,
  cau: [
    { ma: "c1", de: "There are three ____ on the table.", dang: "trac_nghiem",
      lua_chon: ["A. box", "B. boxs", "C. boxes", "D. boxies"], dap_an_dung: "C",
      em_tra_loi: "C", dung: true, kien_thuc: "Plural nouns" }
  ]
});
```
