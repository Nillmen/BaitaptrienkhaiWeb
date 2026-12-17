const Center = require('../models/Center');
const Course = require('../models/Course');
const { centerSeedData, coursesSeedData } = require('./seedData');

async function seedIfEmpty() {
  const centerCount = await Center.countDocuments();
  if (centerCount === 0) {
    await Center.create(centerSeedData);
    console.log('Đã tự động khởi tạo dữ liệu mẫu cho thông tin trung tâm.');
  }

  const courseCount = await Course.countDocuments();
  if (courseCount === 0) {
    await Course.insertMany(coursesSeedData);
    console.log(`Đã tự động khởi tạo ${coursesSeedData.length} khóa học mẫu vào MongoDB.`);
  }
}

async function resetAndSeed() {
  await Center.deleteMany({});
  await Course.deleteMany({});

  await Center.create(centerSeedData);
  await Course.insertMany(coursesSeedData);

  console.log('Đã xóa dữ liệu cũ và nạp lại dữ liệu mẫu thành công.');
}

module.exports = {
  seedIfEmpty,
  resetAndSeed,
};
