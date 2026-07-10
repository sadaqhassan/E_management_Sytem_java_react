import React, { useState } from 'react';
import { customerService } from '../services/api';
import { Ticket, UserPlus, LogIn, Mail, User, Phone, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (val) => {
    return val.includes('@') && val.includes('.');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email format (e.g. name@example.com).');
      return;
    }

    setLoading(true);
    try {
      const customer = await customerService.login(email);
      setSuccess(`Welcome back, ${customer.fullName}!`);
      setTimeout(() => {
        onLogin(customer);
      }, 1000);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError('This email is not registered yet. Fill out the registration details below to create an account!');
        setIsRegistering(true);
      } else {
        setError(err.response?.data?.message || 'Server error occurred during login. Make sure the backend API is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName.trim() || !email.trim()) {
      setError('Full Name and Email are required.');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email format.');
      return;
    }

    setLoading(true);
    try {
      const newCustomer = await customerService.create({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null
      });
      setSuccess('Account created successfully! Logging you in...');
      setTimeout(() => {
        onLogin(newCustomer);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card glass-panel">
        <div className="login-header">
          <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(124,58,237,0.1)', borderRadius: '16px', color: '#a855f7', marginBottom: '1rem' }}>
            <Ticket size={36} />
          </div>
          <h1>EventFlow</h1>
          <p className="page-subtitle">
            {isRegistering ? 'Register a customer account' : 'Enter your email to access tickets & reports'}
          </p>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ fontSize: '0.9rem', padding: '0.75rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success" style={{ fontSize: '0.9rem', padding: '0.75rem' }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{success}</span>
          </div>
        )}

        {!isRegistering ? (
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email-input">Customer Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#6b7280' }} />
                <input
                  id="email-input"
                  type="text"
                  placeholder="alice.smith@example.com"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
            
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={loading}
            >
              <LogIn size={18} />
              {loading ? 'Verifying...' : 'Sign In'}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#9ca3af' }}>
              First time?{' '}
              <button
                type="button"
                onClick={() => setIsRegistering(true)}
                style={{ background: 'none', border: 'none', color: '#a855f7', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
              >
                Register here
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email-input">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#6b7280' }} />
                <input
                  id="reg-email-input"
                  type="text"
                  placeholder="name@example.com"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="name-input">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#6b7280' }} />
                <input
                  id="name-input"
                  type="text"
                  placeholder="Alice Smith"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone-input">Phone Number (Optional)</label>
              <div style={{ position: 'relative' }}>
                <Phone size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#6b7280' }} />
                <input
                  id="phone-input"
                  type="text"
                  placeholder="555-0101"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={loading}
            >
              <UserPlus size={18} />
              {loading ? 'Creating...' : 'Register & Log In'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#9ca3af' }}>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => setIsRegistering(false)}
                style={{ background: 'none', border: 'none', color: '#a855f7', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
              >
                Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
