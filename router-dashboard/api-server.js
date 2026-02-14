const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 3001;

// RouterOS 配置
const ROUTEROS_CONFIG = {
  host: process.env.ROUTER_HOST || '192.168.100.1',
  port: process.env.ROUTER_PORT || '80',
  user: process.env.ROUTER_USER || 'admin',
  password: process.env.ROUTER_PASS || 'jrway2012',
};

// 创建 axios 实例
const routerClient = axios.create({
  baseURL: `http://${ROUTEROS_CONFIG.host}:${ROUTEROS_CONFIG.port}/rest`,
  auth: {
    username: ROUTEROS_CONFIG.user,
    password: ROUTEROS_CONFIG.password,
  },
  timeout: 10000,
});

// 启用 CORS
app.use(cors());
app.use(express.json());

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 代理所有 /api/* 请求到 RouterOS
app.all('/api/*', async (req, res) => {
  try {
    // 将 /api/system/resource 转换为 /system/resource
    const path = req.path.replace('/api', '');
    const method = req.method.toLowerCase();
    
    console.log(`[${new Date().toISOString()}] ${req.method} ${path}`);
    
    const response = await routerClient.request({
      method,
      url: path,
      data: req.body,
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('RouterOS API Error:', error.message);
    res.status(error.response?.status || 500).json({
      error: error.message,
      details: error.response?.data,
    });
  }
});

app.listen(PORT, () => {
  console.log(`RouterOS API Proxy Server running on http://localhost:${PORT}`);
  console.log(`RouterOS Target: http://${ROUTEROS_CONFIG.host}:${ROUTEROS_CONFIG.port}`);
  console.log('');
  console.log('Test endpoints:');
  console.log(`  http://localhost:${PORT}/api/health`);
  console.log(`  http://localhost:${PORT}/api/system/resource`);
});
