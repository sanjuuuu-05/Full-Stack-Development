const mongoose = require('mongoose');
const Defect = require('../models/Defect');
const nextCode = require('../database/nextCode');
const HttpError = require('./HttpError');
const { CATEGORIES, SEVERITIES, STATUSES, LINES, SECTIONS } = require('../models/constants');

// Only these fields may come from the client. code, history and dates are set by the server.
const EDITABLE = [
  'title', 'category', 'severity', 'status', 'section', 'line', 'km',
  'inspector', 'inspectorEmail', 'reportedOn', 'speedLimit', 'notes',
];

const SORTS = {
  newest: { reportedOn: -1, code: -1 },
  oldest: { reportedOn: 1, code: 1 },
  severity: { severityRank: -1, reportedOn: -1, code: -1 },
  km: { km: 1, code: 1 },
};

// ---------- helpers ----------

function pickBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Send the record as a JSON object');
  }
  const data = {};
  for (const field of EDITABLE) {
    if (body[field] === undefined) continue;
    const value = body[field];
    if (value !== null && typeof value === 'object') {
      throw new HttpError(400, 'Validation failed', { [field]: 'Invalid value' });
    }
    data[field] = value === '' && field === 'speedLimit' ? null : value;
  }
  return data;
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Matches a value from a list without caring about upper or lower case.
function fromList(value, list, name) {
  const found = list.find((item) => item.toLowerCase() === String(value).trim().toLowerCase());
  if (!found) {
    throw new HttpError(400, `Unknown ${name} "${value}". Use one of: ${list.join(', ')}`);
  }
  return found;
}

// Turns ?category=...&severity=...&search=... into a MongoDB filter.
function buildFilter(query) {
  const filter = {};
  const read = (key) => {
    const value = query[key];
    if (value === undefined || value === '') return undefined;
    if (typeof value !== 'string') throw new HttpError(400, `Send "${key}" only once`);
    return value;
  };

  const lists = {
    category: CATEGORIES,
    severity: SEVERITIES,
    status: STATUSES,
    line: LINES,
    section: SECTIONS.map((s) => s.id),
  };
  for (const [key, list] of Object.entries(lists)) {
    if (read(key)) filter[key] = fromList(read(key), list, key);
  }

  const search = read('search')?.trim();
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = ['code', 'title', 'inspector', 'category', 'notes'].map((f) => ({ [f]: pattern }));
  }
  return filter;
}

// Runs a filtered, sorted and optionally paged query.
async function findDefects(filter, query) {
  const sortName = SORTS[query.sort] ? query.sort : 'newest';
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 0, 0), 100); // 0 = everything
  const total = await Defect.countDocuments(filter);
  const pages = limit ? Math.max(Math.ceil(total / limit), 1) : 1;
  const page = Math.min(Math.max(parseInt(query.page, 10) || 1, 1), pages);

  const pipeline = [
    { $match: filter },
    { $addFields: { severityRank: { $indexOfArray: [SEVERITIES, '$severity'] } } },
    { $sort: SORTS[sortName] },
  ];
  if (limit) pipeline.push({ $skip: (page - 1) * limit }, { $limit: limit });
  pipeline.push({ $project: { severityRank: 0 } });

  const data = await Defect.aggregate(pipeline);
  return { success: true, count: data.length, total, page, pages, data };
}

// Accepts either the MongoDB _id or the readable code (TG-0001).
async function findByIdOrCode(id) {
  let filter;
  if (/^TG-\d{4,}$/i.test(id)) filter = { code: id.toUpperCase() };
  else if (mongoose.isObjectIdOrHexString(id)) filter = { _id: id };
  else throw new HttpError(400, `"${id}" is not a valid record id`);

  const defect = await Defect.findOne(filter);
  if (!defect) throw new HttpError(404, `No defect found with id "${id}"`);
  return defect;
}

async function rejectDuplicate(defect) {
  if (defect.status === 'Resolved') return;
  const twin = await Defect.findOne({
    _id: { $ne: defect._id },
    category: defect.category,
    section: defect.section,
    line: defect.line,
    km: defect.km,
    status: { $in: ['Open', 'In Progress'] },
  });
  if (twin) {
    const message = `${twin.code} already reports this at km ${twin.km} on the ${twin.line} line`;
    throw new HttpError(409, `Duplicate entry: ${message}`, { km: message });
  }
}

// ---------- request handlers (Express 5 forwards errors from async functions) ----------

// GET /api/items  (supports ?category=&severity=&status=&section=&line=&search=&sort=&page=&limit=)
exports.getAll = async (req, res) => {
  res.json(await findDefects(buildFilter(req.query), req.query));
};

// GET /api/items/category/:category
exports.getByCategory = async (req, res) => {
  const category = fromList(req.params.category, CATEGORIES, 'category');
  res.json(await findDefects({ ...buildFilter(req.query), category }, req.query));
};

// GET /api/items/section/:sectionId
exports.getBySection = async (req, res) => {
  const section = fromList(req.params.sectionId, SECTIONS.map((s) => s.id), 'section');
  res.json(await findDefects({ ...buildFilter(req.query), section }, req.query));
};

// GET /api/items/:id
exports.getOne = async (req, res) => {
  res.json({ success: true, data: await findByIdOrCode(req.params.id) });
};

// POST /api/items
exports.create = async (req, res) => {
  const defect = new Defect(pickBody(req.body));
  await defect.validate();
  await rejectDuplicate(defect);
  defect.history = [{ status: defect.status, at: new Date() }];
  defect.code = await nextCode();
  await defect.save();
  res.status(201).json({ success: true, message: `${defect.code} reported`, data: defect });
};

// PUT /api/items/:id  (full update: send every required field)
exports.update = async (req, res) => {
  const defect = await findByIdOrCode(req.params.id);
  const data = pickBody(req.body);
  const previousStatus = defect.status;

  for (const field of EDITABLE) {
    // A field left out of a PUT is cleared. Required ones then fail validation.
    defect.set(field, data[field]);
  }
  if (data.status === undefined) defect.status = previousStatus;
  if (data.notes === undefined) defect.notes = '';
  if (data.speedLimit === undefined) defect.speedLimit = null;

  await defect.validate();
  await rejectDuplicate(defect);
  if (defect.status !== previousStatus) {
    defect.history.push({ status: defect.status, at: new Date() });
  }
  await defect.save();
  res.json({ success: true, message: `${defect.code} updated`, data: defect });
};

// PATCH /api/items/:id/status  (move a defect to the next stage)
exports.updateStatus = async (req, res) => {
  const defect = await findByIdOrCode(req.params.id);
  const status = fromList(req.body?.status ?? '', STATUSES, 'status');
  if (status !== defect.status) {
    defect.status = status;
    await defect.validate();
    await rejectDuplicate(defect);
    defect.history.push({ status, at: new Date() });
    await defect.save();
  }
  res.json({ success: true, message: `${defect.code} marked ${status}`, data: defect });
};

// DELETE /api/items/:id
exports.remove = async (req, res) => {
  const defect = await findByIdOrCode(req.params.id);
  await defect.deleteOne();
  res.json({ success: true, message: `${defect.code} deleted`, data: defect });
};

// GET /api/items/stats  (numbers for the dashboard)
exports.getStats = async (req, res) => {
  const defects = await Defect.find().lean();
  const active = defects.filter((d) => d.status !== 'Resolved');
  const countBy = (list, rows, key) =>
    list.map((name) => ({ name, count: rows.filter((r) => r[key] === name).length }));

  const sections = SECTIONS.map((section) => {
    const here = active.filter((d) => d.section === section.id);
    const worst = Math.max(-1, ...here.map((d) => SEVERITIES.indexOf(d.severity)));
    // Signal aspect: red = critical open, amber = high open, green = otherwise.
    const aspect = worst === 3 ? 'red' : worst === 2 ? 'amber' : 'green';
    const limits = here.map((d) => d.speedLimit).filter((v) => v != null);
    return {
      ...section,
      active: here.length,
      aspect,
      speedLimit: limits.length ? Math.min(...limits) : null,
    };
  });

  // Reports per day for the last 14 days.
  const lastDay = new Date(Math.max(Date.now(), ...defects.map((d) => d.reportedOn.getTime())));
  const trend = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(lastDay);
    day.setUTCDate(day.getUTCDate() - (13 - i));
    const date = day.toISOString().slice(0, 10);
    return { date, count: defects.filter((d) => d.reportedOn.toISOString().startsWith(date)).length };
  });

  res.json({
    success: true,
    data: {
      total: defects.length,
      active: active.length,
      critical: active.filter((d) => d.severity === 'Critical').length,
      resolved: defects.length - active.length,
      byStatus: countBy(STATUSES, defects, 'status'),
      bySeverity: countBy(SEVERITIES, active, 'severity'),
      byCategory: countBy(CATEGORIES, defects, 'category'),
      sections,
      trend,
    },
  });
};

// GET /api/meta  (dropdown options for the React app)
exports.getMeta = (req, res) => {
  res.json({
    success: true,
    data: { categories: CATEGORIES, severities: SEVERITIES, statuses: STATUSES, lines: LINES, sections: SECTIONS },
  });
};
