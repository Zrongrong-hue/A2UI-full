# 测试故障排除指南

## 常见问题和解决方案

### 问题 1: `pnpm test` 报错

#### 可能原因和解决方案

**原因 1: 依赖未安装**
```bash
# 解决方案
pnpm install
```

**原因 2: Jest 配置问题**
```bash
# 使用简化配置运行测试
npx jest --config jest.config.simple.js

# 或者使用运行脚本
node run-tests.js
```

**原因 3: TypeScript 编译错误**
```bash
# 检查 TypeScript 配置
npx tsc --noEmit

# 检查 tsconfig.json 是否正确
```

**原因 4: 导入路径错误**
检查测试文件中的导入路径：
- ✅ 正确：`import { xxx } from '../config';`
- ❌ 错误：`import { xxx } from '../src/config';`

### 问题 2: Mock 不生效

**解决方案:**
```typescript
// 确保 mock 在 import 之前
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

import OpenAI from 'openai';
```

### 问题 3: 环境变量未加载

**解决方案:**
```typescript
// 在 setup.ts 中设置
beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.DEBUG = 'false';
});
```

### 问题 4: 测试超时

**解决方案:**
```typescript
// 增加超时时间
jest.setTimeout(60000);

// 或者在 jest.config.js 中设置
module.exports = {
  testTimeout: 60000,
};
```

### 问题 5: 覆盖率报告为空

**解决方案:**
```javascript
// jest.config.js
module.exports = {
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/**/*.d.ts',
  ],
};
```

### 问题 6: supertest 导入错误

**解决方案:**
```bash
# 安装类型定义
pnpm add -D @types/supertest
```

### 问题 7: ts-jest 版本不兼容

**解决方案:**
```bash
# 确保版本匹配
pnpm add -D ts-jest@^29.0.0 jest@^29.0.0
```

## 快速调试命令

```bash
# 运行单个测试文件
npx jest src/__tests__/config.test.ts

# 运行匹配的测试
npx jest -t "ConfigManager"

# 显示详细输出
npx jest --verbose

# 不收集覆盖率（更快）
npx jest --coverage=false

# 使用简化配置
node run-tests.js
```

## 检查清单

在运行测试前，请确保：

- [ ] 已安装所有依赖 (`pnpm install`)
- [ ] `.env` 文件存在（或设置必要的环境变量）
- [ ] TypeScript 配置正确
- [ ] Jest 配置正确
- [ ] 测试文件中的导入路径正确

## 获取帮助

如果问题仍未解决：

1. 查看详细错误信息
2. 检查 Jest 文档：https://jestjs.io/docs/getting-started
3. 检查 ts-jest 文档：https://kulshekhar.github.io/ts-jest/docs/
4. 查看项目 ISSUE
