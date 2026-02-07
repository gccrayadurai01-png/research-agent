const axios = require('axios');
const { getApiKey } = require('./apiKeyService');

class ApolloService {
  constructor() {
    this.baseURL = 'https://api.apollo.io/v1';
    this.newBaseURL = 'https://api.apollo.io/v1';
  }

  async getApiKey() {
    // Try to get from database first, then fallback to env
    const key = await getApiKey('APOLLO_API_KEY');
    return key || process.env.APOLLO_API_KEY;
  }

  async verifyEmail(email) {
    try {
      const apiKey = await this.getApiKey();
      const response = await axios.post(
        `${this.baseURL}/mixed_people/api_search`,
        {
          q_emails: [email],
          per_page: 1
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'X-Api-Key': apiKey
          }
        }
      );

      if (response.data && response.data.people && response.data.people.length > 0) {
        return {
          verified: true,
          person: response.data.people[0]
        };
      }

      return { verified: false };
    } catch (error) {
      console.error('Apollo email verification error:', error.response?.data || error.message);
      throw new Error('Failed to verify email with Apollo API');
    }
  }

  async getContactInfo(email) {
    try {
      const apiKey = await this.getApiKey();
      const response = await axios.post(
        `${this.baseURL}/mixed_people/api_search`,
        {
          q_emails: [email],
          per_page: 1
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'X-Api-Key': apiKey
          }
        }
      );

      if (response.data && response.data.people && response.data.people.length > 0) {
        const person = response.data.people[0];
        return {
          fullName: `${person.first_name || ''} ${person.last_name || ''}`.trim(),
          jobTitle: person.title || 'N/A',
          department: person.department || 'N/A',
          phoneNumber: person.phone_numbers?.[0]?.raw_number || 'N/A',
          linkedInUrl: person.linkedin_url || 'N/A',
          location: {
            city: person.city || 'N/A',
            country: person.country || 'N/A'
          },
          email: person.email || email,
          company: person.organization?.name || null
        };
      }

      throw new Error('Contact not found');
    } catch (error) {
      console.error('Apollo contact info error:', error.response?.data || error.message);
      throw new Error('Failed to retrieve contact information');
    }
  }

  async getCompanyInfo(companyName) {
    try {
      const apiKey = await this.getApiKey();
      const response = await axios.post(
        `${this.baseURL}/mixed_companies/api_search`,
        {
          q_keywords: companyName,
          per_page: 1
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'X-Api-Key': apiKey
          }
        }
      );

      if (response.data && response.data.organizations && response.data.organizations.length > 0) {
        const company = response.data.organizations[0];
        return {
          companyName: company.name || 'N/A',
          website: company.website_url || 'N/A',
          hqLocation: {
            city: company.city || 'N/A',
            state: company.state || 'N/A',
            country: company.country || 'N/A'
          },
          industryNiche: company.industry || 'N/A',
          employeeCount: company.estimated_num_employees || 'N/A',
          revenueRange: company.estimated_annual_revenue || 'N/A',
          growthRate: company.growth_rate || 'N/A',
          fundingStage: company.funding_stage || 'N/A',
          techStack: company.technologies || [],
          jobOpenings: company.open_job_count || 0
        };
      }

      throw new Error('Company not found');
    } catch (error) {
      console.error('Apollo company info error:', error.response?.data || error.message);
      throw new Error('Failed to retrieve company information');
    }
  }

  async getICPContacts(companyName, jobTitles, limit = 5) {
    try {
      const contacts = [];
      
      for (const title of jobTitles) {
        if (contacts.length >= limit) break;

        const apiKey = await this.getApiKey();
        const response = await axios.post(
          `${this.baseURL}/mixed_people/api_search`,
          {
            person_titles: [title],
            organization_names: [companyName],
            per_page: limit
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache',
              'X-Api-Key': apiKey
            }
          }
        );

        if (response.data && response.data.people) {
          for (const person of response.data.people) {
            if (contacts.length >= limit) break;
            
            // Avoid duplicates
            if (!contacts.find(c => c.email === person.email)) {
              contacts.push({
                fullName: `${person.first_name || ''} ${person.last_name || ''}`.trim(),
                jobTitle: person.title || 'N/A',
                email: person.email || 'N/A',
                phoneNumber: person.phone_numbers?.[0]?.raw_number || 'N/A',
                linkedInUrl: person.linkedin_url || 'N/A',
                department: person.department || 'N/A'
              });
            }
          }
        }
      }

      return contacts.slice(0, limit);
    } catch (error) {
      console.error('Apollo ICP contacts error:', error.response?.data || error.message);
      throw new Error('Failed to retrieve ICP contacts');
    }
  }
}

module.exports = new ApolloService();
