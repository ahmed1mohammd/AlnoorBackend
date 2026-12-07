const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const env = require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const Package = require('../models/Package');

async function seed() {
  await connectDB();

  const adminPhone = process.env.ADMIN_PHONE || '+201000000000';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const adminName = process.env.ADMIN_NAME || 'Academy Admin';

  const existingAdmin = await User.findOne({ phone: adminPhone });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, env.BCRYPT_SALT_ROUNDS);
    await User.create({
      name: adminName,
      phone: adminPhone,
      passwordHash,
      role: 'admin',
      isActive: true,
    });
    console.log(`Admin user created for phone ${adminPhone}`);
  } else {
    console.log('Admin user already exists');
  }

  const defaultPackages = [
    { name: 'Individual 4 Lessons', type: 'individual', lessonsPerMonth: 4, priceEGP: 140 },
    { name: 'Individual 8 Lessons', type: 'individual', lessonsPerMonth: 8, priceEGP: 280 },
    { name: 'Individual 12 Lessons', type: 'individual', lessonsPerMonth: 12, priceEGP: 420 },
    { name: 'Group Weekly', type: 'group', lessonsPerMonth: 4, priceEGP: 150 },
  ];

  for (const pkg of defaultPackages) {
    await Package.updateOne(
      { name: pkg.name, type: pkg.type },
      { $setOnInsert: pkg },
      { upsert: true }
    );
  }
  console.log('Default packages verified');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
