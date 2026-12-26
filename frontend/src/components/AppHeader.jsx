/** Top bar with the page title and the current user's menu. */
import { useState } from 'react';
import { AppBar, Box, IconButton, Menu, MenuItem, Toolbar, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from './UserAvatar.jsx';

export default function AppHeader({ title }) {
  const { user, logout } = useAuth();
  const [anchor, setAnchor] = useState(null);

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ width: '100%', maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h6" component="h1" sx={{ fontWeight: 700, flexGrow: 1 }}>
          {title}
        </Typography>
        <Typography variant="body2" sx={{ mr: 1 }} noWrap>
          @{user.username}
        </Typography>
        <IconButton aria-label="Account menu" onClick={(event) => setAnchor(event.currentTarget)}>
          <Box sx={{ border: '2px solid #fff', borderRadius: '50%' }}>
            <UserAvatar username={user.username} size={32} />
          </Box>
        </IconButton>
        <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
          <MenuItem disabled>{user.email}</MenuItem>
          <MenuItem onClick={logout}>Log out</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
