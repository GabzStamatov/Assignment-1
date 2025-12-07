'use client';

import '../styles/auth.css';
import { useState } from 'react';
import TextField from '@mui/material/TextField';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [email2, setEmail2] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [tel, setTel] = useState('');
  const [addr, setAddr] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (email !== email2) {
      setMessage('Emails do not match');
      return;
    }
    if (pass !== pass2) {
      setMessage('Passwords do not match');
      return;
    }

    try {
      const res = await fetch(
        `/api/register?email=${encodeURIComponent(
          email
        )}&pass=${encodeURIComponent(pass)}&tel=${encodeURIComponent(
          tel
        )}&addr=${encodeURIComponent(addr)}`
      );

      const data = await res.json();

      if (data.data === 'registered') {
        alert('Registered! You can now log in.');
        window.location.href = '/login';
      } else if (data.data === 'exists') {
        setMessage('An account already exists for this email');
      } else {
        setMessage('Error registering account');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error contacting server');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        {/* main card */}
        <div className="auth-card">
          <img
            src="/images/logo.png"
            alt="McDonald's logo"
            className="auth-logo-img"
          />

          <div className="auth-brand">McDonald&apos;s</div>
          <div className="auth-subtitle">Register into your account</div>

          <form onSubmit={handleSubmit}>
            <div className="auth-field-group">
              <TextField
                margin="normal"
                fullWidth
                required
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <TextField
                margin="normal"
                fullWidth
                required
                label="Confirm Email"
                value={email2}
                onChange={(e) => setEmail2(e.target.value)}
              />

              <TextField
                margin="normal"
                fullWidth
                required
                label="Password"
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />

              <TextField
                margin="normal"
                fullWidth
                required
                label="Confirm Password"
                type="password"
                value={pass2}
                onChange={(e) => setPass2(e.target.value)}
              />

              <TextField
                margin="normal"
                fullWidth
                label="Telephone"
                value={tel}
                onChange={(e) => setTel(e.target.value)}
              />

              <TextField
                margin="normal"
                fullWidth
                label="Address"
                value={addr}
                onChange={(e) => setAddr(e.target.value)}
              />
            </div>

            {message && <div className="auth-error">{message}</div>}

            <button className="auth-primary-btn" type="submit">
              Sign Up
            </button>
          </form>
        </div>

        {/* footer card */}
        <div className="auth-footer-card">
          <div className="auth-footer-title">Already have an account?</div>
          <div className="auth-footer-text">
            Login to continue ordering your favourites.
          </div>

          <Link href="/login">
            <button className="auth-secondary-btn">Back to Login</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
