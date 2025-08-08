require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Internal modules
const { getDatabase } = require('./lib/db');
const registerKeyRoutes = require('./routes/keys');
const registerPostRoutes = require('./routes/posts');
const { startScheduler } = require('./scheduler');

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

// Basic security & parsing middleware
app.use(cors({ origin: '*'}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Health
app.get('/api/health', (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || 'development' });
});

// Initialize database and tables on boot
getDatabase();

// Routes
registerKeyRoutes(app);
registerPostRoutes(app);

// Static serving placeholder (optional: serve client build later)
app.use('/static', express.static(path.join(__dirname, '..', 'public')));

// Optionally serve the built client SPA when SERVE_CLIENT=true
if (process.env.SERVE_CLIENT === 'true') {
  const fs = require('fs');
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) return res.status(404).end();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[server] listening on http://localhost:${PORT}`);
});

// Start scheduler last so DB is ready and routes are registered
startScheduler();