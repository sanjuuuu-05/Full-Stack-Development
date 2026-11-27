const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/trackguard';

async function connectDatabase(uri = process.env.MONGODB_URI || DEFAULT_URI) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log(`MongoDB connected: database "${mongoose.connection.name}"`);
}

module.exports = connectDatabase;
