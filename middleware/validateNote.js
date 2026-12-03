'use strict';

const HttpError = require('../utils/HttpError');
const { validateNote } = require('../models/note.model');

function makeValidator(partial) {
  return function validate(req, res, next) {
    const errors = validateNote(req.body, { partial });
    if (errors.length > 0) return next(HttpError.badRequest('Validation failed', errors));
    return next();
  };
}

module.exports = {
  validateCreate: makeValidator(false),
  validateReplace: makeValidator(false),
  validateUpdate: makeValidator(true),
};
