const express = require('express');
const fs = require('fs');
const path = require('path');
const { isDbConnected } = require('./db');
const requireDb = require('./middleware/requireDb');
const errorHandler = require('./middleware/errorHandler');

const DIST_DIR = path.resolve(__dirname, '..', '..', 'frontend', 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

const app = express();
app.disable('x-powered-by');
app.use(express.json());

// ---------- REST API ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: isDbConnected() ? 'connected' : 'disconnected' });
});

app.use('/api/students', requireDb, require('./routes/students'));
app.use('/api/courses', requireDb, require('./routes/courses'));
app.use('/api/enrollments', requireDb, require('./routes/enrollments'));

// Unknown API routes get a JSON 404 (never the Vue page)
app.use('/api', (req, res) => {
  res.status(404).json({ error: `No API route for ${req.method} ${req.originalUrl}` });
});

// ---------- Vue production build ----------
app.use(express.static(DIST_DIR));

// History-mode fallback: any other GET (e.g. a refresh on /courses) returns index.html
// and Vue Router renders the right view, so refreshing never gives a 404.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!fs.existsSync(INDEX_HTML)) {
    return res
      .status(503)
      .type('text')
      .send('The frontend has not been built yet. Run "npm run build" in the project root, then restart the server.');
  }
  res.sendFile(INDEX_HTML);
});

app.use(errorHandler);

module.exports = app;
