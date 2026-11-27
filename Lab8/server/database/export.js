// Run with: npm run export
// Writes the "defects" collection to database/defects.json for submission.
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDatabase = require('./connect');
const Defect = require('../models/Defect');

async function exportCollection() {
  await connectDatabase();
  const defects = await Defect.find().sort({ code: 1 }).lean();
  const file = path.join(__dirname, 'defects.json');
  fs.writeFileSync(file, JSON.stringify(defects, null, 2));
  console.log(`Wrote ${defects.length} documents to ${file}`);
  await mongoose.disconnect();
}

exportCollection().catch((error) => {
  console.error('Export failed:', error.message);
  process.exit(1);
});
