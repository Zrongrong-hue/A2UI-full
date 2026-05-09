#!/usr/bin/env node

/**
 * A2UI Server 启动脚本
 * 从项目根目录运行
 */

const { spawn } = require('child_process');
const path = require('path');

const serverDir = path.join(__dirname, 'server', 'a2ui-playground-server');

console.log('🚀 Starting A2UI Playground Server...\n');
console.log('Working directory:', serverDir);

const tsNode = spawn('npx', ['ts-node', 'src/index.ts'], {
  cwd: serverDir,
  stdio: 'inherit',
  env: { ...process.env }
});

tsNode.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ Server exited with code ${code}`);
    process.exit(code);
  }
});
