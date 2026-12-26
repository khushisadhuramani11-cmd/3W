function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.statusCode || (err.name === 'MulterError' || err.name === 'ValidationError' ? 400 : 500);
  const message = status === 500 ? 'Internal server error' : (err.code === 'LIMIT_FILE_SIZE' ? 'Image size cannot exceed 5 MB' : err.message);
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ success: false, message });
}

module.exports = errorHandler;
