/** The Social page: create post, filters, feed and bottom navigation. */
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import PublicIcon from '@mui/icons-material/Public';
import AppHeader from '../components/AppHeader.jsx';
import CreatePost from '../components/CreatePost.jsx';
import PostCard from '../components/PostCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';

const SORTS = [
  { value: 'latest', label: 'All Posts' },
  { value: 'liked', label: 'Most Liked' },
  { value: 'commented', label: 'Most Commented' },
];

export default function FeedPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('social'); // "social" or "mine"
  const [sort, setSort] = useState('latest');
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);
  const sentinelRef = useRef(null);
  const mine = tab === 'mine';
  const { posts, loading, error, hasMore, loadMore, retry, updatePost, addPost } = useFeed({
    sort,
    mine,
  });

  // Infinite scroll: load the next page when the bottom marker comes into view.
  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || error) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          loadMoreRef.current();
        }
      },
      { rootMargin: '300px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, error]);

  function handleCreated(post) {
    // A new post belongs at the top of "All Posts".
    if (sort === 'latest') addPost(post);
    else setSort('latest');
    setToast('Posted!');
  }

  function handleNav(event, value) {
    if (value === 'create') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    setTab(value);
    window.scrollTo({ top: 0 });
  }

  return (
    <Box sx={{ pb: 10 }}>
      <AppHeader title={mine ? 'My Posts' : 'Social'} />

      <Stack component="main" spacing={1.5} sx={{ maxWidth: 600, mx: 'auto', p: 1.5 }}>
        <CreatePost inputRef={inputRef} onCreated={handleCreated} />

        <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', py: 0.5 }}>
          {SORTS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              color={sort === option.value ? 'primary' : 'default'}
              onClick={() => setSort(option.value)}
              sx={{ fontWeight: 600 }}
            />
          ))}
        </Stack>

        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUser={user.username}
            onUpdate={updatePost}
            onError={setToast}
          />
        ))}

        {error && (
          <Alert severity="error" action={<Button onClick={retry}>Retry</Button>}>
            {error}
          </Alert>
        )}
        {loading && <CircularProgress sx={{ alignSelf: 'center' }} />}
        {!loading && !error && posts.length === 0 && (
          <Card sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">No posts yet. Write the first one!</Typography>
          </Card>
        )}
        {hasMore && !loading && !error && (
          <Box ref={sentinelRef} sx={{ textAlign: 'center' }}>
            <Button onClick={loadMore}>Load more</Button>
          </Box>
        )}
      </Stack>

      <Paper elevation={8} sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 10 }}>
        <BottomNavigation showLabels value={tab} onChange={handleNav} sx={{ maxWidth: 600, mx: 'auto' }}>
          <BottomNavigationAction label="Social" value="social" icon={<PublicIcon />} />
          <BottomNavigationAction
            label="Create"
            value="create"
            icon={<AddCircleIcon color="secondary" sx={{ fontSize: 34 }} />}
          />
          <BottomNavigationAction label="My Posts" value="mine" icon={<PersonOutlineIcon />} />
        </BottomNavigation>
      </Paper>

      <Snackbar
        open={Boolean(toast)}
        message={toast}
        autoHideDuration={2500}
        onClose={() => setToast('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Box>
  );
}
