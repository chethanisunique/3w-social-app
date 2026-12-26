/** Shows the feed when logged in, otherwise the login / signup screen. */
import { Box, CircularProgress, Typography } from '@mui/material';
import { useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import FeedPage from './pages/FeedPage.jsx';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'grid', placeContent: 'center', gap: 2, p: 3 }}>
        <CircularProgress sx={{ mx: 'auto' }} />
        <Typography variant="body2" color="text.secondary" align="center">
          Connecting… the free server can take up to a minute to wake up.
        </Typography>
      </Box>
    );
  }

  return user ? <FeedPage /> : <AuthPage />;
}
