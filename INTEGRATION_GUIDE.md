# A2UI 完整集成指南

本指南介绍如何完整集成 A2UI 系统的各个组件，包括服务器、前端 playground 和 API 使用。

---

## 📋 目录

1. [系统架构](#系统架构)
2. [服务器配置](#服务器配置)
3. [API 端点测试](#api 端点测试)
4. [前端集成](#前端集成)
5. [高级功能](#高级功能)
6. [故障排除](#故障排除)

---

## 系统架构

```
┌─────────────────────────────────────────────────────────┐
│                    Client Side                          │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │  Web Playground (React)                         │   │
│  │  - PlaygroundPage.tsx                           │   │
│  │  - A2UIServerClient.ts                          │   │
│  │  - A2UIRenderer (a2ui-react)                    │   │
│  └─────────────────────────────────────────────────┘   │
└───────────────────┬─────────────────────────────────────┘
                    │ HTTP / SSE
┌───────────────────▼─────────────────────────────────────┐
│                    Server Side                          │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │  A2UI Playground Server (Koa)                   │   │
│  │  - API Routes (/api/chat, /api/event)           │   │
│  │  - Middleware (Auth, RateLimit)                 │   │
│  │  - A2UIAgent (OpenAI integration)               │   │
│  │  - ProtocolGenerator                            │   │
│  │  - SSEManager                                   │   │
│  └─────────────────────────────────────────────────┘   │
└───────────────────┬─────────────────────────────────────┘
                    │ HTTPS
┌───────────────────▼─────────────────────────────────────┐
│                 External Services                       │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │  OpenAI API                                     │   │
│  │  - GPT-4 for UI generation                      │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 服务器配置

### 1. 环境变量设置

创建 `.env` 文件在 `server/a2ui-playground-server/` 目录:

```bash
# 服务器配置
PORT=3001
HOST=localhost

# OpenAI API 配置 (必需)
OPENAI_API_KEY=sk-your-api-key-here

# 可选：API Key 认证 (保护你的服务器)
API_KEYS=key1,key2,key3

# 可选：速率限制配置
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# 其他配置
DEFAULT_MODEL=gpt-4
DEBUG=true
ENABLE_CORS=true
```

### 2. 启动服务器

```bash
cd server/a2ui-playground-server

# 方法 1: 使用启动脚本
node start.js

# 方法 2: 使用 pnpm
pnpm run dev

# 方法 3: 使用 ts-node
npx ts-node src/index.ts
```

### 3. 验证服务器运行

```bash
# 健康检查
curl http://localhost:3001/health

# 预期响应
{
  "status": "ok",
  "timestamp": 1234567890,
  "connections": 0
}
```

---

## API 端点测试

### 使用测试脚本

```bash
cd server/a2ui-playground-server
node test-api.js
```

### 手动测试

#### 1. 健康检查

```bash
curl http://localhost:3001/health
```

#### 2. 聊天接口

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "创建一个包含标题和按钮的欢迎页面",
    "surfaceId": "main"
  }'
```

**响应示例:**
```json
{
  "messages": [
    {
      "type": "surfaceUpdate",
      "surfaceId": "main",
      "components": [
        {
          "id": "root",
          "component": {
            "Column": {
              "children": {"explicitList": ["title", "btn"]}
            }
          }
        },
        {
          "id": "title",
          "component": {
            "Text": {
              "text": {"literalString": "Welcome!"},
              "usageHint": "heading"
            }
          }
        },
        {
          "id": "btn",
          "component": {
            "Button": {
              "child": "btn-text",
              "action": {"name": "click"}
            }
          }
        },
        {
          "id": "btn-text",
          "component": {
            "Text": {"text": {"literalString": "Click Me"}}
          }
        }
      ]
    },
    {
      "type": "beginRendering",
      "surfaceId": "main",
      "root": "root"
    }
  ],
  "protocol": "{\"type\":\"surfaceUpdate\",...}\n{\"type\":\"beginRendering\",...}",
  "warnings": []
}
```

#### 3. 事件处理

```bash
curl -X POST http://localhost:3001/api/event \
  -H "Content-Type: application/json" \
  -d '{
    "surfaceId": "main",
    "actionName": "click_button",
    "context": [
      {"key": "buttonId", "valueString": "submit"}
    ]
  }'
```

#### 4. SSE 流式聊天

```bash
curl -X POST http://localhost:3001/api/chat/stream \
  -H "Content-Type: application/json" \
  -N \
  -d '{
    "message": "创建一个登录表单",
    "surfaceId": "login"
  }'
```

**SSE 事件流:**
```
event: connected
data: {"clientId":"client_123","timestamp":1234567890}

event: message
data: {"content":"{..."}

event: a2ui-protocol
data: {"protocol":"..."}

event: completed
data: {"success":true,"messageCount":2}
```

---

## 前端集成

### 1. 安装依赖

```bash
cd web/a2ui-playground
pnpm install
```

### 2. 配置服务器地址

在 `web/a2ui-playground/src/api/A2UIServerClient.ts` 中配置:

```typescript
const client = new A2UIServerClient('http://localhost:3001');
```

### 3. 使用示例组件

```tsx
import PlaygroundPage from './PlaygroundPage';

function App() {
  return <PlaygroundPage />;
}
```

### 4. 启动前端

```bash
cd web/a2ui-playground
pnpm run dev
```

访问 http://localhost:5173 (或配置的端口)

---

## 高级功能

### 1. API Key 认证

#### 服务器端配置

```bash
# .env
API_KEYS=your-secret-key-1,your-secret-key-2
```

#### 客户端使用

```typescript
const client = new A2UIServerClient('http://localhost:3001');

// 添加认证 header
const response = await fetch(`${client.baseUrl}/api/chat`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${yourApiKey}`,
  },
  body: JSON.stringify(request),
});
```

### 2. 速率限制

默认配置:
- 时间窗口：60 秒
- 最大请求：100 次/分钟
- 排除路径：/health

自定义配置:

```typescript
// src/index.ts
app.use(createRateLimitMiddleware({
  windowMs: 30 * 1000,  // 30 秒
  maxRequests: 50,      // 50 次请求
  enabled: true,
  excludePaths: ['/health', '/api/status'],
}));
```

### 3. 自定义组件注册

```tsx
import { createComponentRegistry } from 'a2ui-react';

const registry = createComponentRegistry();

// 注册自定义组件
registry.register('CustomCard', ({ children, title }) => (
  <div style={{ border: '1px solid #ccc', padding: '16px' }}>
    <h3>{title}</h3>
    {children}
  </div>
);

// 使用
<A2UIRenderer
  root={rootNode}
  nodeMap={nodeMap}
  registry={registry}
/>
```

### 4. 流式处理

```typescript
await client.chatStream(
  { message: '创建页面', surfaceId: 'main' },
  {
    onConnected: (data) => console.log('Connected:', data),
    onMessage: (data) => console.log('Message:', data),
    onProtocol: (protocol) => {
      // 实时解析和渲染
      const messages = parseA2UIJSONL(protocol);
      // ... 渲染逻辑
    },
    onComplete: (data) => console.log('Complete:', data),
    onError: (error) => console.error('Error:', error),
  }
);
```

---

## 故障排除

### 问题 1: 服务器无法启动

**症状:**
```
Error: Cannot find module 'a2ui-core'
```

**解决方案:**
```bash
# 在项目根目录
pnpm install

# 确保 a2ui-core 已构建
cd packages/a2ui-core
pnpm run build
```

### 问题 2: API 返回 401/403 错误

**症状:**
```json
{
  "error": "Unauthorized",
  "message": "Authorization header is required"
}
```

**解决方案:**
1. 检查是否配置了 `API_KEYS`
2. 确保请求包含正确的 `Authorization` header
3. 或者暂时禁用认证：设置 `API_KEYS=` 为空

### 问题 3: OpenAI API 错误

**症状:**
```
Error: 401 Invalid API key
```

**解决方案:**
1. 检查 `OPENAI_API_KEY` 是否正确
2. 检查 API key 是否有余额
3. 检查 API endpoint 是否正确

### 问题 4: CORS 错误

**症状:**
```
Access to fetch at 'http://localhost:3001' from origin 'http://localhost:5173' has been blocked by CORS policy
```

**解决方案:**
1. 确保服务器启用 CORS: `ENABLE_CORS=true`
2. 检查前端请求的 headers
3. 检查浏览器控制台详细错误信息

### 问题 5: SSE 连接断开

**症状:**
```
EventSource closed unexpectedly
```

**解决方案:**
1. 检查服务器日志
2. 增加 `SSE_TIMEOUT` 配置
3. 实现自动重连机制

---

## 性能优化建议

### 1. 启用响应缓存

```typescript
// 添加缓存中间件
const cache = new Map();

app.use(async (ctx, next) => {
  if (ctx.method === 'GET') {
    const cached = cache.get(ctx.url);
    if (cached) {
      ctx.body = cached;
      return;
    }
  }
  await next();
  if (ctx.method === 'GET' && ctx.status === 200) {
    cache.set(ctx.url, ctx.body);
  }
});
```

### 2. 优化 LLM 响应时间

```typescript
// 使用更快的模型
const agent = createA2UIAgent(configManager, {
  model: 'gpt-3.5-turbo',  // 比 gpt-4 快
  temperature: 0.7,
  maxTokens: 2048,
});
```

### 3. 数据库持久化

```typescript
// 添加数据库保存 UI 状态
import { saveUISession, loadUISession } from './database';

router.post('/api/chat', async (ctx) => {
  const result = await handler(ctx);
  await saveUISession(ctx.request.body.surfaceId, result);
  ctx.body = result;
});
```

---

## 部署指南

### Docker 部署

```dockerfile
FROM node:18-alpine

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制依赖文件
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/a2ui-core/package.json ./packages/a2ui-core/
COPY server/a2ui-playground-server/package.json ./server/a2ui-playground-server/

# 安装依赖
RUN pnpm install

# 复制源代码
COPY . .

# 构建
RUN pnpm --filter a2ui-core run build
RUN pnpm --filter a2ui-playground-server run build

# 暴露端口
EXPOSE 3001

# 启动
CMD ["pnpm", "--filter", "a2ui-playground-server", "run", "serve"]
```

### 环境变量

生产环境必须设置:
- `OPENAI_API_KEY`
- `PORT`
- `API_KEYS` (推荐)
- `NODE_ENV=production`

---

## 安全建议

1. **始终使用 API Key 认证** 保护服务器
2. **启用 HTTPS** 在生产环境
3. **配置 CORS** 限制允许的源
4. **设置速率限制** 防止滥用
5. **定期更新依赖** 修复安全漏洞
6. **监控日志** 检测异常行为

---

## 资源

- [Server README](../../server/a2ui-playground-server/README.md)
- [a2ui-react 使用指南](../../packages/a2ui-react/README.md)
- [A2UI 协议规范](../../specification/v0_8/docs/a2ui_protocol.md)
- [OpenAI API 文档](https://platform.openai.com/docs)

---

**最后更新**: 2026-05-08  
**版本**: 1.0.0
