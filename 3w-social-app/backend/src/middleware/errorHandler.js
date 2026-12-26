function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err.statusCode || 500;
  if (err.code === 11000) status = 409;
  if (err.name === 'MulterError' || err.name === 'ValidationError') status = 400;

  let message;
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    message = field === 'email' ? 'Email is already registered' : field === 'username' ? 'Username is already taken' : 'Duplicate value';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    message = 'Image size cannot exceed 5 MB';
  } else {
    message = status === 500 ? 'Internal server error' : err.message;
  }

  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ success: false, message });
}

module.exports = errorHandler;
