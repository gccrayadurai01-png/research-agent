// Test Apollo with detailed logging
require('dotenv').config();
const axios = require('axios');

const apolloKey = process.env.APOLLO_API_KEY;
const testEmail = process.argv[2] || 'phil@bmpcreative.com';

console.log('=== Apollo API Test with Detailed Logging ===');
console.log('');
console.log('API Key:', apolloKey ? `${apolloKey.substring(0, 10)}...` : 'NOT SET');
console.log('Test Email:', testEmail);
console.log('');

if (!apolloKey) {
  console.error('ERROR: APOLLO_API_KEY not found in .env file');
  process.exit(1);
}

console.log('Making API request...');
const startTime = Date.now();

axios.post('https://api.apollo.io/v1/mixed_people/api_search', {
  q_emails: [testEmail],
  per_page: 1
}, {
  headers: {
    'Content-Type': 'application/json',
    'X-Api-Key': apolloKey
  },
  timeout: 15000
})
.then(response => {
  const duration = Date.now() - startTime;
  console.log(`✓ Response received in ${duration}ms`);
  console.log('Status:', response.status);
  console.log('');
  
  console.log('Response Headers:');
  console.log('  Content-Type:', response.headers['content-type']);
  console.log('');
  
  console.log('Response Data:');
  console.log(JSON.stringify(response.data, null, 2));
  console.log('');
  
  if (response.data?.people && response.data.people.length > 0) {
    console.log('✓ EMAIL FOUND IN APOLLO!');
    const person = response.data.people[0];
    console.log('Name:', `${person.first_name || ''} ${person.last_name || ''}`.trim());
    console.log('Title:', person.title);
    console.log('Company:', person.organization?.name);
  } else {
    console.log('✗ EMAIL NOT FOUND');
    console.log('Total entries:', response.data?.total_entries || 0);
    console.log('People array length:', response.data?.people?.length || 0);
    console.log('');
    console.log('This means:');
    console.log('  1. Apollo API is working correctly');
    console.log('  2. The email is not in Apollo\'s database');
    console.log('  3. This is normal - not all emails are in Apollo');
  }
  
  process.exit(0);
})
.catch(error => {
  const duration = Date.now() - startTime;
  console.error(`✗ Error after ${duration}ms`);
  
  if (error.response) {
    console.error('HTTP Status:', error.response.status);
    console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
    console.error('Response Headers:', error.response.headers);
  } else if (error.request) {
    console.error('No response received');
    console.error('Request config:', {
      url: error.config?.url,
      method: error.config?.method,
      headers: error.config?.headers
    });
  } else {
    console.error('Error:', error.message);
  }
  
  process.exit(1);
});
