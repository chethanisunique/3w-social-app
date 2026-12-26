/** One place that turns errors into JSON responses. */
export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found.' });
}

// Express recognises error handlers by their four arguments.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  if (error.name === 'MulterError') {
    const message =
      error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 2 MB or smaller.' : 'Invalid upload.';
    return res.status(400).json({ message });
  }

  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({
    message: status >= 500 ? 'Something went wrong. Please try again.' : error.message,
  });
}
