# A2UI Playground 快速启动指南

## 🚀 快速开始

本指南将帮助你快速启动 A2UI Playground 项目。

---

## 前置要求

- Node.js >= 18
- pnpm >= 8 (推荐使用 pnpm)
- LLM API Key (DashScope 或 OpenAI)

---

## 1. 安装依赖

```bash
# 在项目根目录
pnpm install

# 或分别安装各个子项目
cd packages/a2ui-core && pnpm install
cd ../a2ui-react && pnpm install
cd ../../server/a2ui-playground-server && pnpm install
cd ../../web/a2ui-playground && pnpm install
```

---

## 2. 配置环境变量

### 服务器配置 (server/a2ui-playground-server)

```bash
cd server/a2ui-playground-server
cp .env.example .env
```

编辑 `.env` 文件：

```bash
# DashScope (通义千问) 配置 - 推荐
DASHSCOPE_API_KEY=sk-your-dashscope-api-key
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DEFAULT_MODEL=qwen-turbo

# 或 OpenAI 配置
# OPENAI_API_KEY=sk-your-openai-api-key
# OPENAI_BASE_URL=https://api.openai.com/v1
# DEFAULT_MODEL=gpt-4

# 服务器配置
PORT=3001
HOST=localhost
DEBUG=true

# 可选配置
LLM_PROVIDER=dashscope
ENABLE_AUTH=false
API_KEYS=your-api-key-1,your-api-key-2
ENABLE_RATE_LIMIT=false
```

---

## 3. 启动服务器

### 方式一：简化版服务器 (推荐开发使用)

```bash
cd server/a2ui-playground-server
npm run dev
```

### 方式二：完整版服务器 (包含认证、限流等)

```bash
cd server/a2ui-playground-server
# 需要配置 ENABLE_AUTH 和 ENABLE_RATE_LIMIT 环境变量
npx ts-node-dev src/server-full.ts
```

服务器启动后访问：`http://localhost:3001/health`

---

## 4. 启动前端应用

```bash
cd web/a2ui-playground
npm run dev
```

前端应用启动后访问：`http://localhost:3000`

---

## 5. 测试功能

### 测试健康检查

```bash
curl http://localhost:3001/health
```

### 测试非流式聊天

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "创建一个欢迎页面，包含标题和按钮"}'
```

### 测试流式聊天 (SSE)

在浏览器中访问：
```
http://localhost:3001/api/chat/stream?message=创建一个欢迎页面
```

---

## 📁 项目结构

```
A2UI-full-zrr/
├── packages/
│   ├── a2ui-core/          # 核心协议库
│   │   ├── src/
│   │   │   ├── parser/     # 协议解析器
│   │   │   ├── vnode/      # 虚拟节点
│   │   │   ├── treebuilder/# 树构建器
│   │   │   └── store/      # 状态管理 ✨
│   │   └── index.ts
│   │
│   └── a2ui-react/         # React 渲染引擎
│       ├── src/
│       │   ├── components/ # UI 组件
│       │   ├── context/    # React Context
│       │   ├── renderer/   # 渲染器
│       │   └── registry/   # 组件注册表
│       └── index.ts
│
├── server/
│   └── a2ui-playground-server/
│       ├── src/
│       │   ├── agent/          # A2UI Agent
│       │   ├── config/         # 配置管理
│       │   ├── generator/      # 协议生成器
│       │   ├── sse/            # SSE 管理
│       │   ├── middleware/     # 中间件
│       │   ├── routes/         # 路由处理
│       │   ├── index.ts        # 简化版服务器
│       │   └── server-full.ts  # 完整版服务器 ✨
│       └── .env
│
├── web/
│   └── a2ui-playground/        # 前端应用 ✨
│       ├── src/
│       │   ├── components/     # React 组件
│       │   │   ├── ChatInterface.tsx
│       │   │   └── UIPreview.tsx
│       │   ├── lib/            # 工具库
│       │   │   ├── sse-client.ts
│       │   │   └── api-client.ts
│       │   ├── App.tsx
│       │   ├── main.tsx
│       │   └── *.css
│       └── index.html
│
└── specification/
    └── v0_8/                   # 协议规范
        ├── docs/               # 文档
        ├── json/               # JSON Schema
        └── eval/               # 评估工具
```

---

## 🎯 使用示例

### 1. 通过前端界面

1. 访问 `http://localhost:3000`
2. 在聊天框输入：`创建一个欢迎页面，包含标题和按钮`
3. 点击"发送"
4. 等待 AI 生成 UI
5. 在右侧查看生成的界面

### 2. 通过 API

```javascript
// 非流式请求
const response = await fetch('http://localhost:3001/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: '创建一个产品列表，包含 3 个产品卡片',
    surfaceId: 'main'
  })
});

const data = await response.json();
console.log(data.protocol); // A2UI 协议字符串
console.log(data.messages); // 解析后的消息数组
```

### 3. 使用 SSE 流式请求

```javascript
const eventSource = new EventSource(
  'http://localhost:3001/api/chat/stream?message=创建一个登录表单'
);

eventSource.addEventListener('a2ui-protocol', (event) => {
  const data = JSON.parse(event.data);
  console.log('收到协议:', data.protocol);
});

eventSource.addEventListener('completed', (event) => {
  const data = JSON.parse(event.data);
  console.log('生成完成:', data);
  eventSource.close();
});

eventSource.addEventListener('error', (event) => {
  const data = JSON.parse(event.data);
  console.error('发生错误:', data);
  eventSource.close();
});
```

---

## 🔧 开发命令

### 核心库

```bash
# a2ui-core
cd packages/a2ui-core
pnpm test          # 运行测试
pnpm build         # 构建

# a2ui-react
cd packages/a2ui-react
pnpm test          # 运行测试
pnpm build         # 构建
pnpm lint          # 代码检查
```

### 服务器

```bash
cd server/a2ui-playground-server
npm run dev        # 开发模式
npm run build      # 构建
npm run serve      # 生产模式
npm run test       # 测试
npm run lint       # 代码检查
```

### 前端

```bash
cd web/a2ui-playground
npm run dev        # 开发模式
npm run build      # 构建
npm run preview    # 预览构建结果
npm run lint       # 代码检查
```

---

## 🐛 常见问题

### 1. 服务器启动失败

**问题**: `Error: listen EADDRINUSE: address already in use :::3001`

**解决**: 
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3001
kill -9 <PID>
```

### 2. 前端无法连接服务器

**问题**: 聊天请求失败

**解决**:
- 确保服务器已启动 (端口 3001)
- 检查 Vite 代理配置 (`vite.config.ts`)
- 检查浏览器控制台错误信息

### 3. LLM API 调用失败

**问题**: `401 Unauthorized` 或 `403 Forbidden`

**解决**:
- 检查 `.env` 文件中的 API Key 是否正确
- 确认 API Key 有足够余额
- 检查 Base URL 是否正确

### 4. 生成的 UI 无法渲染

**问题**: UI 预览区域显示错误

**解决**:
- 检查服务器返回的协议格式
- 查看浏览器控制台错误
- 确保组件已正确注册

---

## 📚 参考资料

- [项目进展报告](./PROJECT_PROGRESS.md) - 详细的项目完成情况
- [协议规范](./specification/v0_8/README.md) - A2UI 协议文档
- [服务器文档](./server/a2ui-playground-server/README.md) - 服务器 API 文档
- [核心库文档](./packages/a2ui-core/README.md) - 核心 API 文档

---

## 🎉 下一步

启动项目后，你可以：

1. ✅ 尝试不同的 UI 描述，观察 AI 生成的界面
2. ✅ 点击生成的按钮，测试事件处理
3. ✅ 查看生成的 A2UI 协议，学习协议格式
4. ✅ 修改组件代码，自定义 UI 样式
5. ✅ 阅读源码，了解 A2UI 协议实现细节

---

## 💡 提示

- 使用 **简化版服务器** 进行开发测试
- 使用 **完整版服务器** 进行生产部署
- 开启 `DEBUG=true` 查看详细日志
- 使用 `qwen-turbo` 模型成本更低，速度更快

---

**祝你使用愉快！** 🚀

如有问题，请查看 [PROJECT_PROGRESS.md](./PROJECT_PROGRESS.md) 或提交 Issue。
