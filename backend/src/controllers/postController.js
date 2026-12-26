/** Feed, post creation, likes and comments. */
import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { detectImageType } from '../middleware/upload.js';
import { HttpError } from '../utils/httpError.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 30;

/** Shape of a post in API responses. Comments are fetched separately. */
function toFeedItem(post, userId) {
  return {
    id: post._id.toString(),
    username: post.username,
    text: post.text,
    hasImage: post.hasImage,
    createdAt: post.createdAt,
    likeCount: post.likeCount,
    commentCount: post.commentCount,
    likedBy: post.likes.map((like) => like.username),
    likedByMe: post.likes.some((like) => like.user.toString() === userId),
  };
}

const toComment = (comment) => ({
  id: comment._id.toString(),
  username: comment.username,
  text: comment.text,
  createdAt: comment.createdAt,
});

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Post not found.');
}

/**
 * GET /api/posts?sort=latest|liked|commented&mine=true&cursor=&limit=
 *
 * "latest" pages by the last seen _id, which stays fast and never repeats
 * posts when new ones arrive. The ranked sorts page by offset.
 */
export async function getFeed(req, res) {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const rankField = { liked: 'likeCount', commented: 'commentCount' }[req.query.sort];
  const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : '';

  const filter = req.query.mine === 'true' ? { author: req.user.id } : {};
  let skip = 0;
  if (rankField) {
    skip = Math.max(parseInt(cursor, 10) || 0, 0);
  } else if (mongoose.isValidObjectId(cursor)) {
    filter._id = { $lt: cursor };
  }

  // Ask for one extra post to learn whether another page exists.
  const posts = await Post.find(filter)
    .sort(rankField ? { [rankField]: -1, _id: -1 } : { _id: -1 })
    .skip(skip)
    .limit(limit + 1)
    .select('-comments')
    .lean();

  const page = posts.slice(0, limit);
  let nextCursor = null;
  if (posts.length > limit) {
    nextCursor = rankField ? String(skip + limit) : page[page.length - 1]._id.toString();
  }

  res.json({ posts: page.map((post) => toFeedItem(post, req.user.id)), nextCursor });
}

/** POST /api/posts (multipart form: text and/or image) */
export async function createPost(req, res) {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text && !req.file) throw new HttpError(400, 'Write something or add an image.');
  if (text.length > 2000) throw new HttpError(400, 'Posts can be at most 2000 characters.');

  const post = await Post.create({
    author: req.user.id,
    username: req.user.username,
    text,
    ...(req.file && {
      image: { data: req.file.buffer, contentType: detectImageType(req.file.buffer) },
      hasImage: true,
    }),
  });

  res.status(201).json({ post: toFeedItem(post, req.user.id) });
}

/** GET /api/posts/:id/image (public, because <img> tags cannot send a token) */
export async function getImage(req, res) {
  assertValidId(req.params.id);
  const post = await Post.findById(req.params.id).select('+image');
  if (!post?.image?.data) throw new HttpError(404, 'Image not found.');

  // A post's image never changes, so the browser may cache it for a long time.
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.type(post.image.contentType).send(post.image.data);
}

/**
 * PUT (like) and DELETE (unlike) /api/posts/:id/like
 * The filter makes each update atomic, so double clicks cannot count twice.
 */
function setLike(liked) {
  return async (req, res) => {
    assertValidId(req.params.id);
    const { id: userId, username } = req.user;

    const filter = { _id: req.params.id, 'likes.user': liked ? { $ne: userId } : userId };
    const update = liked
      ? { $push: { likes: { user: userId, username } }, $inc: { likeCount: 1 } }
      : { $pull: { likes: { user: userId } }, $inc: { likeCount: -1 } };
    await Post.updateOne(filter, update, { timestamps: false });

    const post = await Post.findById(req.params.id).select('-comments').lean();
    if (!post) throw new HttpError(404, 'Post not found.');
    res.json({ post: toFeedItem(post, userId) });
  };
}

export const likePost = setLike(true);
export const unlikePost = setLike(false);

/** GET /api/posts/:id/comments */
export async function getComments(req, res) {
  assertValidId(req.params.id);
  const post = await Post.findById(req.params.id).select('comments').lean();
  if (!post) throw new HttpError(404, 'Post not found.');
  res.json({ comments: post.comments.map(toComment) });
}

/** POST /api/posts/:id/comments { text } */
export async function addComment(req, res) {
  assertValidId(req.params.id);
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) throw new HttpError(400, 'Comment cannot be empty.');
  if (text.length > 500) throw new HttpError(400, 'Comments can be at most 500 characters.');

  const comment = {
    _id: new mongoose.Types.ObjectId(),
    user: req.user.id,
    username: req.user.username,
    text,
    createdAt: new Date(),
  };
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: comment }, $inc: { commentCount: 1 } },
    { returnDocument: 'after', projection: { commentCount: 1 }, timestamps: false },
  ).lean();
  if (!post) throw new HttpError(404, 'Post not found.');

  res.status(201).json({ comment: toComment(comment), commentCount: post.commentCount });
}
