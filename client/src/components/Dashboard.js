import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isBusiness, setIsBusiness] = useState(true);
  const [contactData, setContactData] = useState(null);
  const [companyData, setCompanyData] = useState(null);
  const [icpContacts, setIcpContacts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('Cloudfuxe Manage');
  const [generatedEmail, setGeneratedEmail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleEmailVerification = async () => {
    if (!email) {
      setError('Please enter an email address');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setContactData(null);
    setCompanyData(null);
    setIcpContacts([]);
    setGeneratedEmail(null);

    try {
      // Verify email and get contact info
      const contactResponse = await axios.post('/api/contacts/verify', {
        email,
        isBusiness
      });

      if (!contactResponse.data.verified) {
        const errorMsg = contactResponse.data.message || 'Email verification failed';
        const suggestion = contactResponse.data.suggestion || '';
        setError(suggestion ? `${errorMsg}\n\n💡 ${suggestion}` : errorMsg);
        setLoading(false);
        return;
      }

      const contact = contactResponse.data.contact;
      setContactData(contact);

      // Get company info if business email
      if (isBusiness && contact.company) {
        try {
          const companyResponse = await axios.post('/api/companies/info', {
            companyName: contact.company
          });
          setCompanyData(companyResponse.data);

          // Get ICP contacts
          const icpResponse = await axios.post('/api/icp/contacts', {
            companyName: contact.company
          });
          setIcpContacts(icpResponse.data.contacts || []);
        } catch (err) {
          console.error('Error fetching company/ICP data:', err);
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to verify email');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateEmail = async () => {
    if (!contactData || !companyData) {
      setError('Please verify email and fetch data first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/emails/generate', {
        contactData,
        companyData,
        productName: selectedProduct
      });

      setGeneratedEmail(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate email');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = async () => {
    if (!generatedEmail || !contactData) {
      setError('Please generate email first');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.post('/api/emails/send', {
        to: contactData.email,
        subject: generatedEmail.subject,
        body: generatedEmail.body,
        html: generatedEmail.html
      });

      setSuccess('Email sent successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="header">
        <div className="header-content">
          <h1>Research Agent Tool</h1>
          <div className="nav-links">
            <a href="/admin" onClick={(e) => { e.preventDefault(); navigate('/admin'); }}>
              Admin Panel
            </a>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <h2>Email Verification</h2>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
            />
          </div>

          <div className="toggle-group">
            <label>Email Type:</label>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={isBusiness}
                onChange={(e) => setIsBusiness(e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
            <span>{isBusiness ? 'Business' : 'Personal'}</span>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleEmailVerification}
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify & Fetch Data'}
          </button>
        </div>

        {contactData && (
          <div className="card">
            <h2>Contact Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Full Name</label>
                <span>{contactData.fullName || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Job Title</label>
                <span>{contactData.jobTitle || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Department</label>
                <span>{contactData.department || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Phone Number</label>
                <span>{contactData.phoneNumber || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>LinkedIn</label>
                <span>
                  {contactData.linkedInUrl !== 'N/A' ? (
                    <a href={contactData.linkedInUrl} target="_blank" rel="noopener noreferrer">
                      View Profile
                    </a>
                  ) : (
                    'N/A'
                  )}
                </span>
              </div>
              <div className="info-item">
                <label>Location</label>
                <span>
                  {contactData.location?.city || 'N/A'}, {contactData.location?.country || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        )}

        {companyData && (
          <div className="card">
            <h2>Company Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Company Name</label>
                <span>{companyData.companyName || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Website</label>
                <span>
                  {companyData.website !== 'N/A' ? (
                    <a href={companyData.website} target="_blank" rel="noopener noreferrer">
                      {companyData.website}
                    </a>
                  ) : (
                    'N/A'
                  )}
                </span>
              </div>
              <div className="info-item">
                <label>HQ Location</label>
                <span>
                  {companyData.hqLocation?.city || 'N/A'}, {companyData.hqLocation?.state || ''} {companyData.hqLocation?.country || 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <label>Industry Niche</label>
                <span>{companyData.industryNiche || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Employee Count</label>
                <span>{companyData.employeeCount || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Revenue Range</label>
                <span>{companyData.revenueRange || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Growth Rate (12m)</label>
                <span>{companyData.growthRate || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Funding Stage</label>
                <span>{companyData.fundingStage || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Active Job Openings</label>
                <span>{companyData.jobOpenings || 0}</span>
              </div>
            </div>

            {companyData.techStack && companyData.techStack.length > 0 && (
              <div className="info-item" style={{ marginTop: '20px' }}>
                <label>Tech Stack</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                  {companyData.techStack.map((tech, idx) => (
                    <span key={idx} style={{ 
                      background: '#e9ecef', 
                      padding: '4px 8px', 
                      borderRadius: '4px',
                      fontSize: '14px'
                    }}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {icpContacts.length > 0 && (
          <div className="card">
            <h2>ICP Contacts ({icpContacts.length})</h2>
            <div className="icp-contacts">
              {icpContacts.map((contact, idx) => (
                <div key={idx} className="icp-contact-card">
                  <h3>{contact.fullName}</h3>
                  <p><strong>Title:</strong> {contact.jobTitle}</p>
                  <p><strong>Email:</strong> {contact.email}</p>
                  <p><strong>Phone:</strong> {contact.phoneNumber}</p>
                  {contact.linkedInUrl !== 'N/A' && (
                    <a href={contact.linkedInUrl} target="_blank" rel="noopener noreferrer">
                      LinkedIn Profile
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {contactData && companyData && (
          <div className="card">
            <h2>Email Generation</h2>
            
            <div className="toggle-group">
              <label>Product:</label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              >
                <option value="Cloudfuxe Manage">Cloudfuxe Manage</option>
                <option value="Cloudfuxe Migrate">Cloudfuxe Migrate</option>
              </select>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleGenerateEmail}
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Generate Email'}
            </button>

            {generatedEmail && (
              <div style={{ marginTop: '20px' }}>
                <div className="input-group">
                  <label>Subject</label>
                  <input type="text" value={generatedEmail.subject} readOnly />
                </div>
                <div className="input-group">
                  <label>Email Body</label>
                  <textarea
                    value={generatedEmail.body}
                    readOnly
                    rows="10"
                    style={{ fontFamily: 'inherit' }}
                  />
                </div>
                <button
                  className="btn btn-success"
                  onClick={handleSendEmail}
                  disabled={loading}
                >
                  {loading ? 'Sending...' : 'Send Email'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
