const User = require('../models/User');
const Donation = require('../models/Donation');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.getAllDonors = catchAsync(async (req, res) => {
    const donors = await User.find({ role: 'donor'}).select('-password');

    res.status(200).json({
        success: true,
        results: donors.length,
        data: {
            donors,
        },
    });
});

exports.getAllNGOs = catchAsync(async (req, res) => {
    const ngos = await User.find({ role: 'ngo' }).select('-password');
  
    res.status(200).json({
        success: true,
        results: ngos.length,
        data: {
            ngos,
        },
    });
});

exports.getAllVolunteers = catchAsync(async (req, res) => {
    const volunteers = await User.find({ role: 'volunteer' }).select('-password');
  
    res.status(200).json({
        success: true,
        results: volunteers.length,
        data: {
            volunteers,
        },
    });
});

exports.getAllDonations = catchAsync(async (req, res) => {
    const donations = await Donation.find()
      .populate('donor', 'name phone')
      .populate('assignedNGO', 'name phone organizationName')
      .populate('assignedVolunteer', 'name phone')
      .sort({ createdAt: -1 });
  
    res.status(200).json({
        success: true,
        results: donations.length,
        data: {
            donations,
        },
    });
});

exports.getUserById = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-password');
  
    if (!user) {
      return next(new AppError('User not found.', 404));
    }
  
    res.status(200).json({
        success: true,
        data: {
            user,
        },
    });
});

exports.getDonationById = catchAsync(async (req, res, next) => {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name phone')
      .populate('assignedNGO', 'name phone organizationName')
      .populate('assignedVolunteer', 'name phone');
  
    if (!donation) {
      return next(new AppError('Donation not found.', 404));
    }
  
    res.status(200).json({
        success: true,
        data: {
            donation,
      } ,
    });
});

exports.getDashboardSummary = catchAsync(async (req, res) => {
    const [
      donors,
      ngos,
      volunteers,
      admins,
      totalDonations,
      created,
      accepted,
      volunteerAssigned,
      pickedUp,
      delivered,
      cancelled,
      expired
    ] = await Promise.all([
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'ngo' }),
      User.countDocuments({ role: 'volunteer' }),
      User.countDocuments({ role: 'admin' }),
  
      Donation.countDocuments(),
  
      Donation.countDocuments({ status: 'created' }),
      Donation.countDocuments({ status: 'accepted' }),
      Donation.countDocuments({ status: 'volunteer_assigned' }),
      Donation.countDocuments({ status: 'picked_up' }),
      Donation.countDocuments({ status: 'delivered' }),
      Donation.countDocuments({ status: 'cancelled' }),
      Donation.countDocuments({ status: 'expired' })
    ]);
  
    const today = new Date();
    today.setHours(0, 0, 0, 0);
  
    const todayDonations = await Donation.countDocuments({
        createdAt: {
            $gte: today
        }
    });
  
    res.status(200).json({
        success: true,
        data: {
            users: {
                donors,
                ngos,
                volunteers,
                admins
            },
            donations: {
                total: totalDonations,
                today: todayDonations,
                created,
                accepted,
                volunteerAssigned,
                pickedUp,
                delivered,
                cancelled,
                expired
            }
        }
    });
});