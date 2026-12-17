require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { seedIfEmpty } = require('./data/seedDatabase');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();
    await seedIfEmpty();

    app.listen(PORT, () => {
      console.log(`Server đang chạy tại http://localhost:${PORT}`);
      console.log(`Kiểm tra trạng thái tại: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Không thể khởi động server:', error.message);
    process.exit(1);
  }
}

startServer();
