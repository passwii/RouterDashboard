# RouterOS Dashboard 项目规划文档

## 项目概述

构建一个实时监控 MikroTik RouterOS 的前端 Dashboard，用于查看连接状态、设备列表、流量统计和访问统计。

---

## 1. 技术架构

### 1.1 前端技术栈

| 技术 | 用途 | 选型理由 |
|------|------|----------|
| **React 18** | UI 框架 | 生态成熟，组件化开发 |
| **TypeScript** | 类型安全 | 减少运行时错误，提高代码质量 |
| **Vite** | 构建工具 | 启动快，热更新，现代化配置 |
| **Tailwind CSS** | 样式框架 | 原子化 CSS，快速开发 |
| **Recharts** | 图表库 | 轻量级，React 原生支持 |
| **Axios** | HTTP 客户端 | 拦截器支持，易于处理认证 |
| **React Query (TanStack Query)** | 数据获取 | 缓存、轮询、错误处理一体化 |
| **Zustand** | 状态管理 | 轻量，TypeScript 友好 |

### 1.2 架构模式

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Dashboard │  │   Components│  │      Hooks          │  │
│  │   Layout    │  │  (Cards/Charts│  │  (useRouterOSData)  │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │    Store    │  │  API Client │  │    Types            │  │
│  │  (Zustand)  │  │   (Axios)   │  │  (TypeScript)       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS / REST API
                              │ (Basic Auth)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    RouterOS (192.168.100.1)                  │
│                    Port: 443 (www-ssl)                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. RouterOS API 研究

### 2.1 连接方式

RouterOS v7.1+ 支持 REST API，通过以下方式连接：

- **协议**: HTTPS (推荐) / HTTP (仅测试)
- **端口**: 443 (www-ssl) 或 80 (www)
- **认证**: HTTP Basic Auth
- **基础 URL**: `https://192.168.100.1/rest`

### 2.2 关键 API 端点

| 功能 | API 端点 | 对应 CLI 命令 |
|------|----------|---------------|
| **系统资源** | `GET /rest/system/resource` | `/system resource print` |
| **接口列表** | `GET /rest/interface` | `/interface print` |
| **接口统计** | `GET /rest/interface/stats` | `/interface print stats` |
| **DHCP 租赁** | `GET /rest/ip/dhcp-server/lease` | `/ip dhcp-server lease print` |
| **ARP 列表** | `GET /rest/ip/arp` | `/ip arp print` |
| **连接追踪** | `GET /rest/ip/firewall/connection` | `/ip firewall connection print` |
| **流量监控** | `POST /rest/interface/monitor-traffic` | `/interface monitor-traffic` |
| **无线注册** | `GET /rest/interface/wireless/registration-table` | `/interface wireless registration-table print` |

### 2.3 需要开启的 RouterOS 服务

```bash
# 确保 www-ssl 服务已启用
/ip service enable www-ssl

# 可选：配置访问白名单（安全建议）
/ip service set www-ssl address=192.168.100.0/24
```

---

## 3. 功能模块设计

### 3.1 模块划分

```
Dashboard
├── 系统概览模块 (System Overview)
│   ├── CPU 使用率
│   ├── 内存使用率
│   ├── 运行时间
│   └── 系统版本
│
├── 设备连接模块 (Connected Devices)
│   ├── 在线设备列表
│   ├── 设备信息（MAC、IP、主机名）
│   ├── 连接类型（有线/无线）
│   └── 信号强度（无线设备）
│
├── 流量统计模块 (Traffic Statistics)
│   ├── 接口实时流量（bps/pps）
│   ├── 接口历史流量图
│   ├── 总字节数（RX/TX）
│   └── 流量排行 Top N
│
└── 访问统计模块 (Access Statistics)
    ├── 当前活跃连接数
    ├── 连接类型分布
    ├── 最近连接日志
    └── 访问趋势图
```

### 3.2 UI 布局设计

```
┌──────────────────────────────────────────────────────────────┐
│  🔷 RouterOS Dashboard                    [刷新] [设置] [🌓] │
├──────────┬──────────┬──────────┬─────────────────────────────┤
│  CPU     │  内存    │  运行时间│     系统版本                │
│  25%     │  512MB   │  15天    │     v7.15.2                 │
├──────────┴──────────┴──────────┴─────────────────────────────┤
│                                                              │
│  📊 实时流量监控                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                    [流量折线图]                         │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
├────────────────────────────┬─────────────────────────────────┤
│  📱 已连接设备 (12)        │  📈 接口统计                     │
│  ┌────────────────────────┐│  ┌────────────────────────────┐ │
│  │ • iPhone-12   192.168  ││  │ ether1:  ↓1.2G ↑800M       │ │
│  │ • MacBook-Pro 192.168  ││  │ ether2:  ↓500M ↑1.1G       │ │
│  │ • Smart-TV    192.168  ││  │ wlan1:   ↓200M ↑150M       │ │
│  │ • ...                  ││  │ ...                        │ │
│  └────────────────────────┘│  └────────────────────────────┘ │
├────────────────────────────┴─────────────────────────────────┤
│  🔗 连接统计                                                  │
│  活跃连接: 1,234 │  TCP: 800 │ UDP: 400 │ 其他: 34           │
└──────────────────────────────────────────────────────────────┘
```

---

## 4. 数据模型设计

### 4.1 TypeScript 类型定义

```typescript
// 系统资源
interface SystemResource {
  'architecture-name': string;
  'board-name': string;
  'cpu-count': string;
  'cpu-load': string;
  'free-memory': string;
  'total-memory': string;
  uptime: string;
  version: string;
}

// 接口信息
interface Interface {
  '.id': string;
  name: string;
  type: string;
  mtu: string;
  'actual-mtu': string;
  running: boolean;
  disabled: boolean;
}

// 接口统计
interface InterfaceStats {
  name: string;
  'rx-byte': string;
  'tx-byte': string;
  'rx-packet': string;
  'tx-packet': string;
  'rx-drops': string;
  'tx-drops': string;
}

// 实时流量
interface TrafficData {
  name: string;
  'rx-bits-per-second': number;
  'tx-bits-per-second': number;
  'rx-packets-per-second': number;
  'tx-packets-per-second': number;
}

// DHCP 租赁
interface DhcpLease {
  '.id': string;
  address: string;
  'mac-address': string;
  'client-id': string;
  status: string;
  'last-seen': string;
  'host-name': string;
  comment?: string;
}

// 防火墙连接
interface FirewallConnection {
  '.id': string;
  'connection-mark'?: string;
  'connection-type'?: string;
  'src-address': string;
  'dst-address': string;
  protocol: string;
  'src-port'?: string;
  'dst-port'?: string;
  'connection-state': string;
  timeout: string;
}
```

### 4.2 API 客户端封装

```typescript
// lib/routeros-api.ts
import axios, { AxiosInstance } from 'axios';

class RouterOSClient {
  private client: AxiosInstance;

  constructor(host: string, user: string, password: string, port = 443) {
    this.client = axios.create({
      baseURL: `https://${host}:${port}/rest`,
      auth: { username: user, password },
      httpsAgent: new https.Agent({ rejectUnauthorized: false }), // 允许自签名证书
      timeout: 10000,
    });
  }

  // 系统资源
  async getSystemResource() {
    return this.client.get('/system/resource');
  }

  // 接口列表
  async getInterfaces() {
    return this.client.get('/interface');
  }

  // 接口统计
  async getInterfaceStats() {
    return this.client.get('/interface/stats');
  }

  // 实时流量监控
  async monitorTraffic(interfaceNames: string[]) {
    return this.client.post('/interface/monitor-traffic', {
      interface: interfaceNames.join(','),
      duration: '1s', // 单次采样
    });
  }

  // DHCP 租赁列表
  async getDhcpLeases() {
    return this.client.get('/ip/dhcp-server/lease');
  }

  // 防火墙连接
  async getConnections() {
    return this.client.get('/ip/firewall/connection');
  }
}
```

---

## 5. 实现计划

### 阶段一：项目初始化（第 1 天）

- [ ] 使用 Vite 创建 React + TypeScript 项目
- [ ] 配置 Tailwind CSS
- [ ] 安装依赖（axios, react-query, recharts, zustand）
- [ ] 配置 ESLint + Prettier
- [ ] 创建基础目录结构

### 阶段二：API 连接层（第 2 天）

- [ ] 实现 RouterOSClient 类
- [ ] 封装认证逻辑
- [ ] 实现错误处理
- [ ] 创建 API Hook（useSystemResource, useInterfaces, useTraffic 等）
- [ ] **测试 API 连接**

### 阶段三：核心组件开发（第 3-4 天）

- [ ] 布局组件（Layout, Sidebar, Header）
- [ ] 系统概览卡片组件
- [ ] 设备列表组件
- [ ] 流量图表组件（使用 Recharts）
- [ ] 连接统计组件

### 阶段四：Dashboard 集成（第 5 天）

- [ ] 组装 Dashboard 页面
- [ ] 实现数据自动刷新（轮询）
- [ ] 添加加载状态
- [ ] 错误处理和重试机制

### 阶段五：优化与测试（第 6-7 天）

- [ ] 性能优化（React.memo, useMemo）
- [ ] 响应式布局适配
- [ ] 暗色/亮色主题切换
- [ ] 端到端测试

---

## 6. 测试计划

### 6.1 API 连接测试

创建一个独立的测试脚本验证 API 连接：

```bash
# 测试脚本位置: scripts/test-connection.js
# 运行: node scripts/test-connection.js
```

测试内容：
1. 基础连接测试（认证）
2. 各端点可用性测试
3. 数据格式验证
4. 性能基准测试

### 6.2 手动测试清单

- [ ] 输入错误密码时的错误提示
- [ ] 路由器离线时的处理
- [ ] 长时间运行后的内存泄漏检查
- [ ] 大量设备时的渲染性能
- [ ] 移动端适配测试

---

## 7. 开发环境配置

### 7.1 环境变量

```env
# .env.local
VITE_ROUTER_HOST=192.168.100.1
VITE_ROUTER_PORT=443
VITE_ROUTER_USER=admin
VITE_ROUTER_PASS=jrway2012
VITE_API_REFRESH_INTERVAL=5000  # 数据刷新间隔（毫秒）
```

### 7.2 开发命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 类型检查
npm run type-check

# 代码格式化
npm run format
```

---

## 8. 安全考虑

### 8.1 前端安全

- ✅ 密码存储在环境变量，不提交到 Git
- ✅ 使用 HTTPS（RouterOS www-ssl）
- ✅ 实现请求超时和重试机制
- ✅ 敏感操作二次确认

### 8.2 RouterOS 安全建议

```bash
# 1. 确保使用 HTTPS
/ip service disable www
/ip service enable www-ssl

# 2. 限制 API 访问 IP
/ip service set www-ssl address=192.168.100.0/24

# 3. 使用强密码（建议修改默认密码）
/user set admin password=<new-strong-password>

# 4. 创建只读用户（可选）
/user add name=dashboard group=read password=<password>
/user group set read policy=read,api
```

---

## 9. 潜在问题与解决方案

| 问题 | 原因 | 解决方案 |
|------|------|----------|
| CORS 错误 | 浏览器跨域限制 | 使用代理服务器或浏览器插件（开发时） |
| 自签名证书错误 | HTTPS 证书不受信 | 配置 axios 忽略证书验证（仅开发） |
| 认证失败 | 用户名/密码错误 | 友好的错误提示，配置界面 |
| 数据延迟 | 轮询间隔 | 使用 WebSocket 或调整轮询频率 |
| 大量设备卡顿 | 渲染性能 | 虚拟列表（react-window） |

---

## 10. 扩展功能规划

### 10.1 短期（1-2 周）

- [ ] 配置界面（修改连接参数）
- [ ] 流量告警（阈值提醒）
- [ ] 设备详情弹窗
- [ ] 数据导出（CSV）

### 10.2 中期（1 个月）

- [ ] 历史数据存储（后端数据库）
- [ ] 用户认证系统
- [ ] 多路由器支持
- [ ] 移动端 App（PWA）

### 10.3 长期（3 个月）

- [ ] AI 异常检测
- [ ] 自动化脚本执行
- [ ] 多用户权限管理
- [ ] 云同步

---

## 11. 项目目录结构

```
router-dashboard/
├── public/
│   └── favicon.ico
├── src/
│   ├── api/
│   │   ├── client.ts          # RouterOS API 客户端
│   │   └── hooks.ts           # React Query Hooks
│   ├── components/
│   │   ├── ui/                # 基础 UI 组件
│   │   ├── cards/             # 数据卡片组件
│   │   ├── charts/            # 图表组件
│   │   └── layout/            # 布局组件
│   ├── pages/
│   │   └── Dashboard.tsx      # Dashboard 主页面
│   ├── stores/
│   │   └── settings.ts        # Zustand 状态管理
│   ├── types/
│   │   └── routeros.ts        # TypeScript 类型定义
│   ├── utils/
│   │   ├── formatters.ts      # 数据格式化工具
│   │   └── helpers.ts         # 辅助函数
│   ├── App.tsx
│   └── main.tsx
├── scripts/
│   └── test-connection.js     # API 连接测试脚本
├── .env.local
├── .env.example
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 12. 下一步行动

### 立即执行（今天）

1. **验证 RouterOS API 可访问性**
   - 确保路由器启用 www-ssl 服务
   - 使用 curl 测试连接

2. **项目初始化**
   - 运行 `npm create vite@latest router-dashboard -- --template react-ts`
   - 安装基础依赖

3. **API 连接测试**
   - 创建测试脚本验证数据获取

### 本周目标

- 完成基础 Dashboard 布局
- 实现系统资源监控
- 实现接口流量图表

---

## 附录

### A. 参考链接

- [RouterOS REST API 文档](https://help.mikrotik.com/docs/spaces/ROS/pages/47579162/REST+API)
- [ros-rest npm 包](https://www.npmjs.com/package/ros-rest)
- [RouterOS RAML Schema](https://tikoci.github.io/restraml/)

### B. 测试命令

```bash
# 测试系统资源 API
curl -k -u admin:jrway2012 https://192.168.100.1/rest/system/resource

# 测试接口列表
curl -k -u admin:jrway2012 https://192.168.100.1/rest/interface

# 测试 DHCP 租赁
curl -k -u admin:jrway2012 https://192.168.100.1/rest/ip/dhcp-server/lease
```

---

**文档版本**: 1.0  
**创建日期**: 2026-02-14  
**最后更新**: 2026-02-14  
**作者**: AI Assistant
