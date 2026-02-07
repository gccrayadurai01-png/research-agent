# Research Agent Tool

A comprehensive tool for gathering detailed contact and company information, generating personalized emails, and enabling seamless communication based on user inputs.

## Features

### User Panel
- **Email Verification**: Verify business emails using Apollo API
- **Contact Information Retrieval**: 
  - Full Name, Job Title, Department
  - Phone Number, LinkedIn Profile
  - Location (City, Country)
- **Company Information Retrieval**:
  - Company Name, Website, HQ Location
  - Industry Niche, Employee Count
  - Revenue Range, Growth Rate
  - Funding Stage, Tech Stack
  - Active Job Openings
- **ICP Lookup**: Find up to 5 relevant contacts matching ICP criteria
- **Personalized Email Generation**: Auto-generate emails based on contact/company data
- **Product Selection**: Toggle between Cloudfuxe Manage and Cloudfuxe Migrate
- **Email Sending**: Send emails directly from the platform

### Admin Panel
- **ICP Management**: Configure Ideal Customer Profile job titles
- **Product Management**: Add/edit product information (Cloudfuxe Manage, Cloudfuxe Migrate)
- **Email Template Management**: Create and customize email templates with dynamic variables

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React.js
- **Database**: MongoDB with Mongoose
- **APIs**: Apollo API (contact/company data), SendGrid (email delivery)
- **Authentication**: JWT-based authentication

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Apollo API key
- SendGrid API key (optional, for email sending)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd research-agent
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/research-agent
   JWT_SECRET=your-secret-key-change-this-in-production
   APOLLO_API_KEY=your-apollo-api-key
   SENDGRID_API_KEY=your-sendgrid-api-key
   FROM_EMAIL=noreply@cloudfuxe.com
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Run the application**
   ```bash
   npm run dev
   ```
   This will start both the backend server (port 5000) and frontend (port 3000).

## Usage

### Initial Setup

1. **Create an admin account**
   - Register a new user via the API or directly in MongoDB
   - Update the user role to 'admin' in the database

2. **Configure ICP**
   - Login as admin
   - Navigate to Admin Panel
   - Add job titles for your Ideal Customer Profile (e.g., IT Manager, CIO, Cloud Architect)

3. **Add Products**
   - In Admin Panel, go to Products tab
   - Add product information for Cloudfuxe Manage and Cloudfuxe Migrate

4. **Create Email Templates**
   - In Admin Panel, go to Email Templates tab
   - Create templates for each product using variables like `{{contact.name}}`, `{{company.name}}`, etc.

### Using the Tool

1. **Login** to the application
2. **Enter an email address** in the dashboard
3. **Toggle** between Business/Personal email type
4. **Click "Verify & Fetch Data"** to retrieve contact and company information
5. **View ICP Contacts** (if available)
6. **Select a product** (Cloudfuxe Manage or Cloudfuxe Migrate)
7. **Generate personalized email**
8. **Review and send** the email

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Contacts
- `POST /api/contacts/verify` - Verify email and get contact info
- `POST /api/contacts/info` - Get detailed contact information

### Companies
- `POST /api/companies/info` - Get company information

### ICP
- `POST /api/icp/contacts` - Get ICP contacts for a company
- `GET /api/icp/config` - Get ICP configuration (admin)
- `PUT /api/icp/config` - Update ICP configuration (admin)

### Emails
- `POST /api/emails/generate` - Generate personalized email
- `POST /api/emails/send` - Send email

### Admin
- `GET /api/admin/products` - Get all products (admin)
- `POST /api/admin/products` - Create/update product (admin)
- `GET /api/admin/templates` - Get all email templates (admin)
- `POST /api/admin/templates` - Create/update email template (admin)

## Email Template Variables

Available variables for email templates:
- `{{contact.name}}` - Contact's full name
- `{{contact.title}}` - Contact's job title
- `{{contact.company}}` - Contact's company name
- `{{company.name}}` - Company name
- `{{company.industry}}` - Company industry
- `{{company.location}}` - Company location
- `{{product.name}}` - Product display name
- `{{product.description}}` - Product description
- `{{product.features}}` - Product features list

## Development

### Project Structure
```
research-agent/
├── server/
│   ├── index.js              # Main server file
│   ├── models/               # MongoDB models
│   ├── routes/               # API routes
│   ├── services/             # External service integrations
│   └── middleware/           # Auth middleware
├── client/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── context/          # React context
│   │   └── App.js            # Main app component
│   └── public/
└── package.json
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGODB_URI in .env file

2. **Apollo API Errors**
   - Verify APOLLO_API_KEY is correct
   - Check API rate limits

3. **Email Sending Fails**
   - Verify SENDGRID_API_KEY is set
   - Check FROM_EMAIL is a verified sender in SendGrid

## License

ISC

## Support

For issues and questions, please contact the development team.
