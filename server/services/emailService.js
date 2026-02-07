const sgMail = require('@sendgrid/mail');
const { getApiKey } = require('./apiKeyService');

class EmailService {
  constructor() {
    // API key will be set when sending
  }

  async initialize() {
    const apiKey = await getApiKey('SENDGRID_API_KEY');
    if (apiKey) {
      sgMail.setApiKey(apiKey);
      return true;
    }
    return false;
  }

  async sendEmail(emailData) {
    try {
      const apiKey = await getApiKey('SENDGRID_API_KEY');
      if (!apiKey) {
        throw new Error('SendGrid API key not configured');
      }
      sgMail.setApiKey(apiKey);

      const fromEmail = await getApiKey('FROM_EMAIL') || process.env.FROM_EMAIL || 'noreply@cloudfuxe.com';
      
      const msg = {
        to: emailData.to,
        from: fromEmail,
        subject: emailData.subject,
        text: emailData.text,
        html: emailData.html
      };

      await sgMail.send(msg);
      return { success: true, message: 'Email sent successfully' };
    } catch (error) {
      console.error('SendGrid error:', error.response?.body || error.message);
      throw new Error('Failed to send email');
    }
  }

  generatePersonalizedEmail(template, contactData, companyData, productData) {
    let subject = template.subject;
    let body = template.body;

    // Replace contact variables
    subject = subject.replace(/\{\{contact\.name\}\}/g, contactData.fullName || 'there');
    subject = subject.replace(/\{\{contact\.title\}\}/g, contactData.jobTitle || '');
    body = body.replace(/\{\{contact\.name\}\}/g, contactData.fullName || 'there');
    body = body.replace(/\{\{contact\.title\}\}/g, contactData.jobTitle || '');
    body = body.replace(/\{\{contact\.company\}\}/g, companyData.companyName || '');

    // Replace company variables
    body = body.replace(/\{\{company\.name\}\}/g, companyData.companyName || '');
    body = body.replace(/\{\{company\.industry\}\}/g, companyData.industryNiche || '');
    body = body.replace(/\{\{company\.location\}\}/g, 
      `${companyData.hqLocation?.city || ''}, ${companyData.hqLocation?.country || ''}`.trim());

    // Replace product variables
    body = body.replace(/\{\{product\.name\}\}/g, productData.displayName || '');
    body = body.replace(/\{\{product\.description\}\}/g, productData.description || '');
    
    if (productData.features && productData.features.length > 0) {
      const featuresList = productData.features.map(f => `• ${f}`).join('\n');
      body = body.replace(/\{\{product\.features\}\}/g, featuresList);
    }

    return {
      subject,
      body,
      html: body.replace(/\n/g, '<br>')
    };
  }
}

module.exports = new EmailService();
