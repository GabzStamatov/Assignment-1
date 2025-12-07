<Container maxWidth="xs">
  <Box className="auth-page">

    {/* LOGO */}
    <img src="/McDonalds-logo.png" alt="McDonald's" className="auth-logo" />

    {/* TITLE */}
    <h1 className="auth-title">McDonald's</h1>
    <p className="auth-subtitle">Sign into your account</p>

    {/* FORM CARD */}
    <Box className="auth-card">
      <p className="auth-section-label">Use your email and password</p>

      <Box component="form" onSubmit={handleSubmit}>
        {/* email + icon */}
        <TextField
          fullWidth
          label="Email"
          margin="normal"
          InputProps={{ startAdornment: <MailOutlineIcon sx={{ mr: 1 }} /> }}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* password + icon */}
        <TextField
          fullWidth
          label="Password"
          type="password"
          margin="normal"
          InputProps={{ startAdornment: <LockOutlinedIcon sx={{ mr: 1 }} /> }}
          value={pass}
          onChange={(e) => setPass(e.target.value)}
        />

        <Button type="submit" fullWidth className="auth-primary-btn">
          Sign In
        </Button>

        {message && <p style={{ color: 'red' }}>{message}</p>}
      </Box>
    </Box>

    {/* BOTTOM CARD */}
    <Box className="auth-bottom-card">
      <p style={{ fontWeight: 600 }}>New to McDonald's?</p>
      <p>Create an account to enjoy exclusive offers and rewards</p>

      <Button
        fullWidth
        className="auth-outline-btn"
        onClick={() => (window.location.href = '/register')}
      >
        Create Account
      </Button>
    </Box>

    <p className="auth-footer">© 2025 McDonald's. All rights reserved.</p>
  </Box>
</Container>
