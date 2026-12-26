/** Accepts one optional image per post, held in memory and saved to MongoDB. */
import multer from 'multer';
import { HttpError } from '../utils/httpError.js';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 2, fieldSize: 10 * 1024 },
}).single('image');

/**
 * Works out the real image type from the file's first bytes. The type the
 * browser claims cannot be trusted, and SVG is deliberately not accepted.
 */
export function detectImageType(buffer) {
  const hex = buffer.subarray(0, 12).toString('hex');
  if (hex.startsWith('ffd8ff')) return 'image/jpeg';
  if (hex.startsWith('89504e470d0a1a0a')) return 'image/png';
  if (hex.startsWith('47494638')) return 'image/gif';
  if (hex.startsWith('52494646') && hex.slice(16) === '57454250') return 'image/webp';
  throw new HttpError(400, 'Only JPG, PNG, GIF or WEBP images are allowed.');
}
