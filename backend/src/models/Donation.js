const mongoose = require('mongoose');

const DONATION_STATUSES = [
    'created',
    'accepted',
    'awaiting_confirmation',
    'volunteer_assigned',
    'picked_up',
    'delivery_completed',
    'delivery_successful',
    'cancelled',
    'expired',
];

const donationSchema = new mongoose.Schema(
  {
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Donor is required'],
      },
      
    foods: {
        type: [
            {
                name: {
                    type: String,
                    required: [true, 'Food name is required'],
                    trim: true,
                },
                quantity: {
                    type: Number,
                    required: [true, 'Quantity is required'],
                    min: [1, 'Quantity must be greater than 0'],
                },
                unit: {
                    type: String,
                    required: [true, 'Unit is required'],
                    trim: true,
                },
            },
        ],
        required: [true, 'At least one food item is required'],
    },
      
    status: {
        type: String,
        enum: {
          values: DONATION_STATUSES,
          message: 'Invalid donation status',
        },
        default: 'created',
    },
    pickupAddress: {
        type: String,
        required: [true, 'Pickup address is required'],
        trim: true,
    },
      
    location: {
        latitude: {
            type: Number,
            required: [true, 'Latitude is required'],
        },
        longitude: {
            type: Number,
            required: [true, 'Longitude is required'],
        },
    },
      
    availableFrom: {
        type: Date,
        required: [true, 'Available from time is required'],
    },
      
    availableUntil: {
        type: Date,
        required: [true, 'Available until time is required'],
    },
      
    pickupContact: {
        name: {
          type: String,
          trim: true,
        },
        phone: {
          type: String,
          trim: true,
          match: [/^\d{10}$/, 'Phone must be exactly 10 digits'],
        },
    },

    assignedNGO: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
      
    acceptedAt: {
        type: Date,
        default: null,
    },
      
    assignedVolunteer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },

    pendingVolunteer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
      
    volunteerAssignedAt: {
        type: Date,
        default: null,
    },
      
    pickedUpAt: {
        type: Date,
        default: null,
    },
      
    deliveredAt: {
        type: Date,
        default: null,
    },

    deliveryDestination: {
        type: String,
        enum: ['ngo_office', 'beneficiary_address'],
        default: null,
    },

    beneficiaryAddress: {
        type: String,
        trim: true,
        default: null,
    },

    verifiedAt: {
        type: Date,
        default: null,
    },

    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },

    aiGenerated: {
        type: Boolean,
        default: false,
    },
      
    images: {
        type: [String],
        default: [],
    },
      
    notes: {
        type: String,
        trim: true,
        default: '',
    },
  },

  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Donation', donationSchema);
module.exports.DONATION_STATUSES = DONATION_STATUSES;