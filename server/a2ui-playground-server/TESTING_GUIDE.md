# A2UI Server 测试指南

**版本**: 1.0.0  
**更新日期**: 2026-05-09

---

## 📋 目录

1. [测试概述](#测试概述)
2. [安装和配置](#安装和配置)
3. [运行测试](#运行测试)
4. [单元测试](#单元测试)
5. [集成测试](#集成测试)
6. [E2E 测试](#e2e-测试)
7. [测试覆盖率](#测试覆盖率)
8. [CI/CD](#cicd)
9. [最佳实践](#最佳实践)

---

## 测试概述

A2UI Server 测试套件包含三个层次：

### 1. 单元测试 (Unit Tests)
- 测试单个函数、类或模块
- 使用 Jest + ts-jest
- 位置：`src/__tests__/`
- 覆盖率目标：80%+

### 2. 集成测试 (Integration Tests)
- 测试模块间的交互
- 测试 API 端点
- 位置：`src/__tests__/integration.test.ts`

### 3. E2E 测试 (End-to-End Tests)
- 测试完整的用户流程
- 真实服务器环境
- 位置：`test-e2e.js`

---

## 安装和配置

### 1. 安装依赖

```bash
cd server/a2ui-playground-server
pnpm install
```

### 2. 配置测试环境

创建 `.env.test` 文件：

```bash
# 测试环境配置
NODE_ENV=test
PORT=3001
DEBUG=false

# 测试 API Key
DASHSCOPE_API_KEY=test-key
DASHSCOPE_BASE_URL=https://test.dashscope.com/v1
DEFAULT_MODEL=qwen-turbo

# 测试数据库（如果使用）
TEST_DATABASE_URL=sqlite::memory:
```

### 3. 配置文件说明

- **jest.config.js** - Jest 测试配置
- **src/__tests__/setup.ts** - 测试全局设置
- **.github/workflows/server-ci.yml** - CI/CD 配置

---

## 运行测试

### 所有测试

```bash
# 运行所有测试
pnpm test

# 运行测试并生成覆盖率报告
pnpm run test:coverage

# 监视模式运行
pnpm run test:watch
```

### 按类型运行

```bash
# 单元测试
pnpm run test:unit

# 集成测试
pnpm run test:integration

# E2E 测试
pnpm run test:e2e

# API 测试 (JavaScript)
pnpm run test:api

# 健康检查测试
pnpm run test:health
```

### 运行单个测试文件

```bash
# 运行特定测试文件
pnpm test -- config.test.ts

# 运行匹配的测试
pnpm test -- -t "ConfigManager"
```

---

## 单元测试

### 测试文件结构

```
src/__tests__/
├── setup.ts              # 全局设置
├── config.test.ts        # 配置管理测试
├── agent.test.ts         # A2UIAgent 测试
├── generator.test.ts     # ProtocolGenerator 测试
├── sse.test.ts           # SSEManager 测试
└── integration.test.ts   # 集成测试
```

### 编写单元测试

```typescript
// config.test.ts
import { createConfigManager } from '../config';

describe('ConfigManager', () => {
  beforeEach(() => {
    // 重置环境变量
    process.env = { NODE_ENV: 'test' };
  });

  test('应该使用默认配置', () => {
    const configManager = createConfigManager();
    expect(configManager.get('port')).toBe(3001);
  });

  test('应该从环境变量读取', () => {
    process.env.PORT = '4000';
    const configManager = createConfigManager();
    expect(configManager.get('port')).toBe(4000);
  });
});
```

### Mock 外部依赖

```typescript
// Mock OpenAI SDK
jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: jest.fn(),
        },
      },
    })),
  };
});
```

### 测试异步代码

```typescript
test('应该处理异步请求', async () => {
  const agent = createA2UIAgent(configManager);
  const result = await agent.chat([{ role: 'user', content: 'test' }]);
  expect(result).toBeDefined();
});

test('应该处理 Promise 拒绝', async () => {
  await expect(agent.chat([])).rejects.toThrow('Error');
});
```

---

## 集成测试

### API 端点测试

```typescript
import request from 'supertest';
import { createApp } from '../src/index';

describe('API Integration', () => {
  let app;

  beforeAll(() => {
    app = createApp();
  });

  test('GET /health 应该返回健康状态', async () => {
    const response = await request(app.callback())
      .get('/health')
      .expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      timestamp: expect.any(Number),
      connections: expect.any(Number),
    });
  });

  test('POST /api/chat 应该处理聊天请求', async () => {
    const response = await request(app.callback())
      .post('/api/chat')
      .send({ message: 'test', surfaceId: 'main' })
      .expect(200);

    expect(response.body).toHaveProperty('messages');
    expect(response.body).toHaveProperty('protocol');
  });
});
```

### 测试错误处理

```typescript
test('应该拒绝空消息', async () => {
  const response = await request(app.callback())
    .post('/api/chat')
    .send({ message: '' })
    .expect(400);

  expect(response.body).toHaveProperty('error');
});
```

---

## E2E 测试

### 运行 E2E 测试

```bash
# 启动服务器
pnpm start

# 在另一个终端运行 E2E 测试
pnpm run test:e2e
```

### E2E 测试结构

```javascript
// test-e2e.js
const axios = require('axios');
const BASE_URL = 'http://localhost:3001';

async function testCompleteChatFlow() {
  // 1. 检查健康
  const health = await axios.get(`${BASE_URL}/health`);
  
  // 2. 发送聊天请求
  const chat = await axios.post(`${BASE_URL}/api/chat`, {
    message: '创建页面',
    surfaceId: 'main',
  });
  
  // 3. 验证响应
  expect(chat.data.protocol).toContain('surfaceUpdate');
}
```

### E2E 测试场景

1. **完整聊天流程** - 从用户输入到 UI 生成
2. **事件处理流程** - 用户交互到 UI 更新
3. **错误处理流程** - 各种错误场景
4. **并发请求测试** - 多用户同时访问
5. **服务器稳定性** - 长时间运行测试

---

## 测试覆盖率

### 查看覆盖率

```bash
# 生成覆盖率报告
pnpm run test:coverage

# 查看 HTML 报告
open coverage/index.html  # Mac
start coverage/index.html  # Windows
```

### 覆盖率目标

```javascript
// jest.config.js
coverageThreshold: {
  global: {
    branches: 60,
    functions: 60,
    lines: 60,
    statements: 60,
  },
}
```

### 覆盖率报告类型

- **text** - 终端输出
- **lcov** - LCOV 格式（CI/CD 使用）
- **html** - 浏览器查看
- **clover** - XML 格式

---

## CI/CD

### GitHub Actions 工作流

```yaml
name: A2UI Server CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20.x'
      - run: pnpm install
      - run: pnpm test
      - run: pnpm run build
```

### CI/CD 流程

1. **代码推送** → 触发工作流
2. **安装依赖** → pnpm install
3. **运行测试** → pnpm test
4. **检查覆盖率** → 上传到 Codecov
5. **构建项目** → pnpm build
6. **E2E 测试** → 启动服务器并测试
7. **部署** → 如果所有测试通过

### 环境变量

在 CI/CD 中设置：

```yaml
env:
  DASHSCOPE_API_KEY: ${{ secrets.DASHSCOPE_API_KEY }}
  NODE_ENV: test
```

---

## 最佳实践

### 1. 测试命名

```typescript
// ❌ 不好的命名
test('test 1', () => {});

// ✅ 好的命名
test('应该从环境变量读取配置', () => {});
test('应该拒绝空消息', () => {});
```

### 2. Arrange-Act-Assert 模式

```typescript
test('应该更新配置', () => {
  // Arrange
  const configManager = createConfigManager();
  
  // Act
  configManager.set('port', 6000);
  
  // Assert
  expect(configManager.get('port')).toBe(6000);
});
```

### 3. 测试隔离

```typescript
describe('ConfigManager', () => {
  beforeEach(() => {
    // 每个测试前重置环境
    jest.resetModules();
    process.env = { NODE_ENV: 'test' };
  });
});
```

### 4. Mock 外部服务

```typescript
// Mock API 调用
jest.spyOn(axios, 'post').mockResolvedValue({
  data: { success: true },
});
```

### 5. 测试边界条件

```typescript
test('应该处理空数组', () => {});
test('应该处理 null 值', () => {});
test('应该处理 undefined', () => {});
test('应该处理极大值', () => {});
```

### 6. 使用描述性错误消息

```typescript
expect(result).toEqual(expected);
// 更好的是：
expect(result, '结果应该匹配预期').toEqual(expected);
```

### 7. 避免测试实现细节

```typescript
// ❌ 测试实现细节
expect(mockFunction).toHaveBeenCalledTimes(2);

// ✅ 测试行为
expect(result).toHaveProperty('items', expectedItems);
```

---

## 故障排除

### 常见问题

**问题 1**: 测试超时
```bash
# 增加超时时间
jest.setTimeout(60000);
```

**问题 2**: Mock 不生效
```typescript
// 确保 mock 在 import 之前
jest.mock('openai', () => {...});
import OpenAI from 'openai';
```

**问题 3**: 环境变量未加载
```typescript
// 在 setup.ts 中设置
process.env.NODE_ENV = 'test';
```

**问题 4**: 覆盖率报告为空
```bash
# 确保 collectCoverageFrom 配置正确
# 检查文件路径是否匹配
```

---

## 资源

- [Jest 官方文档](https://jestjs.io/)
- [Testing Library](https://testing-library.com/)
- [Supertest](https://github.com/visionmedia/supertest)
- [CI/CD 最佳实践](https://docs.github.com/en/actions)

---

**最后更新**: 2026-05-09  
**维护者**: A2UI Team
