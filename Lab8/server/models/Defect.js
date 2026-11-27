const mongoose = require('mongoose');
const { CATEGORIES, SEVERITIES, STATUSES, LINES, SECTIONS } = require('./constants');

const SECTION_IDS = SECTIONS.map((s) => s.id);

// A date picked as "today" can be up to 14 hours ahead of the server clock in some
// time zones (India is 5.5 hours ahead of UTC), so allow that much.
const latestAllowedDate = () => new Date(Date.now() + 14 * 60 * 60 * 1000);

const defectSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true, immutable: true },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title needs at least 5 characters'],
      maxlength: [80, 'Title can be at most 80 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Choose a category from the list' },
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: { values: SEVERITIES, message: 'Severity must be Low, Medium, High or Critical' },
    },
    status: {
      type: String,
      default: 'Open',
      enum: { values: STATUSES, message: 'Status must be Open, In Progress or Resolved' },
    },
    section: {
      type: String,
      required: [true, 'Section is required'],
      enum: { values: SECTION_IDS, message: 'Choose a section from the list' },
    },
    line: {
      type: String,
      required: [true, 'Line is required'],
      enum: { values: LINES, message: 'Line must be Up or Down' },
    },
    km: {
      type: Number,
      required: [true, 'Kilometre is required'],
      cast: 'Kilometre must be a number',
      validate: {
        validator(value) {
          const section = SECTIONS.find((s) => s.id === this.section);
          return !section || (value >= section.startKm && value <= section.endKm);
        },
        message() {
          const section = SECTIONS.find((s) => s.id === this.section);
          return `Kilometre must be between ${section.startKm} and ${section.endKm} for this section`;
        },
      },
    },
    inspector: {
      type: String,
      required: [true, 'Inspector name is required'],
      trim: true,
      maxlength: [50, 'Name can be at most 50 characters'],
      match: [/^[A-Za-z][A-Za-z .'-]+$/, 'Use letters only, at least 2 characters'],
    },
    inspectorEmail: {
      type: String,
      required: [true, 'Inspector email is required'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter a valid email address'],
    },
    reportedOn: {
      type: Date,
      required: [true, 'Report date is required'],
      cast: 'Enter a valid date',
      validate: {
        validator: (value) => value <= latestAllowedDate(),
        message: 'Report date cannot be in the future',
      },
    },
    speedLimit: {
      type: Number,
      default: null,
      cast: 'Speed limit must be a number',
      min: [10, 'Speed limit must be at least 10 km/h'],
      max: [130, 'Speed limit cannot exceed 130 km/h'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Notes can be at most 500 characters'],
    },
    // Every status change is recorded, which draws the timeline on the detail page.
    history: [{ _id: false, status: String, at: Date }],
  },
  { timestamps: true, versionKey: false }
);

// Cross-field rule: an unresolved critical defect must restrict train speed.
defectSchema.pre('validate', function () {
  if (this.severity === 'Critical' && this.status !== 'Resolved' && this.speedLimit == null) {
    this.invalidate('speedLimit', 'A critical defect needs a speed limit until it is resolved');
  }
});

// Duplicate protection inside MongoDB itself: only one unresolved defect
// of the same category can exist at the same spot.
defectSchema.index(
  { category: 1, section: 1, line: 1, km: 1 },
  {
    name: 'one_active_defect_per_spot',
    unique: true,
    partialFilterExpression: { status: { $in: ['Open', 'In Progress'] } },
  }
);

module.exports = mongoose.model('Defect', defectSchema);
