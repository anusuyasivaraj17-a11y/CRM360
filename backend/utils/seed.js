// Seed script: creates demo users for quick testing
// Run with: npm run seed
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('../config/db');
const User = require('../models/User');

const seed = async () => {
  await connectDB();

  const demoUsers = [
    { name: 'Admin User', email: 'admin@crm360.com', password: 'password123', role: 'admin' },
    { name: 'Sales Manager', email: 'manager@crm360.com', password: 'password123', role: 'sales_manager' },
    { name: 'Sales Executive', email: 'executive@crm360.com', password: 'password123', role: 'sales_executive' },
  ];

  for (const u of demoUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create(u);
      console.log(`Created demo user: ${u.email} / password123`);
    } else {
      console.log(`Demo user already exists: ${u.email}`);
    }
  }

  console.log('Seeding complete.');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
