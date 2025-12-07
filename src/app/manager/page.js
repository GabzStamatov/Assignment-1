'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

import '../styles/nav.css';
import '../styles/customer.css';

export default function ManagerPage() {
  const [orders, setOrders] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetch('/api/getOrders');

        let data;
        try {
          data = await res.json();
        } catch (e) {
          console.error('JSON parse error:', e);
          setMessage('Error reading server response');
          setOrders([]);
          return;
        }

        if (res.status === 403) {
          setMessage('You must be a manager to view this page.');
          setOrders([]);
          return;
        }

        if (!res.ok) {
          setMessage('Error loading orders');
          setOrders([]);
          return;
        }

        setOrders(data);
      } catch (err) {
        console.error(err);
        setMessage('Error loading orders');
        setOrders([]);
      }
    }

    loadOrders();
  }, []);

  if (!orders) {
    return <p>Loading orders...</p>;
  }

  // Stats: total orders + total revenue
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => {
    const t = Number(order.total);
    if (isNaN(t)) return sum;
    return sum + t;
  }, 0);

  const formatMoney = (value) => `€${Number(value || 0).toFixed(2)}`;

  return (
    <div className="customer-page">
      {/* TOP NAV (simple red bar with logo + account icon) */}
      <header className="cust-header">
        <div className="cust-header-left">
          <div className="cust-logo-pill" />
          <div className="cust-brand-text">McDonald&apos;s</div>
        </div>

        <div className="cust-header-right">
          <div
            className="cust-account-icon"
            onClick={async () => {
              await fetch('/api/logout');
              window.location.href = '/login';
            }}
            style={{ cursor: 'pointer' }}
          >
            <AccountCircleIcon style={{ fontSize: 20 }} />
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="customer-main">
        <Container maxWidth="md">
          <Box>
            <h1>Manager Dashboard</h1>

            {/* Logout button (kept for convenience) */}
            <Button
              variant="contained"
              onClick={async () => {
                await fetch('/api/logout');
                window.location.href = '/login';
              }}
              style={{ marginBottom: '20px' }}
            >
              Logout
            </Button>

            {message && <p style={{ color: 'red' }}>{message}</p>}

            {/* Stats summary box */}
            <Box
              style={{
                border: '1px solid #ccc',
                padding: '10px',
                marginBottom: '20px',
                borderRadius: '8px',
                backgroundColor: '#f9f9f9',
              }}
            >
              <h2>Order Statistics</h2>
              <p>
                <strong>Total orders:</strong> {totalOrders}
              </p>
              <p>
                <strong>Total revenue:</strong> {formatMoney(totalRevenue)}
              </p>
            </Box>

            {orders.length === 0 && !message && <p>No orders yet.</p>}

            {orders.map((order) => (
              <div
                key={order._id}
                style={{
                  border: '1px solid #ccc',
                  padding: '10px',
                  marginBottom: '10px',
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                }}
              >
                <p>
                  <strong>Order ID:</strong> {order._id}
                </p>
                <p>
                  <strong>Customer:</strong> {order.username || order.email}
                </p>
                <p>
                  <strong>Time:</strong>{' '}
                  {order.createdAt || order.time || 'N/A'}
                </p>

                {order.items && Array.isArray(order.items) && (
                  <div>
                    <p>
                      <strong>Items:</strong>
                    </p>
                    <ul>
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          {item.name} - {item.price}
                          {item.quantity ? ` x${item.quantity}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {order.total && (
                  <p>
                    <strong>Total:</strong> {formatMoney(order.total)}
                  </p>
                )}
              </div>
            ))}
          </Box>
        </Container>
      </main>
    </div>
  );
}
