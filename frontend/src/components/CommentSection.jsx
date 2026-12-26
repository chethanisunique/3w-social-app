/** Comments of one post, loaded only when opened. */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, IconButton, InputBase, Stack, Typography } from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { api } from '../api/client.js';
import { timeAgo } from '../utils/time.js';
import UserAvatar from './UserAvatar.jsx';

export default function CommentSection({ postId, onCountChange }) {
  const [comments, setComments] = useState(null); // null = not loaded yet
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await api.getComments(postId);
      setComments(data.comments);
      onCountChange(data.comments.length);
    } catch (err) {
      setError(err.message);
    }
  }, [postId, onCountChange]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError('');
    try {
      const data = await api.addComment(postId, text.trim());
      setComments((current) => [...(current || []), data.comment]);
      onCountChange(data.commentCount);
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box sx={{ px: 2, pb: 2, borderTop: 1, borderColor: 'divider' }}>
      {error && (
        <Alert severity="error" sx={{ mt: 1 }} action={comments === null && <Button onClick={load}>Retry</Button>}>
          {error}
        </Alert>
      )}
      {comments === null && !error && (
        <CircularProgress size={22} sx={{ display: 'block', mx: 'auto', mt: 2 }} />
      )}

      <Stack spacing={1.25} sx={{ mt: 1.5, maxHeight: 320, overflowY: 'auto' }}>
        {comments?.map((comment) => (
          <Stack key={comment.id} direction="row" spacing={1}>
            <UserAvatar username={comment.username} size={30} />
            <Box sx={{ bgcolor: 'background.default', borderRadius: 2, px: 1.5, py: 0.75, minWidth: 0 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                @{comment.username}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {' · '}
                {timeAgo(comment.createdAt)}
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {comment.text}
              </Typography>
            </Box>
          </Stack>
        ))}
        {comments?.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No comments yet. Be the first.
          </Typography>
        )}
      </Stack>

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', mt: 1.5, pl: 2, border: 1, borderColor: 'divider', borderRadius: 999 }}
      >
        <InputBase
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a comment…"
          fullWidth
          slotProps={{ input: { maxLength: 500, 'aria-label': 'Comment' } }}
        />
        <IconButton type="submit" color="primary" aria-label="Send comment" disabled={busy || !text.trim()}>
          <SendRoundedIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
}
