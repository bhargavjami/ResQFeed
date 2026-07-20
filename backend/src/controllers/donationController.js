const Donation = require('../models/Donation');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.createDonation = catchAsync(async (req, res, next) => {
  const {
    foods,
    pickupAddress,
    location,
    availableFrom,
    availableUntil,
    pickupContact,
    aiGenerated,
    images,
    notes,
  } = req.body;

  if (new Date(availableUntil) <= new Date(availableFrom)) {
    return next(
      new AppError(
        'Available until time must be later than available from time.',
        400
      )
    );
  }

  const donation = await Donation.create({
    donor: req.user._id,
    foods,
    pickupAddress,
    location,
    availableFrom,
    availableUntil,
    pickupContact,
    aiGenerated,
    images,
    notes,
  });

  res.status(201).json({
    success: true,
    message: 'Donation created successfully.',
    data: {
      donation,
    },
  });
});

exports.getMyDonations = catchAsync(async (req, res) => {
  const donations = await Donation.find({
    donor: req.user._id,
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    results: donations.length,
    data: {
      donations,
    },
  });
});

exports.getDonationById = catchAsync(async (req, res, next) => {
  const donation = await Donation.findOne({
    _id: req.params.id,
    donor: req.user._id,
  })
    .populate('assignedNGO', 'name organizationName phone')
    .populate('assignedVolunteer', 'name phone');

  if (!donation) {
    return next(new AppError('Donation not found.', 404));
  }

  res.status(200).json({
    success: true,
    data: {
      donation,
    },
  });
});

exports.updateDonation = catchAsync(async (req, res, next) => {
  const donation = await Donation.findOne({
    _id: req.params.id,
    donor: req.user._id,
  });

  if (!donation) {
    return next(new AppError('Donation not found.', 404));
  }

  if (donation.assignedVolunteer) {
    return next(
      new AppError(
        'Donation cannot be updated after a volunteer has been assigned.',
        400
      )
    );
  }

  const fieldsToUpdate = [
    'foods',
    'pickupAddress',
    'location',
    'availableFrom',
    'availableUntil',
    'pickupContact',
    'images',
    'notes',
  ];

  fieldsToUpdate.forEach((field) => {
    if (req.body[field] !== undefined) {
      donation[field] = req.body[field];
    }
  });

  await donation.save();

  res.status(200).json({
    success: true,
    message: 'Donation updated successfully.',
    data: {
      donation,
    },
  });
});

exports.cancelDonation = catchAsync(async (req, res, next) => {
  const donation = await Donation.findOne({
    _id: req.params.id,
    donor: req.user._id,
  });

  if (!donation) {
    return next(new AppError('Donation not found.', 404));
  }

  if (donation.assignedVolunteer) {
    return next(
      new AppError(
        'Donation cannot be cancelled after a volunteer has been assigned.',
        400
      )
    );
  }

  if (donation.status === 'cancelled') {
    return next(new AppError('Donation is already cancelled.', 400));
  }

  if (donation.status === 'expired') {
    return next(new AppError('Expired donations cannot be cancelled.', 400));
  }

  donation.status = 'cancelled';

  await donation.save();

  res.status(200).json({
    success: true,
    message: 'Donation cancelled successfully.',
    data: {
      donation,
    },
  });
});

exports.getAvailableDonations = catchAsync(async (_req, res) => {
  const donations = await Donation.find({
    status: 'created',
    assignedNGO: null,
    assignedVolunteer: null,
  })
    .populate('donor', 'name phone')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    results: donations.length,
    data: {
      donations,
    },
  });
});

exports.acceptDonation = catchAsync(async (req, res, next) => {
  const donation = await Donation.findById(req.params.id);

  if (!donation) {
    return next(new AppError('Donation not found.', 404));
  }

  if (donation.status !== 'created') {
    return next(
      new AppError(
        'Donation has already been accepted by another NGO.',
        400
      )
    );
  }

  donation.status = 'accepted';
  donation.assignedNGO = req.user._id;
  donation.acceptedAt = new Date();

  await donation.save();

  res.status(200).json({
    success: true,
    message: 'Donation accepted successfully.',
    data: {
      donation,
    },
  });
});

exports.getAcceptedDonations = catchAsync(async (req, res) => {
  const donations = await Donation.find({
    assignedNGO: req.user._id,
    status: 'accepted',
  })
    .populate('donor', 'name phone')
    .sort({ acceptedAt: -1 });

  res.status(200).json({
    success: true,
    results: donations.length,
    data: {
      donations,
    },
  });
});

exports.getVerificationDonations = catchAsync(async (req, res) => {
  const donations = await Donation.find({
    assignedNGO: req.user._id,
    status: 'delivery_completed',
  })
    .populate('donor', 'name phone')
    .populate('assignedVolunteer', 'name phone')
    .sort({ deliveredAt: -1 });

  res.status(200).json({
    success: true,
    results: donations.length,
    data: {
      donations,
    },
  });
});

exports.assignVolunteer = catchAsync(async (req, res, next) => {
  const { volunteerId, deliveryDestination, beneficiaryAddress } = req.body;

  const donation = await Donation.findOne({
    _id: req.params.id,
    assignedNGO: req.user._id,
    status: 'accepted',
  });

  if (!donation) {
    return next(
      new AppError(
        'Donation not found or is not available for volunteer assignment.',
        404
      )
    );
  }

  const volunteer = await User.findOne({
    _id: volunteerId,
    role: 'volunteer',
    ngo: req.user._id,
  });

  if (!volunteer) {
    return next(
      new AppError('Volunteer not found for your NGO.', 404)
    );
  }

  if (volunteer.status !== 'active') {
    return next(
      new AppError('Volunteer account is not active.', 400)
    );
  }

  if (volunteer.availability !== 'available') {
    return next(
      new AppError('Volunteer is not available for assignment.', 400)
    );
  }

  if (!deliveryDestination || !['ngo_office', 'beneficiary_address'].includes(deliveryDestination)) {
    return next(new AppError('Valid delivery destination is required.', 400));
  }

  if (deliveryDestination === 'beneficiary_address' && !beneficiaryAddress) {
    return next(new AppError('Beneficiary address is required when destination is beneficiary address.', 400));
  }

  donation.pendingVolunteer = volunteer._id;
  donation.status = 'awaiting_confirmation';
  donation.deliveryDestination = deliveryDestination;
  donation.beneficiaryAddress = deliveryDestination === 'beneficiary_address' ? beneficiaryAddress : null;

  volunteer.availability = 'pending_confirmation';

  await donation.save();
  await volunteer.save();

  res.status(200).json({
    success: true,
    message: 'Waiting for donor confirmation.',
    data: {
      donation,
    },
  });
});

exports.getMyAssignedDonation = catchAsync(async (req, res, next) => {
  const donation = await Donation.findOne({
    assignedVolunteer: req.user._id,
    status: {
      $in: ['volunteer_assigned', 'picked_up'],
    },
  })
    .populate('donor', 'name phone')
    .populate('assignedNGO', 'name organizationName phone');

  if (!donation) {
    return next(new AppError('No assigned donation found.', 404));
  }

  res.status(200).json({
    success: true,
    data: {
      donation,
    },
  });
});

exports.markDonationPickedUp = catchAsync(async (req, res, next) => {
  const donation = await Donation.findOne({
    _id: req.params.id,
    assignedVolunteer: req.user._id,
  });

  if (!donation) {
    return next(new AppError('Assigned donation not found.', 404));
  }

  if (donation.status !== 'volunteer_assigned') {
    return next(
      new AppError(
        'Only assigned donations can be marked as picked up.',
        400
      )
    );
  }

  donation.status = 'picked_up';
  donation.pickedUpAt = new Date();

  await donation.save();

  res.status(200).json({
    success: true,
    message: 'Donation marked as picked up successfully.',
    data: {
      donation,
    },
  });
});

exports.markDonationDelivered = catchAsync(async (req, res, next) => {
  const donation = await Donation.findOne({
    _id: req.params.id,
    assignedVolunteer: req.user._id,
  });

  if (!donation) {
    return next(new AppError('Assigned donation not found.', 404));
  }

  if (donation.status !== 'picked_up') {
    return next(
      new AppError(
        'Only picked up donations can be marked as delivered.',
        400
      )
    );
  }

  donation.status = 'delivery_completed';
  donation.deliveredAt = new Date();

  await donation.save();

  // Volunteer becomes unavailable after completing delivery
  req.user.availability = 'not_available';
  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Donation marked as delivery completed successfully.',
    data: {
      donation,
    },
  });
});

exports.confirmDonation = catchAsync(async (req, res, next) => {
  const { confirmed } = req.body;

  const donation = await Donation.findOne({
    _id: req.params.id,
    donor: req.user._id,
  });

  if (!donation) {
    return next(new AppError('Donation not found.', 404));
  }

  if (donation.status !== 'awaiting_confirmation') {
    return next(
      new AppError('Donation is not awaiting confirmation.', 400)
    );
  }
  
  if (confirmed === true) {
    const volunteer = await User.findById(donation.pendingVolunteer);
  
    if (!volunteer) {
      return next(new AppError('Pending volunteer not found.', 404));
    }
  
    donation.assignedVolunteer = donation.pendingVolunteer;
    donation.pendingVolunteer = null;
    donation.status = 'volunteer_assigned';
    donation.volunteerAssignedAt = new Date();
  
    volunteer.availability = 'on_delivery';
  
    await donation.save();
    await volunteer.save();
  
    return res.status(200).json({
      success: true,
      message: 'Donation confirmed and volunteer assigned successfully.',
      data: {
        donation,
      },
    });
  }

  if (confirmed === false) {
    const volunteer = await User.findById(donation.pendingVolunteer);

    if (!volunteer) {
      return next(new AppError('Pending volunteer not found.', 404));
    }

    donation.status = 'cancelled';
    donation.pendingVolunteer = null;

    volunteer.availability = 'available';

    await donation.save();
    await volunteer.save();

    return res.status(200).json({
      success: true,
      message: 'Donation cancelled successfully.',
      data: {
        donation,
      },
    });
  }

});

exports.verifyDelivery = catchAsync(async (req, res, next) => {
  const donation = await Donation.findOne({
    _id: req.params.id,
    assignedNGO: req.user._id,
  });

  if (!donation) {
    return next(new AppError('Donation not found or not assigned to your NGO.', 404));
  }

  if (donation.status !== 'delivery_completed') {
    return next(
      new AppError(
        'Only completed deliveries can be verified.',
        400
      )
    );
  }

  donation.status = 'delivery_successful';
  donation.verifiedAt = new Date();
  donation.verifiedBy = req.user._id;

  await donation.save();

  res.status(200).json({
    success: true,
    message: 'Delivery verified successfully.',
    data: {
      donation,
    },
  });
});

exports.setDeliveryDestination = catchAsync(async (req, res, next) => {
  const { deliveryDestination, beneficiaryAddress } = req.body;

  const donation = await Donation.findOne({
    _id: req.params.id,
    assignedNGO: req.user._id,
    status: 'accepted',
  });

  if (!donation) {
    return next(new AppError('Donation not found or not available for destination selection.', 404));
  }

  if (!deliveryDestination || !['ngo_office', 'beneficiary_address'].includes(deliveryDestination)) {
    return next(new AppError('Valid delivery destination is required.', 400));
  }

  if (deliveryDestination === 'beneficiary_address' && !beneficiaryAddress) {
    return next(new AppError('Beneficiary address is required when destination is beneficiary address.', 400));
  }

  donation.deliveryDestination = deliveryDestination;
  donation.beneficiaryAddress = deliveryDestination === 'beneficiary_address' ? beneficiaryAddress : null;

  await donation.save();

  res.status(200).json({
    success: true,
    message: 'Delivery destination set successfully.',
    data: {
      donation,
    },
  });
});