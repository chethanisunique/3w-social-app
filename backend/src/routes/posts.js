import { Router } from 'express';
import {
  addComment,
  createPost,
  getComments,
  getFeed,
  getImage,
  likePost,
  unlikePost,
} from '../controllers/postController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.get('/:id/image', getImage);

// Everything below needs a logged-in user.
router.use(requireAuth);
router.get('/', getFeed);
router.post('/', uploadImage, createPost);
router.put('/:id/like', likePost);
router.delete('/:id/like', unlikePost);
router.get('/:id/comments', getComments);
router.post('/:id/comments', addComment);

export default router;
