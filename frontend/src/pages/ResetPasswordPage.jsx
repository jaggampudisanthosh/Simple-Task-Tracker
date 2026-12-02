import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CheckSquare, Lock } from 'lucide-react';
import { resetPasswordApi } from '../api/authApi';
import { getApiErrorMessage } from '../api/axiosClient';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token) {
      setError('This reset link is missing its token. Please request a new link.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await resetPasswordApi({ token, password });
      navigate('/login', { replace: true, state: { message: 'Password updated. Please sign in with your new password.' } });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to reset your password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-brand-panel">
        <div className="auth-brand-inner">
          <div className="brand-badge"><CheckSquare size={22} /><span>TaskFlow</span></div>
          <h1>A fresh start for your account.</h1>
          <p>Choose a new password to secure your TaskFlow account.</p>
          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <span className="highlight-dot" />
              <div><strong>One-time reset link</strong><span>For your security, this link expires after 15 minutes.</span></div>
            </div>
          </div>
        </div>
      </div>
      <div className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand"><CheckSquare size={22} /><span>TaskFlow</span></div>
          <div className="auth-header">
            <h2>Set a new password</h2>
            <p>Choose a password with at least 6 characters.</p>
          </div>
          {error && <div className="alert alert-error" role="alert"><AlertCircle size={18} /><span>{error}</span></div>}
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="password">New Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input id="password" type="password" autoComplete="new-password" placeholder="At least 6 characters"
                  value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }}
                  disabled={submitting} required />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input id="confirmPassword" type="password" autoComplete="new-password" placeholder="Re-enter new password"
                  value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setError(''); }}
                  disabled={submitting} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? <><span className="btn-spinner" />Updating...</> : <>Update password <ArrowRight size={18} /></>}
            </button>
          </form>
          <p className="auth-footer"><Link to="/login"><ArrowLeft size={14} style={{ verticalAlign: 'middle' }} /> Back to sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
