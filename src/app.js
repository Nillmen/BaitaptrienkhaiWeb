const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const centerRoutes = require('./routes/centerRoutes');
const courseRoutes = require('./routes/courseRoutes');

const app = express();

app.use(cors());
app.use(express.json());

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

// Trang chủ giới thiệu nhanh danh sách API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Backend Trung tâm Đào tạo Tin học đang hoạt động.',
    endpoints: {
      health: 'GET /health',
      center: 'GET /api/center',
      courses: 'GET /api/courses',
      openCourses: 'GET /api/courses?status=true',
      searchCourses: 'GET /api/courses/search?name=React',
      courseDetail: 'GET /api/courses/:id',
    },
  });
});

// Chức năng 1: Kiểm tra trạng thái Server
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server đang hoạt động bình thường',
    database: DB_STATES[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// Chức năng 2: Thông tin trung tâm
app.use('/api/center', centerRoutes);

// Chức năng 3, 4, 5: Danh sách, chi tiết, tìm kiếm khóa học (+ CRUD mở rộng)
app.use('/api/courses', courseRoutes);

// Xử lý đường dẫn không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}`,
  });
});

// Xử lý lỗi hệ thống chung
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu gửi lên không hợp lệ.',
      details: err.message,
    });
  }

  console.error('Server error:', err);
  return res.status(500).json({
    success: false,
    message: 'Lỗi máy chủ nội bộ.',
  });
});

module.exports = app;
