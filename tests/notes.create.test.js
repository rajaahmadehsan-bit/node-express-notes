'use strict';

const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers/testServer');
const { validNote } = require('./helpers/fixtures');

describe('POST /api/notes', () => {
  let ctx;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());
  beforeEach(() => ctx.store.clear());

  it('creates a note and returns 201 with Location header', async () => {
    const res = await ctx.request('POST', '/api/notes', { body: validNote() });
    assert.equal(res.status, 201);
    const note = res.body.data;
    assert.match(note.id, /^[0-9a-f-]{36}$/);
    assert.equal(note.title, 'Shopping list');
    assert.deepEqual(note.tags, ['personal', 'errands']);
    assert.equal(note.createdAt, note.updatedAt);
    assert.equal(res.headers.get('location'), `/api/notes/${note.id}`);
    assert.equal(ctx.store.count(), 1);
  });

  it('applies defaults for optional fields', async () => {
    const res = await ctx.request('POST', '/api/notes', { body: { title: '  Just a title  ' } });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.title, 'Just a title');
    assert.equal(res.body.data.content, '');
    assert.deepEqual(res.body.data.tags, []);
    assert.equal(res.body.data.pinned, false);
  });

  it('rejects a missing title with 400 and details', async () => {
    const res = await ctx.request('POST', '/api/notes', { body: { content: 'no title' } });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.message, 'Validation failed');
    assert.ok(res.body.error.details.some((d) => d.includes('title')));
  });

  it('rejects unknown fields', async () => {
    const res = await ctx.request('POST', '/api/notes', { body: validNote({ id: 'hack' }) });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.details.includes('Unknown field: id'));
  });

  it('rejects malformed JSON', async () => {
    const res = await ctx.request('POST', '/api/notes', {
      raw: '{"title": ',
      headers: { 'content-type': 'application/json' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.message, 'Malformed JSON body');
  });

  it('rejects non-JSON content types with 415', async () => {
    const res = await ctx.request('POST', '/api/notes', {
      raw: 'title=hello',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
    });
    assert.equal(res.status, 415);
  });

  it('rejects a JSON array body', async () => {
    const res = await ctx.request('POST', '/api/notes', { body: [validNote()] });
    assert.equal(res.status, 400);
  });
});
