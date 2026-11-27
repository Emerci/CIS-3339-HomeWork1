const mongoose = require('mongoose');

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Throws 400 for a malformed id and 404 if no document has that id. */
async function findByIdOr404(Model, id, label) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, `Invalid ${label.toLowerCase()} id`);
  }
  const doc = await Model.findById(id);
  if (!doc) {
    throw new HttpError(404, `${label} not found`);
  }
  return doc;
}

module.exports = { HttpError, findByIdOr404 };
