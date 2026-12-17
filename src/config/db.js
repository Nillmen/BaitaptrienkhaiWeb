const dns = require('node:dns');
const mongoose = require('mongoose');

const DEFAULT_PUBLIC_DNS = ['8.8.8.8', '1.1.1.1'];

function isDnsError(error) {
  const message = String(error?.message || '');
  return (
    ['ECONNREFUSED', 'ETIMEOUT', 'ENOTFOUND', 'ESERVFAIL', 'EREFUSED'].includes(error?.code) ||
    /querySrv|queryTxt|ECONNREFUSED|ETIMEOUT|ENOTFOUND/i.test(message)
  );
}

function getConfiguredDnsServers() {
  if (process.env.DNS_SERVERS) {
    const custom = process.env.DNS_SERVERS.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (custom.length > 0) return custom;
  }
  return DEFAULT_PUBLIC_DNS;
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    throw new Error(
      'Chưa cấu hình MONGODB_URI hợp lệ. Vui lòng mở file .env (hoặc Environment Variables trên Render) và dán đường dẫn kết nối MongoDB Atlas của bạn vào biến MONGODB_URI.'
    );
  }

  // Ưu tiên IPv4 và dùng DNS Google (8.8.8.8) / Cloudflare (1.1.1.1)
  // để tránh lỗi querySrv ECONNREFUSED / ETIMEOUT trên một số mạng ISP khi dùng mongodb+srv://
  if (typeof dns.setDefaultResultOrder === 'function') {
    dns.setDefaultResultOrder('ipv4first');
  }

  const systemDnsServers = dns.getServers();
  const publicDnsServers = getConfiguredDnsServers();

  try {
    if (uri.startsWith('mongodb+srv://')) {
      dns.setServers(publicDnsServers);
    }
    await mongoose.connect(uri);
  } catch (error) {
    // Nếu mạng hiện tại chặn DNS công cộng (cổng 53), tự động thử lại bằng DNS mặc định của hệ thống
    if (uri.startsWith('mongodb+srv://') && isDnsError(error) && systemDnsServers.length > 0) {
      console.warn(
        `Không thể phân giải SRV qua DNS [${publicDnsServers.join(', ')}], đang thử lại với DNS hệ thống...`
      );
      dns.setServers(systemDnsServers);
      await mongoose.connect(uri);
    } else {
      throw error;
    }
  }

  console.log(`Đã kết nối thành công tới MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
