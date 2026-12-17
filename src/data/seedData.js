const centerSeedData = {
  name: 'Trung tâm Đào tạo Tin học STU Tech',
  address: '180 Cao Lỗ, Phường 4, Quận 8, TP. Hồ Chí Minh',
  phone: '028 3850 5520',
  email: 'lienhe@stutech.edu.vn',
};

const coursesSeedData = [
  {
    id: 1,
    courseName: 'Lập trình Web với ReactJS',
    duration: 48,
    tuition: 3500000,
    description: 'Xây dựng giao diện web hiện đại với ReactJS, Hooks, Router và kết nối RESTful API.',
    status: true,
  },
  {
    id: 2,
    courseName: 'Phát triển Backend với Node.js & Express',
    duration: 45,
    tuition: 3200000,
    description: 'Thiết kế và triển khai RESTful API sử dụng Node.js, Express và MongoDB Atlas.',
    status: true,
  },
  {
    id: 3,
    courseName: 'Cơ sở dữ liệu MongoDB thực chiến',
    duration: 30,
    tuition: 2400000,
    description: 'Thiết kế Schema, truy vấn nâng cao, Aggregation và triển khai MongoDB trên Cloud.',
    status: true,
  },
  {
    id: 4,
    courseName: 'Lập trình Python cơ bản đến nâng cao',
    duration: 40,
    tuition: 2800000,
    description: 'Nắm vững cú pháp Python, lập trình hướng đối tượng và xử lý dữ liệu.',
    status: false,
  },
  {
    id: 5,
    courseName: 'React Native - Lập trình ứng dụng di động',
    duration: 54,
    tuition: 4200000,
    description: 'Phát triển ứng dụng đa nền tảng Android và iOS từ nền tảng React.',
    status: true,
  },
  {
    id: 6,
    courseName: 'Kiểm thử phần mềm & Postman API',
    duration: 24,
    tuition: 1900000,
    description: 'Quy trình kiểm thử thủ công và tự động hóa kiểm thử API với Postman.',
    status: false,
  },
];

module.exports = {
  centerSeedData,
  coursesSeedData,
};
