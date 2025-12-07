'use client';

import { useEffect, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import PersonIcon from '@mui/icons-material/Person';


import '../styles/nav.css';
import '../styles/customer.css';

export default function CustomerPage() {
  const [products, setProducts] = useState(null);
  const [message, setMessage] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // weather state
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [loadingWeather, setLoadingWeather] = useState(false);


  // load products
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('/api/getProducts');
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setMessage('Error loading products');
      }
    }
    loadProducts();
  }, []);

  // load initial cart count
  useEffect(() => {
    async function loadCartCount() {
      try {
        const res = await fetch('/api/view_cart');
        if (!res.ok) return;

        const data = await res.json();
        if (!Array.isArray(data)) return;

        const totalQty = data.reduce((sum, item) => {
          return sum + (item.quantity ?? 1);
        }, 0);

        setCartCount(totalQty);
      } catch (err) {
        console.error('Error loading cart count:', err);
      }
    }

    loadCartCount();
  }, []);

  const handleAddToCart = async (name, price) => {
    setMessage('');
    try {
      const res = await fetch(
        `/api/putInCart?name=${encodeURIComponent(
          name
        )}&price=${encodeURIComponent(price)}`
      );
      const data = await res.json();

      if (data.data === 'inserted') {
        setMessage(`Added "${name}" to cart`);
        setCartCount((prev) => prev + 1); // bump count
      } else {
        setMessage('Could not add to cart');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error adding to cart');
    }
  };

  // load weather from /api/weather
  const handleLoadWeather = async () => {
    setWeatherError('');
    setLoadingWeather(true);
    try {
      const res = await fetch('/api/weather'); // uses Dublin by default
      const data = await res.json();

      if (!res.ok || data.error) {
        setWeatherError('Could not load weather');
        setWeather(null);
      } else {
        setWeather(data);
      }
    } catch (err) {
      console.error('Weather fetch error:', err);
      setWeatherError('Could not load weather');
      setWeather(null);
    } finally {
      setLoadingWeather(false);
    }
  };

  // category list for buttons
  const categories = ['All', 'Burgers', 'Chicken', 'Sides', 'Drinks', 'Desserts'];

  // helper: map UI label -> actual category value in DB (lowercase)
  const mapCategoryToValue = (label) => {
    switch (label) {
      case 'Burgers':
        return 'burgers';
      case 'Chicken':
        return 'chicken';
      case 'Sides':
        return 'sides';
      case 'Drinks':
        return 'drinks';
      case 'Desserts':
        return 'desserts';
      default:
        return null; // All
    }
  };

  // filter products based on selectedCategory
  const filteredProducts =
    products && Array.isArray(products)
      ? products.filter((p) => {
          if (selectedCategory === 'All') return true;

          const targetCat = mapCategoryToValue(selectedCategory);
          const productCat = (p.category || '').toLowerCase();

          return productCat === targetCat;
        })
      : [];

  if (!products) return <p>Loading products...</p>;

  return (
    <div className="customer-page">
      {/* TOP NAV (uses nav.css) */}
      <header className="cust-header">
        <div className="cust-header-left">
          <div className="cust-logo-pill" />
          <div className="cust-brand-text">McDonald&apos;s</div>
        </div>

        <div className="cust-header-right">
          {/* Weather pill uses your existing handleLoadWeather */}
          <button
            type="button"
            className="cust-weather-pill"
            onClick={handleLoadWeather}
            disabled={loadingWeather}
          >
            <span className="cust-weather-dot" />
            {loadingWeather && 'Loading...'}
            {!loadingWeather && !weather && 'Weather'}
            {!loadingWeather && weather && (
              <>
                {weather.location}: {weather.temp_c}°C
              </>
            )}
          </button>

          {/* Account icon – logs out on click */}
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
            <h1>Customer Dashboard</h1>

            {/* Top buttons row */}
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
              }}
            >
              {/* Logout button */}
              <Button
                variant="contained"
                onClick={async () => {
                  await fetch('/api/logout');
                  window.location.href = '/login';
                }}
              >
                Logout
              </Button>

              {/* View Cart with count */}
              <Button
                variant="outlined"
                onClick={() => (window.location.href = '/view_cart')}
              >
                View Cart ({cartCount})
              </Button>
            </Box>

            {weatherError && <p style={{ color: 'red' }}>{weatherError}</p>}

            {message && <p style={{ color: 'green' }}>{message}</p>}

            {/* Category buttons */}
            <Box
              className="cust-category-row"
              sx={{
                marginBottom: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </Box>

            {/* Product list (filtered) */}
            {filteredProducts.length === 0 && (
              <p>No products in this category.</p>
            )}

            <div className="cust-grid">
              {filteredProducts.map((item) => {
                // use image path from DB (e.g. "/images/large_fries.jpg")
                const imgSrc = item.image;

                return (
                  <div key={item._id} className="cust-card">
                    <div className="cust-card-image">
                      {imgSrc ? (
                        <img src={imgSrc} alt={item.name} />
                      ) : (
                        'Product'
                      )}
                    </div>

                    <div className="cust-card-body">
                      {/* Name + price row */}
                      <div className="cust-card-title-row">
                        <span className="cust-card-name">{item.name}</span>
                        <span className="cust-card-price">€{Number(item.price).toFixed(2)}</span>
                      </div>

                      {/* Description */}
                      <div className="cust-card-desc">
                        {item.description}
                      </div>

                      {/* Add to cart button */}
                      <button
                        className="cust-card-btn"
                        onClick={() => handleAddToCart(item.name, item.price)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Box>
        </Container>
      </main>

      {/* BOTTOM NAV (uses nav.css) */}
<nav className="cust-bottom-nav">
  {/* Menu */}
  <button
    type="button"
    className="cust-bottom-nav-item cust-bottom-nav-item--active"
    onClick={() => (window.location.href = '/customer')}
  >
    <FastfoodIcon className="cust-bottom-nav-icon" />
    <span>Menu</span>
  </button>

  {/* Cart */}
  <button
    type="button"
    className="cust-bottom-nav-item"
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
