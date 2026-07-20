const Donation = require('../models/Donation');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');

exports.getDonorDashboard = catchAsync(async (req, res, next) => {
    const donorId = req.user._id;

    const [
        totalDonations,
        activeDonations,
        deliverySuccessfulDonations,
        cancelledDonations,
        expiredDonations,
        recentDonations,
      ] = await Promise.all([
        Donation.countDocuments({
          donor: donorId,
        }),

        Donation.countDocuments({
            donor: donorId,
            status: {
                $in: [
                    'created',
                    'accepted',
                    'awaiting_confirmation',
                    'volunteer_assigned',
                    'picked_up',
                    'delivery_completed',
                ],
            },
        }),

        Donation.countDocuments({
          donor: donorId,
          status: 'delivery_successful',
        }),

        Donation.countDocuments({
          donor: donorId,
          status: 'cancelled',
        }),

        Donation.countDocuments({
          donor: donorId,
          status: 'expired',
        }),

        Donation.find({
          donor: donorId,
        })
            .select('foods status pickupAddress createdAt availableUntil')
            .sort({ createdAt: -1 })
            .limit(5),
    ]);

    res.status(200).json({
        success: true,
        data: {
            summary: {
                totalDonations,
                activeDonations,
                deliverySuccessfulDonations,
                cancelledDonations,
                expiredDonations,
            },
            recentDonations,
        },
    });
});

exports.getNGODashboard = catchAsync(async (req, res, next) => {
    const ngoId = req.user._id;

    const [
        availableDonations,
        acceptedDonations,
        awaitingConfirmationDonations,
        volunteerAssignedDonations,
        pickedUpDonations,
        deliveryCompletedDonations,
        deliverySuccessfulDonations,
        totalVolunteers,
        availableVolunteers,
        pendingConfirmationVolunteers,
        onDeliveryVolunteers,
    ] = await Promise.all([
        Donation.countDocuments({
            status: 'created',
        }),

        Donation.countDocuments({
            assignedNGO: ngoId,
            status: 'accepted',
        }),

        Donation.countDocuments({
            assignedNGO: ngoId,
            status: 'awaiting_confirmation',
        }),

        Donation.countDocuments({
            assignedNGO: ngoId,
            status: 'volunteer_assigned',
        }),

        Donation.countDocuments({
            assignedNGO: ngoId,
            status: 'picked_up',
        }),

        Donation.countDocuments({
            assignedNGO: ngoId,
            status: 'delivery_completed',
        }),

        Donation.countDocuments({
            assignedNGO: ngoId,
            status: 'delivery_successful',
        }),

        User.countDocuments({
            ngo: ngoId,
            role: 'volunteer',
        }),

        User.countDocuments({
            ngo: ngoId,
            role: 'volunteer',
            availability: 'available',
        }),

        User.countDocuments({
            ngo: ngoId,
            role: 'volunteer',
            availability: 'pending_confirmation',
        }),

        User.countDocuments({
            ngo: ngoId,
            role: 'volunteer',
            availability: 'on_delivery',
        }),
    ]);

    res.status(200).json({
        success: true,
        data: {
            summary: {
                availableDonations,
                acceptedDonations,
                awaitingConfirmationDonations,
                volunteerAssignedDonations,
                pickedUpDonations,
                deliveryCompletedDonations,
                deliverySuccessfulDonations,
                totalVolunteers,
                availableVolunteers,
                pendingConfirmationVolunteers,
                onDeliveryVolunteers,
            },
        },
    });
});

exports.getVolunteerDashboard = catchAsync(async (req, res, next) => {
    const volunteerId = req.user._id;

    const [
      assignedDonations,
      pickedUpDonations,
      deliverySuccessfulDonations,
      recentDonations,
      volunteer,
    ] = await Promise.all([
      Donation.countDocuments({
        assignedVolunteer: volunteerId,
        status: 'volunteer_assigned',
      }),

      Donation.countDocuments({
        assignedVolunteer: volunteerId,
        status: 'picked_up',
      }),

      Donation.countDocuments({
        assignedVolunteer: volunteerId,
        status: 'delivery_successful',
      }),

      Donation.find({
        assignedVolunteer: volunteerId,
      })
        .select('foods status pickupAddress createdAt availableUntil')
        .sort({ createdAt: -1 })
        .limit(5),

      User.findById(volunteerId).select('availability status'),
    ]);

    res.status(200).json({
        success: true,
        data: {
            summary: {
                assignedDonations,
                pickedUpDonations,
                deliverySuccessfulDonations,
                availability: volunteer.availability,
                status: volunteer.status,
            },
            recentDonations,
        },
    });
});

exports.getAdminDashboard = catchAsync(async (req, res, next) => {
    const [
      totalDonors,
      totalNGOs,
      totalVolunteers,
      totalDonations,
      createdDonations,
      acceptedDonations,
      awaitingConfirmationDonations,
      volunteerAssignedDonations,
      pickedUpDonations,
      deliveryCompletedDonations,
      deliverySuccessfulDonations,
      cancelledDonations,
      expiredDonations,
      recentDonations,
    ] = await Promise.all([
      User.countDocuments({ role: 'donor' }),

      User.countDocuments({ role: 'ngo' }),

      User.countDocuments({ role: 'volunteer' }),

      Donation.countDocuments(),

      Donation.countDocuments({ status: 'created' }),

      Donation.countDocuments({ status: 'accepted' }),

      Donation.countDocuments({ status: 'awaiting_confirmation' }),

      Donation.countDocuments({ status: 'volunteer_assigned' }),

      Donation.countDocuments({ status: 'picked_up' }),

      Donation.countDocuments({ status: 'delivery_completed' }),

      Donation.countDocuments({ status: 'delivery_successful' }),

      Donation.countDocuments({ status: 'cancelled' }),

      Donation.countDocuments({ status: 'expired' }),

      Donation.find()
        .select(
          'foods status pickupAddress createdAt availableUntil donor assignedNGO assignedVolunteer'
        )
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.status(200).json({
        success: true,
        data: {
            summary: {
                totalDonors,
                totalNGOs,
                totalVolunteers,
                totalDonations,
                createdDonations,
                acceptedDonations,
                awaitingConfirmationDonations,
                volunteerAssignedDonations,
                pickedUpDonations,
                deliveryCompletedDonations,
                deliverySuccessfulDonations,
                cancelledDonations,
                expiredDonations,
            },
            recentDonations,
        },
    });
});