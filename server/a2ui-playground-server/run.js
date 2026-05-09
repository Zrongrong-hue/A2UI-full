#!/usr/bin/env node

/**
 * 简单的启动脚本 - 使用 ts-node
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting A2UI Playground Server...\n');

const tsNode = spawn('npx', ['ts-node', 'src/index.ts'], {
  cwd: __dirname,
  stdio: 'inherit',
  env: { ...process.env }
});

tsNode.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ Server exited with code ${code}`);
    process.exit(code);
  }
});
