# Backend API Trung tâm Đào tạo Tin học (Node.js + Express + MongoDB Atlas)

Ứng dụng Backend RESTful API cung cấp thông tin về trung tâm đào tạo tin học và danh sách các khóa học, kết nối cơ sở dữ liệu trực tuyến **MongoDB Atlas (Free Tier)** và sẵn sàng triển khai lên **Render**.

## 1. Cấu trúc thư mục

```text
├── .env                    # Chứa link kết nối MongoDB Atlas (không đẩy lên GitHub)
├── .env.example            # File mẫu biến môi trường
├── postman_collection.json # File import vào Postman để test nhanh
├── package.json
└── src/
    ├── app.js              # Cấu hình Express và đăng ký routes
    ├── server.js           # Khởi động server, kết nối DB và tự động tạo dữ liệu mẫu
    ├── seed.js             # Script nạp lại dữ liệu mẫu thủ công (npm run seed)
    ├── config/db.js        # Kết nối MongoDB Atlas qua MONGODB_URI
    ├── data/               # Dữ liệu mẫu trung tâm & khóa học
    ├── models/             # Mongoose Schema (Center, Course)
    ├── controllers/        # Xử lý logic các API
    └── routes/             # Định tuyến API
```

## 2. Kết nối MongoDB Atlas (Miễn phí)

1. Đăng nhập [MongoDB Atlas](https://www.mongodb.com/atlas) và tạo một **Cluster miễn phí (M0 Free)**.
2. Trong mục **Database Access**, tạo tài khoản database (`username` và `password`).
3. Trong mục **Network Access**, nhấn **Add IP Address** → chọn **Allow Access from Anywhere (`0.0.0.0/0`)** (bắt buộc để Render và máy cá nhân đều kết nối được).
4. Vào **Database** → nhấn **Connect** → chọn **Drivers (Node.js)** → sao chép chuỗi kết nối dạng:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/training_center?retryWrites=true&w=majority
   ```
5. Mở file `.env` ở thư mục gốc dự án và dán chuỗi kết nối của bạn vào `MONGODB_URI` (nhớ thay `<username>` và `<password>` bằng tài khoản đã tạo ở bước 2; nếu mật khẩu có ký tự đặc biệt như `@`, `#`, `$`, hãy mã hóa URL hoặc dùng mật khẩu chỉ gồm chữ và số).

## 3. Chạy dự án trên máy cá nhân (Local)

```bash
# Cài đặt thư viện (nếu chưa cài)
npm install

# Chạy server (tự động tạo dữ liệu mẫu vào MongoDB nếu database đang trống)
npm start

# Hoặc chạy chế độ phát triển (tự động reload khi sửa code)
npm run dev

# Nạp lại (reset) toàn bộ dữ liệu mẫu lên MongoDB khi cần
npm run seed
```

> **Lưu ý trên Windows PowerShell:** Nếu gặp lỗi `running scripts is disabled` khi gõ `npm`, bạn có thể chạy bằng `npm.cmd start` hoặc `node src/server.js`.

## 4. Danh sách API

| Chức năng | Method | Endpoint | Mô tả |
| :--- | :--- | :--- | :--- |
| Kiểm tra Server | `GET` | `/health` | Trả về trạng thái hoạt động của Server và MongoDB |
| Thông tin trung tâm | `GET` | `/api/center` | Trả về tên, địa chỉ, số điện thoại, email trung tâm |
| Danh sách khóa học | `GET` | `/api/courses` | Trả về toàn bộ khóa học |
| Lọc khóa học đang mở | `GET` | `/api/courses?status=true` | Chỉ trả về các khóa học có `status = true` (hỗ trợ cả `?open=true`) |
| Chi tiết khóa học | `GET` | `/api/courses/:id` | Tìm khóa học theo mã `id` (trả về `404` nếu không tồn tại) |
| Tìm kiếm khóa học | `GET` | `/api/courses/search?name=React` | Tìm theo tên khóa học, không phân biệt hoa/thường |
| *(Mở rộng)* Thêm khóa học | `POST` | `/api/courses` | Lưu thêm khóa học mới vào MongoDB |
| *(Mở rộng)* Cập nhật khóa học | `PUT` | `/api/courses/:id` | Cập nhật thông tin khóa học |
| *(Mở rộng)* Xóa khóa học | `DELETE` | `/api/courses/:id` | Xóa khóa học theo `id` |

## 5. Kiểm thử bằng Postman

1. Mở **Postman** → nhấn **Import** → chọn file `postman_collection.json`.
2. Mặc định biến `baseUrl` là `http://localhost:3000`.
3. Sau khi triển khai lên Render, chỉ cần đổi `baseUrl` thành đường dẫn Render (ví dụ `https://ten-app.onrender.com`) để kiểm tra trực tiếp trên Internet.

## 6. Đưa lên GitHub và Triển khai lên Render

### Bước A: Đẩy mã nguồn lên GitHub
```bash
git init
git add .
git commit -m "Build training center backend API with Express and MongoDB"
git branch -M main
git remote add origin https://github.com/<ten-tai-khoan>/<ten-repo>.git
git push -u origin main
```
*(File `.env` đã nằm trong `.gitignore` nên sẽ không bị đẩy lên GitHub để bảo mật tài khoản MongoDB.)*

### Bước B: Triển khai lên Render
1. Đăng nhập [Render](https://render.com/) → chọn **New +** → **Web Service**.
2. Kết nối repository GitHub vừa tạo.
3. Cấu hình:
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Trong mục **Environment Variables**, thêm biến:
   - **Key:** `MONGODB_URI`
   - **Value:** *(Dán đường dẫn kết nối MongoDB Atlas của bạn vào đây)*
5. Nhấn **Deploy Web Service**, chờ deploy thành công và kiểm tra qua đường dẫn `<render-url>/health`, `<render-url>/api/center`, `<render-url>/api/courses`.
