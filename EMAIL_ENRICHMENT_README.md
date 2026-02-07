# Email Enrichment Orchestrator

A privacy-first email enrichment system with strict PII protection and multi-provider orchestration.

## Security Features

- **No PII to LLMs**: Email and personal data never sent to OpenAI/Gemini
- **Encrypted Storage**: AES-256-GCM encryption for emails
- **PII Guard**: Blocks any payload containing email/phone/URL patterns
- **Audit Logging**: Complete audit trail of all provider calls
- **Tenant Policies**: Fine-grained control over provider access
- **Consent Required**: Apollo requires explicit consent before sending email

## Architecture

### Components

1. **Express API** (`server/routes/enrich.ts`)
   - Job creation and management
   - Provider trigger endpoints
   - Rate limiting per tenant

2. **BullMQ Workers** (`server/workers/`)
   - `apolloWorker.ts`: Handles Apollo lookups
   - `llmWorker.ts`: Handles OpenAI/Gemini summaries

3. **Services**
   - `emailCrypto.ts`: Email encryption/decryption
   - `redactor.ts`: PII removal from Apollo responses
   - `piiGuard.ts`: Blocks PII in LLM payloads
   - `tenantPolicy.ts`: Policy enforcement
   - `auditLogger.ts`: Audit trail

4. **Adapters**
   - `apolloAdapter.ts`: Apollo API client
   - `openaiAdapter.ts`: OpenAI API client
   - `geminiAdapter.ts`: Gemini API client

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- TypeScript 5+

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/research_agent

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Encryption
ENCRYPTION_KEY=your-32-byte-key-here
TENANT_DATA_KEY=your-tenant-key-here

# API Keys (server-side only)
APOLLO_API_KEY=your-apollo-key
OPENAI_API_KEY=your-openai-key
GEMINI_API_KEY=your-gemini-key

# Server
PORT=5000
NODE_ENV=development
```

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up Prisma**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

3. **Set up Redis**
   ```bash
   # Using Docker
   docker run -d -p 6379:6379 redis:7-alpine
   
   # Or install locally
   # macOS: brew install redis
   # Ubuntu: apt-get install redis-server
   ```

4. **Run migrations**
   ```bash
   npm run prisma:migrate
   ```

### Running the Application

1. **Start the API server**
   ```bash
   npm run server
   ```

2. **Start BullMQ workers** (separate terminal)
   ```bash
   npm run worker
   ```

3. **Start frontend** (separate terminal)
   ```bash
   npm run client
   ```

## API Endpoints

### POST /api/enrich/jobs
Create enrichment job (auto-triggered on valid email)

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "jobId": 1,
  "status": "CREATED",
  "statuses": {
    "apollo": "NOT_STARTED",
    "openai": "NOT_STARTED",
    "gemini": "NOT_STARTED"
  }
}
```

### GET /api/enrich/jobs/:jobId
Get job status and results (no PII in response)

### POST /api/enrich/jobs/:jobId/apollo
Trigger Apollo lookup (requires consent)

**Request:**
```json
{
  "consent": true
}
```

### POST /api/enrich/jobs/:jobId/llm
Trigger LLM summary manually

**Request:**
```json
{
  "provider": "openai" // or "gemini"
}
```

### DELETE /api/enrich/jobs/:jobId
Purge job and all related data

## Workflow

1. **User enters email** → Job created automatically (status: CREATED)
2. **User consents and clicks "Run Apollo"** → Apollo lookup queued
3. **Apollo completes** → Result redacted and stored
4. **If `allow_llm_auto=true`** → LLM summaries auto-triggered
5. **LLMs receive only sanitized data** → No email/PII ever sent

## Security Checklist

- [x] Email encrypted with AES-256-GCM
- [x] Email hash stored (not plaintext)
- [x] Apollo response redacted (allowlist only)
- [x] PII guard blocks email/phone/URL in LLM payloads
- [x] Tenant policies enforced server-side
- [x] Consent required for Apollo
- [x] Audit logging for all provider calls
- [x] Rate limiting per tenant
- [x] API keys server-side only
- [x] No PII in API responses
- [x] TTL on jobs (30 days default)
- [x] Input validation with Zod

## Testing

Run unit tests:
```bash
npm test
```

Test coverage includes:
- Email encryption/decryption
- Redaction (PII removal)
- PII guard (blocking)
- Policy enforcement
- Tenant isolation

## Database Schema

See `prisma/schema.prisma` for complete schema:

- `TenantPolicy`: Tenant-level permissions
- `EnrichJob`: Job metadata (encrypted email)
- `EnrichResult`: Provider results (redacted)
- `EnrichSummary`: LLM summaries
- `AuditLog`: Complete audit trail

## Cleanup Worker

Create a cleanup worker to delete expired jobs:

```typescript
// server/workers/cleanupWorker.ts
// Runs nightly to delete jobs where expiresAt < now()
```

## Monitoring

- Monitor BullMQ queues for job failures
- Check audit logs for PII_BLOCKED status
- Alert on rate limit violations
- Track provider API errors

## Production Considerations

1. **Key Management**: Use AWS KMS, HashiCorp Vault, or similar
2. **Redis**: Use Redis Cluster for high availability
3. **Database**: Enable connection pooling
4. **Monitoring**: Add Prometheus metrics
5. **Logging**: Use structured logging (Winston, Pino)
6. **Rate Limiting**: Adjust limits per tenant tier
7. **Cleanup**: Schedule cleanup worker via cron

## Troubleshooting

### Jobs stuck in PENDING
- Check worker logs
- Verify Redis connection
- Check provider API keys

### PII_BLOCKED status
- Review redaction logic
- Check PII guard patterns
- Verify sanitization

### Apollo consent errors
- Verify tenant policy `allowApollo=true`
- Check consent flag in request

## License

ISC
