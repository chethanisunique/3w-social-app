/** Login and signup in one screen. */
import { useState } from 'react';
import { Alert, Box, Button, Card, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY = { username: '', email: '', password: '' };

export default function AuthPage() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isSignup = mode === 'signup';

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    required: true,
    fullWidth: true,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        background: 'linear-gradient(160deg, #1565d8 0%, #1565d8 45%, #eef2f8 45%)',
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 400 }}>
        <Typography variant="h4" component="h1" align="center" sx={{ color: '#fff', fontWeight: 700 }}>
          3W Social
        </Typography>
        <Typography align="center" sx={{ color: '#fff', opacity: 0.9, mb: 3 }}>
          Share posts, like and comment
        </Typography>

        <Card sx={{ p: 3 }}>
          <Tabs
            value={mode}
            onChange={(event, value) => {
              setMode(value);
              setError('');
            }}
            variant="fullWidth"
            sx={{ mb: 2 }}
          >
            <Tab label="Log in" value="login" />
            <Tab label="Sign up" value="signup" />
          </Tabs>

          <Stack component="form" spacing={2} onSubmit={handleSubmit}>
            {error && <Alert severity="error">{error}</Alert>}
            {isSignup && (
              <TextField
                {...field('username')}
                label="Username"
                autoComplete="username"
                helperText="3-20 letters, numbers or underscores"
              />
            )}
            <TextField {...field('email')} label="Email" type="email" autoComplete="email" />
            <TextField
              {...field('password')}
              label="Password"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              helperText={isSignup ? 'At least 6 characters' : undefined}
            />
            <Button type="submit" variant="contained" size="large" loading={busy}>
              {isSignup ? 'Create account' : 'Log in'}
            </Button>
          </Stack>
        </Card>
      </Box>
    </Box>
  );
}
