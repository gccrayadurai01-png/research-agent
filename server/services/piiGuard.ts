/**
 * PII Guard - blocks payloads containing email, phone, URL, or long unique IDs
 */

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /\b\d{10,}\b|\+?\d{1,3}[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{4}\b/g;
const URL_REGEX = /https?:\/\/[^\s]+|www\.[^\s]+|ftp:\/\/[^\s]+/gi;
const LONG_ID_REGEX = /\b[a-zA-Z0-9]{20,}\b/g; // IDs longer than 20 chars

interface PIIGuardResult {
  blocked: boolean;
  reasons: string[];
}

/**
 * Check if payload contains PII patterns
 */
export function checkPII(payload: any): PIIGuardResult {
  const reasons: string[] = [];
  
  // Convert to JSON string for pattern matching
  const jsonString = JSON.stringify(payload);
  
  // Check for email patterns
  if (EMAIL_REGEX.test(jsonString)) {
    reasons.push('EMAIL_DETECTED');
  }
  
  // Check for phone patterns
  if (PHONE_REGEX.test(jsonString)) {
    reasons.push('PHONE_DETECTED');
  }
  
  // Check for URL patterns
  if (URL_REGEX.test(jsonString)) {
    reasons.push('URL_DETECTED');
  }
  
  // Check for long unique IDs (potential PII)
  const longIds = jsonString.match(LONG_ID_REGEX);
  if (longIds && longIds.length > 0) {
    // Filter out common non-PII long strings (UUIDs in safe contexts, etc.)
    const suspiciousIds = longIds.filter(id => {
      // Allow UUIDs in specific safe contexts
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return false;
      }
      return true;
    });
    
    if (suspiciousIds.length > 0) {
      reasons.push('LONG_ID_DETECTED');
    }
  }
  
  return {
    blocked: reasons.length > 0,
    reasons
  };
}

/**
 * Validate payload before sending to LLM
 */
export function validateLLMPayload(payload: any): { valid: boolean; error?: string } {
  const result = checkPII(payload);
  
  if (result.blocked) {
    return {
      valid: false,
      error: `PII detected: ${result.reasons.join(', ')}`
    };
  }
  
  return { valid: true };
}
