// Run with: npm test   (needs MongoDB running; uses a separate "trackguard_test" database)
process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../app');
const connectDatabase = require('../database/connect');
const Defect = require('../models/Defect');

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/trackguard_test';
let server;
let base;
let id;
let code;

const sample = {
  title: 'Broken rail clip near signal', category: 'Loose Fastening', severity: 'Medium',
  section: 'NLK', line: 'Up', km: 4.5, inspector: 'Test Inspector',
  inspectorEmail: 'test@trackguard.example', reportedOn: '2026-01-15',
};

async function call(method, path, body, raw) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  return { status: response.status, body: await response.json() };
}

before(async () => {
  await connectDatabase(TEST_URI);
  await mongoose.connection.dropDatabase();
  await Defect.syncIndexes();
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('POST creates a record', async () => {
  const r = await call('POST', '/api/items', sample);
  assert.equal(r.status, 201);
  assert.match(r.body.data.code, /^TG-\d{4}$/);
  ({ _id: id, code } = r.body.data);
});

test('POST rejects empty fields', async () => {
  const r = await call('POST', '/api/items', {});
  assert.equal(r.status, 400);
  for (const f of ['title', 'category', 'severity', 'section', 'line', 'km', 'inspector', 'inspectorEmail', 'reportedOn']) {
    assert.ok(r.body.errors[f], `missing error for ${f}`);
  }
});

test('POST rejects invalid inputs', async () => {
  const r = await call('POST', '/api/items', {
    ...sample, km: 99, inspectorEmail: 'nope', reportedOn: '2999-01-01', inspector: '123', title: 'abc',
  });
  assert.equal(r.status, 400);
  assert.deepEqual(Object.keys(r.body.errors).sort(), ['inspector', 'inspectorEmail', 'km', 'reportedOn', 'title']);
});

test('critical defect needs a speed limit', async () => {
  const r = await call('POST', '/api/items', { ...sample, km: 7, severity: 'Critical' });
  assert.equal(r.status, 400);
  assert.ok(r.body.errors.speedLimit);
});

test('POST rejects a duplicate', async () => {
  const r = await call('POST', '/api/items', sample);
  assert.equal(r.status, 409);
});

test('simultaneous duplicates: only one is saved', async () => {
  const body = { ...sample, km: 9.9 };
  const results = await Promise.all([1, 2, 3, 4].map(() => call('POST', '/api/items', body)));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409, 409]);
});

test('GET returns all records, one by id and one by code', async () => {
  assert.equal((await call('GET', '/api/items')).body.total, 2);
  assert.equal((await call('GET', `/api/items/${id}`)).body.data.code, code);
  assert.equal((await call('GET', `/api/items/${code}`)).body.data._id, id);
});

test('query and path parameters filter records', async () => {
  assert.equal((await call('GET', '/api/items?category=loose%20fastening')).body.total, 2);
  assert.equal((await call('GET', '/api/items?category=Drainage')).body.total, 0);
  assert.equal((await call('GET', '/api/items?search=clip&severity=Medium')).body.total, 2);
  assert.equal((await call('GET', '/api/items/category/Loose%20Fastening')).body.total, 2);
  assert.equal((await call('GET', '/api/items/section/nlk')).body.total, 2);
  const paged = await call('GET', '/api/items?limit=1&page=2&sort=km');
  assert.equal(paged.body.pages, 2);
  assert.equal(paged.body.data[0].km, 9.9);
});

test('bad filters and special characters are handled', async () => {
  assert.equal((await call('GET', '/api/items?category=Dog')).status, 400);
  assert.equal((await call('GET', '/api/items?status=Open&status=Resolved')).status, 400);
  assert.equal((await call('GET', '/api/items?search=(%5B*')).status, 200);
});

test('PUT updates a record and logs the status change', async () => {
  const r = await call('PUT', `/api/items/${id}`, { ...sample, title: 'Two broken clips', status: 'In Progress' });
  assert.equal(r.status, 200);
  assert.equal(r.body.data.title, 'Two broken clips');
  assert.equal(r.body.data.history.length, 2);
  assert.equal(r.body.data.code, code);
});

test('PUT validates the full record', async () => {
  const r = await call('PUT', `/api/items/${id}`, { title: 'Only a title' });
  assert.equal(r.status, 400);
  assert.ok(r.body.errors.category);
});

test('PATCH moves the status', async () => {
  const r = await call('PATCH', `/api/items/${id}/status`, { status: 'Resolved' });
  assert.equal(r.body.data.status, 'Resolved');
  assert.equal(r.body.data.history.length, 3);
});

test('stats add up', async () => {
  const { data } = (await call('GET', '/api/items/stats')).body;
  assert.equal(data.total, 2);
  assert.equal(data.active + data.resolved, 2);
});

test('DELETE removes a record, then it is gone', async () => {
  assert.equal((await call('DELETE', `/api/items/${id}`)).status, 200);
  assert.equal((await call('GET', `/api/items/${id}`)).status, 404);
  assert.equal((await call('DELETE', `/api/items/${id}`)).status, 404);
});

test('bad ids, bad JSON and unknown routes give clear errors', async () => {
  assert.equal((await call('GET', '/api/items/abc')).status, 400);
  assert.equal((await call('POST', '/api/items', null, '{oops')).status, 400);
  assert.equal((await call('GET', '/api/nothing')).status, 404);
});
