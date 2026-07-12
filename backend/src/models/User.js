const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ROLES = ['donor', 'ngo', 'volunteer', 'admin'];
const STATUSES = ['active', 'pending', 'suspended'];
const AVAILABILITY = [
  'available',
  'pending_confirmation',
  'on_delivery',
  'not_available',
];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      unique: true,
      trim: true,
      match: [/^\d{10}$/, 'Phone must be exactly 10 digits'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ROLES,
        message: 'Role must be donor, ngo, volunteer, or admin',
      },
      required: [true, 'Role is required'],
    },
    organizationName: {
      type: String,
      trim: true,
      required: [
        function requiredOrganizationName() {
          return this.role === 'ngo' || this.role === 'volunteer';
        },
        'Organization name is required for this role',
      ],
    },
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: function () {
        return this.role === 'volunteer';
      },
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    availability: {
      type: String,
      enum: AVAILABILITY,
      default: 'not_available',
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be active, pending, or suspended',
      },
      default: 'active',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
module.exports.STATUSES = STATUSES;
module.exports.AVAILABILITY = AVAILABILITY;
