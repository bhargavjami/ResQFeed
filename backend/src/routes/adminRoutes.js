const express = require('express');

const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', adminController.getDashboardSummary);

router.get('/donors', adminController.getAllDonors);
router.get('/ngos', adminController.getAllNGOs);
router.get('/volunteers', adminController.getAllVolunteers);

router.get('/donations', adminController.getAllDonations);
router.get('/donations/:id', adminController.getDonationById);

router.get('/users/:id', adminController.getUserById);

module.exports = router;