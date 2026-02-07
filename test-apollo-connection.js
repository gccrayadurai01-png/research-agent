// Quick test to verify Apollo API key is working
require('dotenv').config();
const axios = require('axios');

const apolloKey = process.env.APOLLO_API_KEY;

console.log('Testing Apollo API connection...');
console.log('API Key configured:', apolloKey ? 'Yes' : 'No');
console.log('API Key (first 10 chars):', apolloKey ? apolloKey.substring(0, 10) + '...' : 'Not set');

if (!apolloKey) {
  console.error('Error: APOLLO_API_KEY not found in .env file');
  process.exit(1);
}

// Test with a simple API call
axios.post('https://api.apollo.io/v1/mixed_people/api_search', {
  q_emails: ['test@example.com'],
  per_page: 1
}, {
  headers: {
    'Content-Type': 'application/json',
    'X-Api-Key': apolloKey
  },
  timeout: 10000
})
.then(response => {
  console.log('\n✓ Apollo API is working!');
  console.log('Response status:', response.status);
  process.exit(0);
})
.catch(error => {
  if (error.response) {
    console.error('\n✗ Apollo API Error:');
    console.error('Status:', error.response.status);
    console.error('Message:', error.response.data?.message || error.response.data);
  } else {
    console.error('\n✗ Connection Error:', error.message);
  }
  process.exit(1);
});
