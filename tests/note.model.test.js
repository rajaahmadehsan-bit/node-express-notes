'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validateNote, buildNote, applyChanges, normalizeTags, LIMITS } = require('../models/note.model');

describe('validateNote', () => {
  it('accepts a valid full note', () => {
    assert.deepEqual(validateNote({ title: 't', content: 'c', tags: ['x'], pinned: true }), []);
  });

  it('rejects non-object bodies', () => {
    for (const body of [null, undefined, 'str', 42, []]) {
      assert.deepEqual(validateNote(body), ['Body must be a JSON object']);
    }
  });

  it('enforces length limits', () => {
    const errors = validateNote({
      title: 'x'.repeat(LIMITS.titleMax + 1),
      content: 'y'.repeat(LIMITS.contentMax + 1),
    });
    assert.equal(errors.length, 2);
  });

  it('validates tags', () => {
    assert.equal(validateNote({ title: 't', tags: 'a,b' }).length, 1);
    assert.equal(validateNote({ title: 't', tags: [''] }).length, 1);
    assert.equal(validateNote({ title: 't', tags: [1] }).length, 1);
    assert.equal(validateNote({ title: 't', tags: Array(LIMITS.tagsMax + 1).fill('a') }).length, 1);
  });

  it('validates pinned type', () => {
    assert.equal(validateNote({ title: 't', pinned: 'true' }).length, 1);
  });

  it('allows title to be omitted in partial mode', () => {
    assert.deepEqual(validateNote({ pinned: true }, { partial: true }), []);
  });
});

describe('buildNote / applyChanges', () => {
  it('builds a note with defaults and timestamps', () => {
    const now = new Date('2026-01-01T00:00:00.000Z');
    const note = buildNote({ title: ' Hi ' }, now);
    assert.equal(note.title, 'Hi');
    assert.equal(note.createdAt, '2026-01-01T00:00:00.000Z');
    assert.equal(note.updatedAt, note.createdAt);
  });

  it('applies changes without mutating the original', () => {
    const original = buildNote({ title: 'a' }, new Date('2026-01-01T00:00:00.000Z'));
    const next = applyChanges(original, { title: 'b' }, new Date('2026-01-02T00:00:00.000Z'));
    assert.equal(original.title, 'a');
    assert.equal(next.title, 'b');
    assert.equal(next.updatedAt, '2026-01-02T00:00:00.000Z');
    assert.equal(next.createdAt, original.createdAt);
  });

  it('normalizes tags (trim, lowercase, dedupe)', () => {
    assert.deepEqual(normalizeTags([' Work ', 'work', 'HOME']), ['work', 'home']);
  });
});
