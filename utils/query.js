'use strict';

/**
 * Parse a query-string boolean. Returns undefined when absent,
 * null when present but invalid.
 */
function parseBoolean(value) {
  if (value === undefined) return undefined;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
}

module.exports = { parseBoolean };
