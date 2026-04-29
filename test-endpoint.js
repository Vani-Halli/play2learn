const http = require('http');

const data = JSON.stringify({
  subject: "Company Questions",
  difficulty: 1,
  count: 2
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/generate-questions',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  
  let responseData = '';
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  
  res.on('end', () => {
    console.log('Response:', responseData);
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(data);
req.end();

// Made with Bob
