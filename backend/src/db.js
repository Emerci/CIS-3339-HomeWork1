const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const RETRY_DELAY_MS = 5000;

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

/**
 * Creates the collections and indexes if they do not exist yet.
 * Model.init() is idempotent, so this is safe to run on every startup
 * against an empty, partially created, or fully populated database.
 */
async function initializeDatabase() {
  await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
}

/**
 * Connects to MongoDB. If the server is not reachable (e.g. MongoDB is not
 * started yet) it logs the problem and keeps retrying instead of crashing.
 * While disconnected the API answers with 503 (see middleware/requireDb.js).
 */
async function connectWithRetry(uri) {
  for (;;) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      await initializeDatabase();
      console.log(`Connected to MongoDB (database "${mongoose.connection.name}")`);
      return;
    } catch (error) {
      console.error(`MongoDB connection failed: ${error.message}`);
      console.error(`Is MongoDB running at ${redact(uri)}? Retrying in ${RETRY_DELAY_MS / 1000}s...`);
      await mongoose.disconnect().catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

// Never print credentials if someone puts a user:password in the URI.
function redact(uri) {
  return uri.replace(/\/\/([^@/]+)@/, '//***@');
}

// Only report drops after a successful connection (not during startup retries).
let hasConnected = false;
mongoose.connection.on('connected', () => {
  hasConnected = true;
});
mongoose.connection.on('disconnected', () => {
  if (hasConnected) console.warn('MongoDB disconnected - the driver will keep trying to reconnect');
});
mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

module.exports = { connectWithRetry, isDbConnected };
