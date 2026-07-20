const { body } = require('express-validator');
const { ROLES } = require('../models/User');

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(/^\d{10}$/)
    .withMessage('Phone must be exactly 10 digits'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('role')
    .notEmpty()
    .withMessage('Role is required')
    .isIn(ROLES.filter((r) => r !== 'admin' && r !== 'volunteer'))
    .withMessage('Invalid role. Choose donor or ngo'),
  body('organizationName')
    .optional({ values: 'falsy' })
    .trim()
    .custom((value, { req }) => {
      if (req.body.role === 'ngo' && !value) {
        throw new Error('Organization name is required for NGO accounts.');
      }
      return true;
    }),
];

const loginValidation = [
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(/^\d{10}$/)
    .withMessage('Phone must be exactly 10 digits'),
  body('password').notEmpty().withMessage('Password is required'),
];

const changeTemporaryPasswordValidation = [
  body('oldPassword')
    .trim()
    .notEmpty()
    .withMessage('Old password is required'),
  body('newPassword')
    .trim()
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
];

module.exports = { registerValidation, loginValidation, changeTemporaryPasswordValidation };
