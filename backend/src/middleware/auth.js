/** Login tokens (JWT): creating them and protecting routes with them. */
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), username: user.username }, env.jwtSecret, {
    expiresIn: '7d',
  });
}

/** Requires "Authorization: Bearer <token>" and sets req.user. */
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in to continue.');

  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    req.user = { id: payload.sub, username: payload.username };
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }
  next();
}
