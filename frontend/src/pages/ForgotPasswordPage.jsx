import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CheckSquare, Mail } from 'lucide-react';
import { requestPasswordResetApi } from '../api/authApi';
import { getApiErrorMessage } from '../api/axiosClient';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await requestPasswordResetApi(email.trim());
      setSent(true);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to request a password reset.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-brand-panel">
        <div className="auth-brand-inner">
          <div className="brand-badge"><CheckSquare size={22} /><span>TaskFlow</span></div>
          <h1>Get back to what matters.</h1>
          <p>Reset your password securely and return to organizing your work.</p>
          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <span className="highlight-dot" />
              <div><strong>Secure reset link</strong><span>Each link is unique, expires in 15 minutes, and can only be used once.</span></div>
            </div>
          </div>
        </div>
      </div>
      <div className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand"><CheckSquare size={22} /><span>TaskFlow</span></div>
          <div className="auth-header">
            <h2>Forgot password?</h2>
            <p>Enter the email address linked to your TaskFlow account.</p>
          </div>
          {error && <div className="alert alert-error" role="alert"><AlertCircle size={18} /><span>{error}</span></div>}
          {sent ? (
            <div className="auth-message" role="status">
              If an account exists for that email, a password reset link will be sent. Check your inbox and spam folder.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input id="email" type="email" autoComplete="email" placeholder="you@example.com"
                    value={email} onChange={(event) => { setEmail(event.target.value); setError(''); }}
                    disabled={submitting} required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? <><span className="btn-spinner" />Sending...</> : <>Send reset link <ArrowRight size={18} /></>}
              </button>
            </form>
          )}
          <p className="auth-footer"><Link to="/login"><ArrowLeft size={14} style={{ verticalAlign: 'middle' }} /> Back to sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
