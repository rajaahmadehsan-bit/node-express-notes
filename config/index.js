'use strict';

const env = process.env.NODE_ENV || 'development';

module.exports = Object.freeze({
  env,
  port: Number.parseInt(process.env.PORT, 10) || 3000,
  logRequests: env !== 'test',
  jsonLimit: '100kb',
});
