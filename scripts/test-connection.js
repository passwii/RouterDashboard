/**
 * RouterOS API 连接测试脚本
 * 
 * 使用方法:
 * 1. 确保已安装 Node.js
 * 2. 运行: node scripts/test-connection.js
 */

const https = require('https');
const http = require('http');

// RouterOS 配置
const CONFIG = {
  host: '192.168.100.1',
  port: 80,  // www 服务端口
  user: 'admin',
  password: 'jrway2012',
  useHttps: false,  // 使用 HTTP (www 服务)
};

// 认证字符串
const auth = Buffer.from(`${CONFIG.user}:${CONFIG.password}`).toString('base64');

// 通用请求函数
function makeRequest(path, method = 'GET', postData = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: CONFIG.host,
      port: CONFIG.port,
      path: `/rest${path}`,
      method: method,
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      // 对于自签名证书，忽略证书错误（仅在开发/测试环境使用）
      rejectUnauthorized: false,
    };

    const client = CONFIG.useHttps ? https : http;
    
    const req = client.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            status: res.statusCode,
            data: jsonData,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data,
            error: 'Failed to parse JSON',
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (postData) {
      req.write(JSON.stringify(postData));
    }

    req.end();
  });
}

// 测试函数
async function runTests() {
  console.log('🔍 RouterOS API 连接测试');
  console.log('========================\n');
  console.log(`📡 目标: http://${CONFIG.host}:${CONFIG.port}`);
  console.log(`👤 用户: ${CONFIG.user}`);
  console.log('');

  // 测试 1: 系统资源
  console.log('测试 1: 获取系统资源 (GET /system/resource)');
  console.log('-------------------------------------------');
  try {
    const resource = await makeRequest('/system/resource');
    if (resource.status === 200) {
      console.log('✅ 连接成功!');
      console.log('📊 系统信息:');
      const data = resource.data[0] || resource.data;
      console.log(`   - 架构: ${data['architecture-name'] || 'N/A'}`);
      console.log(`   - 主板: ${data['board-name'] || 'N/A'}`);
      console.log(`   - 版本: ${data.version || 'N/A'}`);
      console.log(`   - CPU 负载: ${data['cpu-load'] || 'N/A'}%`);
      console.log(`   - 内存: ${formatBytes(data['free-memory'])} / ${formatBytes(data['total-memory'])}`);
      console.log(`   - 运行时间: ${data.uptime || 'N/A'}`);
    } else {
      console.log(`❌ 请求失败，状态码: ${resource.status}`);
      console.log('响应:', resource.data);
    }
  } catch (error) {
    console.log('❌ 连接失败:', error.message);
    console.log('\n💡 可能的解决方案:');
    console.log('   1. 确认 RouterOS IP 地址正确');
    console.log('   2. 确认 www 服务已启用: /ip service enable www');
    console.log('   3. 检查用户名和密码');
    console.log('   4. 确认防火墙允许访问');
  }
  console.log('');

  // 测试 2: 接口列表
  console.log('测试 2: 获取接口列表 (GET /interface)');
  console.log('--------------------------------------');
  try {
    const interfaces = await makeRequest('/interface');
    if (interfaces.status === 200) {
      const data = Array.isArray(interfaces.data) ? interfaces.data : [interfaces.data];
      console.log(`✅ 成功获取 ${data.length} 个接口:`);
      data.forEach((iface, idx) => {
        const status = iface.running === 'true' ? '🟢' : '⚪';
        console.log(`   ${status} ${iface.name} (${iface.type})`);
      });
    } else {
      console.log(`❌ 请求失败，状态码: ${interfaces.status}`);
    }
  } catch (error) {
    console.log('❌ 请求失败:', error.message);
  }
  console.log('');

  // 测试 3: 接口详情（替代 /interface/stats）
  console.log('测试 3: 获取接口详情 (GET /interface/{name})');
  console.log('---------------------------------------------');
  try {
    const interfaces = await makeRequest('/interface');
    const interfaceData = Array.isArray(interfaces.data) ? interfaces.data : [interfaces.data];
    const runningInterfaces = interfaceData.filter(i => i.running === 'true').slice(0, 3);

    if (runningInterfaces.length > 0) {
      console.log(`✅ 获取 ${runningInterfaces.length} 个运行中接口的详情:`);
      for (const iface of runningInterfaces) {
        try {
          const detail = await makeRequest(`/interface/${iface.name}`);
          if (detail.status === 200) {
            const data = Array.isArray(detail.data) ? detail.data[0] : detail.data;
            console.log(`   📊 ${iface.name}:`);
            console.log(`      ↓ RX: ${formatBytes(data['rx-byte'] || '0')}`);
            console.log(`      ↑ TX: ${formatBytes(data['tx-byte'] || '0')}`);
          }
        } catch (e) {
          console.log(`   ⚠️ ${iface.name}: 无法获取详情`);
        }
      }
    } else {
      console.log('⚠️ 没有找到运行中的接口');
    }
  } catch (error) {
    console.log('❌ 请求失败:', error.message);
  }
  console.log('');

  // 测试 4: DHCP 租赁
  console.log('测试 4: 获取 DHCP 租赁 (GET /ip/dhcp-server/lease)');
  console.log('--------------------------------------------------');
  try {
    const leases = await makeRequest('/ip/dhcp-server/lease');
    if (leases.status === 200) {
      const data = Array.isArray(leases.data) ? leases.data : leases.data ? [leases.data] : [];
      console.log(`✅ 成功获取 ${data.length} 个 DHCP 租赁:`);
      data.forEach((lease) => {
        const status = lease.status === 'bound' ? '🟢' : '⚪';
        const hostname = lease['host-name'] || 'Unknown';
        console.log(`   ${status} ${hostname} - ${lease.address} (${lease['mac-address']})`);
      });
    } else {
      console.log(`❌ 请求失败，状态码: ${leases.status}`);
    }
  } catch (error) {
    console.log('❌ 请求失败:', error.message);
  }
  console.log('');

  // 测试 5: 防火墙连接
  console.log('测试 5: 获取防火墙连接 (GET /ip/firewall/connection)');
  console.log('---------------------------------------------------');
  try {
    const connections = await makeRequest('/ip/firewall/connection');
    if (connections.status === 200) {
      const data = Array.isArray(connections.data) ? connections.data : connections.data ? [connections.data] : [];
      console.log(`✅ 成功获取 ${data.length} 个活跃连接`);
      if (data.length > 0) {
        console.log('   前 5 个连接:');
        data.slice(0, 5).forEach((conn, idx) => {
          console.log(`   ${idx + 1}. ${conn.protocol}: ${conn['src-address']} → ${conn['dst-address']}`);
        });
      }
    } else {
      console.log(`❌ 请求失败，状态码: ${connections.status}`);
    }
  } catch (error) {
    console.log('❌ 请求失败:', error.message);
  }
  console.log('');

  // 测试 6: 流量监控（通过接口详情获取）
  console.log('测试 6: 流量监控（通过接口详情）');
  console.log('----------------------------------');
  try {
    const interfaces = await makeRequest('/interface');
    const interfaceData = Array.isArray(interfaces.data) ? interfaces.data : [interfaces.data];
    const runningInterfaces = interfaceData.filter(i => i.running === 'true').slice(0, 3);

    if (runningInterfaces.length > 0) {
      console.log(`✅ 获取 ${runningInterfaces.length} 个接口的流量数据:`);
      for (const iface of runningInterfaces) {
        try {
          const detail = await makeRequest(`/interface/${iface.name}`);
          if (detail.status === 200) {
            const data = Array.isArray(detail.data) ? detail.data[0] : detail.data;
            const rxBytes = parseInt(data['rx-byte'] || '0', 10);
            const txBytes = parseInt(data['tx-byte'] || '0', 10);
            console.log(`   📈 ${iface.name}:`);
            console.log(`      ↓ RX: ${formatBytes(rxBytes)}`);
            console.log(`      ↑ TX: ${formatBytes(txBytes)}`);
          }
        } catch (e) {
          console.log(`   ⚠️ ${iface.name}: 无法获取流量数据`);
        }
      }
    } else {
      console.log('⚠️ 没有找到运行中的接口');
    }
  } catch (error) {
    console.log('⚠️ 流量监控测试跳过:', error.message);
  }
  console.log('');

  console.log('========================');
  console.log('✨ 测试完成!');
}

// 辅助函数：格式化字节
function formatBytes(bytes) {
  if (!bytes || bytes === '0') return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = parseInt(bytes);
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

// 辅助函数：格式化比特
function formatBits(bits) {
  if (!bits || bits === '0') return '0 bps';
  const units = ['bps', 'Kbps', 'Mbps', 'Gbps'];
  let size = parseInt(bits);
  let unitIndex = 0;
  
  while (size >= 1000 && unitIndex < units.length - 1) {
    size /= 1000;
    unitIndex++;
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

// 运行测试
runTests().catch(console.error);
