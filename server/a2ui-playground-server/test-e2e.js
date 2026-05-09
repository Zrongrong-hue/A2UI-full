/**
 * E2E 端到端测试
 * 测试完整的用户交互流程
 */

const axios = require('axios');

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';

// 测试颜色
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// 测试工具函数
async function testEndpoint(name, testFn) {
  log(`\n🧪 ${name}`, 'cyan');
  log('='.repeat(60), 'cyan');
  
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

// E2E 测试场景 1: 完整的聊天流程
async function testCompleteChatFlow() {
  log('   步骤 1: 检查服务器健康状态', 'blue');
  const healthResponse = await axios.get(`${BASE_URL}/health`);
  if (healthResponse.status !== 200) {
    throw new Error('Server health check failed');
  }
  log(`   ✓ 服务器状态：${healthResponse.data.status}`, 'blue');

  log('   步骤 2: 发送聊天请求生成 UI', 'blue');
  const chatRequest = {
    message: '创建一个包含标题和按钮的欢迎页面',
    surfaceId: 'main-surface',
  };

  const chatResponse = await axios.post(`${BASE_URL}/api/chat`, chatRequest);
  if (chatResponse.status !== 200) {
    throw new Error('Chat request failed');
  }

  log(`   ✓ 收到响应，消息数：${chatResponse.data.messages?.length || 0}`, 'blue');
  log(`   ✓ 协议长度：${chatResponse.data.protocol?.length || 0} 字符`, 'blue');

  // 验证协议格式
  if (!chatResponse.data.protocol) {
    throw new Error('Protocol is missing');
  }

  const protocolLines = chatResponse.data.protocol.split('\n').filter(line => line.trim());
  log(`   ✓ 协议行数：${protocolLines.length}`, 'blue');

  // 验证包含必要的消息类型
  const hasSurfaceUpdate = chatResponse.data.protocol.includes('surfaceUpdate');
  const hasBeginRendering = chatResponse.data.protocol.includes('beginRendering');

  if (!hasSurfaceUpdate || !hasBeginRendering) {
    throw new Error('Protocol missing required message types');
  }

  log('   ✓ 协议包含必要的消息类型', 'blue');

  log('   步骤 3: 检查 SSE 状态', 'blue');
  const sseStatus = await axios.get(`${BASE_URL}/api/sse/status`);
  log(`   ✓ SSE 连接数：${sseStatus.data.connections}`, 'blue');
}

// E2E 测试场景 2: 事件处理流程
async function testEventHandlingFlow() {
  log('   步骤 1: 模拟用户点击事件', 'blue');
  
  const eventRequest = {
    surfaceId: 'main-surface',
    actionName: 'click_button',
    context: [
      { key: 'buttonId', valueString: 'submit-btn' },
      { key: 'timestamp', valueString: new Date().toISOString() },
    ],
  };

  const eventResponse = await axios.post(`${BASE_URL}/api/event`, eventRequest);
  if (eventResponse.status !== 200) {
    throw new Error('Event handling failed');
  }

  log(`   ✓ 事件处理成功，消息数：${eventResponse.data.messages?.length || 0}`, 'blue');

  // 验证响应包含协议
  if (!eventResponse.data.protocol) {
    throw new Error('Event response missing protocol');
  }

  log('   ✓ 事件响应包含协议', 'blue');
}

// E2E 测试场景 3: 错误处理流程
async function testErrorHandlingFlow() {
  log('   步骤 1: 测试空消息错误处理', 'blue');
  
  try {
    await axios.post(`${BASE_URL}/api/chat`, { message: '' });
    throw new Error('Should have thrown error for empty message');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      log('   ✓ 正确拒绝空消息', 'blue');
    } else {
      throw error;
    }
  }

  log('   步骤 2: 测试缺少必需参数', 'blue');
  
  try {
    await axios.post(`${BASE_URL}/api/event`, { surfaceId: 'test' });
    throw new Error('Should have thrown error for missing actionName');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      log('   ✓ 正确拒绝缺少必需参数的请求', 'blue');
    } else {
      throw error;
    }
  }

  log('   步骤 3: 测试无效端点', 'blue');
  
  try {
    await axios.get(`${BASE_URL}/non-existent`);
    throw new Error('Should have thrown 404 error');
  } catch (error) {
    if (error.response && error.response.status === 404) {
      log('   ✓ 正确处理 404 错误', 'blue');
    } else {
      throw error;
    }
  }
}

// E2E 测试场景 4: 并发请求测试
async function testConcurrentRequestsFlow() {
  log('   步骤 1: 发送多个并发请求', 'blue');
  
  const requests = Array(5).fill(null).map((_, i) => ({
    message: `并发请求 ${i + 1}`,
    surfaceId: `surface-${i}`,
  }));

  const responses = await Promise.all(
    requests.map(request =>
      axios.post(`${BASE_URL}/api/chat`, request)
    )
  );

  // 验证所有请求都成功
  const allSuccess = responses.every(response => response.status === 200);
  if (!allSuccess) {
    throw new Error('Some concurrent requests failed');
  }

  log(`   ✓ 所有 ${responses.length} 个并发请求都成功`, 'blue');

  // 验证响应时间
  const startTime = Date.now();
  await Promise.all(
    Array(3).fill(null).map(() =>
      axios.get(`${BASE_URL}/health`)
    )
  );
  const duration = Date.now() - startTime;

  log(`   ✓ 并发请求完成时间：${duration}ms`, 'blue');

  if (duration > 1000) {
    throw new Error('Concurrent requests too slow');
  }
}

// E2E 测试场景 5: 服务器稳定性测试
async function testServerStabilityFlow() {
  log('   步骤 1: 连续多次请求', 'blue');
  
  const iterations = 10;
  const results = [];

  for (let i = 0; i < iterations; i++) {
    const start = Date.now();
    
    try {
      await axios.get(`${BASE_URL}/health`);
      const duration = Date.now() - start;
      results.push(duration);
    } catch (error) {
      throw new Error(`Request ${i + 1} failed: ${error.message}`);
    }
  }

  const avgTime = results.reduce((a, b) => a + b, 0) / results.length;
  const maxTime = Math.max(...results);
  const minTime = Math.min(...results);

  log(`   ✓ 平均响应时间：${avgTime.toFixed(2)}ms`, 'blue');
  log(`   ✓ 最快响应时间：${minTime}ms`, 'blue');
  log(`   ✓ 最慢响应时间：${maxTime}ms`, 'blue');

  // 验证稳定性
  if (maxTime > 1000) {
    throw new Error('Server response too slow');
  }
}

// E2E 测试场景 6: 数据一致性测试
async function testDataConsistencyFlow() {
  log('   步骤 1: 验证响应数据结构', 'blue');
  
  const chatResponse = await axios.post(`${BASE_URL}/api/chat`, {
    message: '测试',
    surfaceId: 'test',
  });

  // 验证响应字段
  const requiredFields = ['messages', 'protocol', 'warnings'];
  for (const field of requiredFields) {
    if (!(field in chatResponse.data)) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  log('   ✓ 响应包含所有必需字段', 'blue');

  // 验证字段类型
  if (!Array.isArray(chatResponse.data.messages)) {
    throw new Error('messages should be an array');
  }

  if (typeof chatResponse.data.protocol !== 'string') {
    throw new Error('protocol should be a string');
  }

  if (!Array.isArray(chatResponse.data.warnings)) {
    throw new Error('warnings should be an array');
  }

  log('   ✓ 所有字段类型正确', 'blue');
}

// 主测试函数
async function runE2ETests() {
  log('\n🚀 A2UI Server E2E Tests', 'magenta');
  log('='.repeat(60), 'magenta');
  log(`Base URL: ${BASE_URL}`, 'magenta');
  log(`Test Time: ${new Date().toISOString()}`, 'magenta');

  const results = [];

  // 运行所有 E2E 测试场景
  results.push(await testEndpoint('Complete Chat Flow', testCompleteChatFlow));
  results.push(await testEndpoint('Event Handling Flow', testEventHandlingFlow));
  results.push(await testEndpoint('Error Handling Flow', testErrorHandlingFlow));
  results.push(await testEndpoint('Concurrent Requests Flow', testConcurrentRequestsFlow));
  results.push(await testEndpoint('Server Stability Flow', testServerStabilityFlow));
  results.push(await testEndpoint('Data Consistency Flow', testDataConsistencyFlow));

  // 总结
  log('\n' + '='.repeat(60), 'magenta');
  const passed = results.filter(r => r).length;
  const total = results.length;

  log(`\n📊 E2E Test Results: ${passed}/${total} passed`, passed === total ? 'green' : 'yellow');

  if (passed === total) {
    log('\n🎉 All E2E tests passed!', 'green');
    process.exit(0);
  } else {
    log(`\n⚠️  ${total - passed} E2E test(s) failed`, 'red');
    process.exit(1);
  }
}

// 运行测试
runE2ETests().catch(error => {
  log(`\n💥 E2E test suite failed: ${error.message}`, 'red');
  log(error.stack, 'red');
  process.exit(1);
});
