/** One post in the feed, with like and comment actions. */
import { memo, useCallback, useRef, useState } from 'react';
import { Box, Button, Card, Stack, Typography } from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { api } from '../api/client.js';
import { timeAgo } from '../utils/time.js';
import CommentSection from './CommentSection.jsx';
import UserAvatar from './UserAvatar.jsx';

function likedByText(names) {
  if (names.length <= 2) return `Liked by ${names.join(' and ')}`;
  return `Liked by ${names[0]}, ${names[1]} and ${names.length - 2} more`;
}

function PostCard({ post, currentUser, onUpdate, onError }) {
  const [showComments, setShowComments] = useState(false);
  const likePending = useRef(false);

  /** Updates the screen at once, then confirms with the server (undo on failure). */
  async function toggleLike() {
    if (likePending.current) return;
    likePending.current = true;

    const { likedByMe, likeCount, likedBy } = post;
    const liked = !likedByMe;
    onUpdate(post.id, {
      likedByMe: liked,
      likeCount: likeCount + (liked ? 1 : -1),
      likedBy: liked ? [...likedBy, currentUser] : likedBy.filter((name) => name !== currentUser),
    });

    try {
      const data = await api.setLike(post.id, liked);
      onUpdate(post.id, data.post);
    } catch (err) {
      onUpdate(post.id, { likedByMe, likeCount, likedBy });
      onError(err.message);
    } finally {
      likePending.current = false;
    }
  }

  const setCommentCount = useCallback(
    (commentCount) => onUpdate(post.id, { commentCount }),
    [post.id, onUpdate],
  );

  return (
    <Card component="article">
      <Stack direction="row" spacing={1.5} sx={{ p: 2, pb: 1, alignItems: 'center' }}>
        <UserAvatar username={post.username} />
        <Box>
          <Typography sx={{ fontWeight: 600, lineHeight: 1.3 }}>{post.username}</Typography>
          <Typography variant="caption" color="text.secondary">
            @{post.username} · {timeAgo(post.createdAt)}
          </Typography>
        </Box>
      </Stack>

      {post.text && (
        <Typography sx={{ px: 2, pb: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {post.text}
        </Typography>
      )}

      {post.hasImage && (
        <Box
          component="img"
          src={api.imageUrl(post.id)}
          alt={`Posted by ${post.username}`}
          loading="lazy"
          sx={{ display: 'block', width: '100%', maxHeight: 520, objectFit: 'contain', bgcolor: '#000' }}
        />
      )}

      {post.likedBy.length > 0 && (
        <Typography
          variant="caption"
          color="text.secondary"
          title={post.likedBy.join(', ')}
          sx={{ display: 'block', px: 2, pt: 1 }}
        >
          {likedByText(post.likedBy)}
        </Typography>
      )}

      <Stack direction="row" sx={{ justifyContent: 'space-around', py: 0.5 }}>
        <Button
          onClick={toggleLike}
          color={post.likedByMe ? 'secondary' : 'inherit'}
          aria-pressed={post.likedByMe}
          aria-label={`Like, ${post.likeCount}`}
          startIcon={post.likedByMe ? <FavoriteIcon /> : <FavoriteBorderIcon />}
        >
          {post.likeCount}
        </Button>
        <Button
          onClick={() => setShowComments((open) => !open)}
          color={showComments ? 'primary' : 'inherit'}
          aria-expanded={showComments}
          aria-label={`Comments, ${post.commentCount}`}
          startIcon={<ChatBubbleOutlineIcon />}
        >
          {post.commentCount}
        </Button>
      </Stack>

      {showComments && <CommentSection postId={post.id} onCountChange={setCommentCount} />}
    </Card>
  );
}

// memo: liking one post does not re-render all the others.
export default memo(PostCard);
