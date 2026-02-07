import React, { useState } from 'react';
import axios from 'axios';
import './ApolloTest.css';

function ApolloTest() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState(null);

  const checkStatus = async () => {
    try {
      const response = await axios.get('/api/apollo/status');
      setStatus(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to check status');
    }
  };

  const testConnection = async () => {
    if (!email) {
      setError('Please enter an email address');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post('/api/apollo/test', { email });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Test failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apollo-test">
      <div className="card">
        <h2>Apollo API Connection Test</h2>
        
        <div className="status-section">
          <button className="btn btn-secondary" onClick={checkStatus}>
            Check API Key Status
          </button>
          {status && (
            <div className={`status-info ${status.configured ? 'success' : 'warning'}`}>
              <p><strong>Status:</strong> {status.configured ? '✓ Configured' : '✗ Not Configured'}</p>
              <p><strong>Source:</strong> {status.source || 'N/A'}</p>
              <p>{status.message}</p>
            </div>
          )}
        </div>

        <div className="input-group">
          <label>Test Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email to test Apollo connection"
          />
          <small>This will test if Apollo API is working with your API key</small>
        </div>

        <button
          className="btn btn-primary"
          onClick={testConnection}
          disabled={loading || !email}
        >
          {loading ? 'Testing...' : 'Test Apollo Connection'}
        </button>

        {error && <div className="error">{error}</div>}

        {result && (
          <div className="test-result">
            <h3>Test Results</h3>
            <div className={`result-status ${result.success ? 'success' : 'error'}`}>
              {result.success ? '✓' : '✗'} {result.message}
            </div>
            {result.testResult && (
              <div className="result-details">
                <p><strong>Email Verified:</strong> {result.testResult.verified ? 'Yes' : 'No'}</p>
                {result.testResult.person && (
                  <div>
                    <p><strong>Found Person:</strong></p>
                    <pre>{JSON.stringify(result.testResult.person, null, 2)}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="setup-instructions">
          <h3>Setup Instructions</h3>
          <ol>
            <li>Get your Apollo API key from <a href="https://www.apollo.io/" target="_blank" rel="noopener noreferrer">apollo.io</a></li>
            <li>Go to <strong>Admin Panel → API Keys</strong> tab</li>
            <li>Select <strong>"Apollo API Key"</strong> from dropdown</li>
            <li>Enter your API key</li>
            <li>Click <strong>"Save API Key"</strong></li>
            <li>Test the connection using the form above</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default ApolloTest;
