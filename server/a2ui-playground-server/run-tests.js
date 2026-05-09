#!/usr/bin/env node

/**
 * 运行所有测试的脚本
 */

const { execSync } = require('child_process');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command) {
  try {
    execSync(command, { stdio: 'inherit', cwd: __dirname });
    return true;
  } catch (error) {
    return false;
  }
}

async function main() {
  log('\n🧪 A2UI Server 测试套件', 'cyan');
  log('='.repeat(60), 'cyan');
  
  // 检查依赖
  log('\n📦 检查依赖...', 'blue');
  try {
    execSync('pnpm list jest', { stdio: 'ignore', cwd: __dirname });
    log('✓ Jest 已安装', 'green');
  } catch (error) {
    log('⚠ Jest 未安装，正在安装依赖...', 'yellow');
    const success = runCommand('pnpm install');
    if (!success) {
      log('❌ 依赖安装失败', 'red');
      process.exit(1);
    }
  }
  
  // 运行测试
  log('\n🚀 运行测试...', 'blue');
  log('='.repeat(60), 'blue');
  
  const success = runCommand('npx jest --config jest.config.js');
  
  if (success) {
    log('\n' + '='.repeat(60), 'green');
    log('✅ 所有测试通过！', 'green');
    log('='.repeat(60), 'green');
    process.exit(0);
  } else {
    log('\n' + '='.repeat(60), 'red');
    log('❌ 测试失败', 'red');
    log('='.repeat(60), 'red');
    log('\n💡 提示：查看上面的错误信息以了解失败原因', 'yellow');
    log('\n📚 常见问题:', 'yellow');
    log('  1. 依赖未安装：运行 pnpm install', 'yellow');
    log('  2. TypeScript 编译错误：检查代码语法', 'yellow');
    log('  3. Mock 配置问题：检查 jest.config.js', 'yellow');
    log('  4. 导入路径错误：检查 import 语句', 'yellow');
    process.exit(1);
  }
}

main().catch(error => {
  log(`\n💥 测试运行失败：${error.message}`, 'red');
  process.exit(1);
});
