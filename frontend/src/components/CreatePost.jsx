/** The "Create Post" box: text, an image, or both. */
import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, IconButton, InputBase, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { api } from '../api/client.js';
import { compressImage } from '../utils/image.js';

export default function CreatePost({ inputRef, onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // True while a chosen photo is being resized; posting then would drop it.
  const [preparing, setPreparing] = useState(false);

  // Temporary URL for showing the chosen image before it is uploaded.
  useEffect(() => {
    if (!image) return setPreview('');
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  async function chooseImage(event) {
    const file = event.target.files?.[0];
    event.target.value = ''; // allows picking the same file again
    if (!file) return;
    setError('');
    setPreparing(true);
    try {
      const compressed = await compressImage(file);
      if (compressed.size > 2 * 1024 * 1024) throw new Error('Image must be 2 MB or smaller.');
      setImage(compressed);
    } catch (err) {
      setError(err.message.includes('2 MB') ? err.message : 'That file is not a supported image.');
    } finally {
      setPreparing(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData();
    form.append('text', text.trim());
    if (image) form.append('image', image);
    try {
      const { post } = await api.createPost(form);
      setText('');
      setImage(null);
      onCreated(post);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card component="form" onSubmit={handleSubmit} sx={{ p: 2 }}>
      <Typography sx={{ fontWeight: 600, mb: 1 }}>Create Post</Typography>
      <InputBase
        inputRef={inputRef}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="What's on your mind?"
        multiline
        minRows={2}
        fullWidth
        slotProps={{ input: { maxLength: 2000, 'aria-label': 'Post text' } }}
      />

      {preview && (
        <Box sx={{ position: 'relative', my: 1 }}>
          <Box
            component="img"
            src={preview}
            alt="Selected"
            sx={{ display: 'block', width: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 2 }}
          />
          <IconButton
            aria-label="Remove image"
            onClick={() => setImage(null)}
            size="small"
            sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'rgba(0,0,0,.6)', color: '#fff', '&:hover': { bgcolor: '#000' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ my: 1 }}>
          {error}
        </Alert>
      )}

      <Stack direction="row" sx={{ justifyContent: 'space-between', borderTop: 1, borderColor: 'divider', pt: 1, mt: 1 }}>
        <Button component="label" startIcon={<ImageOutlinedIcon />}>
          Photo
          <input hidden type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={chooseImage} />
        </Button>
        <Button
          type="submit"
          variant="contained"
          endIcon={<SendRoundedIcon />}
          loading={busy || preparing}
          disabled={preparing || (!text.trim() && !image)}
        >
          Post
        </Button>
      </Stack>
    </Card>
  );
}
