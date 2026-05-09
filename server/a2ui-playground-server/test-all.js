const http = require('http');

// 测试函数
function testEndpoint(name, options, postData = null) {
  return new Promise((resolve, reject) => {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${name}`);
    console.log('='.repeat(60));
    
    const req = http.request(options, (res) => {
      console.log(`Status: ${res.statusCode}`);
      console.log('Headers:', JSON.stringify(res.headers, null, 2));
      
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        if (data) {
          try {
            const response = JSON.parse(data);
            console.log('\nResponse:');
            console.log(JSON.stringify(response, null, 2));
          } catch (e) {
            console.log('\nRaw Response:', data);
          }
        } else {
          console.log('\nNo response data');
        }
        resolve({ status: res.statusCode, data });
      });
    });
    
    req.on('error', (e) => {
      console.error('Error:', e.message);
      reject(e);
    });
    
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

// 主函数
async function runTests() {
  console.log('\n🚀 A2UI Server API Tests\n');
  
  // 测试 1: Health Check
  await testEndpoint('GET /health', {
    hostname: '127.0.0.1',
    port: 3001,
    path: '/health',
    method: 'GET'
  });
  
  // 测试 2: Chat API
  const chatData = JSON.stringify({
    message: '创建一个包含标题、文本和一个按钮的简单页面',
    surfaceId: 'main'
  });
  
  await testEndpoint('POST /api/chat', {
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/chat',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(chatData, 'utf8')
    }
  }, chatData);
  
  // 测试 3: SSE Status (如果支持)
  await testEndpoint('GET /api/sse/status', {
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/sse/status',
    method: 'GET'
  });
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ All tests completed!');
  console.log('='.repeat(60) + '\n');
}

// 运行测试
runTests().catch(console.error);
