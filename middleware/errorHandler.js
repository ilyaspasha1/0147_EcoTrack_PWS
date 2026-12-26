function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const isProduction = process.env.NODE_ENV === 'production';
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';
  let errors;
  console.error('API Error:', err);

  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = 'Resource already exists';
    errors = Array.isArray(err.errors)
      ? err.errors.map((e) => ({ field: e.path, message: e.message }))
      : undefined;
  } else if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Array.isArray(err.errors)
      ? err.errors.map((e) => ({ field: e.path, message: e.message }))
      : undefined;
  } else if (err.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = 400;
    message = 'Invalid reference';
  } else if (
    err.type === 'entity.parse.failed' ||
    (err instanceof SyntaxError && err.status === 400)
  ) {
    statusCode = 400;
    message = 'Invalid JSON payload';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.message;
  } else if (
    err.name === 'TokenExpiredError' ||
    err.name === 'JsonWebTokenError'
  ) {
    statusCode = 401;
    message = err.message;
  }

  if (statusCode >= 500 && isProduction) {
    message = 'Internal server error';
  }

  const payload = {
    status: 'error',
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  if (!isProduction && err.stack) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
}

module.exports = errorHandler;
