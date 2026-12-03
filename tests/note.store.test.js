'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const NoteStore = require('../models/note.store');

describe('NoteStore', () => {
  let store;
  beforeEach(() => { store = new NoteStore(); });

  it('creates and finds notes', () => {
    const note = store.create({ title: 'a' });
    assert.deepEqual(store.findById(note.id), note);
    assert.equal(store.count(), 1);
  });

  it('returns null for missing notes', () => {
    assert.equal(store.findById('missing'), null);
    assert.equal(store.update('missing', { title: 'x' }), null);
    assert.equal(store.replace('missing', { title: 'x' }), null);
    assert.equal(store.remove('missing'), false);
  });

  it('returns copies so stored state cannot be mutated externally', () => {
    const note = store.create({ title: 'a', tags: ['x'] });
    note.title = 'mutated';
    note.tags.push('y');
    const fresh = store.findById(note.id);
    assert.equal(fresh.title, 'a');
    assert.deepEqual(fresh.tags, ['x']);
  });

  it('removes notes and clears', () => {
    const note = store.create({ title: 'a' });
    store.create({ title: 'b' });
    assert.equal(store.remove(note.id), true);
    assert.equal(store.count(), 1);
    store.clear();
    assert.equal(store.count(), 0);
  });

  it('combines filters', () => {
    store.create({ title: 'Work todo', tags: ['work'], pinned: true });
    store.create({ title: 'Work idea', tags: ['work'] });
    store.create({ title: 'Home todo', tags: ['home'], pinned: true });
    const result = store.findAll({ search: 'todo', tag: 'WORK', pinned: true });
    assert.deepEqual(result.map((n) => n.title), ['Work todo']);
  });
});
