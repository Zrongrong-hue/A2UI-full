/**
 * Jest 配置 - 简化版本
 */

module.exports = {
  // 预设配置
  preset: 'ts-jest',
  
  // 测试环境
  testEnvironment: 'node',
  
  // 测试文件匹配模式
  testMatch: [
    '**/__tests__/**/*.test.ts',
    '**/__tests__/**/*.test.js',
  ],
  
  // 模块文件扩展名
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  
  // 转换配置
  transform: {
    '^.+\\.ts$': 'ts-jest',
    '^.+\\.tsx$': 'ts-jest',
  },
  
  // 测试覆盖率配置
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/**/*.d.ts',
    '!src/index.ts',
  ],
  
  // 覆盖率阈值
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 60,
      lines: 60,
      statements: 60,
    },
  },
  
  // 覆盖率报告器
  coverageReporters: ['text', 'lcov', 'html'],
  
  // 覆盖率目录
  coverageDirectory: 'coverage',
  
  // 清除 mocks
  clearMocks: true,
  
  // 重置模块
  resetModules: true,
  
  // 详细输出
  verbose: true,
  
  // 测试超时 (30 秒)
  testTimeout: 30000,
  
  // 失败时停止
  bail: false,
  
  // 显示测试通知
  notify: false,
  
  // 收集测试执行时间
  collectCoverage: true,
  
  // 设置测试文件
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  
  // 忽略的模式
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/',
  ],
};
