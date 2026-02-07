import axios from 'axios';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

export interface LLMSummaryResult {
  success: boolean;
  summary?: string;
  error?: string;
}

/**
 * Gemini Adapter - server-side only
 * Accepts only sanitized, non-PII JSON
 */
export class GeminiAdapter {
  private getApiKey(): string {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY not configured');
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
      
      const systemInstruction = `You are a data analysis assistant. You will receive only non-PII metadata about companies and job roles. 
Do not request or infer personal data. Do not include any personal identifiers (emails, phones, names, URLs) in your response.
Output a concise summary with: company overview, industry insights, and key technologies.`;

      const userPrompt = `Analyze this company metadata and provide a summary:\n${JSON.stringify(sanitizedData, null, 2)}`;

      const response = await axios.post(
        `${GEMINI_BASE_URL}/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          contents: [{
            parts: [{
              text: `${systemInstruction}\n\n${userPrompt}`
            }]
          }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 500
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000 // 30s timeout
        }
      );

      const summary = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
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
      console.error('Gemini API error:', error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message || 'Gemini API error'
      };
    }
  }
}

export const geminiAdapter = new GeminiAdapter();
