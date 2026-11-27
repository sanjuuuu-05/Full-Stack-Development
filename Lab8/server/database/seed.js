// Run with: npm run seed
// Clears the collection and inserts sample defects.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const connectDatabase = require('./connect');
const nextCode = require('./nextCode');
const Defect = require('../models/Defect');
const Counter = require('../models/Counter');

const daysAgo = (n) => {
  const d = new Date();
  d.setUTCHours(6, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - n);
  return d;
};

const people = {
  asha: ['Asha Menon', 'asha.menon@trackguard.example'],
  ravi: ['Ravi Kumar', 'ravi.kumar@trackguard.example'],
  joel: ['Joel Mathew', 'joel.mathew@trackguard.example'],
  farah: ['Farah Sheikh', 'farah.sheikh@trackguard.example'],
};

// title, category, severity, status, section, line, km, person, days ago, speed limit, notes
const rows = [
  ['Hairline crack on rail head', 'Rail Fracture', 'Critical', 'Open', 'LHV', 'Up', 27.4, 'asha', 0, 30, 'Found during the morning foot patrol. Clamped joggled fish plates fitted as a temporary measure.'],
  ['Missing elastic clips on curve', 'Loose Fastening', 'High', 'In Progress', 'NLK', 'Down', 6.2, 'ravi', 1, 60, 'Eleven clips missing on the outer rail. Replacement stock requested.'],
  ['Ballast washed away near culvert', 'Ballast Deficiency', 'High', 'Open', 'ARS', 'Up', 63.8, 'joel', 1, 45, 'Shoulder ballast lost after heavy rain.'],
  ['Cracked concrete sleepers', 'Sleeper Damage', 'Medium', 'Open', 'HAR', 'Down', 49.1, 'farah', 2, null, 'Three consecutive sleepers show cracks at the rail seat.'],
  ['Gauge widening on approach', 'Track Geometry', 'High', 'In Progress', 'LHV', 'Down', 36.5, 'ravi', 3, 50, 'Gauge reading above tolerance over a 40 metre stretch.'],
  ['Home signal lamp intermittent', 'Signal Fault', 'Medium', 'In Progress', 'NLK', 'Up', 16.9, 'joel', 3, null, 'Technician suspects a loose cable gland.'],
  ['Blocked side drain', 'Drainage', 'Low', 'Open', 'HAR', 'Up', 44.3, 'asha', 4, null, 'Silt and vegetation. Clear before the next rain.'],
  ['Fallen tree branch near track', 'Obstruction', 'Medium', 'Resolved', 'ARS', 'Down', 78.0, 'farah', 5, null, 'Removed by the section gang.'],
  ['Loose fish plate bolts', 'Loose Fastening', 'Medium', 'Resolved', 'LHV', 'Up', 21.7, 'joel', 6, null, 'Bolts tightened and torque checked.'],
  ['Twist in track after tamping', 'Track Geometry', 'Medium', 'Open', 'ARS', 'Up', 71.2, 'asha', 6, 75, 'Recheck with the trolley after consolidation.'],
  ['Weld failure at km post', 'Rail Fracture', 'Critical', 'Resolved', 'ARS', 'Down', 59.6, 'ravi', 8, null, 'Rail cut and re-welded. Ultrasonic test passed.'],
  ['Pumping sleepers in wet patch', 'Sleeper Damage', 'High', 'Open', 'NLK', 'Up', 11.3, 'farah', 9, 60, 'Mud pumping seen under passing loads.'],
  ['Ballast fouled with soil', 'Ballast Deficiency', 'Low', 'Resolved', 'HAR', 'Down', 53.4, 'joel', 11, null, 'Deep screening completed.'],
  ['Track circuit showing occupied', 'Signal Fault', 'High', 'Resolved', 'LHV', 'Down', 30.0, 'asha', 13, null, 'Insulated joint replaced.'],
  ['Cross level dip on embankment', 'Track Geometry', 'Medium', 'In Progress', 'ARS', 'Up', 82.5, 'ravi', 14, null, 'Packing started. Recheck levels after two days.'],
  ['Loose rail anchors near bridge', 'Loose Fastening', 'Low', 'Open', 'NLK', 'Down', 2.8, 'farah', 16, null, 'Anchors have crept. Refit during the next maintenance block.'],
];

async function seed() {
  await connectDatabase();
  await Defect.deleteMany({});
  await Counter.deleteMany({});
  await Defect.syncIndexes();

  // Oldest first, so the newest defect gets the highest code.
  for (const row of [...rows].reverse()) {
    const [title, category, severity, status, section, line, km, who, age, speedLimit, notes] = row;
    const reportedOn = daysAgo(age);
    const history = [{ status: 'Open', at: reportedOn }];
    if (status !== 'Open') history.push({ status: 'In Progress', at: daysAgo(Math.max(age - 1, 0)) });
    if (status === 'Resolved') history.push({ status: 'Resolved', at: daysAgo(Math.max(age - 2, 0)) });

    await Defect.create({
      code: await nextCode(), title, category, severity, status, section, line, km,
      inspector: people[who][0], inspectorEmail: people[who][1],
      reportedOn, speedLimit, notes, history,
    });
  }

  console.log(`Inserted ${rows.length} sample defects.`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
