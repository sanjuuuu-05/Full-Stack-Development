// Fixed lists used by the model, the controllers and (through /api/meta) the React app.
// The sections and station names are sample data invented for this lab project.
const CATEGORIES = [
  'Rail Fracture',
  'Loose Fastening',
  'Ballast Deficiency',
  'Sleeper Damage',
  'Track Geometry',
  'Signal Fault',
  'Drainage',
  'Obstruction',
];

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const LINES = ['Up', 'Down'];

const SECTIONS = [
  { id: 'NLK', name: 'Northgate to Lakeview', startKm: 0, endKm: 18 },
  { id: 'LHV', name: 'Lakeview to Hillview', startKm: 18, endKm: 42 },
  { id: 'HAR', name: 'Hillview to Amber Road', startKm: 42, endKm: 57 },
  { id: 'ARS', name: 'Amber Road to Seaport', startKm: 57, endKm: 86 },
];

module.exports = { CATEGORIES, SEVERITIES, STATUSES, LINES, SECTIONS };
