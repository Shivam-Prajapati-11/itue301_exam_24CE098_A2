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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await registerCustomer({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim()
        });
        setSuccessMsg('Registration successful. You can now sign in.');
        setMode('login');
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
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>{mode === 'login' ? 'SwiftParcel Login' : 'Create Customer Account'}</h1>
        <p className="subtitle">
          {mode === 'login'
            ? 'Sign in to book and track courier parcels.'
            : 'Register a customer account to start booking parcels.'}
        </p>

        {token && (
          <p className="info-banner">
            You are currently signed in. Signing in again will replace the active session.
          </p>
        )}

        {error && <p className="error-text">{error}</p>}
        {successMsg && <p className="info-banner">{successMsg}</p>}

        <form onSubmit={handleSubmit} className="form-stack">
          {mode === 'register' && (
            <>
              <label className="form-field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </label>

              <label className="form-field">
                <span>Phone</span>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                />
              </label>
            </>
          )}

          <label className="form-field">
            <span>Email</span>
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
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Register'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? (
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
            >
              New customer? Create an account
            </button>
          ) : (
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
            >
              Already registered? Sign in
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
