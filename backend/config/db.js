const mongoose = require('mongoose');

let dbMode = 'local'; // 'mongodb' | 'local'

async function connectDB() {
  const uri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
  if (!uri) {
    console.log('ℹ️  MONGO_URI not set — running in Zero-Config Local Persistence Mode (backend/data/store.json).');
    console.log('   Set MONGO_URI in backend/.env to connect directly to MongoDB Atlas or local mongod.');
    dbMode = 'local';
    return { mode: dbMode };
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    dbMode = 'mongodb';
    console.log(`✅ Connected to MongoDB Atlas: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return { mode: dbMode };
  } catch (err) {
    console.warn(`⚠️  MongoDB connection failed (${err.message}).`);
    console.warn('   Falling back to Zero-Config Local Persistence Mode (backend/data/store.json).');
    dbMode = 'local';
    return { mode: dbMode };
  }
}

function getDbMode() {
  return dbMode;
}

module.exports = { connectDB, getDbMode };
