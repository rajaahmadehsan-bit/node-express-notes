'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const { generateId, isValidId } = require('../utils/id');
const { parseBoolean } = require('../utils/query');

describe('HttpError', () => {
  it('carries status, message and details', () => {
    const err = HttpError.badRequest('nope', ['x']);
    assert.ok(err instanceof Error);
    assert.equal(err.status, 400);
    assert.equal(err.message, 'nope');
    assert.deepEqual(err.details, ['x']);
    assert.equal(HttpError.notFound().status, 404);
  });
});

describe('asyncHandler', () => {
  it('forwards sync throws to next', async () => {
    const boom = new Error('sync');
    const err = await new Promise((resolve) => asyncHandler(() => { throw boom; })({}, {}, resolve));
    assert.equal(err, boom);
  });

  it('forwards async rejections to next', async () => {
    const boom = new Error('async');
    const err = await new Promise((resolve) => asyncHandler(async () => { throw boom; })({}, {}, resolve));
    assert.equal(err, boom);
  });
});

describe('id utils', () => {
  it('generates valid unique ids', () => {
    const a = generateId();
    const b = generateId();
    assert.ok(isValidId(a));
    assert.notEqual(a, b);
  });

  it('rejects invalid ids', () => {
    for (const v of ['', 'abc', 123, null, '00000000-0000-0000-0000-000000000000']) {
      assert.equal(isValidId(v), false);
    }
  });
});

describe('parseBoolean', () => {
  it('parses query booleans', () => {
    assert.equal(parseBoolean('true'), true);
    assert.equal(parseBoolean('false'), false);
    assert.equal(parseBoolean(undefined), undefined);
    assert.equal(parseBoolean('1'), null);
  });
});
