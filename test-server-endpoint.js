// Test the server endpoint directly
const axios = require('axios');

const testEmail = 'phil@bmpcreative.com';

console.log('Testing server endpoint...');
console.log('Email:', testEmail);
console.log('');

axios.post('http://localhost:5000/api/contacts/verify', {
  email: testEmail,
  isBusiness: true
}, {
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
})
.then(response => {
  console.log('✓ Server Response');
  console.log('Status:', response.status);
  console.log('Data:', JSON.stringify(response.data, null, 2));
})
.catch(error => {
  if (error.code === 'ECONNREFUSED') {
    console.error('✗ Server is not running!');
    console.error('Start the server with: npm run server');
  } else if (error.response) {
    console.error('✗ Server Error:');
    console.error('Status:', error.response.status);
    console.error('Data:', JSON.stringify(error.response.data, null, 2));
  } else {
    console.error('✗ Error:', error.message);
  }
  process.exit(1);
});
