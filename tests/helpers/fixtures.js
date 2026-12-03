'use strict';

function validNote(overrides = {}) {
  return {
    title: 'Shopping list',
    content: 'Milk, eggs, bread',
    tags: ['Personal', 'errands'],
    pinned: false,
    ...overrides,
  };
}

const MISSING_ID = '00000000-0000-4000-8000-000000000000';

module.exports = { validNote, MISSING_ID };
