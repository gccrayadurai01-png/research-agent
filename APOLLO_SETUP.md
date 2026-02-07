# Apollo API Setup Guide

## Quick Setup

### Option 1: Via Admin Panel (Recommended)

1. **Go to Admin Panel** → **API Keys** tab
2. **Select "Apollo API Key"** from dropdown
3. **Enter your Apollo API key**
4. **Click "Save API Key"**

### Option 2: Via Environment Variable

Add to your `.env` file:
```env
APOLLO_API_KEY=your-apollo-api-key-here
```

## Get Your Apollo API Key

1. Sign up/Login at: https://www.apollo.io/
2. Go to Settings → API
3. Generate or copy your API key
4. Add it via Admin Panel or .env file

## Test Connection

After adding your API key, test it:

```bash
# Using curl
curl -X POST http://localhost:5000/api/apollo/test \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

Or use the Dashboard to verify an email address.

## Features Available

1. **Email Verification** - Verify if email exists in Apollo database
2. **Contact Information** - Get full contact details (name, title, phone, LinkedIn, etc.)
3. **Company Information** - Get company details (HQ, industry, revenue, tech stack, etc.)
4. **ICP Contacts** - Find relevant contacts in a company based on job titles

## Usage in Dashboard

1. Go to **Dashboard**
2. Enter an email address
3. Toggle to **"Business"** email type
4. Click **"Verify & Fetch Data"**
5. Apollo will:
   - Verify the email
   - Fetch contact information
   - Fetch company information (if business email)
   - Find ICP contacts (up to 5)

## API Endpoints

- `POST /api/contacts/verify` - Verify email and get contact info
- `POST /api/contacts/info` - Get detailed contact information
- `POST /api/companies/info` - Get company information
- `POST /api/icp/contacts` - Get ICP contacts for a company

## Troubleshooting

### "APOLLO_API_KEY not configured"
- Check Admin Panel → API Keys tab
- Or verify `.env` file has `APOLLO_API_KEY`
- Restart server after adding to .env

### "Failed to verify email with Apollo API"
- Check API key is correct
- Verify you have Apollo credits
- Check Apollo API status

### Rate Limiting
- Apollo has rate limits based on your plan
- If you hit limits, wait a few minutes and try again
