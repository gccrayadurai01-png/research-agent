# Quick Start Guide

## Prerequisites
- Node.js (v14+)
- MongoDB (running locally or cloud instance)
- Apollo API key
- SendGrid API key (optional, for email sending)

## Setup Instructions

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Configure Environment
Copy `env.example` to `.env` and fill in your API keys:
```bash
# Windows PowerShell
Copy-Item env.example .env

# Linux/Mac
cp env.example .env
```

Edit `.env` and add:
- Your MongoDB connection string
- Your Apollo API key
- Your SendGrid API key (optional)
- A secure JWT secret

### 3. Initialize Database
Run the initialization script to create default ICP, products, and email templates:
```bash
npm run init-data
```

### 4. Create Admin User
You need to create an admin user. You can do this via API:

```bash
# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"yourpassword","role":"admin"}'
```

Or directly in MongoDB:
```javascript
// Connect to MongoDB and run:
db.users.insertOne({
  email: "admin@example.com",
  password: "$2a$10$...", // bcrypt hash of your password
  role: "admin",
  createdAt: new Date()
})
```

### 5. Start the Application
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend on http://localhost:3000

### 6. Login
- Navigate to http://localhost:3000
- Login with your admin credentials
- Access the Admin Panel to configure ICP, products, and email templates

## First Steps After Setup

1. **Configure ICP** (Admin Panel → ICP Configuration)
   - Add/remove job titles that match your ideal customer profile
   - Default titles: IT Manager, System Admin, Infrastructure Manager, Head of IT, CIO, Cloud Architect

2. **Review Products** (Admin Panel → Products)
   - Default products: Cloudfuxe Manage and Cloudfuxe Migrate
   - Edit descriptions, features, and use cases as needed

3. **Review Email Templates** (Admin Panel → Email Templates)
   - Default templates are created for both products
   - Customize templates using variables like `{{contact.name}}`, `{{company.name}}`, etc.

4. **Test the Tool** (Dashboard)
   - Enter a business email address
   - Toggle to "Business" email type
   - Click "Verify & Fetch Data"
   - Review contact and company information
   - Generate and send a personalized email

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod` or check your cloud MongoDB connection string
- Verify MONGODB_URI in `.env` file

### Apollo API Issues
- Verify your APOLLO_API_KEY is correct
- Check Apollo API rate limits and credits

### Frontend Not Loading
- Ensure backend is running on port 5000
- Check browser console for errors
- Verify proxy setting in `client/package.json`

### Email Sending Issues
- Verify SENDGRID_API_KEY is set
- Ensure FROM_EMAIL is a verified sender in SendGrid
- Check SendGrid dashboard for delivery status

## Next Steps

- Customize email templates to match your brand voice
- Add more products if needed
- Configure additional ICP job titles based on your target market
- Set up user accounts for your team members
