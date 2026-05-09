#!/usr/bin/env node

/**
 * A2UI Playground Server - 简单启动脚本
 * 用于开发环境快速启动
 */

const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Starting A2UI Playground Server...\n');

try {
  // 使用 ts-node 直接运行 TypeScript
  execSync('npx ts-node --project tsconfig.json src/index.ts', {
    cwd: __dirname,
    stdio: 'inherit',
    env: { ...process.env }
  });
} catch (error) {
  console.error('❌ Server failed to start:', error.message);
  process.exit(1);
}
