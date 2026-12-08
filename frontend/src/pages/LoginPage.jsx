import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('customer@swiftparcel.in');
  const [password, setPassword] = useState('password123');
  const [demoRole, setDemoRole] = useState('customer');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    setError('');
    login({
      customer: {
        id: 'demo-user-1',
        name: demoRole === 'agent' ? 'Demo Agent' : 'Demo Customer',
        email: email.trim(),
        role: demoRole
      },
      token: 'demo-jwt-token',
      role: demoRole
    });

    navigate(demoRole === 'agent' ? '/agent' : '/my-parcels');
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>SwiftParcel Login</h1>
        <p className="subtitle">Sign in to book and track courier parcels.</p>

        {token && (
          <p className="info-banner">
            You are currently signed in. Submitting will switch your session.
          </p>
        )}

        {error && <p className="error-text">{error}</p>}

        <form onSubmit={handleSubmit} className="form-stack">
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

          <label className="form-field">
            <span>Demo Role (Task 1 UI Verification)</span>
            <select value={demoRole} onChange={(e) => setDemoRole(e.target.value)}>
              <option value="customer">customer</option>
              <option value="agent">agent</option>
            </select>
          </label>

          <button type="submit" className="btn btn-primary">
            Sign In
          </button>
        </form>
      </div>
    </section>
  );
}
