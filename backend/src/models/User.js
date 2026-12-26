/** "users" collection. Passwords are only ever stored as bcrypt hashes. */
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // "select: false" keeps the hash out of query results unless asked for.
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

/** The user fields that are safe to send to the browser. */
userSchema.methods.toPublic = function toPublic() {
  return { id: this._id.toString(), username: this.username, email: this.email };
};

export const User = mongoose.model('User', userSchema);
