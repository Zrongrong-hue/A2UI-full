#!/usr/bin/env node

/**
 * A2UI Server API 测试脚本
 * 用于测试所有 API 端点的功能
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

// 测试颜色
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

async function testEndpoint(name, testFn) {
  log(`\n🧪 Testing: ${name}`, 'cyan');
  log('='.repeat(50), 'cyan');
  
  try {
    await testFn();
    log(`✅ ${name} - PASSED`, 'green');
    return true;
  } catch (error) {
    log(`❌ ${name} - FAILED`, 'red');
    log(`   Error: ${error.message}`, 'red');
    return false;
  }
}

// 测试 1: 健康检查
async function testHealthCheck() {
  const response = await axios.get(`${BASE_URL}/health`);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.status) {
    throw new Error('Expected status field in response');
  }
  
  log(`   Status: ${response.data.status}`, 'blue');
  log(`   Connections: ${response.data.connections}`, 'blue');
}

// 测试 2: SSE 状态
async function testSSEStatus() {
  const response = await axios.get(`${BASE_URL}/api/sse/status`);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  log(`   Connections: ${response.data.connections}`, 'blue');
  log(`   Client IDs: ${JSON.stringify(response.data.clientIds)}`, 'blue');
}

// 测试 3: 聊天接口 (非流式)
async function testChat() {
  const requestData = {
    message: '创建一个包含标题和按钮的简单页面',
    surfaceId: 'test-surface'
  };
  
  log(`   Request: ${JSON.stringify(requestData, null, 2)}`, 'blue');
  
  const response = await axios.post(`${BASE_URL}/api/chat`, requestData);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  log(`   Messages count: ${response.data.messages?.length || 0}`, 'blue');
  log(`   Warnings: ${response.data.warnings?.length || 0}`, 'blue');
  
  if (response.data.protocol) {
    log(`   Protocol length: ${response.data.protocol.length} chars`, 'blue');
  }
}

// 测试 4: 聊天接口 - 错误处理
async function testChatError() {
  try {
    // 发送空消息应该返回错误
    await axios.post(`${BASE_URL}/api/chat`, { message: '' });
    throw new Error('Expected error for empty message');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      log(`   Correctly handled empty message`, 'blue');
    } else {
      throw error;
    }
  }
}

// 测试 5: 事件处理接口
async function testEvent() {
  const requestData = {
    surfaceId: 'test-surface',
    actionName: 'click_button',
    context: [
      { key: 'buttonId', valueString: 'submit' }
    ]
  };
  
  log(`   Request: ${JSON.stringify(requestData, null, 2)}`, 'blue');
  
  const response = await axios.post(`${BASE_URL}/api/event`, requestData);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  log(`   Messages count: ${response.data.messages?.length || 0}`, 'blue');
}

// 测试 6: 事件处理 - 错误处理
async function testEventError() {
  try {
    // 缺少必需字段
    await axios.post(`${BASE_URL}/api/event`, { surfaceId: 'test' });
    throw new Error('Expected error for missing actionName');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      log(`   Correctly handled missing actionName`, 'blue');
    } else {
      throw error;
    }
  }
}

// 主测试函数
async function runTests() {
  log('\n🚀 A2UI Server API Tests', 'cyan');
  log('='.repeat(50), 'cyan');
  
  const results = [];
  
  // 运行所有测试
  results.push(await testEndpoint('Health Check', testHealthCheck));
  results.push(await testEndpoint('SSE Status', testSSEStatus));
  results.push(await testEndpoint('Chat (Non-streaming)', testChat));
  results.push(await testEndpoint('Chat Error Handling', testChatError));
  results.push(await testEndpoint('Event Handling', testEvent));
  results.push(await testEndpoint('Event Error Handling', testEventError));
  
  // 总结
  log('\n' + '='.repeat(50), 'cyan');
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  log(`\n📊 Test Results: ${passed}/${total} passed`, passed === total ? 'green' : 'yellow');
  
  if (passed === total) {
    log('\n🎉 All tests passed!', 'green');
  } else {
    log(`\n⚠️  ${total - passed} test(s) failed`, 'red');
    process.exit(1);
  }
}

// 运行测试
runTests().catch(error => {
  log(`\n💥 Test suite failed: ${error.message}`, 'red');
  process.exit(1);
});
