'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers/testServer');

describe('GET /health', () => {
  let ctx;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());

  it('reports status ok and the note count', async () => {
    ctx.store.create({ title: 'one' });
    const res = await ctx.request('GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.notes, 1);
    assert.equal(typeof res.body.uptime, 'number');
  });

  it('does not expose the x-powered-by header', async () => {
    const res = await ctx.request('GET', '/health');
    assert.equal(res.headers.get('x-powered-by'), null);
  });
});
