require('dotenv').config();
const { connectDB } = require('../config/db');
const { reseedAll } = require('../services/dataStore');

(async () => {
  await connectDB();
  await reseedAll();
  console.log('✅ Database reseeded successfully.');
  process.exit(0);
})();
