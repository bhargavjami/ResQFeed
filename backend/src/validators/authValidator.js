const { body } = require('express-validator');
const { ROLES } = require('../models/User');

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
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
    .isIn(ROLES.filter((r) => r !== 'admin'))
    .withMessage('Invalid role. Choose donor, ngo, or volunteer'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[+]?[\d\s-()]{10,15}$/)
    .withMessage('Please provide a valid phone number'),
  body('organizationName')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('Organization name cannot exceed 150 characters'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { registerValidation, loginValidation };
