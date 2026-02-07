import axios from 'axios';
import { getApiKey } from '../services/apiKeyService';

const APOLLO_BASE_URL = 'https://api.apollo.io/v1';

export interface ApolloLookupResult {
  success: boolean;
  data?: any;
  error?: string;
}

/**
 * Apollo Adapter - server-side only
 * Never expose API key to frontend
 */
export class ApolloAdapter {
  private async getApiKey(): Promise<string> {
    const key = await getApiKey('APOLLO_API_KEY');
    if (!key) {
      throw new Error('APOLLO_API_KEY not configured');
    }
    return key;
  }

  /**
   * Lookup person by email
   * WARNING: This sends email to Apollo - only call with explicit consent
   */
  async lookupByEmail(email: string): Promise<ApolloLookupResult> {
    try {
      const apiKey = await this.getApiKey();
      
      const response = await axios.post(
        `${APOLLO_BASE_URL}/mixed_people/search`,
        {
          api_key: apiKey,
          q_emails: [email],
          per_page: 1
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
          },
          timeout: 20000 // 20s timeout
        }
      );

      if (response.data?.people && response.data.people.length > 0) {
        return {
          success: true,
          data: response.data.people[0]
        };
      }

      return {
        success: false,
        error: 'No person found'
      };
    } catch (error: any) {
      console.error('Apollo lookup error:', error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Apollo API error'
      };
    }
  }
}

export const apolloAdapter = new ApolloAdapter();
