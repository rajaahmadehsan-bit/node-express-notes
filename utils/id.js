'use strict';

const { randomUUID } = require('node:crypto');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function generateId() {
  return randomUUID();
}

function isValidId(value) {
  return typeof value === 'string' && UUID_RE.test(value);
}

module.exports = { generateId, isValidId };
