const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const defectRoutes = require('./routes/defectRoutes');
const { getMeta } = require('./controllers/defectController');
const errorHandler = require('./controllers/errorHandler');

const app = express();

// CORS lets the React app (a different origin) call this API.
const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''));
app.use(cors({ origin: origins }));

app.use(express.json({ limit: '20kb' }));

// Simple request log, handy during the demo.
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - started} ms)`);
    }
  });
  next();
});

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ success: connected, database: connected ? 'connected' : 'disconnected' });
});
app.get('/api/meta', getMeta);
app.use('/api/items', defectRoutes); // the path named in the lab sheet
app.use('/api/defects', defectRoutes); // same routes under the domain name

app.use((req, res) => {
  res.status(404).json({ success: false, message: `No route for ${req.method} ${req.originalUrl}` });
});
app.use(errorHandler);

module.exports = app;
