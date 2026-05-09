const http = require('http');

const options = {
  hostname: '127.0.0.1',
  port: 3001,
  path: '/health',
  method: 'GET'
};

console.log('Testing /health endpoint...\n');

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log('Headers:', res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log('\nResponse:', JSON.parse(data));
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.end();
