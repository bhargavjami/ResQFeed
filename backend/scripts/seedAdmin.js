require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const { mongodbUri } = require('../src/config/env');

const seedAdmin = async () => {
  try {
    await mongoose.connect(mongodbUri);
    console.log('Connected to MongoDB');

    const adminPhone = process.env.ADMIN_PHONE || '9999999999';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

    const existingAdmin = await User.findOne({ phone: adminPhone });
    if (existingAdmin) {
      console.log(`Admin already exists: ${adminPhone}`);
      process.exit(0);
    }

    await User.create({
      name: 'System Admin',
      phone: adminPhone,
      password: adminPassword,
      role: 'admin',
    });

    console.log('Admin user created successfully');
    console.log(`Phone: ${adminPhone}`);
    console.log(`Password: ${adminPassword}`);
    console.log('Change the password after first login in production.');
    process.exit(0);
  } catch (error) {
    console.error(error.stack);
    process.exit(1);
  }
};

seedAdmin();
