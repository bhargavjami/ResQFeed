const express = require('express');

const authRoutes = require('./authRoutes');
const volunteerRoutes = require('./volunteerRoutes');
const donationRoutes = require('./donationRoutes');
const adminRoutes = require('./adminRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const aiRoutes = require('./aiRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/volunteers', volunteerRoutes);
router.use('/donations', donationRoutes);
router.use('/admin', adminRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/ai', aiRoutes);

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'ResQFeed API is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
