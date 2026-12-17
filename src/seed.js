require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { resetAndSeed } = require('./data/seedDatabase');

async function runSeed() {
  try {
    await connectDB();
    await resetAndSeed();
  } catch (error) {
    console.error('Lỗi khi nạp dữ liệu mẫu:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
