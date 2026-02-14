# RouterOS Dashboard

一个用于实时监控 MikroTik RouterOS 的现代化 Dashboard。

## 功能特性

- **系统概览**: CPU 负载、内存使用、运行时间、系统版本
- **设备监控**: 显示所有连接的 DHCP 客户端
- **流量统计**: 实时流量图表，接口收发统计
- **连接追踪**: 活跃连接数、协议分布、状态统计

## 技术栈

- React 18 + TypeScript
- Vite 构建工具
- Tailwind CSS 样式
- React Query 数据获取
- Recharts 图表库

## 快速开始

### 1. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local`:
```
VITE_ROUTER_HOST=192.168.100.1
VITE_ROUTER_PORT=80
VITE_ROUTER_USER=admin
VITE_ROUTER_PASS=your_password
```

### 2. 确保 RouterOS 配置正确

在 RouterOS 上启用 www 服务：
```bash
/ip service enable www
```

### 3. 安装依赖并运行

```bash
npm install
npm run dev
```

访问 `http://localhost:5173` 查看 Dashboard。

### 4. 构建生产版本

```bash
npm run build
```

## 项目结构

```
src/
├── api/
│   ├── client.ts          # RouterOS API 客户端
│   └── hooks.ts           # React Query Hooks
├── components/
│   ├── Dashboard.tsx      # 主 Dashboard
│   ├── cards/             # 数据卡片组件
│   └── charts/            # 图表组件
├── types/
│   └── routeros.ts        # TypeScript 类型定义
├── utils/
│   └── formatters.ts      # 数据格式化工具
└── ...
```

## API 端点

Dashboard 使用 RouterOS REST API (v7.1+)：

- `GET /rest/system/resource` - 系统资源
- `GET /rest/interface` - 接口列表
- `GET /rest/interface/stats` - 接口统计
- `GET /rest/ip/dhcp-server/lease` - DHCP 租赁
- `GET /rest/ip/firewall/connection` - 防火墙连接

## 安全提示

- 生产环境建议使用 HTTPS (`www-ssl` 服务)
- 限制 API 访问 IP 地址范围
- 使用强密码
- 考虑创建只读用户供 Dashboard 使用

## 许可证

MIT
