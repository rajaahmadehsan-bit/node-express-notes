'use strict';

const { buildNote, applyChanges } = require('./note.model');

/**
 * In-memory note storage. Returned notes are copies so callers
 * cannot mutate stored state by accident.
 */
class NoteStore {
  constructor() {
    this.notes = new Map();
  }

  static #copy(note) {
    return note ? { ...note, tags: [...note.tags] } : null;
  }

  /**
   * @param {{ search?: string, tag?: string, pinned?: boolean }} [filters]
   */
  findAll({ search, tag, pinned } = {}) {
    let result = [...this.notes.values()];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
      );
    }
    if (tag) {
      const t = tag.toLowerCase();
      result = result.filter((n) => n.tags.includes(t));
    }
    if (typeof pinned === 'boolean') {
      result = result.filter((n) => n.pinned === pinned);
    }

    // Pinned first, then most recently updated first.
    result.sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt),
    );

    return result.map(NoteStore.#copy);
  }

  findById(id) {
    return NoteStore.#copy(this.notes.get(id));
  }

  create(data) {
    const note = buildNote(data);
    this.notes.set(note.id, note);
    return NoteStore.#copy(note);
  }

  /** Full replace: unspecified optional fields reset to defaults. */
  replace(id, data) {
    const existing = this.notes.get(id);
    if (!existing) return null;
    const next = applyChanges(existing, {
      title: data.title,
      content: data.content ?? '',
      tags: data.tags ?? [],
      pinned: data.pinned ?? false,
    });
    this.notes.set(id, next);
    return NoteStore.#copy(next);
  }

  /** Partial update. */
  update(id, changes) {
    const existing = this.notes.get(id);
    if (!existing) return null;
    const next = applyChanges(existing, changes);
    this.notes.set(id, next);
    return NoteStore.#copy(next);
  }

  remove(id) {
    return this.notes.delete(id);
  }

  count() {
    return this.notes.size;
  }

  clear() {
    this.notes.clear();
  }
}

module.exports = NoteStore;
