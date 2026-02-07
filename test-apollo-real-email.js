// Test Apollo API with a real email
require('dotenv').config();
const axios = require('axios');

const apolloKey = process.env.APOLLO_API_KEY;

if (!apolloKey) {
  console.error('APOLLO_API_KEY not found in .env');
  process.exit(1);
}

const testEmail = process.argv[2] || 'raya@google.com';

console.log(`Testing Apollo API with email: ${testEmail}`);
console.log('');

axios.post('https://api.apollo.io/v1/mixed_people/api_search', {
  q_emails: [testEmail],
  per_page: 1
}, {
  headers: {
    'Content-Type': 'application/json',
    'X-Api-Key': apolloKey
  },
  timeout: 10000
})
.then(response => {
  console.log('✓ API Response received');
  console.log('Status:', response.status);
  console.log('');
  
  if (response.data?.people && response.data.people.length > 0) {
    console.log('✓ Email found in Apollo database!');
    console.log('');
    console.log('Person data:');
    const person = response.data.people[0];
    console.log('  Name:', `${person.first_name || ''} ${person.last_name || ''}`.trim() || 'N/A');
    console.log('  Title:', person.title || 'N/A');
    console.log('  Company:', person.organization?.name || 'N/A');
    console.log('  Email:', person.email || testEmail);
  } else {
    console.log('✗ Email not found in Apollo database');
    console.log('');
    console.log('Response data:', JSON.stringify(response.data, null, 2));
  }
  
  process.exit(0);
})
.catch(error => {
  console.error('✗ Error:');
  if (error.response) {
    console.error('Status:', error.response.status);
    console.error('Data:', JSON.stringify(error.response.data, null, 2));
  } else {
    console.error('Message:', error.message);
  }
  process.exit(1);
});
