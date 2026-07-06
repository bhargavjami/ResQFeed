const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

const signToken = (userId) =>
  jwt.sign({ id: userId }, jwtSecret, { expiresIn: jwtExpiresIn });

const sendAuthResponse = (user, res, statusCode) => {
  const token = signToken(user._id);

  res.status(statusCode).json({
    success: true,
    message: statusCode === 201 ? 'Account created successfully' : 'Login successful',
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        organizationName: user.organizationName,
        isVerified: user.isVerified,
      },
    },
  });
};

const register = catchAsync(async (req, res, next) => {
  const { name, email, password, role, phone, organizationName } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  if (role === 'ngo' && !organizationName?.trim()) {
    return next(new AppError('Organization name is required for NGO accounts.', 400));
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    organizationName: role === 'ngo' ? organizationName : undefined,
    isVerified: role === 'donor',
  });

  sendAuthResponse(user, res, 201);
});

const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Contact support.', 403));
  }

  user.password = undefined;
  sendAuthResponse(user, res, 200);
});

const getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        phone: req.user.phone,
        organizationName: req.user.organizationName,
        isVerified: req.user.isVerified,
        createdAt: req.user.createdAt,
      },
    },
  });
});

module.exports = { register, login, getMe };
