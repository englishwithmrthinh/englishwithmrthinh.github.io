# Máy chủ Supabase của web BTVN Mr Thinh

- Dự án Supabase: `mrthinh-btvn` (mã `ikopwjgygxvtydjvnoqc`), máy chủ Singapore, gói miễn phí.
- API: `https://ikopwjgygxvtydjvnoqc.supabase.co/functions/v1/api` (đã ghi trong `assets/cau-hinh.js`).
- Dữ liệu: các bảng `CaiDat, Lop, HocSinh, PhuHuynh, BaiGiao, BoBai, KetQua, KetQuaCau, HocPhi` (giống các tab Sheet cũ, mọi cột dạng chữ) và `BiMat` (khoá ký đăng nhập). Bật RLS, không có chính sách nào: chỉ Edge Function đọc ghi được.

## Các tệp
- `schema.sql`: tạo bảng (đã chạy).
- `functions/api/logic.js`: toàn bộ nghiệp vụ (chuyển từ `apps-script/Code.gs`). Sửa nghiệp vụ thì sửa tệp này.
- `xay-api.js`: chạy `node supabase/xay-api.js` để sinh `functions/api/may.js` từ logic.js.
- `functions/api/index.ts`: cổng HTTP, nạp và ghi dữ liệu qua PostgREST.

## Đưa bản mới lên
1. Sửa `logic.js`, chạy `node supabase/xay-api.js`, chạy thử (`test-api.js`, các `e2e-*.js`), commit và push.
2. Triển khai lại Edge Function `api` (verify_jwt = false) với một tệp index.ts duy nhất: `import "https://raw.githubusercontent.com/englishwithmrthinh/englishwithmrthinh.github.io/<mã commit>/supabase/functions/api/chay.ts";` (chay.ts tự nhập may.js cùng commit).

## Tải file bài từ web lên GitHub (tuỳ chọn)
Thầy tự tạo token GitHub fine-grained (chỉ kho englishwithmrthinh.github.io, quyền Contents: Read and write), rồi vào Supabase > dự án mrthinh-btvn > Edge Functions > Secrets, thêm secret tên `GITHUB_TOKEN`. Không dán token vào chat hay vào mã nguồn.

## Lưu ý gói miễn phí
Dự án tạm dừng nếu 7 ngày liền không có ai dùng; vào trang Supabase bấm Restore là chạy lại, dữ liệu còn nguyên.
