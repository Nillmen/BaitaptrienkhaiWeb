# Bài tập Triển khai Web — Backend Trung tâm Đào tạo Tin học

- **Sinh viên thực hiện:** Nguyễn Đức Tâm
- **MSSV:** `23110151`
- **Đường dẫn GitHub:** https://github.com/Nillmen/BaitaptrienkhaiWeb
- **Đường dẫn Backend (Render):** https://baitaptrienkhaiweb.onrender.com

---

## 1. Giới thiệu bài toán

Ứng dụng Backend xây dựng bằng **Node.js**, **Express** và kết nối cơ sở dữ liệu trực tuyến **MongoDB Atlas (Free Tier)**, cung cấp RESTful API trả về dữ liệu JSON về thông tin trung tâm đào tạo tin học và danh sách các khóa học đang được tổ chức.

### Công nghệ sử dụng
- **Runtime:** Node.js (`>= 18`)
- **Framework:** Express.js
- **Cơ sở dữ liệu:** MongoDB Atlas + Mongoose ODM
- **Tiện ích:** `cors`, `dotenv`
- **Triển khai:** Render Web Service

---

## 2. Cấu trúc thư mục

```text
├── .env.example            # File mẫu biến môi trường (copy thành .env khi chạy local)
├── .gitignore              # Loại trừ node_modules và .env khỏi Git
├── package.json            # Khai báo thư viện và scripts
├── postman_collection.json # Bộ request import trực tiếp vào Postman
├── README.md               # Tài liệu dự án & hướng dẫn triển khai
├── src/
│   ├── app.js              # Cấu hình Express, middleware, routes và xử lý lỗi
│   ├── server.js           # Entry point: kết nối MongoDB, tự tạo dữ liệu mẫu, chạy server
│   ├── seed.js             # Script nạp lại dữ liệu mẫu thủ công (npm run seed)
│   ├── config/
│   │   └── db.js           # Kết nối MongoDB Atlas (hỗ trợ DNS 8.8.8.8 / 1.1.1.1 + fallback)
│   ├── data/
│   │   ├── seedData.js     # Dữ liệu mẫu thông tin trung tâm và 6 khóa học
│   │   └── seedDatabase.js # Hàm tự động khởi tạo dữ liệu khi DB trống
│   ├── models/
│   │   ├── Center.js       # Schema thông tin trung tâm
│   │   └── Course.js       # Schema khóa học (id, courseName, duration, tuition, description, status)
│   ├── controllers/
│   │   ├── centerController.js
│   │   └── courseController.js
│   └── routes/
│       ├── centerRoutes.js
│       └── courseRoutes.js
└── tests/
    └── api.test.js         # Kiểm thử tự động toàn bộ API (node --test)
```

---

## 3. Cấu trúc dữ liệu

### Thông tin trung tâm (`Center`)
| Thuộc tính | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `name` | String | Tên trung tâm |
| `address` | String | Địa chỉ trung tâm |
| `phone` | String | Số điện thoại liên hệ |
| `email` | String | Email liên hệ |

### Thông tin khóa học (`Course`)
| Thuộc tính | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | Number | Mã khóa học (duy nhất) |
| `courseName` | String | Tên khóa học |
| `duration` | Number | Thời lượng (giờ) |
| `tuition` | Number | Học phí (VNĐ) |
| `description` | String | Mô tả khóa học |
| `status` | Boolean | Trạng thái mở lớp (`true`: đang mở, `false`: chưa mở/đã đóng) |

---

## 4. Danh sách API & Link kiểm tra trực tiếp trên Internet

Base URL trên Internet: `https://baitaptrienkhaiweb.onrender.com`

| Chức năng | Method | Endpoint | Đường dẫn kiểm tra trực tiếp |
| :--- | :--- | :--- | :--- |
| Kiểm tra trạng thái Server | `GET` | `/health` | https://baitaptrienkhaiweb.onrender.com/health |
| Lấy thông tin trung tâm | `GET` | `/api/center` | https://baitaptrienkhaiweb.onrender.com/api/center |
| Hiển thị toàn bộ khóa học | `GET` | `/api/courses` | https://baitaptrienkhaiweb.onrender.com/api/courses |
| Lọc khóa học đang mở | `GET` | `/api/courses?status=true` | https://baitaptrienkhaiweb.onrender.com/api/courses?status=true |
| Xem chi tiết khóa học (tồn tại) | `GET` | `/api/courses/:id` | https://baitaptrienkhaiweb.onrender.com/api/courses/1 |
| Xem chi tiết khóa học (không tồn tại → `404`) | `GET` | `/api/courses/:id` | https://baitaptrienkhaiweb.onrender.com/api/courses/999 |
| Tìm kiếm khóa học (không phân biệt hoa/thường) | `GET` | `/api/courses/search?name=React` | https://baitaptrienkhaiweb.onrender.com/api/courses/search?name=React |
| *(Mở rộng)* Thêm khóa học | `POST` | `/api/courses` | Body JSON (`courseName`, `duration`, `tuition`, `description`, `status`) |
| *(Mở rộng)* Cập nhật khóa học | `PUT` | `/api/courses/:id` | Cập nhật thông tin khóa học theo `id` |
| *(Mở rộng)* Xóa khóa học | `DELETE` | `/api/courses/:id` | Xóa khóa học theo `id` |

> **Lưu ý khi truy cập lần đầu trên Render Free:** Dịch vụ miễn phí của Render sẽ tự tạm nghỉ sau ~15 phút không có request. Lần gọi đầu tiên có thể cần khoảng 30–50 giây để khởi động lại, các lần sau phản hồi tức thì.

---

## 5. Hướng dẫn cài đặt và chạy trên máy cá nhân (Local)

### Bước 1: Cài đặt thư viện
```bash
npm install
```

### Bước 2: Cấu hình MongoDB Atlas
1. Tạo Cluster miễn phí (M0) trên [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Trong **Database Access**, tạo tài khoản database (`username` / `password`).
3. Trong **Network Access**, thêm IP `0.0.0.0/0` (*Allow Access from Anywhere*).
4. Sao chép file `.env.example` thành `.env` và dán chuỗi kết nối vào `MONGODB_URI`:
   ```env
   PORT=3000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/training_center?retryWrites=true&w=majority
   ```
   *(Ứng dụng đã tích hợp sẵn DNS công cộng `8.8.8.8` / `1.1.1.1` kèm fallback về DNS hệ thống trong `src/config/db.js` để tránh lỗi phân giải SRV `querySrv ECONNREFUSED` trên một số mạng ISP.)*

### Bước 3: Chạy ứng dụng
```bash
# Chạy server (tự động nạp dữ liệu mẫu nếu database đang trống)
npm start

# Chạy chế độ phát triển (tự động reload khi sửa code)
npm run dev

# Nạp lại (reset) dữ liệu mẫu lên MongoDB
npm run seed

# Chạy kiểm thử tự động các API
npm test
```

*(Trên Windows PowerShell, nếu bị chặn script `npm.ps1`, có thể chạy trực tiếp bằng `node src/server.js` hoặc `npm.cmd start`.)*

---

## 6. Kiểm thử bằng Postman

1. Mở **Postman** → **Import** → chọn file `postman_collection.json`.
2. Đổi giá trị biến `baseUrl` thành `http://localhost:3000` (khi test local) hoặc `https://baitaptrienkhaiweb.onrender.com` (khi test trên Internet).
3. Chạy lần lượt các request từ 1 đến 5 để kiểm tra mã HTTP và dữ liệu JSON trả về.

---

## 7. Triển khai lên Render

1. Tạo **Web Service** mới trên [Render](https://render.com/) và kết nối repository GitHub `https://github.com/Nillmen/BaitaptrienkhaiWeb`.
2. Cấu hình:
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
3. Thêm biến môi trường trong **Environment Variables**:
   - `MONGODB_URI` = chuỗi kết nối MongoDB Atlas của bạn.
4. Nhấn **Deploy Web Service** và kiểm tra các API qua địa chỉ `https://baitaptrienkhaiweb.onrender.com`.
