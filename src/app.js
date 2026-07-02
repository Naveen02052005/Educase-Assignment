const express = require('express');
const cors = require('cors');
const profileRoutes = require('./routes/profileRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    service: 'GitHub Profile Analyzer API',
    status: 'running',
    endpoints: {
      'POST /api/profiles/:username': 'Fetch a GitHub profile, analyze it, and store/update it in MySQL',
      'GET /api/profiles': 'List all stored/analyzed profiles (supports ?page, ?limit, ?sortBy)',
      'GET /api/profiles/:username': 'Get the stored analysis for a single profile'
    }
  });
});

app.use('/api/profiles', profileRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('[unhandled error]', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

module.exports = app;
