const { body } = require('express-validator');

exports.createVolunteer = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Volunteer name is required'),

  body('phone')
    .trim()
    .matches(/^\d{10}$/)
    .withMessage('Phone number must be exactly 10 digits'),
];

exports.updateAvailability = [
  body('availability')
    .notEmpty()
    .withMessage('Availability is required')
    .isIn(['available', 'not_available'])
    .withMessage('Availability must be either available or not_available'),
];

exports.updateStatus = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['active', 'suspended'])
    .withMessage('Status must be either active or suspended'),
];

exports.updateVolunteer = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Volunteer name is required'),

  body('phone')
    .trim()
    .matches(/^\d{10}$/)
    .withMessage('Phone number must be exactly 10 digits'),
];