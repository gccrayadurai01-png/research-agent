/**
 * Redaction service - strict allowlist for Apollo responses
 * Removes all PII and only keeps safe metadata
 */

interface RedactedApolloResponse {
  // Company-level data only (no personal identifiers)
  companyName?: string;
  companyWebsite?: string;
  companyIndustry?: string;
  companyLocation?: {
    city?: string;
    state?: string;
    country?: string;
  };
  companySize?: string;
  companyRevenue?: string;
  companyTechnologies?: string[];
  // Job-level metadata (no personal info)
  jobTitle?: string;
  department?: string;
  // Metadata
  lastUpdated?: string;
  dataSource?: string;
}

/**
 * Strict allowlist of safe fields from Apollo response
 * Any field not in this list is dropped
 */
const ALLOWED_FIELDS = new Set([
  // Company fields
  'name', // company name
  'website_url',
  'industry',
  'city',
  'state',
  'country',
  'estimated_num_employees',
  'estimated_annual_revenue',
  'technologies',
  // Job metadata (not personal)
  'title', // job title only
  'department',
  // Safe metadata
  'updated_at',
  'source'
]);

/**
 * Redact Apollo response - remove all PII
 */
export function redactApolloResponse(rawResponse: any): RedactedApolloResponse {
  if (!rawResponse || typeof rawResponse !== 'object') {
    return {};
  }

  const redacted: RedactedApolloResponse = {};

  // Handle person data (if exists)
  const person = rawResponse.person || rawResponse.people?.[0] || rawResponse;
  const organization = person?.organization || rawResponse.organization || rawResponse;

  // Company data (safe)
  if (organization?.name) {
    redacted.companyName = String(organization.name).substring(0, 200);
  }
  if (organization?.website_url) {
    redacted.companyWebsite = String(organization.website_url).substring(0, 500);
  }
  if (organization?.industry) {
    redacted.companyIndustry = String(organization.industry).substring(0, 100);
  }
  if (organization?.city || organization?.state || organization?.country) {
    redacted.companyLocation = {
      city: organization.city ? String(organization.city).substring(0, 100) : undefined,
      state: organization.state ? String(organization.state).substring(0, 100) : undefined,
      country: organization.country ? String(organization.country).substring(0, 100) : undefined,
    };
  }
  if (organization?.estimated_num_employees) {
    redacted.companySize = String(organization.estimated_num_employees);
  }
  if (organization?.estimated_annual_revenue) {
    redacted.companyRevenue = String(organization.estimated_annual_revenue);
  }
  if (Array.isArray(organization?.technologies)) {
    redacted.companyTechnologies = organization.technologies
      .slice(0, 20)
      .map((t: any) => String(t).substring(0, 100));
  }

  // Job title only (not name, email, phone, etc.)
  if (person?.title) {
    redacted.jobTitle = String(person.title).substring(0, 200);
  }
  if (person?.department) {
    redacted.department = String(person.department).substring(0, 100);
  }

  // Safe metadata
  if (rawResponse.updated_at || person?.updated_at) {
    redacted.lastUpdated = String(rawResponse.updated_at || person.updated_at).substring(0, 50);
  }
  redacted.dataSource = 'apollo';

  // Remove any undefined values
  Object.keys(redacted).forEach(key => {
    if (redacted[key as keyof RedactedApolloResponse] === undefined) {
      delete redacted[key as keyof RedactedApolloResponse];
    }
  });

  return redacted;
}

/**
 * Sanitize JSON for LLM - remove any remaining PII patterns
 */
export function sanitizeForLLM(data: any): any {
  if (data === null || data === undefined) {
    return null;
  }

  if (typeof data === 'string') {
    // Remove email patterns
    if (/@/.test(data) && /\./.test(data)) {
      return '[REDACTED_EMAIL]';
    }
    // Remove phone patterns
    if (/\d{10,}/.test(data.replace(/[\s\-\(\)]/g, ''))) {
      return '[REDACTED_PHONE]';
    }
    // Remove URLs
    if (/https?:\/\//.test(data) || /www\./.test(data)) {
      return '[REDACTED_URL]';
    }
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeForLLM(item));
  }

  if (typeof data === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(data)) {
      // Skip known PII fields
      if (['email', 'phone', 'phoneNumber', 'linkedInUrl', 'profileUrl', 'address', 'firstName', 'lastName', 'fullName'].includes(key.toLowerCase())) {
        continue;
      }
      sanitized[key] = sanitizeForLLM(value);
    }
    return sanitized;
  }

  return data;
}
