const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jobtrackr');

    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
    
    // Seed default demo user and records if empty
    const seedDemoData = require('../utils/seeder');
    await seedDemoData();
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
