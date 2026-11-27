const Counter = require('../models/Counter');

async function nextCode() {
  const counter = await Counter.findByIdAndUpdate(
    'defect',
    { $inc: { value: 1 } },
    { returnDocument: 'after', upsert: true }
  );
  return `TG-${String(counter.value).padStart(4, '0')}`;
}

module.exports = nextCode;
