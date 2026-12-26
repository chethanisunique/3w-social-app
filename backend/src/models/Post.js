/**
 * "posts" collection. Likes and comments are embedded in the post, so the app
 * needs only two collections (users and posts).
 */
import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const likeSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
  },
  { _id: false },
);

const commentSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    // Stored in MongoDB because the disk on Render's free plan is wiped on restart.
    // "select: false" keeps the heavy bytes out of the feed query.
    image: {
      type: { data: Buffer, contentType: String },
      select: false,
    },
    hasImage: { type: Boolean, default: false },
    likes: { type: [likeSchema], default: [] },
    comments: { type: [commentSchema], default: [] },
    // Kept in step with the arrays so "Most liked / commented" can use an index.
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

postSchema.index({ author: 1, _id: -1 });
postSchema.index({ likeCount: -1, _id: -1 });
postSchema.index({ commentCount: -1, _id: -1 });

export const Post = mongoose.model('Post', postSchema);
