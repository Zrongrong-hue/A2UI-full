# 测试安装和运行指南

## 🚨 快速解决方案

### 步骤 1: 安装依赖

```bash
cd server/a2ui-playground-server
pnpm install
```

### 步骤 2: 运行测试

**方法 1: 使用运行脚本（推荐）**
```bash
node run-tests.js
```

**方法 2: 使用 pnpm**
```bash
pnpm test
```

**方法 3: 直接使用 Jest**
```bash
npx jest --config jest.config.simple.js
```

---

## 📦 依赖安装

### 必需依赖

确保 `package.json` 包含以下依赖：

```json
{
  "devDependencies": {
    "@types/jest": "^29.5.0",
    "@types/supertest": "^2.0.12",
    "axios": "^1.6.0",
    "jest": "^29.5.0",
    "supertest": "^6.3.3",
    "ts-jest": "^29.1.0",
    "ts-node": "^10.9.2",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.0.0"
  }
}
```

### 安装命令

```bash
# 安装所有测试依赖
pnpm install

# 或者单独安装
pnpm add -D jest @types/jest ts-jest @types/ts-node supertest @types/supertest axios
```

---

## 🔧 配置说明

### Jest 配置文件

项目中有两个配置文件：

1. **jest.config.js** - 完整配置
2. **jest.config.simple.js** - 简化配置（推荐使用）

### 使用简化配置

```bash
npx jest --config jest.config.simple.js
```

---

## 📝 运行测试

### 所有测试

```bash
# 使用 pnpm
pnpm test

# 使用运行脚本
node run-tests.js

# 直接使用 Jest
npx jest
```

### 单个测试文件

```bash
# 运行配置测试
npx jest src/__tests__/config.test.ts

# 运行 Agent 测试
npx jest src/__tests__/agent.test.ts

# 运行生成器测试
npx jest src/__tests__/generator.test.ts

# 运行 SSE 测试
npx jest src/__tests__/sse.test.ts

# 运行集成测试
npx jest src/__tests__/integration.test.ts
```

### 运行匹配的测试

```bash
# 运行名称包含 "Config" 的测试
npx jest -t "Config"

# 运行名称包含 "Agent" 的测试
npx jest -t "Agent"
```

### 监视模式

```bash
# 监视文件变化并自动运行测试
npx jest --watch
```

### 覆盖率

```bash
# 生成覆盖率报告
pnpm run test:coverage

# 查看 HTML 报告
open coverage/index.html  # Mac
start coverage/index.html  # Windows
```

---

## ⚠️ 常见问题

### 问题 1: `Cannot find module 'jest'`

**解决方案:**
```bash
pnpm install
```

### 问题 2: `ts-jest` 配置错误

**解决方案:**
```bash
# 使用简化配置
npx jest --config jest.config.simple.js
```

### 问题 3: 导入路径错误

**检查测试文件中的导入:**
```typescript
// ✅ 正确
import { createConfigManager } from '../config';

// ❌ 错误
import { createConfigManager } from '../src/config';
```

### 问题 4: TypeScript 编译错误

**解决方案:**
```bash
# 检查 TypeScript 配置
npx tsc --noEmit

# 如果有错误，修复后再运行测试
```

### 问题 5: 环境变量未设置

**创建 `.env.test` 文件:**
```bash
NODE_ENV=test
PORT=3001
DASHSCOPE_API_KEY=test-key
DASHSCOPE_BASE_URL=https://test.dashscope.com/v1
DEFAULT_MODEL=qwen-turbo
DEBUG=false
ENABLE_CORS=true
```

---

## 🎯 测试文件结构

```
server/a2ui-playground-server/
├── src/
│   └── __tests__/
│       ├── setup.ts                    # 全局设置
│       ├── config.test.ts              # 配置测试
│       ├── agent.test.ts               # Agent 测试
│       ├── generator.test.ts           # 生成器测试
│       ├── sse.test.ts                 # SSE 测试
│       └── integration.test.ts         # 集成测试
├── jest.config.js                      # Jest 配置
├── jest.config.simple.js               # 简化配置
├── run-tests.js                        # 运行脚本
└── package.json                        # 依赖配置
```

---

## 📊 测试覆盖率

### 查看覆盖率

```bash
pnpm run test:coverage
```

### 覆盖率目标

- 分支覆盖率：60%+
- 函数覆盖率：60%+
- 行覆盖率：60%+
- 语句覆盖率：60%+

### 覆盖率报告位置

- **HTML**: `coverage/index.html`
- **LCOV**: `coverage/lcov.info`
- **Text**: 终端输出

---

## 🚀 CI/CD

### GitHub Actions

测试会在以下情况自动运行：

- 推送到 `main` 或 `develop` 分支
- 创建 Pull Request

### 本地运行 CI 检查

```bash
# 运行所有检查
pnpm run lint
pnpm test
pnpm run build
```

---

## 💡 最佳实践

### 1. 在运行测试前

- 确保依赖已安装
- 检查环境变量配置
- 确保 TypeScript 编译通过

### 2. 编写测试时

- 使用描述性的测试名称
- 遵循 Arrange-Act-Assert 模式
- Mock 外部依赖
- 测试边界条件

### 3. 调试测试时

- 使用 `--verbose` 查看详细输出
- 使用 `console.log` 调试
- 检查 Mock 是否正确设置

---

## 📚 相关文档

- [TESTING_GUIDE.md](./TESTING_GUIDE.md) - 完整测试指南
- [TESTING_SUMMARY.md](./TESTING_SUMMARY.md) - 测试总结
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - 故障排除

---

**最后更新**: 2026-05-09  
**维护者**: A2UI Team
