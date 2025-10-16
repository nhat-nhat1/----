## Hệ thống Auth (OTP + Reset Password)

### Backend (Node.js + Express + MongoDB)
- Thư mục: `backend`
- Cài đặt:
  1. Sao chép file cấu hình: `cp backend/.env.example backend/.env`
  2. Chỉnh sửa `backend/.env` với các giá trị:
     - `MONGO_URI` (ví dụ: mongodb://localhost:27017/auth_app)
     - `JWT_SECRET` (chuỗi bí mật mạnh)
     - `FRONTEND_URL` (mặc định `http://localhost:3000`)
     - `APP_NAME` (tên ứng dụng hiển thị trong email)
     - Cấu hình email (khuyên dùng Mailtrap trong dev): `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`
  3. Cài đặt phụ thuộc: `cd backend && npm install`
  4. Chạy server: `npm start`
  5. API gốc: `http://localhost:5000/api`

- Endpoints:
  - POST `/api/auth/register`
  - POST `/api/auth/verify-otp`
  - POST `/api/auth/resend-otp`
  - POST `/api/auth/login`
  - POST `/api/auth/forgot-password`
  - GET  `/api/auth/reset/:token`
  - POST `/api/auth/reset-password`

### Frontend (React + Vite + Bootstrap 5)
- Thư mục: `frontend`
- Cài đặt:
  1. Sao chép file cấu hình: `cp frontend/.env.example frontend/.env`
  2. Điều chỉnh `VITE_API_URL` nếu backend khác port/url (mặc định `http://localhost:5000/api`)
  3. Cài đặt phụ thuộc: `cd frontend && npm install`
  4. Chạy dev server: `npm start` (port 3000)

- Routes:
  - `/register` → đăng ký, gửi OTP
  - `/verify-otp` → nhập OTP để xác thực
  - `/login` → đăng nhập, lưu JWT vào localStorage
  - `/forgot-password` → gửi email reset
  - `/reset/:token` → đặt lại mật khẩu

### Testing email
- Mặc định trong development hệ thống sẽ log nội dung email ra console (jsonTransport hoặc debug log)
- Khuyến nghị dùng Mailtrap: thiết lập `EMAIL_HOST`, `EMAIL_PORT=2525`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`

### Bảo mật & Ghi chú
- Mật khẩu được hash bằng `bcrypt`
- OTP được băm bằng `bcrypt` và hết hạn sau 10 phút
- JWT hết hạn sau 1 giờ
- Rate limit:
  - Resend OTP: 1 lần/phút
  - Forgot password: 5 lần/giờ
- Middleware bảo vệ route sử dụng Bearer token
- Validate input ở cả frontend và backend

### Gợi ý chạy nhanh (dev)
1) Chạy MongoDB cục bộ hoặc MongoDB Atlas.
2) `cd backend && cp .env.example .env && npm start`
3) `cd ../frontend && cp .env.example .env && npm start`
4) Mở `http://localhost:3000`, flow: Register → Verify OTP → Login → Forgot/Reset
