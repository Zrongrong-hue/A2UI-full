# A2UI Playground Server

基于 Koa 的 A2UI 服务器，集成 LLM (OpenAI) 实现智能 UI 生成。

## 功能特性

- ✅ **Koa 服务器框架** - 轻量级、现代化的 Node.js 服务器
- ✅ **OpenAI 集成** - 支持 GPT-4 等模型生成 UI
- ✅ **SSE 流式传输** - Server-Sent Events 实时推送
- ✅ **A2UI 协议生成** - 自动解析和生成 A2UI 协议
- ✅ **事件处理** - 支持用户交互事件响应
- ✅ **配置管理** - 灵活的环境配置
- ✅ **CORS 支持** - 跨域请求支持
- ✅ **错误处理** - 完善的错误处理和日志

## 快速开始

### 1. 安装依赖

```bash
cd server/a2ui-playground-server
npm install
```

### 2. 配置环境变量

复制环境配置示例文件:

```bash
cp .env.example .env
```

编辑 `.env` 文件，设置你的 OpenAI API 密钥:

```bash
OPENAI_API_KEY=sk-your-api-key-here
DEFAULT_MODEL=gpt-4
```

### 3. 启动服务器

开发模式:

```bash
npm run dev
```

生产模式:

```bash
npm run build
npm run serve
```

### 4. 测试 API

```bash
# 健康检查
curl http://localhost:3001/health

# 聊天接口
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "创建一个欢迎页面"}'
```

## API 接口

### GET /health

健康检查接口。

**响应示例:**
```json
{
  "status": "ok",
  "timestamp": 1234567890,
  "connections": 5
}
```

### POST /api/chat

非流式聊天接口，生成 UI 响应。

**请求体:**
```json
{
  "message": "创建一个包含标题和按钮的页面",
  "surfaceId": "main"
}
```

**响应示例:**
```json
{
  "messages": [
    {
      "type": "surfaceUpdate",
      "surfaceId": "main",
      "components": [...]
    },
    {
      "type": "beginRendering",
      "surfaceId": "main",
      "root": "root-component"
    }
  ],
  "protocol": "{\"type\":\"surfaceUpdate\",...}\n{\"type\":\"beginRendering\",...}",
  "warnings": []
}
```

### POST /api/chat/stream

流式聊天接口 (SSE)。

**请求体:**
```json
{
  "message": "创建一个登录表单",
  "surfaceId": "login"
}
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

### POST /api/event

处理 UI 事件。

**请求体:**
```json
{
  "surfaceId": "main",
  "actionName": "click_button",
  "context": [
    {"key": "buttonId", "valueString": "submit"}
  ]
}
```

**响应:**
与 `/api/chat` 相同，返回生成的 UI 协议。

### GET /api/sse/status

获取 SSE 连接状态。

**响应示例:**
```json
{
  "connections": 3,
  "clientIds": ["client_123", "client_456", "client_789"]
}
```

## 架构设计

```
┌─────────────────────────────────────────┐
│           Client (Web/Mobile)           │
└───────────────────┬─────────────────────┘
                    │ HTTP/SSE
┌───────────────────▼─────────────────────┐
│         A2UI Playground Server          │
├─────────────────────────────────────────┤
│  ┌─────────────────────────────────┐    │
│  │  Routes (handlers.ts)           │    │
│  │  - /health                      │    │
│  │  - /api/chat                    │    │
│  │  - /api/chat/stream             │    │
│  │  - /api/event                   │    │
│  └─────────────────────────────────┘    │
│              │                          │
│  ┌───────────▼───────────────────────┐  │
│  │  Core Components                  │  │
│  │  - A2UIAgent (LLM interface)      │  │
│  │  - ProtocolGenerator              │  │
│  │  - SSEManager                     │  │
│  └───────────────────────────────────┘  │
│              │                          │
│  ┌───────────▼───────────────────────┐  │
│  │  External Services                │  │
│  │  - OpenAI API                     │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

## 核心模块

### ConfigManager

配置管理模块，负责:
- 读取环境变量
- 提供默认配置
- 验证配置有效性

**使用示例:**
```typescript
import { createConfigManager } from './config';

const configManager = createConfigManager({
  port: 3001,
  debug: true,
});

const apiKey = configManager.get('openaiApiKey');
```

### A2UIAgent

A2UI Agent 类，负责与 LLM 交互:
- 发送聊天请求
- 流式响应处理
- 系统提示词管理

**使用示例:**
```typescript
import { createA2UIAgent } from './agent';

const agent = createA2UIAgent(configManager, {
  model: 'gpt-4',
  temperature: 0.7,
});

const response = await agent.generateUIResponse('创建一个按钮');
```

### ProtocolGenerator

协议生成器，负责:
- 解析 LLM 响应
- 验证 A2UI 协议格式
- 自动修复常见错误

**使用示例:**
```typescript
import { createProtocolGenerator } from './generator';

const generator = createProtocolGenerator({
  autoFix: true,
  strict: false,
});

const result = generator.generate(llmResponse);
console.log(result.messages); // A2UI 消息数组
```

### SSEManager

SSE 连接管理器，负责:
- 管理多个客户端连接
- 心跳保持连接
- 广播消息

**使用示例:**
```typescript
import { createSSEManager } from './sse';

const sseManager = createSSEManager(30000);

// 创建连接
const connection = sseManager.createConnection(ctx, 'client-1');
connection.sendEvent('message', { content: 'Hello' });
```

## 配置选项

| 配置项 | 环境变量 | 默认值 | 说明 |
|--------|----------|--------|------|
| port | PORT | 3001 | 服务器端口 |
| host | HOST | localhost | 服务器主机 |
| openaiApiKey | OPENAI_API_KEY | - | OpenAI API 密钥 |
| openaiBaseUrl | OPENAI_BASE_URL | https://api.openai.com/v1 | API 基础 URL |
| defaultModel | DEFAULT_MODEL | gpt-4 | 默认模型 |
| enableCors | ENABLE_CORS | true | 启用 CORS |
| debug | DEBUG | false | 调试模式 |
| sseTimeout | SSE_TIMEOUT | 300000 | SSE 超时时间 (ms) |

## 开发指南

### 添加新路由

1. 在 `src/routes/handlers.ts` 中创建处理函数
2. 在 `src/index.ts` 中注册路由

```typescript
// handlers.ts
async function customEndpoint(ctx: Context) {
  ctx.body = { message: 'Hello' };
}

// index.ts
router.get('/api/custom', handlers.customEndpoint);
```

### 自定义 Agent 行为

```typescript
const agent = createA2UIAgent(configManager, {
  model: 'gpt-4',
  temperature: 0.8,
  systemPrompt: 'You are a custom assistant...',
});
```

### 错误处理

服务器已包含全局错误处理中间件，但建议在路由处理器中也进行错误处理:

```typescript
async function handler(ctx: Context) {
  try {
    // ...
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: error.message };
  }
}
```

## 测试

```bash
# 运行测试 (待实现)
npm test

# 代码检查
npm run lint
```

## 部署

### Docker 部署 (待实现)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "run", "serve"]
```

### 环境变量

生产环境确保设置以下环境变量:
- `OPENAI_API_KEY`
- `PORT`
- `DEFAULT_MODEL`

## 故障排除

### 问题：无法连接到 OpenAI API

**解决方案:**
1. 检查 `OPENAI_API_KEY` 是否正确设置
2. 检查网络连接
3. 检查 API 配额

### 问题：SSE 连接频繁断开

**解决方案:**
1. 增加 `SSE_TIMEOUT` 配置
2. 检查防火墙设置
3. 确保代理服务器支持 SSE

### 问题：生成的协议格式错误

**解决方案:**
1. 启用 `autoFix` 选项
2. 调整系统提示词
3. 使用 `strict` 模式验证

## 项目结构

```
server/a2ui-playground-server/
├── src/
│   ├── index.ts              # 主入口
│   ├── config/               # 配置管理
│   │   └── index.ts
│   ├── agent/                # A2UI Agent
│   │   └── A2UIAgent.ts
│   ├── generator/            # 协议生成器
│   │   └── ProtocolGenerator.ts
│   ├── sse/                  # SSE 管理
│   │   └── SSEManager.ts
│   └── routes/               # 路由处理
│       └── handlers.ts
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## 许可证

ISC

## 贡献

欢迎提交 Issue 和 Pull Request!
