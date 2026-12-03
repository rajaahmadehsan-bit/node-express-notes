'use strict';

const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers/testServer');
const { MISSING_ID } = require('./helpers/fixtures');

describe('PUT /api/notes/:id', () => {
  let ctx;
  let note;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());
  beforeEach(() => {
    ctx.store.clear();
    note = ctx.store.create({ title: 'Original', content: 'body', tags: ['a'], pinned: true });
  });

  it('replaces the note and resets omitted optional fields', async () => {
    const res = await ctx.request('PUT', `/api/notes/${note.id}`, { body: { title: 'Replaced' } });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.title, 'Replaced');
    assert.equal(res.body.data.content, '');
    assert.deepEqual(res.body.data.tags, []);
    assert.equal(res.body.data.pinned, false);
    assert.equal(res.body.data.id, note.id);
    assert.equal(res.body.data.createdAt, note.createdAt);
  });

  it('requires a title', async () => {
    const res = await ctx.request('PUT', `/api/notes/${note.id}`, { body: { content: 'x' } });
    assert.equal(res.status, 400);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await ctx.request('PUT', `/api/notes/${MISSING_ID}`, { body: { title: 'x' } });
    assert.equal(res.status, 404);
  });
});

describe('PATCH /api/notes/:id', () => {
  let ctx;
  let note;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());
  beforeEach(() => {
    ctx.store.clear();
    note = ctx.store.create({ title: 'Original', content: 'body', tags: ['a'] });
  });

  it('updates only the provided fields', async () => {
    const res = await ctx.request('PATCH', `/api/notes/${note.id}`, { body: { pinned: true } });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.pinned, true);
    assert.equal(res.body.data.title, 'Original');
    assert.equal(res.body.data.content, 'body');
    assert.deepEqual(res.body.data.tags, ['a']);
  });

  it('bumps updatedAt', async () => {
    await new Promise((r) => setTimeout(r, 5));
    const res = await ctx.request('PATCH', `/api/notes/${note.id}`, { body: { content: 'new' } });
    assert.ok(res.body.data.updatedAt > note.updatedAt);
  });

  it('rejects an empty patch', async () => {
    const res = await ctx.request('PATCH', `/api/notes/${note.id}`, { body: {} });
    assert.equal(res.status, 400);
  });

  it('rejects an empty title', async () => {
    const res = await ctx.request('PATCH', `/api/notes/${note.id}`, { body: { title: '   ' } });
    assert.equal(res.status, 400);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await ctx.request('PATCH', `/api/notes/${MISSING_ID}`, { body: { pinned: true } });
    assert.equal(res.status, 404);
  });
});
