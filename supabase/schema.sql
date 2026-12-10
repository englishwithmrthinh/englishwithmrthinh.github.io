-- Web BTVN Mr Thinh: cấu trúc dữ liệu trên Supabase.
-- Mỗi bảng giống một tab Sheet cũ: cột chữ, cột id tự tăng. Chỉ Edge Function 'api' (khoá service) đọc ghi được;
-- bật RLS và không có chính sách nào, nên khoá công khai (anon) không xem được gì.

create table if not exists "CaiDat" (
  id bigint generated always as identity primary key,
  khoa text not null default '',
  gia_tri text not null default '',
  ghi_chu text not null default ''
);
alter table "CaiDat" enable row level security;
create table if not exists "Lop" (
  id bigint generated always as identity primary key,
  ma_lop text not null default '',
  ten_lop text not null default '',
  lich text not null default '',
  thu text not null default '',
  gio text not null default '',
  ngay_bat_dau text not null default '',
  mau text not null default '',
  ghi_chu text not null default '',
  dang_hoc text not null default ''
);
alter table "Lop" enable row level security;
create table if not exists "HocSinh" (
  id bigint generated always as identity primary key,
  ma_hs text not null default '',
  ho_ten text not null default '',
  ten_goi text not null default '',
  ten_dang_nhap text not null default '',
  mat_khau text not null default '',
  lop text not null default '',
  ma_ph text not null default '',
  lan_vao_cuoi text not null default '',
  ghi_chu text not null default ''
);
alter table "HocSinh" enable row level security;
create table if not exists "PhuHuynh" (
  id bigint generated always as identity primary key,
  ma_ph text not null default '',
  ho_ten text not null default '',
  sdt text not null default '',
  mat_khau text not null default '',
  lan_vao_cuoi text not null default '',
  ghi_chu text not null default ''
);
alter table "PhuHuynh" enable row level security;
create table if not exists "BaiGiao" (
  id bigint generated always as identity primary key,
  ma_giao text not null default '',
  ma_bai text not null default '',
  ten_bai text not null default '',
  link text not null default '',
  nhan text not null default '',
  ma_lop text not null default '',
  hoc_sinh text not null default '',
  ngay_buoi text not null default '',
  han_nop text not null default '',
  cach_cham text not null default '',
  loi_dan text not null default '',
  ngay_tao text not null default '',
  trang_thai text not null default '',
  noi_dung text not null default '',
  thuoc_trang text not null default ''
);
alter table "BaiGiao" enable row level security;
create table if not exists "BoBai" (
  id bigint generated always as identity primary key,
  ma_giao text not null default '',
  ma_hs text not null default '',
  ngay text not null default ''
);
alter table "BoBai" enable row level security;
create table if not exists "KetQua" (
  id bigint generated always as identity primary key,
  thoi_diem text not null default '',
  ma_giao text not null default '',
  ma_hs text not null default '',
  luot text not null default '',
  diem text not null default '',
  diem_toi_da text not null default '',
  phan_tram text not null default '',
  thoi_gian_giay text not null default '',
  so_cau text not null default '',
  nguon text not null default '',
  roi_tab text not null default ''
);
alter table "KetQua" enable row level security;
create table if not exists "KetQuaCau" (
  id bigint generated always as identity primary key,
  thoi_diem text not null default '',
  ma_giao text not null default '',
  ma_hs text not null default '',
  luot text not null default '',
  ma_cau text not null default '',
  de text not null default '',
  dang text not null default '',
  dap_an_dung text not null default '',
  em_tra_loi text not null default '',
  dung text not null default '',
  kien_thuc text not null default ''
);
alter table "KetQuaCau" enable row level security;
create table if not exists "HocPhi" (
  id bigint generated always as identity primary key,
  ma_hs text not null default '',
  thang text not null default '',
  so_tien text not null default '',
  so_buoi text not null default '',
  han text not null default '',
  trang_thai text not null default '',
  noi_dung_ck text not null default ''
);
alter table "HocPhi" enable row level security;
create table if not exists "BiMat" (khoa text primary key, gia_tri text not null default '');
alter table "BiMat" enable row level security;
insert into "BiMat" (khoa, gia_tri) values
  ('KHOA_BI_MAT', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')),
  ('GITHUB_KHO', 'englishwithmrthinh/englishwithmrthinh.github.io'),
  ('WEB_GOC', 'https://englishwithmrthinh.github.io')
on conflict (khoa) do nothing;

create index if not exists ketqua_ma_giao on "KetQua"(ma_giao);
create index if not exists ketqua_ma_hs on "KetQua"(ma_hs);
create index if not exists ketquacau_ma_giao on "KetQuaCau"(ma_giao);
create unique index if not exists caidat_khoa on "CaiDat"(khoa);
create unique index if not exists hocsinh_ten on "HocSinh"(lower(ten_dang_nhap)) where ten_dang_nhap <> '';

-- Bài làm dở (Chuẩn bài v2), 4/12/2026
create table if not exists "TienDo" (
  id bigint generated always as identity primary key,
  ma_giao text not null default '',
  ma_hs text not null default '',
  du_lieu text not null default '',
  bat_dau text not null default '',
  da_lam_giay text not null default '',
  roi_tab text not null default '',
  luc text not null default ''
);
alter table "TienDo" enable row level security;
alter table "BaiGiao" add column if not exists nop_anh text not null default '';
-- 10/12/2026: thầy cho em làm lại (hạn mới riêng của em)
create table if not exists "LamLai" (
  id bigint generated always as identity primary key,
  ma_giao text not null default '',
  ma_hs text not null default '',
  han_nop text not null default '',
  luc text not null default ''
);
alter table "LamLai" enable row level security;
