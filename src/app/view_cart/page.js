'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';

import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import PersonIcon from '@mui/icons-material/Person';

import '../styles/nav.css';
import '../styles/view_cart.css';

export default function ViewCartPage() {
  const [items, setItems] = useState(null);
  const [message, setMessage] = useState('');

  // load cart items
  useEffect(() => {
    async function loadCart() {
      try {
        const res = await fetch('/api/view_cart');
        const data = await res.json();
        if (Array.isArray(data)) {
          setItems(data);
        } else {
          setItems([]);
        }
      } catch (err) {
        console.error(err);
        setMessage('Error loading cart');
      }
    }

    loadCart();
  }, []);

  const getTotal = () => {
    if (!items) return 0;
    return items.reduce((sum, item) => {
      const priceNum = Number(item.price); // price is stored as string
      const qty = item.quantity ?? 1;
      if (isNaN(priceNum)) return sum;
      return sum + priceNum * qty;
    }, 0);
  };

  // call updateCartQuantity API
  const updateQuantity = async (name, newQty) => {
    try {
      const res = await fetch('/api/updateCartQuantity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, quantity: newQty }),
      });
      const data = await res.json();

      if (data.data === 'updated' || data.data === 'removed') {
        setItems((prev) =>
          prev
            .map((item) =>
              item.name === name ? { ...item, quantity: newQty } : item
            )
            .filter((item) => (item.quantity ?? 1) > 0)
        );
      } else {
        setMessage('Could not update quantity');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error updating quantity');
    }
  };

  // handlers for buttons
  const handleIncrease = (item) => {
    const current = item.quantity ?? 1;
    updateQuantity(item.name, current + 1);
  };

  const handleDecrease = (item) => {
    const current = item.quantity ?? 1;
    const next = current - 1;
    updateQuantity(item.name, next);
  };

  const handleRemove = (item) => {
    updateQuantity(item.name, 0);
  };

  if (!items) return <p>Loading cart...</p>;

  const subtotal = getTotal();
  const taxRate = 0.09; // simple estimated tax for display
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return (
    <div className="view-cart-page">
      {/* TOP NAV (reuse nav.css) */}
      <header className="cust-header">
        <div className="cust-header-left">
          <div className="cust-logo-pill" />
          <div className="cust-brand-text">McDonald&apos;s</div>
        </div>

        <div className="cust-header-right">
          {/* simple cart icon to match wireframe */}
          <div className="cust-account-icon">
            <ShoppingCartIcon fontSize="small" />
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="view-cart-main">
        <Container maxWidth="md">
          <Box>
            <div className="vc-title">Your Cart</div>

            {message && <p className="vc-message">{message}</p>}

            {/* Items card */}
            <div className="vc-items-card">
              {items.length === 0 && <p>Your cart is empty.</p>}

              {items.map((item) => (
                <div key={item._id} className="vc-item-row">
                  <div className="vc-item-left">
                    <div className="vc-item-img">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        'image'
                      )}
                    </div>

                    <div>
                      <div className="vc-item-text-name">{item.name}</div>
                      <div className="vc-item-text-price">
                        €{Number(item.price).toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="vc-item-right">
                    <div className="vc-qty-row">
                      <IconButton onClick={() => handleDecrease(item)}>
                        <RemoveIcon />
                      </IconButton>

                      <span>{item.quantity ?? 1}</span>

                      <IconButton onClick={() => handleIncrease(item)}>
                        <AddIcon />
                      </IconButton>

                      <IconButton onClick={() => handleRemove(item)}>
                        <DeleteIcon />
                      </IconButton>
                    </div>

                    <div className="vc-qty-label">
                      Qty: {item.quantity ?? 1}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order summary */}
            {items.length > 0 && (
              <div className="vc-order-card">
                <div className="vc-order-title">Order</div>

                <div className="vc-row">
                  <span className="vc-row-label">Subtotal</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                <div className="vc-row">
                  <span className="vc-row-label">Tax</span>
                  <span>€{tax.toFixed(2)}</span>
                </div>

                <div className="vc-row vc-total-row">
                  <span>Total</span>
                  <span>€{total.toFixed(2)}</span>
                </div>
              </div>
            )}

            {/* Buttons below order summary */}
            {items.length > 0 && (
              <>
                <Button
                  variant="contained"
                  className="vc-checkout-btn"
                  onClick={() => (window.location.href = '/checkout')}
                >
                  Checkout
                </Button>

                <Button
                  variant="outlined"
                  className="vc-order-more-btn"
                  onClick={() => (window.location.href = '/customer')}
                >
                  Order More
                </Button>
              </>
            )}
          </Box>
        </Container>
      </main>

      {/* BOTTOM NAV (reuse nav.css) */}
<nav className="cust-bottom-nav">
  {/* Menu */}
  <button
    type="button"
    className="cust-bottom-nav-item"
    onClick={() => (window.location.href = '/customer')}
  >
    <FastfoodIcon className="cust-bottom-nav-icon" />
    <span>Menu</span>
  </button>

  {/* Cart */}
  <button
    type="button"
    className="cust-bottom-nav-item cust-bottom-nav-item--active"
    onClick={() => (window.location.href = '/view_cart')}
  >
    <ShoppingCartIcon className="cust-bottom-nav-icon" />
    <span>Cart</span>
  </button>

  {/* Account */}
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
