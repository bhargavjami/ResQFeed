const { body } = require('express-validator');

exports.createDonation = [
  body('foods')
    .isArray({ min: 1 })
    .withMessage('At least one food item is required'),

  body('foods.*.name')
    .trim()
    .notEmpty()
    .withMessage('Food name is required'),

  body('foods.*.quantity')
    .isFloat({ gt: 0 })
    .withMessage('Quantity must be greater than 0'),

  body('foods.*.unit')
    .trim()
    .notEmpty()
    .withMessage('Unit is required'),

  body('pickupAddress')
    .trim()
    .notEmpty()
    .withMessage('Pickup address is required'),

  body('location.latitude')
    .isFloat()
    .withMessage('Valid latitude is required'),

  body('location.longitude')
    .isFloat()
    .withMessage('Valid longitude is required'),

  body('availableFrom')
    .isISO8601()
    .withMessage('Valid availableFrom date is required'),

  body('availableUntil')
    .isISO8601()
    .withMessage('Valid availableUntil date is required'),

  body('pickupContact.name')
    .optional()
    .trim(),

  body('pickupContact.phone')
    .optional()
    .matches(/^\d{10}$/)
    .withMessage('Pickup contact phone must be exactly 10 digits'),

  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),

  body('notes')
    .optional()
    .trim(),

  body('aiGenerated')
    .optional()
    .isBoolean()
    .withMessage('aiGenerated must be true or false'),
];

exports.assignVolunteer = [
  body('volunteerId')
    .notEmpty()
    .withMessage('Volunteer ID is required')
    .isMongoId()
    .withMessage('Invalid Volunteer ID'),
  body('deliveryDestination')
    .exists()
    .withMessage('Delivery destination is required')
    .isIn(['ngo_office', 'beneficiary_address'])
    .withMessage('Delivery destination must be ngo_office or beneficiary_address'),
  body('beneficiaryAddress')
    .if(body('deliveryDestination').equals('beneficiary_address'))
    .notEmpty()
    .withMessage('Beneficiary address is required when destination is beneficiary address')
    .trim(),
];

exports.confirmDonation = [
  body('confirmed')
    .exists()
    .withMessage('Confirmation decision is required')
    .isBoolean()
    .withMessage('confirmed must be true or false'),
];

exports.setDeliveryDestination = [
  body('deliveryDestination')
    .exists()
    .withMessage('Delivery destination is required')
    .isIn(['ngo_office', 'beneficiary_address'])
    .withMessage('Delivery destination must be ngo_office or beneficiary_address'),
  body('beneficiaryAddress')
    .if(body('deliveryDestination').equals('beneficiary_address'))
    .notEmpty()
    .withMessage('Beneficiary address is required when destination is beneficiary address')
    .trim(),
];

exports.updateDonation = [
  body('foods')
    .isArray({ min: 1 })
    .withMessage('At least one food item is required'),

  body('foods.*.name')
    .trim()
    .notEmpty()
    .withMessage('Food name is required'),

  body('foods.*.quantity')
    .isFloat({ gt: 0 })
    .withMessage('Quantity must be greater than 0'),

  body('foods.*.unit')
    .trim()
    .notEmpty()
    .withMessage('Unit is required'),

  body('pickupAddress')
    .trim()
    .notEmpty()
    .withMessage('Pickup address is required'),

  body('location.latitude')
    .isFloat()
    .withMessage('Valid latitude is required'),

  body('location.longitude')
    .isFloat()
    .withMessage('Valid longitude is required'),

  body('availableFrom')
    .isISO8601()
    .withMessage('Valid availableFrom date is required'),

  body('availableUntil')
    .isISO8601()
    .withMessage('Valid availableUntil date is required'),

  body('pickupContact.name')
    .optional()
    .trim(),

  body('pickupContact.phone')
    .optional()
    .matches(/^\d{10}$/)
    .withMessage('Pickup contact phone must be exactly 10 digits'),

  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),

  body('notes')
    .optional()
    .trim(),
];