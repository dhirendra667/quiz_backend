const errorMiddleware = (err, _req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || 'Something went wrong';

  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    // only show stack in dev
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export default errorMiddleware;
