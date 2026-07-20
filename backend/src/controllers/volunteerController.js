const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const generateTemporaryPassword = require('../utils/generateTemporaryPassword');

exports.createVolunteer = catchAsync(async (req, res, next) => {
    const { name, phone } = req.body;

    const existingUser = await User.findOne({ phone });
    
    if (existingUser) {
      return next(new AppError('A user with this phone number already exists.', 400));
    }
    const temporaryPassword = generateTemporaryPassword();

    const volunteer = await User.create({
        name,
        phone,
        password: temporaryPassword,
      
        role: 'volunteer',
      
        ngo: req.user._id,
      
        organizationName: req.user.organizationName,
      
        mustChangePassword: true,
      
        availability: 'not_available',
      
        status: 'pending',
    });

    res.status(201).json({
        success: true,
        message: 'Volunteer created successfully.',
        data: {
          volunteer,
          temporaryPassword,
        },
    }); 
});

exports.getVolunteers = catchAsync(async (req, res) => {
  const volunteers = await User.find({
    ngo: req.user._id,
    role: 'volunteer',
  }).select('-password');

  res.status(200).json({
    success: true,
    results: volunteers.length,
    data: {
      volunteers,
    },
  });
});

exports.getVolunteerById = catchAsync(async (req, res, next) => {
  const volunteer = await User.findOne({
    _id: req.params.id,
    ngo: req.user._id,
    role: 'volunteer',
  }).select('-password');

  if (!volunteer) {
    return next(new AppError('Volunteer not found.', 404));
  }

  res.status(200).json({
    success: true,
    data: {
      volunteer,
    },
  });
});

exports.getMyProfile = catchAsync(async (req, res) => {
  const volunteer = await User.findById(req.user._id).select('-password');

  res.status(200).json({
    success: true,
    data: {
      volunteer,
    },
  });
});

exports.updateAvailability = catchAsync(async (req, res, next) => {
  const { availability } = req.body;

  const volunteer = await User.findById(req.user._id);

  if (!volunteer) {
    return next(new AppError('Volunteer not found.', 404));
  }

  volunteer.availability = availability;

  await volunteer.save();

  res.status(200).json({
    success: true,
    message: 'Availability updated successfully.',
    data: {
      volunteer,
    },
  });
});

exports.updateStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;

  const volunteer = await User.findOne({
    _id: req.params.id,
    ngo: req.user._id,
    role: 'volunteer',
  });

  if (!volunteer) {
    return next(new AppError('Volunteer not found.', 404));
  }

  volunteer.status = status;

  await volunteer.save();

  res.status(200).json({
    success: true,
    message: 'Volunteer status updated successfully.',
    data: {
      volunteer,
    },
  });
});

exports.updateVolunteer = catchAsync(async (req, res, next) => {
  const { name, phone } = req.body;

  const volunteer = await User.findOne({
    _id: req.params.id,
    ngo: req.user._id,
    role: 'volunteer',
  });

  if (!volunteer) {
    return next(new AppError('Volunteer not found.', 404));
  }

  const existingUser = await User.findOne({
    phone,
    _id: { $ne: volunteer._id },
  });

  if (existingUser) {
    return next(
      new AppError('A user with this phone number already exists.', 400)
    );
  }

  volunteer.name = name;
  volunteer.phone = phone;

  await volunteer.save();

  res.status(200).json({
    success: true,
    message: 'Volunteer updated successfully.',
    data: {
      volunteer,
    },
  });
});