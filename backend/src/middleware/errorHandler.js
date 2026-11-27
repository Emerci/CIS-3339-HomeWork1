const mongoose = require('mongoose');
const { HttpError } = require('../httpError');

/** Turns any thrown error into a JSON response with a sensible HTTP status code. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  // Schema validation failed -> 400 with one message per field
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    return res.status(400).json({ error: Object.values(details).join('. '), details });
  }

  // Wrong type, e.g. an object where a string was expected
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  // Unique index violation (e.g. two identical requests at the same moment)
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0];
    const messages = {
      studentId: 'A student with this ID already exists',
      courseId: 'A course with this ID already exists',
      student: 'This student is already enrolled in this course',
    };
    return res.status(409).json({ error: messages[field] ?? 'Duplicate record' });
  }

  // Malformed JSON body
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }

  // Database dropped mid-request
  if (err && /Mongo(Network|ServerSelection|NotConnected)/.test(err.name)) {
    return res.status(503).json({ error: 'Database is unavailable. Please try again shortly.' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;
