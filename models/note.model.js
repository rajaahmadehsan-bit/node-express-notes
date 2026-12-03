'use strict';

const { generateId } = require('../utils/id');

const LIMITS = Object.freeze({
  titleMax: 200,
  contentMax: 10000,
  tagsMax: 20,
  tagMax: 50,
});

const FIELDS = Object.freeze(['title', 'content', 'tags', 'pinned']);

function normalizeTags(tags) {
  // Trim, lowercase and de-duplicate while preserving order.
  return [...new Set(tags.map((t) => t.trim().toLowerCase()))];
}

/**
 * Validate a note payload.
 * @param {object} data
 * @param {{ partial?: boolean }} [options] partial=true for PATCH semantics
 * @returns {string[]} list of error messages (empty when valid)
 */
function validateNote(data, { partial = false } = {}) {
  const errors = [];

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return ['Body must be a JSON object'];
  }

  for (const key of Object.keys(data)) {
    if (!FIELDS.includes(key)) errors.push(`Unknown field: ${key}`);
  }

  if (partial && Object.keys(data).length === 0) {
    errors.push('At least one field is required');
  }

  if (!partial || data.title !== undefined) {
    if (typeof data.title !== 'string' || data.title.trim() === '') {
      errors.push('title is required and must be a non-empty string');
    } else if (data.title.trim().length > LIMITS.titleMax) {
      errors.push(`title must be at most ${LIMITS.titleMax} characters`);
    }
  }

  if (data.content !== undefined) {
    if (typeof data.content !== 'string') {
      errors.push('content must be a string');
    } else if (data.content.length > LIMITS.contentMax) {
      errors.push(`content must be at most ${LIMITS.contentMax} characters`);
    }
  }

  if (data.tags !== undefined) {
    if (!Array.isArray(data.tags)) {
      errors.push('tags must be an array of strings');
    } else if (data.tags.length > LIMITS.tagsMax) {
      errors.push(`tags must contain at most ${LIMITS.tagsMax} items`);
    } else if (
      data.tags.some((t) => typeof t !== 'string' || t.trim() === '' || t.trim().length > LIMITS.tagMax)
    ) {
      errors.push(`each tag must be a non-empty string of at most ${LIMITS.tagMax} characters`);
    }
  }

  if (data.pinned !== undefined && typeof data.pinned !== 'boolean') {
    errors.push('pinned must be a boolean');
  }

  return errors;
}

/** Build a new note record from validated input. */
function buildNote(data, now = new Date()) {
  const timestamp = now.toISOString();
  return {
    id: generateId(),
    title: data.title.trim(),
    content: data.content ?? '',
    tags: normalizeTags(data.tags ?? []),
    pinned: data.pinned ?? false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

/** Return a new note with validated changes applied. */
function applyChanges(note, changes, now = new Date()) {
  const next = { ...note };
  if (changes.title !== undefined) next.title = changes.title.trim();
  if (changes.content !== undefined) next.content = changes.content;
  if (changes.tags !== undefined) next.tags = normalizeTags(changes.tags);
  if (changes.pinned !== undefined) next.pinned = changes.pinned;
  next.updatedAt = now.toISOString();
  return next;
}

module.exports = { LIMITS, FIELDS, validateNote, buildNote, applyChanges, normalizeTags };
