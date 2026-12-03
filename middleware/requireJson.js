'use strict';

const HttpError = require('../utils/HttpError');

/** Ensure write requests send a JSON content type. */
function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return next(new HttpError(415, 'Content-Type must be application/json'));
  }
  return next();
}

module.exports = requireJson;
