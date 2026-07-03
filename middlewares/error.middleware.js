const errorMiddleware = (err, req, res, next) => {
  console.error('[Global Error Logger]:', err);

  // Sequelize Unique Constraint Error
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Conflict',
      message: 'A duplicate entry exists or composite unique constraint was violated.',
      details: err.errors.map(e => e.message)
    });
  }

  // Sequelize Foreign Key Constraint Error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      error: 'Foreign Key Constraint Violation',
      message: 'The referenced foreign key does not exist in the database.',
      details: err.parent ? err.parent.detail : err.message
    });
  }

  // Sequelize Database Error (e.g. data too long, invalid syntax)
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(400).json({
      error: 'Database Error',
      message: err.message
    });
  }

  // Sequelize Model Validation Error
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Model Validation Error',
      details: err.errors.map(e => e.message)
    });
  }

  // Generic and Custom App Errors
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'An unexpected internal server error occurred.';

  res.status(status).json({
    error: err.name || 'InternalServerError',
    message
  });
};

module.exports = errorMiddleware;
