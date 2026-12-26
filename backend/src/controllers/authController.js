/** Signup, login and "who am I". */
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/httpError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

/** Returns the value only if it is a string (blocks objects such as {"$ne": null}). */
const asString = (value) => (typeof value === 'string' ? value : '');

const sendSession = (res, status, user) =>
  res.status(status).json({ token: signToken(user), user: user.toPublic() });

export async function signup(req, res) {
  const username = asString(req.body?.username).trim().toLowerCase();
  const email = asString(req.body?.email).trim().toLowerCase();
  const password = asString(req.body?.password);

  if (!USERNAME_PATTERN.test(username)) {
    throw new HttpError(400, 'Username must be 3-20 letters, numbers or underscores.');
  }
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  // bcrypt only reads the first 72 bytes of a password.
  if (password.length < 6 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password must be 6-72 characters.');
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, passwordHash });
    sendSession(res, 201, user);
  } catch (error) {
    // 11000 = a unique index was violated.
    if (error.code !== 11000) throw error;
    const field = error.keyPattern?.email ? 'email' : 'username';
    throw new HttpError(409, `That ${field} is already taken.`);
  }
}

export async function login(req, res) {
  const email = asString(req.body?.email).trim().toLowerCase();
  const password = asString(req.body?.password);

  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  // Same message for both cases, so nobody can probe which emails exist.
  if (!valid) throw new HttpError(401, 'Wrong email or password.');

  sendSession(res, 200, user);
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'Account not found. Please log in again.');
  res.json({ user: user.toPublic() });
}
