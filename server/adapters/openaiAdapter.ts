import axios from 'axios';

const OPENAI_BASE_URL = 'https://api.openai.com/v1';

export interface LLMSummaryResult {
  success: boolean;
  summary?: string;
  error?: string;
}

/**
 * OpenAI Adapter - server-side only
 * Accepts only sanitized, non-PII JSON
 */
export class OpenAIAdapter {
  private getApiKey(): string {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error('OPENAI_API_KEY not configured');
    }
    return key;
  }

  /**
   * Generate summary from sanitized data
   * NEVER send PII - data must be pre-sanitized
   */
  async generateSummary(sanitizedData: any): Promise<LLMSummaryResult> {
    try {
      const apiKey = this.getApiKey();
      
      const systemPrompt = `You are a data analysis assistant. You will receive only non-PII metadata about companies and job roles. 
Do not request or infer personal data. Do not include any personal identifiers (emails, phones, names, URLs) in your response.
Output a concise JSON summary with: company overview, industry insights, and key technologies.`;

      const userPrompt = `Analyze this company metadata and provide a summary:\n${JSON.stringify(sanitizedData, null, 2)}`;

      const response = await axios.post(
        `${OPENAI_BASE_URL}/chat/completions`,
        {
          model: 'gpt-4-turbo-preview',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.3,
          max_tokens: 500
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000 // 30s timeout
        }
      );

      const summary = response.data?.choices?.[0]?.message?.content;
      if (!summary) {
        return {
          success: false,
          error: 'No summary generated'
        };
      }

      return {
        success: true,
        summary
      };
    } catch (error: any) {
      console.error('OpenAI API error:', error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message || 'OpenAI API error'
      };
    }
  }
}

export const openaiAdapter = new OpenAIAdapter();
