export const errorHandler = (err, req, res, next) => {
  if (err.name === 'MulterError') return res.status(400).json({ message: 'Upload up to 5 files, 5 MB each.' });
  if (['ValidationError','CastError'].includes(err.name)) return res.status(400).json({ message: 'Check the submitted fields.' });
  console.error('Request failed:', err.name);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
