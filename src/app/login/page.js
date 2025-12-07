'use client';

import { useState } from 'react';
import TextField from '@mui/material/TextField';
import Link from 'next/link';
import '../styles/auth.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    try {
      const res = await fetch(
        `/api/login?email=${encodeURIComponent(email)}&pass=${encodeURIComponent(pass)}`
      );
      const data = await res.json();
      console.log('Login response:', data);

      if (data.data === 'valid') {
        if (data.account_type === 'manager') {
          window.location.href = '/manager';
        } else {
          window.location.href = '/customer';
        }
      } else {
        setMessage('Invalid email or password');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error contacting server');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        {/* main white card */}
        <div className="auth-card">
          {/* McDonald's logo from /public/images/logo.png */}
          <img
            src="/images/logo.png"
            alt="McDonald's logo"
            className="auth-logo-img"
          />

          <div className="auth-brand">McDonald&apos;s</div>
          <div className="auth-subtitle">Sign into your account</div>

          <div className="auth-section-label">Use your email and password</div>

          <form onSubmit={handleSubmit}>
            <div className="auth-field-group">
              <TextField
                label="Email"
                variant="outlined"
                size="small"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <TextField
                label="Password"
                type="password"
                variant="outlined"
                size="small"
                fullWidth
                required
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
            </div>

            {message && <div className="auth-error">{message}</div>}

            <button className="auth-primary-btn" type="submit">
              Sign In
            </button>
          </form>
        </div>

        {/* footer card */}
        <div className="auth-footer-card">
          <div className="auth-footer-title">New to McDonald&apos;s?</div>
          <div className="auth-footer-text">
            Create an account to enjoy exclusive offers and rewards.
          </div>

          <Link href="/register">
            <button className="auth-secondary-btn">Create Account</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
