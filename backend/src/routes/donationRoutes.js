const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

const donationController = require('../controllers/donationController');
const donationValidator = require('../validators/donationValidator');

router.post(
  '/',
  protect,
  authorize('donor'),
  donationValidator.createDonation,
  validate,
  donationController.createDonation
);

router.get(
  '/my',
  protect,
  authorize('donor'),
  donationController.getMyDonations
);

router.get(
  '/available',
  protect,
  authorize('ngo'),
  donationController.getAvailableDonations
);

router.get(
  '/accepted',
  protect,
  authorize('ngo'),
  donationController.getAcceptedDonations
);

router.get(
  '/verification',
  protect,
  authorize('ngo'),
  donationController.getVerificationDonations
);

router.get(
  '/my-assignment',
  protect,
  authorize('volunteer'),
  donationController.getMyAssignedDonation
);

router.patch(
  '/:id/pickup',
  protect,
  authorize('volunteer'),
  donationController.markDonationPickedUp
);

router.patch(
  '/:id/deliver',
  protect,
  authorize('volunteer'),
  donationController.markDonationDelivered
);

router.post(
  '/:id/accept',
  protect,
  authorize('ngo'),
  donationController.acceptDonation
);

router.patch(
  '/:id/assign-volunteer',
  protect,
  authorize('ngo'),
  donationValidator.assignVolunteer,
  validate,
  donationController.assignVolunteer
);

router.get(
  '/:id',
  protect,
  authorize('donor'),
  donationController.getDonationById
);

router.put(
  '/:id',
  protect,
  authorize('donor'),
  donationValidator.updateDonation,
  validate,
  donationController.updateDonation
);

router.patch(
  '/:id/cancel',
  protect,
  authorize('donor'),
  donationController.cancelDonation
);

router.patch(
  '/:id/confirm',
  protect,
  authorize('donor'),
  donationValidator.confirmDonation,
  validate,
  donationController.confirmDonation
);

router.patch(
  '/:id/verify-delivery',
  protect,
  authorize('ngo'),
  donationController.verifyDelivery
);

router.patch(
  '/:id/set-destination',
  protect,
  authorize('ngo'),
  donationValidator.setDeliveryDestination,
  validate,
  donationController.setDeliveryDestination
);

module.exports = router;