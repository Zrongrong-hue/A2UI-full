const http = require('http');

// 测试 /api/chat 端点
const chatData = JSON.stringify({
  message: '创建一个简单的欢迎页面，包含标题和一个按钮',
  surfaceId: 'main'
});

const chatOptions = {
  hostname: '127.0.0.1',
  port: 3001,
  path: '/api/chat',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': chatData.length
  }
};

console.log('Testing /api/chat endpoint...\n');

const req = http.request(chatOptions, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log('Headers:', res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log('\nResponse:');
      console.log(JSON.stringify(response, null, 2));
    } catch (e) {
      console.log('\nRaw Response:', data);
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.write(chatData);
req.end();
