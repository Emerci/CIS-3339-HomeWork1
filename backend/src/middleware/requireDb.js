const { isDbConnected } = require('../db');

/** Answers 503 instead of hanging when MongoDB is not connected. */
function requireDb(req, res, next) {
  if (!isDbConnected()) {
    return res.status(503).json({
      error: 'Cannot reach the database. Make sure MongoDB is running, then try again.',
    });
  }
  next();
}

module.exports = requireDb;
