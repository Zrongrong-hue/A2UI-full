# 🚀 快速开始测试

## 第一次运行测试

### 步骤 1: 安装依赖

```bash
pnpm install
```

这会安装所有必需的依赖，包括 Jest、ts-jest 等。

### 步骤 2: 运行测试

```bash
pnpm test
```

## 如果遇到问题

### 方法 1: 使用 Node.js 直接运行

```bash
node run-tests.js
```

### 方法 2: 使用 npx 直接运行 Jest

```bash
npx jest --config jest.config.simple.js --no-coverage
```

### 方法 3: 使用简化配置

```bash
npx jest --config jest.config.simple.js
```

## 测试命令

```bash
# 所有测试
pnpm test

# 单个测试文件
pnpm test -- src/__tests__/config.test.ts

# 运行匹配的测试
pnpm test -- -t "ConfigManager"

# 监视模式
pnpm run test:watch

# 覆盖率
pnpm run test:coverage

# E2E 测试
pnpm run test:e2e
```

## 常见问题

**问题**: `'test' is not recognized as an internal or external command`

**解决**: 
```bash
pnpm install
```

**问题**: `Cannot find module 'jest'`

**解决**:
```bash
pnpm install jest ts-jest @types/jest
```

**问题**: TypeScript 编译错误

**解决**: 使用简化配置
```bash
npx jest --config jest.config.simple.js
```
