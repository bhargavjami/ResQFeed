const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

// Controller (we will create this next)
const volunteerController = require('../controllers/volunteerController');

// Validator (we will create this next)
const volunteerValidator = require('../validators/volunteerValidator');

// Create Volunteer
router.post(
  '/',
  protect,
  authorize('ngo'),
  volunteerValidator.createVolunteer,
  validate,
  volunteerController.createVolunteer
);

// Get All Volunteers of Logged-in NGO
router.get(
  '/',
  protect,
  authorize('ngo'),
  volunteerController.getVolunteers
);

router.get(
  '/me',
  protect,
  authorize('volunteer'),
  volunteerController.getMyProfile
);

router.patch(
  '/availability',
  protect,
  authorize('volunteer'),
  volunteerValidator.updateAvailability,
  validate,
  volunteerController.updateAvailability
);

// Get One Volunteer
router.get(
  '/:id',
  protect,
  authorize('ngo'),
  volunteerController.getVolunteerById
);

router.patch(
  '/:id/status',
  protect,
  authorize('ngo'),
  volunteerValidator.updateStatus,
  validate,
  volunteerController.updateStatus
);

router.put(
  '/:id',
  protect,
  authorize('ngo'),
  volunteerValidator.updateVolunteer,
  validate,
  volunteerController.updateVolunteer
);

module.exports = router;