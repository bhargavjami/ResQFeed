const express = require('express');

const { protect } = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.get(
    '/donor',
    protect,
    authorize('donor'),
    dashboardController.getDonorDashboard
);

router.get(
    '/ngo',
    protect,
    authorize('ngo'),
    dashboardController.getNGODashboard
);

router.get(
    '/volunteer',
    protect,
    authorize('volunteer'),
    dashboardController.getVolunteerDashboard
);

router.get(
    '/admin',
    protect,
    authorize('admin'),
    dashboardController.getAdminDashboard
);

module.exports = router;