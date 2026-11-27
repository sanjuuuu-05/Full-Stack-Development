const mongoose = require('mongoose');

// Keeps the last number used, so every defect gets a readable code such as TG-0007.
const counterSchema = new mongoose.Schema({ _id: String, value: Number }, { versionKey: false });

module.exports = mongoose.model('Counter', counterSchema);
