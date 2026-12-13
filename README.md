# 7-Eleven TaskOps (Monorepo)

Hệ thống quản lý công việc, ca làm việc, nhắc deadline và báo cáo ảnh cho cửa hàng **7-Eleven**.

## Cấu trúc Monorepo
- `apps/web`: Ứng dụng Next.js 15 (App Router, Tailwind CSS, Prisma, Recharts, Web Push PWA).
- `packages/shared`: Package `@seven-eleven/shared` dùng chung types, constants ca làm việc, trạng thái và hàm tính deadline.
- `.github/workflows/ci.yml`: Pipeline CI/CD tự động kiểm tra Prisma, ESLint và Build mỗi khi push/PR lên `main`.

## Chạy ở máy cá nhân (Local)
```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```
Truy cập `http://localhost:3000`. Tài khoản mẫu (mật khẩu `123456`):
- **Quản lý:** `QL01`
- **Nhân viên:** `NV01`, `NV02`, `NV03`, `NV04`

## Chia sẻ cho bạn (Non-Tech) xem & góp ý mỗi ngày
1. Đăng nhập [Vercel](https://vercel.com) bằng GitHub → **Add New Project** → Chọn repo `7eleven-taskops`.
2. Đặt **Root Directory** là `apps/web` (Vercel tự nhận diện monorepo).
3. Mỗi lần bạn `git push`, Vercel tự cập nhật link web (vd `https://7eleven-taskops.vercel.app`) sau ~1 phút.
4. Bạn của bạn chỉ cần mở link đó trên điện thoại và bấm nút **"Góp ý Web"** màu cam ở góc màn hình để gửi nhận xét trực tiếp vào trang `/feedback`.
   > **Lưu ý khi lên Cloud:** Trên Vercel cần dùng PostgreSQL (Supabase/Neon) cho `DATABASE_URL` thay vì SQLite cục bộ để dữ liệu không bị reset.
