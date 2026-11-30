# Cài phần dữ liệu (Google Sheet + Apps Script)

Làm một lần, khoảng 10 phút.

1. Vào https://sheets.new tạo một Google Sheet mới, đặt tên "Web BTVN Mr Thinh – Dữ liệu".
2. Trong Sheet: menu **Tiện ích mở rộng → Apps Script**.
3. Xoá hết chữ trong file `Code.gs` có sẵn, dán toàn bộ nội dung file `Code.gs` của gói này. Bấm dấu **+** cạnh "Tệp", chọn **Tập lệnh**, đặt tên `DuLieuMau`, dán nội dung file `DuLieuMau.gs`. Bấm **Lưu**.
4. Ở thanh trên, chọn hàm **taoDuLieuMau** rồi bấm **Chạy**. Google hỏi cấp quyền: chọn tài khoản của thầy, bấm **Nâng cao → Đi tới (không an toàn) → Cho phép** (đây là script của chính thầy). Chạy xong, Sheet có các tab Lop, HocSinh, PhuHuynh, BaiGiao... và vài dòng mẫu.
5. Vào tab **CaiDat** trong Sheet, đổi `mat_khau_giao_vien` thành mật khẩu thầy muốn. Điền `ngan_hang` (mã viết tắt, ví dụ VCB, MB, TCB), `so_tai_khoan`, `chu_tai_khoan` cho trang Học phí.
6. Trong Apps Script: **Triển khai → Tùy chọn triển khai mới → loại Ứng dụng web**. "Thực thi với tư cách": **Tôi**. "Người có quyền truy cập": **Bất kỳ ai**. Bấm **Triển khai**, chép **URL ứng dụng web** (dạng https://script.google.com/macros/s/.../exec).
7. Gửi URL đó cho Claude (hoặc tự dán vào file `assets/cau-hinh.js` của web, chỗ `API: ''`).

## Giao bài bằng file (tuỳ chọn, làm sau cũng được)
Để web tự đưa file bài lên GitHub, cần một token GitHub chỉ có quyền ghi vào kho web:
1. Vào https://github.com/settings/personal-access-tokens/new (đăng nhập englishwithmrthinh).
2. Tên: "Web BTVN giao bài". Hạn: 1 năm. Repository access: **Only select repositories → englishwithmrthinh.github.io**. Permissions: **Contents → Read and write**. Bấm Generate, chép token.
3. Trong Apps Script: **Cài đặt dự án (bánh răng) → Thuộc tính tập lệnh → Thêm thuộc tính**: tên `GITHUB_TOKEN`, giá trị là token vừa chép. Lưu.
Token chỉ nằm trong Apps Script của thầy, không ai thấy. Đừng dán token vào chat hay vào Sheet.

## Khi sửa Code.gs sau này
Sau mỗi lần sửa: **Triển khai → Quản lý các lần triển khai → bút chì → Phiên bản: Mới → Triển khai**. URL giữ nguyên.

## Tài khoản mẫu để thử
Học sinh `mau.an` / `1234`. Phụ huynh `0900000001` / `1234`. Dùng thật thì chạy hàm `xoaDuLieuMau` rồi nhập học sinh thật vào các tab.
