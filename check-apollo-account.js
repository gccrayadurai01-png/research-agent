// Check Apollo account status and API access
require('dotenv').config();
const axios = require('axios');

const apolloKey = process.env.APOLLO_API_KEY;

console.log('=== Apollo Account Check ===\n');

// Try to get account info or test API limits
async function checkAccount() {
  try {
    // Try a simple search to see if we get rate limit or access errors
    const response = await axios.post('https://api.apollo.io/v1/mixed_people/api_search', {
      q_emails: ['test@example.com'],
      per_page: 1
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apolloKey
      },
      timeout: 10000
    });

    console.log('✓ API Connection: Working');
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
    // Check for rate limit headers
    if (response.headers['x-ratelimit-remaining']) {
      console.log('\nRate Limit Info:');
      console.log('  Remaining:', response.headers['x-ratelimit-remaining']);
      console.log('  Limit:', response.headers['x-ratelimit-limit']);
    }
    
    return true;
  } catch (error) {
    if (error.response) {
      console.error('✗ API Error:');
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      if (error.response.status === 401 || error.response.status === 403) {
        console.error('\n⚠️  API Key Issue:');
        console.error('  - Check if API key is valid');
        console.error('  - Verify account has API access');
        console.error('  - Check if account is active');
      }
      
      if (error.response.status === 429) {
        console.error('\n⚠️  Rate Limit:');
        console.error('  - You\'ve hit the rate limit');
        console.error('  - Wait a few minutes and try again');
      }
    } else {
      console.error('✗ Connection Error:', error.message);
    }
    return false;
  }
}

checkAccount().then(() => {
  console.log('\n=== Recommendations ===');
  console.log('1. Check your Apollo account dashboard:');
  console.log('   https://app.apollo.io/#/settings/integrations/api');
  console.log('\n2. Verify:');
  console.log('   - Account is active');
  console.log('   - You have API credits remaining');
  console.log('   - API access is enabled for your plan');
  console.log('\n3. If all emails return "not found":');
  console.log('   - Your API key might have limited access');
  console.log('   - You may need to upgrade your Apollo plan');
  console.log('   - Contact Apollo support for assistance');
});
