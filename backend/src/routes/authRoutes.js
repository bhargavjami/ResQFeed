const express = require('express');
const { register, login, getMe, changeTemporaryPassword, } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { registerValidation, loginValidation, changeTemporaryPasswordValidation } = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post(
    '/change-temporary-password',
    protect,
    changeTemporaryPasswordValidation,
    validate,
    changeTemporaryPassword
  );
router.get('/me', protect, getMe);

module.exports = router;
