/**
 * Jest 测试设置文件
 */

// 设置测试超时
jest.setTimeout(30000);

// 全局 mocks
beforeAll(() => {
  // 设置测试环境变量
  process.env.NODE_ENV = 'test';
  process.env.DEBUG = 'false';
  process.env.ENABLE_CORS = 'true';
});

// 清理 mocks
afterEach(() => {
  jest.clearAllMocks();
});

// 恢复所有 mocks
afterAll(() => {
  jest.restoreAllMocks();
});
