'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers/testServer');
const { MISSING_ID } = require('./helpers/fixtures');

describe('DELETE /api/notes/:id', () => {
  let ctx;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());

  it('deletes a note and returns 204', async () => {
    const note = ctx.store.create({ title: 'Temp' });
    const res = await ctx.request('DELETE', `/api/notes/${note.id}`);
    assert.equal(res.status, 204);
    assert.equal(res.body, null);
    assert.equal(ctx.store.findById(note.id), null);
  });

  it('returns 404 when deleting twice', async () => {
    const note = ctx.store.create({ title: 'Temp' });
    await ctx.request('DELETE', `/api/notes/${note.id}`);
    const res = await ctx.request('DELETE', `/api/notes/${note.id}`);
    assert.equal(res.status, 404);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await ctx.request('DELETE', `/api/notes/${MISSING_ID}`);
    assert.equal(res.status, 404);
  });
});
