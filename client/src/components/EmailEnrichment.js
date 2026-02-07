import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './EmailEnrichment.css';

function EmailEnrichment() {
  const [email, setEmail] = useState('');
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [apolloConsent, setApolloConsent] = useState(false);
  const [polling, setPolling] = useState(false);

  // Debounce email validation
  useEffect(() => {
    if (!email) {
      setJobId(null);
      setJobStatus(null);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return;
    }

    const timer = setTimeout(() => {
      createJob();
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [email]);

  // Poll job status
  useEffect(() => {
    if (!jobId || !polling) return;

    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`/api/enrich/jobs/${jobId}`);
        setJobStatus(response.data);
        
        // Stop polling if all providers are completed or failed
        const allDone = ['apollo', 'openai', 'gemini'].every(provider => {
          const result = response.data.results?.find(r => r.provider === provider.toUpperCase()) ||
                        response.data.summaries?.find(s => s.provider === provider.toUpperCase());
          return result && ['COMPLETED', 'FAILED', 'PII_BLOCKED'].includes(result.status);
        });
        
        if (allDone) {
          setPolling(false);
        }
      } catch (err) {
        console.error('Poll error:', err);
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [jobId, polling]);

  const createJob = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.post('/api/enrich/jobs', { email });
      setJobId(response.data.jobId);
      setJobStatus(response.data);
      setPolling(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  const triggerApollo = async () => {
    if (!apolloConsent) {
      setError('You must consent to send email to Apollo');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await axios.post(`/api/enrich/jobs/${jobId}/apollo`, { consent: true });
      setPolling(true);
      setApolloConsent(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to trigger Apollo lookup');
    } finally {
      setLoading(false);
    }
  };

  const triggerLLM = async (provider) => {
    try {
      setLoading(true);
      setError('');
      await axios.post(`/api/enrich/jobs/${jobId}/llm`, { provider });
      setPolling(true);
    } catch (err) {
      setError(err.response?.data?.error || `Failed to trigger ${provider} summary`);
    } finally {
      setLoading(false);
    }
  };

  const getProviderStatus = (provider) => {
    if (!jobStatus) return 'NOT_STARTED';
    
    const result = jobStatus.results?.find(r => r.provider === provider);
    const summary = jobStatus.summaries?.find(s => s.provider === provider);
    
    return result?.status || summary?.status || 'NOT_STARTED';
  };

  const getProviderData = (provider) => {
    if (!jobStatus) return null;
    
    const result = jobStatus.results?.find(r => r.provider === provider);
    const summary = jobStatus.summaries?.find(s => s.provider === provider);
    
    return result || summary || null;
  };

  const statusColors = {
    NOT_STARTED: '#999',
    PENDING: '#007bff',
    COMPLETED: '#28a745',
    FAILED: '#dc3545',
    PII_BLOCKED: '#ffc107'
  };

  return (
    <div className="email-enrichment">
      <div className="card">
        <h2>Email Enrichment</h2>
        {error && <div className="error">{error}</div>}

        <div className="input-group">
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email address"
            disabled={loading}
          />
          <small>Job will be created automatically when email is valid</small>
        </div>

        {jobId && (
          <div className="job-info">
            <p><strong>Job ID:</strong> {jobId}</p>
            <p><strong>Status:</strong> {jobStatus?.status || 'Loading...'}</p>
          </div>
        )}

        {jobId && (
          <div className="provider-cards">
            {/* Apollo Card */}
            <div className="provider-card">
              <div className="provider-header">
                <h3>Apollo</h3>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: statusColors[getProviderStatus('APOLLO')] }}
                >
                  {getProviderStatus('APOLLO')}
                </span>
              </div>
              
              {getProviderStatus('APOLLO') === 'NOT_STARTED' && (
                <div className="provider-actions">
                  <label className="consent-checkbox">
                    <input
                      type="checkbox"
                      checked={apolloConsent}
                      onChange={(e) => setApolloConsent(e.target.checked)}
                    />
                    <span>I consent to send this email to Apollo</span>
                  </label>
                  <button
                    className="btn btn-primary"
                    onClick={triggerApollo}
                    disabled={!apolloConsent || loading}
                  >
                    Run Apollo Lookup
                  </button>
                </div>
              )}

              {getProviderStatus('APOLLO') === 'COMPLETED' && (
                <div className="provider-result">
                  <pre>{JSON.stringify(getProviderData('APOLLO')?.redactedJson, null, 2)}</pre>
                </div>
              )}

              {getProviderStatus('APOLLO') === 'FAILED' && (
                <div className="provider-error">
                  Error: {getProviderData('APOLLO')?.errorMessage}
                </div>
              )}
            </div>

            {/* OpenAI Card */}
            <div className="provider-card">
              <div className="provider-header">
                <h3>OpenAI Summary</h3>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: statusColors[getProviderStatus('OPENAI')] }}
                >
                  {getProviderStatus('OPENAI')}
                </span>
              </div>

              {getProviderStatus('OPENAI') === 'NOT_STARTED' && getProviderStatus('APOLLO') === 'COMPLETED' && (
                <button
                  className="btn btn-primary"
                  onClick={() => triggerLLM('openai')}
                  disabled={loading}
                >
                  Generate OpenAI Summary
                </button>
              )}

              {getProviderStatus('OPENAI') === 'COMPLETED' && (
                <div className="provider-result">
                  <p>{getProviderData('OPENAI')?.summaryText}</p>
                </div>
              )}

              {getProviderStatus('OPENAI') === 'PII_BLOCKED' && (
                <div className="provider-error">
                  Blocked: PII detected in payload
                </div>
              )}
            </div>

            {/* Gemini Card */}
            <div className="provider-card">
              <div className="provider-header">
                <h3>Gemini Summary</h3>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: statusColors[getProviderStatus('GEMINI')] }}
                >
                  {getProviderStatus('GEMINI')}
                </span>
              </div>

              {getProviderStatus('GEMINI') === 'NOT_STARTED' && getProviderStatus('APOLLO') === 'COMPLETED' && (
                <button
                  className="btn btn-primary"
                  onClick={() => triggerLLM('gemini')}
                  disabled={loading}
                >
                  Generate Gemini Summary
                </button>
              )}

              {getProviderStatus('GEMINI') === 'COMPLETED' && (
                <div className="provider-result">
                  <p>{getProviderData('GEMINI')?.summaryText}</p>
                </div>
              )}

              {getProviderStatus('GEMINI') === 'PII_BLOCKED' && (
                <div className="provider-error">
                  Blocked: PII detected in payload
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmailEnrichment;
