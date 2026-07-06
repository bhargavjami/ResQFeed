const express = require('express');
const authRoutes = require('./authRoutes');

const router = express.Router();

router.use('/auth', authRoutes);

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'ResQFeed API is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
