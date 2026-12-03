'use strict';

const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers/testServer');
const { MISSING_ID } = require('./helpers/fixtures');

describe('GET /api/notes', () => {
  let ctx;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());
  beforeEach(() => {
    ctx.store.clear();
    ctx.store.create({ title: 'Groceries', content: 'apples', tags: ['home'] });
    ctx.store.create({ title: 'Standup notes', content: 'ship the API', tags: ['work'], pinned: true });
    ctx.store.create({ title: 'Ideas', content: 'Learn Rust', tags: ['work', 'learning'] });
  });

  it('lists all notes with pinned notes first', async () => {
    const res = await ctx.request('GET', '/api/notes');
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 3);
    assert.equal(res.body.data[0].title, 'Standup notes');
  });

  it('filters by search text (case-insensitive, title or content)', async () => {
    const res = await ctx.request('GET', '/api/notes?search=RUST');
    assert.deepEqual(res.body.data.map((n) => n.title), ['Ideas']);
  });

  it('filters by tag', async () => {
    const res = await ctx.request('GET', '/api/notes?tag=work');
    assert.equal(res.body.count, 2);
  });

  it('filters by pinned', async () => {
    const res = await ctx.request('GET', '/api/notes?pinned=false');
    assert.equal(res.body.count, 2);
    assert.ok(res.body.data.every((n) => n.pinned === false));
  });

  it('rejects an invalid pinned value', async () => {
    const res = await ctx.request('GET', '/api/notes?pinned=yes');
    assert.equal(res.status, 400);
  });

  it('rejects repeated query params', async () => {
    const res = await ctx.request('GET', '/api/notes?tag=a&tag=b');
    assert.equal(res.status, 400);
  });

  it('returns an empty list when the store is empty', async () => {
    ctx.store.clear();
    const res = await ctx.request('GET', '/api/notes');
    assert.deepEqual(res.body, { data: [], count: 0 });
  });
});

describe('GET /api/notes/:id', () => {
  let ctx;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());

  it('returns a single note', async () => {
    const created = ctx.store.create({ title: 'Find me' });
    const res = await ctx.request('GET', `/api/notes/${created.id}`);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data, created);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await ctx.request('GET', `/api/notes/${MISSING_ID}`);
    assert.equal(res.status, 404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await ctx.request('GET', '/api/notes/not-a-uuid');
    assert.equal(res.status, 400);
  });
});
