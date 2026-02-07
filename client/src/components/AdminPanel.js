import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import EmailEnrichment from './EmailEnrichment';
import ApolloTest from './ApolloTest';
import './AdminPanel.css';

function AdminPanel() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('icp');
  const [icpConfig, setIcpConfig] = useState({ jobTitles: [] });
  const [newJobTitle, setNewJobTitle] = useState('');
  const [products, setProducts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Product form state
  const [productForm, setProductForm] = useState({
    name: '',
    displayName: '',
    description: '',
    features: '',
    useCases: ''
  });

  // Template form state
  const [templateForm, setTemplateForm] = useState({
    productName: 'Cloudfuxe Manage',
    subject: '',
    body: ''
  });

  // API Key form state
  const [apiKeyForm, setApiKeyForm] = useState({
    keyName: '',
    displayName: '',
    keyValue: '',
    description: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load ICP config
      const icpResponse = await axios.get('/api/icp/config');
      setIcpConfig(icpResponse.data);

      // Load products
      const productsResponse = await axios.get('/api/admin/products');
      setProducts(productsResponse.data);

      // Load templates
      const templatesResponse = await axios.get('/api/admin/templates');
      setTemplates(templatesResponse.data);

      // Load API keys
      const apiKeysResponse = await axios.get('/api/api-keys');
      setApiKeys(apiKeysResponse.data);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleAddJobTitle = () => {
    if (newJobTitle.trim()) {
      setIcpConfig({
        ...icpConfig,
        jobTitles: [...icpConfig.jobTitles, newJobTitle.trim()]
      });
      setNewJobTitle('');
    }
  };

  const handleRemoveJobTitle = (index) => {
    setIcpConfig({
      ...icpConfig,
      jobTitles: icpConfig.jobTitles.filter((_, i) => i !== index)
    });
  };

  const handleSaveICP = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.put('/api/icp/config', {
        jobTitles: icpConfig.jobTitles
      });
      setSuccess('ICP configuration saved successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save ICP configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const productData = {
        ...productForm,
        features: productForm.features.split('\n').filter(f => f.trim()),
        useCases: productForm.useCases.split('\n').filter(u => u.trim())
      };

      await axios.post('/api/admin/products', productData);
      setSuccess('Product saved successfully!');
      setProductForm({
        name: '',
        displayName: '',
        description: '',
        features: '',
        useCases: ''
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.post('/api/admin/templates', templateForm);
      setSuccess('Email template saved successfully!');
      setTemplateForm({
        productName: 'Cloudfuxe Manage',
        subject: '',
        body: ''
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save template');
    } finally {
      setLoading(false);
    }
  };

  const handleEditApiKey = async (keyName) => {
    try {
      const response = await axios.get(`/api/api-keys/${keyName}`);
      setApiKeyForm({
        keyName: response.data.keyName,
        displayName: response.data.displayName,
        keyValue: response.data.keyValue || '',
        description: response.data.description || ''
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load API key');
    }
  };

  const handleSaveApiKey = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.post('/api/api-keys', apiKeyForm);
      setSuccess('API key saved successfully!');
      setApiKeyForm({
        keyName: '',
        displayName: '',
        keyValue: '',
        description: ''
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save API key');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteApiKey = async (id) => {
    if (!window.confirm('Are you sure you want to delete this API key?')) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.delete(`/api/api-keys/${id}`);
      setSuccess('API key deleted successfully!');
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete API key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="header">
        <div className="header-content">
          <h1>Admin Panel</h1>
          <div className="nav-links">
            <a href="/dashboard" onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}>
              Dashboard
            </a>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="admin-tabs">
          <button
            className={`tab-btn ${activeTab === 'icp' ? 'active' : ''}`}
            onClick={() => setActiveTab('icp')}
          >
            ICP Configuration
          </button>
          <button
            className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button
            className={`tab-btn ${activeTab === 'templates' ? 'active' : ''}`}
            onClick={() => setActiveTab('templates')}
          >
            Email Templates
          </button>
          <button
            className={`tab-btn ${activeTab === 'api-keys' ? 'active' : ''}`}
            onClick={() => setActiveTab('api-keys')}
          >
            API Keys
          </button>
          <button
            className={`tab-btn ${activeTab === 'enrichment' ? 'active' : ''}`}
            onClick={() => setActiveTab('enrichment')}
          >
            Email Enrichment
          </button>
          <button
            className={`tab-btn ${activeTab === 'apollo-test' ? 'active' : ''}`}
            onClick={() => setActiveTab('apollo-test')}
          >
            Apollo Test
          </button>
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        {activeTab === 'icp' && (
          <div className="card">
            <h2>ICP (Ideal Customer Profile) Configuration</h2>
            <p>Define job titles that match your ideal customer profile. These will be used to find relevant contacts in companies.</p>
            
            <div className="input-group">
              <label>Add Job Title</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  placeholder="e.g., IT Manager, CIO"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddJobTitle()}
                />
                <button className="btn btn-primary" onClick={handleAddJobTitle}>
                  Add
                </button>
              </div>
            </div>

            <div className="job-titles-list">
              <h3>Current Job Titles ({icpConfig.jobTitles?.length || 0})</h3>
              {icpConfig.jobTitles?.map((title, index) => (
                <div key={index} className="job-title-item">
                  <span>{title}</span>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleRemoveJobTitle(index)}
                    style={{ padding: '4px 12px', fontSize: '14px' }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <button
              className="btn btn-success"
              onClick={handleSaveICP}
              disabled={loading || !icpConfig.jobTitles?.length}
            >
              {loading ? 'Saving...' : 'Save ICP Configuration'}
            </button>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="card">
            <h2>Product Management</h2>
            <form onSubmit={handleSaveProduct}>
              <div className="input-group">
                <label>Product Name (Internal)</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g., Cloudfuxe Manage"
                  required
                />
              </div>
              <div className="input-group">
                <label>Display Name</label>
                <input
                  type="text"
                  value={productForm.displayName}
                  onChange={(e) => setProductForm({ ...productForm, displayName: e.target.value })}
                  placeholder="e.g., Cloudfuxe Manage"
                  required
                />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  rows="4"
                  required
                />
              </div>
              <div className="input-group">
                <label>Features (one per line)</label>
                <textarea
                  value={productForm.features}
                  onChange={(e) => setProductForm({ ...productForm, features: e.target.value })}
                  rows="6"
                  placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                />
              </div>
              <div className="input-group">
                <label>Use Cases (one per line)</label>
                <textarea
                  value={productForm.useCases}
                  onChange={(e) => setProductForm({ ...productForm, useCases: e.target.value })}
                  rows="6"
                  placeholder="Use case 1&#10;Use case 2&#10;Use case 3"
                />
              </div>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? 'Saving...' : 'Save Product'}
              </button>
            </form>

            <div style={{ marginTop: '40px' }}>
              <h3>Existing Products</h3>
              {products.map((product, idx) => (
                <div key={idx} className="product-item">
                  <h4>{product.displayName}</h4>
                  <p>{product.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="card">
            <h2>Email Template Management</h2>
            <p>Use variables like {'{{contact.name}}'}, {'{{contact.title}}'}, {'{{company.name}}'}, {'{{product.name}}'}, etc.</p>
            
            <form onSubmit={handleSaveTemplate}>
              <div className="input-group">
                <label>Product</label>
                <select
                  value={templateForm.productName}
                  onChange={(e) => setTemplateForm({ ...templateForm, productName: e.target.value })}
                  required
                >
                  <option value="Cloudfuxe Manage">Cloudfuxe Manage</option>
                  <option value="Cloudfuxe Migrate">Cloudfuxe Migrate</option>
                </select>
              </div>
              <div className="input-group">
                <label>Email Subject</label>
                <input
                  type="text"
                  value={templateForm.subject}
                  onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
                  placeholder="e.g., Helping {{contact.name}} with {{company.name}}"
                  required
                />
              </div>
              <div className="input-group">
                <label>Email Body</label>
                <textarea
                  value={templateForm.body}
                  onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })}
                  rows="15"
                  placeholder="Hi {{contact.name}},&#10;&#10;I noticed you're the {{contact.title}} at {{company.name}}..."
                  required
                />
              </div>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? 'Saving...' : 'Save Template'}
              </button>
            </form>

            <div style={{ marginTop: '40px' }}>
              <h3>Available Variables</h3>
              <div className="variables-list">
                <div><strong>Contact:</strong> {'{{contact.name}}'}, {'{{contact.title}}'}, {'{{contact.company}}'}</div>
                <div><strong>Company:</strong> {'{{company.name}}'}, {'{{company.industry}}'}, {'{{company.location}}'}</div>
                <div><strong>Product:</strong> {'{{product.name}}'}, {'{{product.description}}'}, {'{{product.features}}'}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'api-keys' && (
          <div className="card">
            <h2>API Keys Management</h2>
            <p>Configure API keys for external services like Apollo, SendGrid, etc.</p>
            
            <form onSubmit={handleSaveApiKey}>
              <div className="input-group">
                <label>Key Name (Internal ID)</label>
                <select
                  value={apiKeyForm.keyName}
                  onChange={(e) => {
                    const keyName = e.target.value;
                    setApiKeyForm({ ...apiKeyForm, keyName });
                    if (keyName) {
                      handleEditApiKey(keyName);
                    } else {
                      setApiKeyForm({
                        keyName: '',
                        displayName: '',
                        keyValue: '',
                        description: ''
                      });
                    }
                  }}
                >
                  <option value="">-- Select or Create New --</option>
                  <option value="APOLLO_API_KEY">Apollo API Key</option>
                  <option value="SENDGRID_API_KEY">SendGrid API Key</option>
                  <option value="FROM_EMAIL">From Email Address</option>
                </select>
              </div>
              <div className="input-group">
                <label>Display Name</label>
                <input
                  type="text"
                  value={apiKeyForm.displayName}
                  onChange={(e) => setApiKeyForm({ ...apiKeyForm, displayName: e.target.value })}
                  placeholder="e.g., Apollo API Key"
                  required
                />
              </div>
              <div className="input-group">
                <label>API Key Value</label>
                <input
                  type="password"
                  value={apiKeyForm.keyValue}
                  onChange={(e) => setApiKeyForm({ ...apiKeyForm, keyValue: e.target.value })}
                  placeholder="Enter your API key"
                  required
                />
              </div>
              <div className="input-group">
                <label>Description (Optional)</label>
                <textarea
                  value={apiKeyForm.description}
                  onChange={(e) => setApiKeyForm({ ...apiKeyForm, description: e.target.value })}
                  rows="3"
                  placeholder="Description of what this API key is used for"
                />
              </div>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? 'Saving...' : 'Save API Key'}
              </button>
            </form>

            <div style={{ marginTop: '40px' }}>
              <h3>Configured API Keys</h3>
              {apiKeys.length === 0 ? (
                <p>No API keys configured yet.</p>
              ) : (
                <div className="api-keys-list">
                  {apiKeys.map((key) => (
                    <div key={key.id} className="api-key-item">
                      <div>
                        <h4>{key.displayName}</h4>
                        <p style={{ color: '#666', fontSize: '14px', margin: '4px 0' }}>
                          {key.description || 'No description'}
                        </p>
                        <p style={{ color: '#999', fontSize: '12px' }}>
                          Key: {key.keyName} | Status: {key.hasValue ? '✓ Configured' : '✗ Not Set'}
                        </p>
                      </div>
                      <div>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleEditApiKey(key.keyName)}
                          style={{ marginRight: '8px' }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleDeleteApiKey(key.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'enrichment' && (
          <EmailEnrichment />
        )}

        {activeTab === 'apollo-test' && (
          <ApolloTest />
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
