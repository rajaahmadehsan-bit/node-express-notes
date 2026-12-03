'use strict';

const logger = require('../utils/logger');

// Express identifies error handlers by arity, so all four params are required.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Malformed JSON / oversized body from express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { status: 400, message: 'Malformed JSON body' } });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: { status: 413, message: 'Payload too large' } });
  }

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;

  if (status >= 500) logger.error(err);

  const body = {
    error: {
      status,
      message: status >= 500 ? 'Internal Server Error' : err.message,
    },
  };
  if (err.details !== undefined && status < 500) body.error.details = err.details;

  return res.status(status).json(body);
}

module.exports = errorHandler;
