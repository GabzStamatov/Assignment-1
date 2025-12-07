'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import FastfoodIcon from '@mui/icons-material/Fastfood';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PersonIcon from '@mui/icons-material/Person';

import '../styles/nav.css';
import '../styles/checkout.css';

export default function CheckoutPage() {
  const [cart, setCart] = useState(null);
  const [message, setMessage] = useState('');
  const [order, setOrder] = useState(null); // when filled, show confirmation screen

  // load cart items
  useEffect(() => {
    async function loadCart() {
      try {
        const res = await fetch('/api/view_cart');
        const data = await res.json();
        setCart(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setMessage('Error loading cart');
      }
    }

    loadCart();
  }, []);

  const getTotal = () => {
    if (!cart) return 0;
    return cart.reduce((sum, item) => {
      const priceNum = Number(item.price);
      const qty = item.quantity ?? 1;
      if (isNaN(priceNum)) return sum;
      return sum + priceNum * qty;
    }, 0);
  };

  // call checkout API
  const handleCheckout = async () => {
    try {
      const res = await fetch('/api/checkout', { method: 'POST' });
      const data = await res.json();

      if (data.data === 'success') {
        setOrder(data); // show confirmation
      } else {
        setMessage('Error placing order');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error placing order');
    }
  };

  if (!cart) return <p>Loading...</p>;

  const total = getTotal();

  return (
    <div className="checkout-page">
      {/* TOP NAV (same as other pages) */}
      <header className="cust-header">
        <div className="cust-header-left">
          <div className="cust-logo-pill" />
          <div className="cust-brand-text">McDonald&apos;s</div>
        </div>
        <div className="cust-header-right">
          <div className="cust-account-icon">
            <ShoppingCartIcon fontSize="small" />
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="checkout-main">
        <Container maxWidth="md">
          <Box>
            {/* If order placed: confirmation screen */}
            {order ? (
              <>
                {/* green banner */}
                <div className="chk-banner">
                  <div className="chk-banner-title">Order Confirmed!</div>
                  <div>Your order has been placed successfully.</div>
                </div>

                {/* order detail card */}
                <div className="chk-card chk-order-card">
                  <div className="chk-order-header">
                    Order #{order.orderId}
                  </div>

                  {order.items.map((item) => {
                    // normalize image path
                    const imgSrc =
                      item.image &&
                      (item.image.startsWith('/')
                        ? item.image
                        : `/images/${item.image}`);

                    return (
                      <div key={item._id} className="chk-item-row">
                        <div className="chk-item-left">
                          <div className="chk-item-img">
                            {imgSrc ? (
                              <img src={imgSrc} alt={item.name} />
                            ) : (
                              'image'
                            )}
                          </div>
                          <div className="chk-item-name">{item.name}</div>
                        </div>

                        <div className="chk-item-right">
                          <div>
                            €
                            {(
                              Number(item.price) * (item.quantity ?? 1)
                            ).toFixed(2)}
                          </div>
                          <div>Qty: {item.quantity ?? 1}</div>
                        </div>
                      </div>
                    );
                  })}

                  <div className="chk-confirm-total">
                    <span>Total</span>
                    <span>€{order.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Customer info card */}
                <div className="chk-card chk-customer-card">
                  <div className="chk-customer-title">
                    Customer Information
                  </div>
                  <div className="chk-customer-row">
                    <span>Order Placed</span>
                    <span>
                      {new Date(order.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="chk-customer-row">
                    <span>Email</span>
                    <span>{order.email}</span>
                  </div>
                </div>

                <Button
                  variant="contained"
                  className="chk-back-btn"
                  onClick={() => (window.location.href = '/customer')}
                >
                  Back to Home
                </Button>
              </>
            ) : (
              /* Normal checkout screen (before placing order) */
              <>
                <div className="chk-title">Checkout</div>

                {cart.length === 0 && <p>Your cart is empty.</p>}

                {cart.length > 0 && (
                  <div className="chk-card">
                    <div className="chk-items-list">
                      {cart.map((item) => (
                        <div key={item._id} className="chk-review-row">
                          <span>
                            {item.name} x {item.quantity ?? 1}
                          </span>
                          <span>
                            €
                            {(
                              Number(item.price) * (item.quantity ?? 1)
                            ).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="chk-total-row">
                      <span>Total</span>
                      <span>€{total.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {cart.length > 0 && (
                  <Button
                    variant="contained"
                    className="chk-placeorder-btn"
                    onClick={handleCheckout}
                  >
                    Place Order
                  </Button>
                )}

                {message && <p className="chk-message">{message}</p>}
              </>
            )}
          </Box>
        </Container>
      </main>

      {/* BOTTOM NAV – Menu / Cart / Account always visible */}
      <nav className="cust-bottom-nav">
        <button
          type="button"
          className="cust-bottom-nav-item"
          onClick={() => (window.location.href = '/customer')}
        >
          <FastfoodIcon className="cust-bottom-nav-icon" />
          <span>Menu</span>
        </button>

        <button
          type="button"
          className="cust-bottom-nav-item cust-bottom-nav-item--active"
          onClick={() => (window.location.href = '/view_cart')}
        >
          <ShoppingCartIcon className="cust-bottom-nav-icon" />
          <span>Cart</span>
        </button>

        <button
          type="button"
          className="cust-bottom-nav-item"
          onClick={() => (window.location.href = '/login')}
        >
          <PersonIcon className="cust-bottom-nav-icon" />
          <span>Account</span>
        </button>
      </nav>
    </div>
  );
}
