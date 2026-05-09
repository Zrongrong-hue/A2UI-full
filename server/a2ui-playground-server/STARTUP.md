# A2UI Playground Server - 启动指南

## 快速启动

### 方法 1: 使用启动脚本 (推荐)

```bash
# 在项目根目录
cd server/a2ui-playground-server

# 运行启动脚本
node start.js
```

### 方法 2: 使用 pnpm (需要配置)

```bash
# 1. 确保已安装依赖
pnpm install --filter a2ui-playground-server

# 2. 设置环境变量
export OPENAI_API_KEY=your_api_key_here

# 3. 启动服务器
pnpm --filter a2ui-playground-server run dev
```

### 方法 3: 使用 npm (需要配置)

```bash
# 1. 进入服务器目录
cd server/a2ui-playground-server

# 2. 安装依赖
npm install

# 3. 设置环境变量
# Windows (PowerShell):
$env:OPENAI_API_KEY="your_api_key_here"

# Linux/Mac:
export OPENAI_API_KEY="your_api_key_here"

# 4. 启动服务器
npm run dev
```

---

## 配置步骤

### 1. 创建 .env 文件

在 `server/a2ui-playground-server` 目录下创建 `.env` 文件:

```bash
# 复制示例文件
cp .env.example .env
```

### 2. 编辑 .env 文件

```bash
# 服务器配置
PORT=3001
HOST=localhost

# OpenAI API 配置 (必需!)
OPENAI_API_KEY=sk-your-actual-api-key-here

# 可选配置
OPENAI_BASE_URL=https://api.openai.com/v1
DEFAULT_MODEL=gpt-4
DEBUG=true
ENABLE_CORS=true
```

### 3. 获取 OpenAI API Key

1. 访问 https://platform.openai.com/api-keys
2. 登录或注册 OpenAI 账号
3. 点击 "Create new secret key"
4. 复制生成的密钥 (以 `sk-` 开头)
5. 粘贴到 `.env` 文件的 `OPENAI_API_KEY` 字段

**注意**: 如果没有 OpenAI API Key，服务器可以启动但无法生成 UI

---

## 验证服务器运行

### 检查健康状态

```bash
curl http://localhost:3001/health
```

**预期响应:**
```json
{
  "status": "ok",
  "timestamp": 1234567890,
  "connections": 0
}
```

### 测试聊天接口

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "创建一个按钮"}'
```

---

## 常见问题

### Q1: 无法启动服务器

**解决方案:**
1. 检查 Node.js 版本 (需要 18+)
2. 检查依赖是否安装完整
3. 检查端口 3001 是否被占用

### Q2: 提示找不到模块

**解决方案:**
```bash
# 重新安装依赖
pnpm install --filter a2ui-playground-server

# 或者清除缓存重新安装
rm -rf node_modules
pnpm install --filter a2ui-playground-server
```

### Q3: OpenAI API 错误

**解决方案:**
1. 检查 `OPENAI_API_KEY` 是否正确设置
2. 检查 API 密钥是否有余额
3. 检查网络连接
4. 检查 API 端点是否正确

### Q4: TypeScript 编译错误

**解决方案:**
```bash
# 先编译 a2ui-core
cd packages/a2ui-core
tsc

# 然后再编译 server
cd server/a2ui-playground-server
tsc
```

---

## 环境变量说明

| 变量名 | 必需 | 默认值 | 说明 |
|--------|------|--------|------|
| OPENAI_API_KEY | ✅ | - | OpenAI API 密钥 |
| PORT | ❌ | 3001 | 服务器端口 |
| HOST | ❌ | localhost | 服务器主机 |
| OPENAI_BASE_URL | ❌ | https://api.openai.com/v1 | API 基础 URL |
| DEFAULT_MODEL | ❌ | gpt-4 | 默认模型 |
| DEBUG | ❌ | false | 调试模式 |
| ENABLE_CORS | ❌ | true | 启用 CORS |

---

## 成功启动的标志

```
╔════════════════════════════════════════════════════════╗
║           A2UI Playground Server                       ║
╠════════════════════════════════════════════════════════╣
║  URL:    http://localhost:3001                         ║
║  Status: Running                                      ║
║  Debug:  true                                         ║
╚════════════════════════════════════════════════════════╝

[Server] Available endpoints:
  GET  /health              - Health check
  POST /api/chat            - Chat (non-streaming)
  POST /api/chat/stream     - Chat (SSE streaming)
  POST /api/event           - Handle UI events
  GET  /api/sse/status      - SSE connection status
```

---

## 下一步

服务器启动成功后，你可以:

1. **测试 API**: 使用 curl 或 Postman 测试各个端点
2. **集成前端**: 在 web playground 中配置服务器地址
3. **查看日志**: 服务器日志会显示所有请求和错误
4. **调试**: 设置 `DEBUG=true` 查看详细日志

---

## 停止服务器

按 `Ctrl+C` 停止服务器运行。

服务器会优雅关闭所有 SSE 连接并退出。
