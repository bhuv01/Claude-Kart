const express = require('express');
const { query } = require('../config/database');
const router = express.Router();

router.get('/', async (req, res) => {
  const checks = { api: 'ok', db: 'unknown' };
  try {
    await query('SELECT 1');
    checks.db = 'ok';
  } catch {
    checks.db = 'error';
  }
  const healthy = Object.values(checks).every(v => v === 'ok');
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'healthy' : 'degraded',
    checks,
    version: process.env.npm_package_version || '1.0.0',
    timestamp: new Date().toISOString(),
    pod: process.env.POD_NAME,
  });
});

// Metrics endpoint (basic)
router.get('/metrics', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send(`# Claude-Kart Backend Metrics\nprocess_uptime_seconds ${process.uptime()}\n`);
});

module.exports = router;
