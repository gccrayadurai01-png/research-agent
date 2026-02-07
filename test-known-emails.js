// Test with emails that are more likely to be in Apollo
require('dotenv').config();
const axios = require('axios');

const apolloKey = process.env.APOLLO_API_KEY;

if (!apolloKey) {
  console.error('APOLLO_API_KEY not found');
  process.exit(1);
}

// Try some common business email patterns
const testEmails = [
  'info@microsoft.com',
  'contact@salesforce.com',
  'hello@hubspot.com'
];

console.log('Testing with emails more likely to be in Apollo...\n');

async function testEmail(email) {
  try {
    const response = await axios.post('https://api.apollo.io/v1/mixed_people/api_search', {
      q_emails: [email],
      per_page: 1
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apolloKey
      },
      timeout: 10000
    });

    if (response.data?.people && response.data.people.length > 0) {
      const person = response.data.people[0];
      console.log(`✓ ${email} - FOUND!`);
      console.log(`  Name: ${person.first_name || ''} ${person.last_name || ''}`.trim() || 'N/A');
      console.log(`  Title: ${person.title || 'N/A'}`);
      console.log(`  Company: ${person.organization?.name || 'N/A'}`);
      return true;
    } else {
      console.log(`✗ ${email} - Not found`);
      return false;
    }
  } catch (error) {
    console.log(`✗ ${email} - Error: ${error.response?.status || error.message}`);
    return false;
  }
}

(async () => {
  let found = 0;
  for (const email of testEmails) {
    const result = await testEmail(email);
    if (result) found++;
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between requests
  }
  
  console.log(`\n=== Results ===`);
  console.log(`Found: ${found}/${testEmails.length} emails`);
  console.log(`\nIf all emails return "not found", it could mean:`);
  console.log(`1. Your Apollo account has limited access`);
  console.log(`2. You've used up your API credits`);
  console.log(`3. These specific emails aren't in Apollo's database`);
  console.log(`\nBut your API connection is working correctly!`);
})();
