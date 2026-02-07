// Test Apollo API with company search
require('dotenv').config();
const axios = require('axios');

const apolloKey = process.env.APOLLO_API_KEY;

if (!apolloKey) {
  console.error('APOLLO_API_KEY not found in .env');
  process.exit(1);
}

const companyName = process.argv[2] || 'bmpcreative';

console.log(`Testing Apollo API with company: ${companyName}`);
console.log('');

// Try company search
axios.post('https://api.apollo.io/v1/mixed_companies/search', {
  q_keywords: companyName,
  per_page: 5
}, {
  headers: {
    'Content-Type': 'application/json',
    'X-Api-Key': apolloKey
  },
  timeout: 10000
})
.then(response => {
  console.log('✓ Company Search Response');
  console.log('Status:', response.status);
  console.log('');
  
  if (response.data?.organizations && response.data.organizations.length > 0) {
    console.log(`✓ Found ${response.data.organizations.length} companies:`);
    response.data.organizations.forEach((org, i) => {
      console.log(`\n${i + 1}. ${org.name || 'N/A'}`);
      console.log('   Website:', org.website_url || 'N/A');
      console.log('   Industry:', org.industry || 'N/A');
      console.log('   Employees:', org.estimated_num_employees || 'N/A');
    });
    
    // Now try to find people at this company
    const firstCompany = response.data.organizations[0];
    console.log('\n--- Searching for people at this company ---');
    
    return axios.post('https://api.apollo.io/v1/mixed_people/api_search', {
      organization_names: [firstCompany.name],
      per_page: 5
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apolloKey
      },
      timeout: 10000
    });
  } else {
    console.log('✗ No companies found');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    process.exit(0);
  }
})
.then(peopleResponse => {
  if (peopleResponse) {
    console.log('\n✓ People Search Response');
    if (peopleResponse.data?.people && peopleResponse.data.people.length > 0) {
      console.log(`✓ Found ${peopleResponse.data.people.length} people:`);
      peopleResponse.data.people.forEach((person, i) => {
        console.log(`\n${i + 1}. ${person.first_name || ''} ${person.last_name || ''}`.trim() || 'N/A');
        console.log('   Email:', person.email || 'N/A');
        console.log('   Title:', person.title || 'N/A');
      });
    } else {
      console.log('✗ No people found at this company');
    }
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
