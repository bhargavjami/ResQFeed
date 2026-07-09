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
        phone: user.phone,
        role: user.role,
        organizationName: user.organizationName,
        status: user.status,
      },
    },
  });
};

const register = catchAsync(async (req, res, next) => {
  const { name, phone, password, role, organizationName } = req.body;

  const existingUser = await User.findOne({ phone });
  if (existingUser) {
    return next(new AppError('An account with this phone number already exists.', 409));
  }

  if (role === 'ngo' && !organizationName?.trim()) {
    return next(new AppError('Organization name is required for NGO accounts.', 400));
  }

  const user = await User.create({
    name,
    phone,
    password,
    role,
    organizationName: organizationName?.trim() || undefined,
  });

  sendAuthResponse(user, res, 201);
});

const login = catchAsync(async (req, res, next) => {
  const { phone, password } = req.body;

  const user = await User.findOne({ phone }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid phone or password.', 401));
  }

  // Volunteer First Login
  if (user.role === 'volunteer' && !user.password) {
    return res.status(200).json({
      success: true,
      message: 'Temporary password verified. Please create a new password.',
      data: {
        mustChangePassword: true,
      },
    });
  }

  if (user.status === 'pending') {
    return next(new AppError('Your account is pending approval. Please contact support.', 403));
  }

  if (user.status === 'suspended') {
    return next(new AppError('Your account has been suspended. Contact support.', 403));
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
        phone: req.user.phone,
        role: req.user.role,
        organizationName: req.user.organizationName,
        status: req.user.status,
        createdAt: req.user.createdAt,
      },
    },
  });
});

const changeTemporaryPassword = catchAsync(async (req, res, next) => {
  const { phone, temporaryPassword, newPassword } = req.body;

  const user = await User.findOne({ phone }).select('+password');

  if (!user) {
    return next(new AppError('Volunteer not found.', 404));
  }

  if (user.role !== 'volunteer') {
    return next(new AppError('This account is not a volunteer account.', 400));
  }

  const isPasswordCorrect = await user.comparePassword(temporaryPassword);
  
  if (!isPasswordCorrect) {
    return next(new AppError('Temporary password is incorrect.', 401));
  }
  
  if (!user.mustChangePassword) {
    return next(
      new AppError(
        'Password has already been changed. Please log in normally.',
        400
      )
    );
  }

  user.password = newPassword;

  user.mustChangePassword = false;

  user.status = 'active';

  user.availability = 'available';

  await user.save();

  user.password = undefined;

  sendAuthResponse(user, res, 200);

});

module.exports = { register, login, getMe, changeTemporaryPassword, };
