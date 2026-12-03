'use strict';

const { describe, it, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers/testServer');
const errorHandler = require('../middleware/errorHandler');
const HttpError = require('../utils/HttpError');
const logger = require('../utils/logger');

function fakeRes() {
  return {
    statusCode: 200,
    payload: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.payload = body; return this; },
  };
}

describe('unknown routes', () => {
  let ctx;
  before(async () => { ctx = await startTestServer(); });
  after(() => ctx.close());

  it('returns a JSON 404', async () => {
    const res = await ctx.request('GET', '/nope');
    assert.equal(res.status, 404);
    assert.match(res.body.error.message, /GET \/nope/);
  });

  it('returns 404 for unsupported methods on known paths', async () => {
    const res = await ctx.request('DELETE', '/api/notes');
    assert.equal(res.status, 404);
  });
});

describe('errorHandler middleware', () => {
  it('serialises HttpError status, message and details', () => {
    const res = fakeRes();
    errorHandler(HttpError.badRequest('Bad', ['x']), {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.payload, { error: { status: 400, message: 'Bad', details: ['x'] } });
  });

  it('hides internal error messages behind a 500', () => {
    const spy = mock.method(logger, 'error', () => {});
    const res = fakeRes();
    errorHandler(new Error('db password leaked'), {}, res, () => {});
    assert.equal(res.statusCode, 500);
    assert.equal(res.payload.error.message, 'Internal Server Error');
    assert.equal(spy.mock.callCount(), 1);
    spy.mock.restore();
  });

  it('maps oversized bodies to 413', () => {
    const res = fakeRes();
    errorHandler(Object.assign(new Error('too big'), { type: 'entity.too.large' }), {}, res, () => {});
    assert.equal(res.statusCode, 413);
  });
});
