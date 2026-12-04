# Chuẩn bài Mr Thinh v2: dán đoạn này cho AI khi nhờ làm bài tập

Cách dùng: thầy viết yêu cầu bài như bình thường (chủ đề, số câu, dạng bài...; nếu là bài kiểm tra thì nói rõ "đây là bài kiểm tra"), rồi dán TOÀN BỘ phần trong khung dưới đây vào cuối tin nhắn gửi AI. AI trả về một file `index.html`. Thầy kéo file đó vào màn Giao bài mới trên web, hoặc thử trước bằng trang `thu-bai.html`.

Mới ở v2 (4/12/2026): học sinh làm dở thì web tự ghi nhớ, lần sau mở (máy nào cũng được) làm tiếp; bài luyện tập có nút Tạm dừng trên thanh của web; bài kiểm tra không tạm dừng được, đồng hồ chạy theo giờ thật, web đếm số lần rời trang. Bài v1 cũ vẫn chạy bình thường (chỉ không ghi nhớ được chỗ làm dở).

---

```
YÊU CẦU KỸ THUẬT BẮT BUỘC (Chuẩn bài Mr Thinh v2)

1. Trả về ĐÚNG MỘT file index.html hoàn chỉnh, chạy được khi mở thẳng trên trình duyệt. Mọi CSS và JavaScript viết trong file. Chỉ được dùng thêm Google Fonts. Không dùng thư viện ngoài, không gọi API. Video, âm thanh, ảnh nhúng thẳng trong file (data:...;base64) thì được, web tự tách ra khi đưa lên.
2. Bài phải đẹp và dễ bấm trên điện thoại (rộng 360px trở lên) lẫn máy tính. Có màn kết quả sau khi nộp và nút Làm lại.
3. Dán NGUYÊN VĂN đoạn mã dưới đây ngay trước thẻ </body>, không sửa chữ nào:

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

Bài mẫu đủ chuẩn v2 (có ghi nhớ chỗ đang làm): `bai/bai-mau/index.html`.
