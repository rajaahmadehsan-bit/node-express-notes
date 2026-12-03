'use strict';

/**
 * Wrap a route handler so rejected promises / thrown errors reach next().
 */
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve()
      .then(() => fn(req, res, next))
      .catch(next);
  };
}

module.exports = asyncHandler;
