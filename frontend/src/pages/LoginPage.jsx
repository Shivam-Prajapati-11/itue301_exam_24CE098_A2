import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginCustomer, registerCustomer } from '../services/api';

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (mode === 'register' && phone.trim() && !/^\d{10}$/.test(phone.trim())) {
      setError('Phone number must be 10 digits.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (mode === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'register') {
        await registerCustomer({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim()
        });
        setSuccessMsg('Account created successfully. Please sign in below.');
        setMode('login');
        setPassword('');
      } else {
        const data = await loginCustomer({
          email: email.trim(),
          password
        });
        const userRole = data.customer?.role || data.role || 'customer';
        login({
          customer: data.customer,
          token: data.token,
          role: userRole
        });
        navigate(userRole === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        <h1 className="card-title">
          {mode === 'login' ? 'Welcome back' : 'Create Customer Account'}
        </h1>
        <p className="subtitle">
          {mode === 'login'
            ? 'Sign in to book and track your courier parcels.'
            : 'Register as a customer to start booking shipments.'}
        </p>

        {token && (
          <div className="alert alert-info">
            You are currently signed in. Signing in again will switch your active session.
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="alert alert-success" role="status">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {mode === 'register' && (
            <>
              <label className="form-field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </label>

              <label className="form-field">
                <span>Phone Number (optional)</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                />
              </label>
            </>
          )}

          <label className="form-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? (
              <span className="btn-loading">
                <span className="spinner" aria-hidden="true" />
                Please wait...
              </span>
            ) : mode === 'login' ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
