'use strict';

const HttpError = require('../utils/HttpError');
const { isValidId } = require('../utils/id');

/** Router param handler: rejects malformed :id values with 400. */
function validateId(req, res, next, id) {
  if (!isValidId(id)) return next(HttpError.badRequest(`Invalid note id: ${id}`));
  return next();
}

module.exports = validateId;
